import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StaffPosition } from './entities/staff-position.entity';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';

@Injectable()
export class PositionService {
  constructor(
    @InjectRepository(StaffPosition)
    private positionRepository: Repository<StaffPosition>,
  ) {}

  create(createPositionDto: CreatePositionDto) {
    const position = this.positionRepository.create(createPositionDto);
    return this.positionRepository.save(position);
  }

  findAll() {
    return this.positionRepository.find();
  }

  findOne(id: number) {
    return this.positionRepository.findOne({ where: { ID: id } });
  }

  async update(id: number, updatePositionDto: UpdatePositionDto) {
    const position = await this.positionRepository.findOne({
      where: { ID: id },
    });
    if (!position) {
      return null;
    }
    Object.assign(position, updatePositionDto);
    return this.positionRepository.save(position);
  }

  async remove(id: number) {
    const position = await this.positionRepository.findOne({
      where: { ID: id },
    });
    if (!position) {
      return null;
    }
    return this.positionRepository.remove(position);
  }
}
