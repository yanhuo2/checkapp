import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceType } from './entities/advice-type.entity';
import { CreateAdviceTypeDto } from './dto/create-advice-type.dto';
import { UpdateAdviceTypeDto } from './dto/update-advice-type.dto';

@Injectable()
export class AdviceTypeService {
  constructor(
    @InjectRepository(AdviceType)
    private readonly adviceTypeRepository: Repository<AdviceType>,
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
    await this.adviceTypeRepository.delete(ID);
  }
}
