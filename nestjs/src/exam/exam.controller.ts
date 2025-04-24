import { Controller, Post, Body, Put, Param, Get } from '@nestjs/common';
import { ExamService } from './exam.service';
import { Exam } from './entities/exam.entity';

@Controller('api/exams')
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Post()
  async create(@Body() exam: Partial<Exam>): Promise<Exam> {
    return this.examService.create(exam);
  }

  @Put(':examId')
  async update(
    @Param('examId') examId: number,
    @Body() exam: Partial<Exam>,
  ): Promise<Exam> {
    return this.examService.update(examId, exam);
  }

  @Get(':examId')
  async findOne(@Param('examId') examId: number): Promise<Exam> {
    return this.examService.findOne(examId);
  }
}
