import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { UpdatePromptDto } from './dto/update-prompt.dto';

@Injectable()
export class PromptService {
  constructor(
    @InjectRepository(Prompt)
    private readonly promptRepository: Repository<Prompt>
  ) {}

  async create(createPromptDto: CreatePromptDto): Promise<Prompt> {
    const prompt = this.promptRepository.create(createPromptDto);
    return await this.promptRepository.save(prompt);
  }

  async findAll(): Promise<Prompt[]> {
    return await this.promptRepository.find({
      relations: ['user', 'adviceModule', 'adviceType']
    });
  }

  async findOne(id: number): Promise<Prompt> {
    return await this.promptRepository.findOne({
      where: { id },
      relations: ['user', 'adviceModule', 'adviceType']
    });
  }

  async update(id: number, updatePromptDto: UpdatePromptDto): Promise<Prompt> {
    await this.promptRepository.update(id, updatePromptDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.promptRepository.delete(id);
  }
}
