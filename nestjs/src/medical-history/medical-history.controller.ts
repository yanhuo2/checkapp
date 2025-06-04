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
  async remove(@Param('id') id: number): Promise<void> {
    return this.medicalHistoryService.remove(id);
  }

  // 获取客户的所有既往病史记录
  @Get(':customerId')
  async findByCustomerId(@Param('customerId') customerId: number): Promise<CustomerMedicalHistory[]> {
    try {
      return await this.medicalHistoryService.findByCustomerId(customerId);
    } catch (error) {
      console.error(`获取客户病史记录失败: ${error.message}`, error.stack);
      // 返回空数组而不是抛出异常
      return [];
    }
  }
} 