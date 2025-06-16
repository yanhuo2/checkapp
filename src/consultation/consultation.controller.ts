import { Controller, Get, Param } from '@nestjs/common';
import { ConsultationService } from './consultation.service';

@Controller('api/consultation')
export class ConsultationController {
  constructor(private readonly consultationService: ConsultationService) {}

  @Get('by-order/:orderId')
  async findByOrderId(@Param('orderId') orderId: string) {
    return this.consultationService.findByOrderId(orderId);
  }
} 