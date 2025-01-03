import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Groups } from './entities/groups.entity';

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(Groups)
    private readonly groupsRepository: Repository<Groups>,
  ) {}

  async create(group: Partial<Groups>): Promise<Groups> {
    const newGroup = this.groupsRepository.create(group);
    return this.groupsRepository.save(newGroup);
  }

  async findAll(): Promise<Groups[]> {
    return this.groupsRepository.find();
  }

  async findOne(id: number): Promise<Groups | null> {
    return this.groupsRepository.findOneBy({ id });
  }

  async update(id: number, group: Partial<Groups>): Promise<Groups> {
    await this.groupsRepository.update(id, group);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.groupsRepository.delete(id);
  }
}
