import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PhysicalExamRecordEntity } from '../data-sync/entities/physical-exam-record.entity';
import { PhysicalExamService } from './physical-exam.service';
import { PhysicalExamController } from './physical-exam.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PhysicalExamRecordEntity])],
  providers: [PhysicalExamService],
  controllers: [PhysicalExamController],
  exports: [PhysicalExamService],
})
export class PhysicalExamModule {} 