import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exam } from './entities/exam.entity';

@Injectable()
export class ExamService {
  constructor(
    @InjectRepository(Exam)
    private examsRepository: Repository<Exam>,
  ) {}

  async create(exam: Partial<Exam>): Promise<Exam> {
    return this.examsRepository.save(exam);
  }

  async update(examId: number, exam: Partial<Exam>): Promise<Exam> {
    await this.examsRepository.update(examId, exam);
    return this.findOne(examId);
  }

  async findOne(examId: number): Promise<Exam> {
    return this.examsRepository.findOne({
      where: { examId: examId.toString() },
    });
  }
}
