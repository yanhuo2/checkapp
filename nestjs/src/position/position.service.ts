import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Position } from './entities/position.entity';

@Injectable()
export class PositionService {
  constructor(
    @InjectRepository(Position)
    private readonly positionRepository: Repository<Position>,
  ) {}

  findAll(): Promise<Position[]> {
    return this.positionRepository.find();
  }

findOne(id: number): Promise<Position> {
  return this.positionRepository.findOne({ where: { id } });
}

  async remove(id: number): Promise<void> {
    await this.positionRepository.delete(id);
  }

  async create(position: Partial<Position>): Promise<Position> {
    const newPosition = this.positionRepository.create(position);
    return this.positionRepository.save(newPosition);
  }

  async update(id: number, position: Partial<Position>): Promise<Position> {
    await this.positionRepository.update(id, position);
    return this.positionRepository.findOne({ where: { id } });
  }
}
