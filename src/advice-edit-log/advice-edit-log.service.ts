import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceEditLog } from './entities/advice-edit-log.entity';
import { CreateAdviceEditLogDto } from './dto/create-advice-edit-log.dto';
import { UpdateAdviceEditLogDto } from './dto/update-advice-edit-log.dto';
import { AdviceService } from '../advice/advice.service';
import { AdviceTypeService } from '../advice-type/advice-type.service';

@Injectable()
export class AdviceEditLogService {
  constructor(
    @InjectRepository(AdviceEditLog)
    private adviceEditLogRepository: Repository<AdviceEditLog>,
    private adviceService: AdviceService,
    private adviceTypeService: AdviceTypeService,
  ) {}

  async create(createAdviceEditLogDto: CreateAdviceEditLogDto) {
    const advice = await this.adviceService.findOne(
      createAdviceEditLogDto.adviceId,
    );
    if (!advice) {
      throw new NotFoundException(
        `Advice with ID ${createAdviceEditLogDto.adviceId} not found`,
      );
    }

    const adviceType = await this.adviceTypeService.findOne(
      createAdviceEditLogDto.adviceTypeId,
    );
    if (!adviceType) {
      throw new NotFoundException(
        `AdviceType with ID ${createAdviceEditLogDto.adviceTypeId} not found`,
      );
    }

    const adviceEditLog = this.adviceEditLogRepository.create(
      createAdviceEditLogDto,
    );
    return this.adviceEditLogRepository.save(adviceEditLog);
  }

  findAll() {
    return this.adviceEditLogRepository.find({
      relations: ['advice', 'adviceType'],
    });
  }

  findOne(id: number) {
    return this.adviceEditLogRepository.findOne({
      where: { ID: id },
      relations: ['advice', 'adviceType'],
    });
  }

  async update(id: number, updateAdviceEditLogDto: UpdateAdviceEditLogDto) {
    const adviceEditLog = await this.adviceEditLogRepository.findOne({
      where: { ID: id },
    });
    if (!adviceEditLog) {
      return null;
    }

    if (updateAdviceEditLogDto.adviceId) {
      const advice = await this.adviceService.findOne(
        updateAdviceEditLogDto.adviceId,
      );
      if (!advice) {
        throw new NotFoundException(
          `Advice with ID ${updateAdviceEditLogDto.adviceId} not found`,
        );
      }
    }

    if (updateAdviceEditLogDto.adviceTypeId) {
      const adviceType = await this.adviceTypeService.findOne(
        updateAdviceEditLogDto.adviceTypeId,
      );
      if (!adviceType) {
        throw new NotFoundException(
          `AdviceType with ID ${updateAdviceEditLogDto.adviceTypeId} not found`,
        );
      }
    }

    Object.assign(adviceEditLog, updateAdviceEditLogDto);
    return this.adviceEditLogRepository.save(adviceEditLog);
  }

  async remove(id: number) {
    const adviceEditLog = await this.adviceEditLogRepository.findOne({
      where: { ID: id },
    });
    if (!adviceEditLog) {
      return null;
    }
    return this.adviceEditLogRepository.remove(adviceEditLog);
  }
}
