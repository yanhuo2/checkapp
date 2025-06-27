import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { MedicalHistoryService } from './medical-history.service';
import { CustomerMedicalHistory } from './entities/medical-history.entity';
import { CreateMedicalHistoryDto } from './dto/create-medical-history.dto';
import { UpdateMedicalHistoryDto } from './dto/update-medical-history.dto';

@Controller('api/medical-history')
export class MedicalHistoryController {
  constructor(private readonly medicalHistoryService: MedicalHistoryService) {}

  // 创建既往病史记录
  @Post()
  async create(@Body() createDto: CreateMedicalHistoryDto): Promise<CustomerMedicalHistory> {
    return this.medicalHistoryService.create(createDto);
  }

  // 更新既往病史记录
  @Put()
  async update(@Body() updateDto: UpdateMedicalHistoryDto): Promise<CustomerMedicalHistory> {
    return this.medicalHistoryService.update(updateDto);
  }

  // 删除既往病史记录
  @Delete(':id')
  async delete(@Param('id') id: string): Promise<void> {
    return this.medicalHistoryService.delete(id);
  }

  // 获取客户的所有既往病史记录（包含操作人信息）
  @Get('all/:customerId')
  async findAllByCustomerId(
    @Param('customerId') customerId: string,
    @Query('dictId') dictId?: string
  ): Promise<any[]> {
    return this.medicalHistoryService.findAllByCustomerId(customerId, dictId);
  }

  // 获取客户的既往病史记录
  @Get(':customerId')
  async findByCustomerId(@Param('customerId') customerId: string): Promise<CustomerMedicalHistory[]> {
    return this.medicalHistoryService.findByCustomerId(customerId);
  }
} 