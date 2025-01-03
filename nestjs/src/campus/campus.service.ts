import { Injectable } from '@nestjs/common';
import { CampusRepository } from './entities/campus.repository';
import { Campus } from './entities/campus.entity';

@Injectable()
export class CampusService {
  constructor(
    private readonly campusRepository: CampusRepository,
  ) {
    console.log('CampusRepository:', campusRepository);
  }

  async create(campus: Partial<Campus>): Promise<Campus> {
    const newCampus = this.campusRepository.create(campus);
    return this.campusRepository.save(newCampus);
  }

  async findAll(): Promise<Campus[]> {
    return this.campusRepository.find();
  }

  async findOne(id: number): Promise<Campus> {
    return this.campusRepository.findOneBy({ id });
  }

  async update(id: number, campus: Partial<Campus>): Promise<Campus> {
    await this.campusRepository.update(id, campus);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.campusRepository.delete(id);
  }
}
