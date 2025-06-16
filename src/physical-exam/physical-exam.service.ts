import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PhysicalExamRecordEntity } from '../data-sync/entities/physical-exam-record.entity';

@Injectable()
export class PhysicalExamService {
  constructor(
    @InjectRepository(PhysicalExamRecordEntity)
    private physicalExamRecordRepository: Repository<PhysicalExamRecordEntity>,
  ) {}

  async findByOrderId(orderId: string): Promise<PhysicalExamRecordEntity[]> {
    return this.physicalExamRecordRepository.find({
      where: { orderId: parseInt(orderId) },
      order: { exam_date: 'DESC' },
    });
  }

  async findByCustomerId(
    customerId: string,
  ): Promise<PhysicalExamRecordEntity[]> {
    return this.physicalExamRecordRepository.find({
      where: { userId: parseInt(customerId) },
      order: { exam_date: 'DESC' },
    });
  }
} 