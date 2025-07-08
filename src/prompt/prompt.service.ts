import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, Connection } from 'typeorm';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';

@Injectable()
export class PromptService {
  constructor(
    @InjectRepository(Prompt)
    private readonly promptRepository: Repository<Prompt>,
    private connection: Connection,
  ) {}

  async create(promptDto: CreatePromptDto): Promise<Prompt> {
    try {
      // 创建新的提示词记录
      const newPrompt = this.promptRepository.create(promptDto);
      return await this.promptRepository.save(newPrompt);
    } catch (error) {
      // 如果是唯一约束冲突，则尝试更新现有记录
      if (error.code === 'ER_DUP_ENTRY') {
        const existingPrompt = await this.promptRepository.findOne({
          where: {
            userId: promptDto.userId,
            adviceModuleId: promptDto.adviceModuleId,
            adviceTypeId: promptDto.adviceTypeId,
          },
        });

        if (existingPrompt) {
          // 更新现有记录
          existingPrompt.prompt = promptDto.prompt;
          return await this.promptRepository.save(existingPrompt);
        }
      }
      throw error;
    }
  }

  async findAll(): Promise<Prompt[]> {
    return this.promptRepository.find();
  }

  async findOne(id: number): Promise<Prompt> {
    return this.promptRepository.findOne({ where: { ID: id } });
  }

  async findByUserAndAdviceModule(
    userId: number,
    adviceModuleId: number,
  ): Promise<Prompt[]> {
    console.log(
      'Finding prompts for userId:',
      userId,
      'and adviceModuleId:',
      adviceModuleId,
    );
    try {
      const prompts = await this.promptRepository.find({
        where: {
          userId: userId,
          adviceModuleId: adviceModuleId,
        },
      });
      console.log('Found prompts:', prompts);
      return prompts;
    } catch (error) {
      console.error('Error in findByUserAndAdviceModule service:', error);
      throw error;
    }
  }

  async findByUserModuleType(
    userId: number,
    moduleId: number,
    typeId: number,
  ): Promise<Prompt> {
    return this.promptRepository.findOne({
      where: {
        userId: userId,
        adviceModuleId: moduleId,
        adviceTypeId: typeId,
        isActive: 1,
      },
    });
  }

  async update(id: number, prompt: Partial<Prompt>): Promise<Prompt> {
    if (prompt.userId && prompt.adviceModuleId && prompt.adviceTypeId) {
      const exists = await this.promptRepository.findOne({
        where: {
          userId: prompt.userId,
          adviceModuleId: prompt.adviceModuleId,
          adviceTypeId: prompt.adviceTypeId,
          ID: Not(id), // Exclude current record
        },
      });

      if (exists) {
        throw new Error(
          'Another prompt with the same UserID, AdviceModuleID and AdviceTypeID already exists',
        );
      }
    }

    await this.promptRepository.update({ ID: id }, prompt);
    return this.findOne(id);
  }

  async updateMany(prompts: Partial<Prompt>[]): Promise<void> {
    try {
      // 处理每个提示词
      const promises = prompts.map(async (promptData) => {
        // 转换ID为数字类型
        const userId = Number(promptData.userId);
        const adviceModuleId = Number(promptData.adviceModuleId);
        const adviceTypeId = Number(promptData.adviceTypeId);

        // 查找是否存在相同的记录
        const existingPrompt = await this.promptRepository.findOne({
          where: {
            userId: userId,
            adviceModuleId: adviceModuleId,
            adviceTypeId: adviceTypeId,
          },
        });

        if (existingPrompt) {
          // 如果存在，更新记录
          return this.promptRepository.update(
            { ID: existingPrompt.ID },
            { prompt: promptData.prompt },
          );
        } else {
          // 如果不存在，创建新记录
          const newPrompt = this.promptRepository.create({
            userId: userId,
            adviceModuleId: adviceModuleId,
            adviceTypeId: adviceTypeId,
            prompt: promptData.prompt,
          });
          return this.promptRepository.save(newPrompt);
        }
      });

      await Promise.all(promises);
    } catch (error) {
      console.error('Error in updateMany:', error);
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    const queryRunner = this.connection.createQueryRunner();
    
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      // 检查Prompt_migration表中是否有使用该ID的记录
      const promptsMigration = await queryRunner.query(
        `SELECT COUNT(*) as count FROM Prompt_migration WHERE ID = ?`,
        [id]
      );
      
      if (promptsMigration[0].count > 0) {
        // 临时禁用外键约束
        await queryRunner.query('SET FOREIGN_KEY_CHECKS = 0');
        
        // 删除Prompt_migration表中的记录
        await queryRunner.query(
          `DELETE FROM Prompt_migration WHERE ID = ?`,
          [id]
        );
        
        // 重新启用外键约束
        await queryRunner.query('SET FOREIGN_KEY_CHECKS = 1');
      }
      
      // 删除Prompt记录
      await queryRunner.manager.delete(Prompt, { ID: id });
      
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
