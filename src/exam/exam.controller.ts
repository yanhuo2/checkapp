import { Controller, Post, Body, Put, Param, Get } from '@nestjs/common';
import { ExamService } from './exam.service';
import { Exam } from './entities/exam.entity';

@Controller('api/exam')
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

  @Get('by-order/:orderId')
  async findByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findByOrderId(orderId);
  }

  @Get('details/by-order/:orderId')
  async findDetailsByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findDetailsByOrderId(orderId);
  }
}

@Controller('api/exam-details')
export class ExamDetailsController {
  constructor(private readonly examService: ExamService) {}

  @Get('by-exam/:examId')
  async getByExamId(@Param('examId') examId: string) {
    return this.examService.findDetailsByExamId(examId);
  }

  @Get('by-order/:orderId')
  async findDetailsByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findDetailsByOrderId(orderId);
  }
}

@Controller('api/order-exam')
export class OrderExamController {
  constructor(private readonly examService: ExamService) {}

  @Get('by-order/:orderId')
  async findByOrderId(@Param('orderId') orderId: string) {
    return this.examService.findOrderExamsByOrderId(orderId);
  }
}
