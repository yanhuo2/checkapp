import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';

@Injectable()
export class PromptService {
  constructor(
    @InjectRepository(Prompt)
    private readonly promptRepository: Repository<Prompt>,
  ) {}

  async create(promptDto: CreatePromptDto): Promise<Prompt> {
    const exists = await this.promptRepository.findOne({
      where: {
        userId: promptDto.userId,
        adviceModuleId: promptDto.adviceModuleId,
        adviceTypeId: promptDto.adviceTypeId
      }
    });

    if (exists) {
      throw new Error('Prompt with the same UserID, AdviceModuleID and AdviceTypeID already exists');
    }

    return this.promptRepository.save(promptDto);
  }

  async findAll(): Promise<Prompt[]> {
    return this.promptRepository.find();
  }

  async findOne(id: number): Promise<Prompt | null> {
    return this.promptRepository.findOne({ where: { ID: id } });
  }

  async findByUserAndAdviceModule(userId: number, adviceModuleId: number): Promise<Prompt[]> {
    const query = `SELECT ID, UserID as userId, Advice_Module_ID as adviceModuleId, Advice_Type_ID as adviceTypeId, Prompt as prompt FROM Prompt WHERE UserID = ? AND Advice_Module_ID = ?`;
    const result = await this.promptRepository.query(query, [userId, adviceModuleId]);
    return result;
  }

  async update(id: number, prompt: Partial<Prompt>): Promise<Prompt> {
    if (prompt.userId && prompt.adviceModuleId && prompt.adviceTypeId) {
      const exists = await this.promptRepository.findOne({
        where: {
          userId: prompt.userId,
          adviceModuleId: prompt.adviceModuleId,
          adviceTypeId: prompt.adviceTypeId,
          ID: Not(id) // Exclude current record
        }
      });

      if (exists) {
        throw new Error('Another prompt with the same UserID, AdviceModuleID and AdviceTypeID already exists');
      }
    }

    await this.promptRepository.update({ ID: id }, prompt);
    return this.findOne(id);
  }

  async updateMany(prompts: Partial<Prompt>[]): Promise<void> {
    const updatePromises = prompts.map(prompt => {
      return this.promptRepository
        .createQueryBuilder()
        .update(Prompt)
        .set({
          prompt: prompt.prompt
        })
        .where('ID = :id', { id: prompt.ID })
        .execute();
    });

    await Promise.all(updatePromises);
  }

  async remove(id: number): Promise<void> {
    await this.promptRepository.delete({ ID: id });
  }
}
