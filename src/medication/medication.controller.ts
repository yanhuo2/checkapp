import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { MedicationService } from './medication.service';
import { CustomerMedication } from './entities/medication.entity';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { UpdateMedicationDto } from './dto/update-medication.dto';

@Controller('api/medication')
export class MedicationController {
  constructor(private readonly medicationService: MedicationService) {}

  // 创建用药信息记录
  @Post()
  async create(@Body() createDto: CreateMedicationDto): Promise<CustomerMedication> {
    return this.medicationService.create(createDto);
  }

  // 更新用药信息记录
  @Put()
  async update(@Body() updateDto: UpdateMedicationDto): Promise<CustomerMedication> {
    return this.medicationService.update(updateDto);
  }

  // 删除用药信息记录
  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return this.medicationService.remove(id);
  }

  // 获取客户的所有用药信息记录
  @Get(':customerId')
  async findByCustomerId(@Param('customerId') customerId: number): Promise<CustomerMedication[]> {
    try {
      return await this.medicationService.findByCustomerId(customerId);
    } catch (error) {
      console.error(`获取客户用药记录失败: ${error.message}`, error.stack);
      // 返回空数组而不是抛出异常
      return [];
    }
  }
} 