import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Group } from './entities/group.entity';

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(Group)
    private groupsRepository: Repository<Group>,
  ) {}

  async findAll(): Promise<Group[]> {
    return this.groupsRepository.find();
  }

  async findOne(id: number): Promise<Group> {
    return this.groupsRepository.findOneBy({ id });
  }

  async create(group: Partial<Group>): Promise<Group> {
    return this.groupsRepository.save(group);
  }

  async update(id: number, group: Partial<Group>): Promise<void> {
    await this.groupsRepository.update(id, group);
  }

  async remove(id: number): Promise<void> {
    await this.groupsRepository.delete(id);
  }
}
