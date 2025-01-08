import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';

@Injectable()
export class PromptService {
  constructor(
    @InjectRepository(Prompt)
    private readonly promptRepository: Repository<Prompt>,
  ) {}

  async create(promptDto: CreatePromptDto): Promise<Prompt> {
    return this.promptRepository.save(promptDto);
  }

  async findAll(): Promise<Prompt[]> {
    return this.promptRepository.find();
  }

  async findOne(id: number): Promise<Prompt | null> {
    return this.promptRepository.findOne({ where: { id } });
  }

  async findByUserAndAdviceModule(userId: number, adviceModuleId: number): Promise<Prompt[]> {
    const query = `SELECT * FROM Prompt WHERE UserID = ? AND Advice_Module_ID = ?`;
    const result = await this.promptRepository.query(query, [userId, adviceModuleId]);
    return result.map(row => ({
      id: row.ID,
      userId: row.UserID,
      adviceModuleId: row.Advice_Module_ID,
      prompt: row.Prompt,
      adviceTypeId: row.Advice_Type_ID
    }));
  }

  async update(id: number, prompt: Partial<Prompt>): Promise<Prompt> {
    await this.promptRepository.update(id, prompt);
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
        .where('id = :id', { id: prompt.id })
        .execute();
    });

    await Promise.all(updatePromises);
  }

  async remove(id: number): Promise<void> {
    await this.promptRepository.delete(id);
  }
}
