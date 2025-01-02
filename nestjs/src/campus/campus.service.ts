import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campus } from './entities/campus.entity';

@Injectable()
export class CampusService {
  constructor(
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
  ) {}

findAll(): Promise<Campus[]> {
  return this.campusRepository.find();
}

findOne(id: number): Promise<Campus> {
  return this.campusRepository.findOne({ where: { id } });
}

async remove(id: number): Promise<void> {
  await this.campusRepository.delete(id);
}

async create(campus: Campus): Promise<Campus> {
  return this.campusRepository.save(campus);
}
}
