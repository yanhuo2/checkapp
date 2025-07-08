import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { AdviceType } from './entities/advice-type.entity';
import { CreateAdviceTypeDto } from './dto/create-advice-type.dto';
import { UpdateAdviceTypeDto } from './dto/update-advice-type.dto';

@Injectable()
export class AdviceTypeService {
  constructor(
    @InjectRepository(AdviceType)
    private readonly adviceTypeRepository: Repository<AdviceType>,
    private connection: Connection,
  ) {}

  async create(createAdviceTypeDto: CreateAdviceTypeDto): Promise<AdviceType> {
    const adviceType = this.adviceTypeRepository.create({
      name: createAdviceTypeDto.name,
    });
    return this.adviceTypeRepository.save(adviceType);
  }

  async findAll(): Promise<AdviceType[]> {
    return this.adviceTypeRepository.find();
  }

  async findOne(ID: number): Promise<AdviceType | null> {
    return this.adviceTypeRepository.findOneBy({ ID });
  }

  async update(
    ID: number,
    updateAdviceTypeDto: UpdateAdviceTypeDto,
  ): Promise<AdviceType> {
    await this.adviceTypeRepository.update(
      { ID },
      {
        name: updateAdviceTypeDto.name,
      },
    );
    return this.findOne(ID);
  }

  async remove(ID: number): Promise<void> {
    const queryRunner = this.connection.createQueryRunner();
    
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      // 检查Prompt_migration表中是否有使用该AdviceType的记录
      const promptsUsingAdviceType = await queryRunner.query(
        `SELECT COUNT(*) as count FROM Prompt_migration WHERE Advice_Type_ID = ?`,
        [ID]
      );
      
      if (promptsUsingAdviceType[0].count > 0) {
        // 临时禁用外键约束
        await queryRunner.query('SET FOREIGN_KEY_CHECKS = 0');
        
        // 删除Prompt_migration表中使用该AdviceType的记录
        await queryRunner.query(
          `DELETE FROM Prompt_migration WHERE Advice_Type_ID = ?`,
          [ID]
        );
        
        // 重新启用外键约束
        await queryRunner.query('SET FOREIGN_KEY_CHECKS = 1');
      }
      
      // 删除AdviceType记录
      await queryRunner.manager.delete(AdviceType, ID);
      
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new HttpException(
        `删除建议类型失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    } finally {
      await queryRunner.release();
    }
  }
}
