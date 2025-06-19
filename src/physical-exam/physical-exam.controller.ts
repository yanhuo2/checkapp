import { Controller, Get, Param } from '@nestjs/common';
import { PhysicalExamService } from './physical-exam.service';

@Controller('api/physical-exam-record')
export class PhysicalExamController {
  constructor(private readonly physicalExamService: PhysicalExamService) {}

  @Get('by-order/:orderId')
  async getByOrderId(@Param('orderId') orderId: string) {
    return this.physicalExamService.findByOrderId(orderId);
  }

  @Get('by-customer/:customerId')
  async findByCustomerId(@Param('customerId') customerId: string) {
    return this.physicalExamService.findByCustomerId(customerId);
  }
} 