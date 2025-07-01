import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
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
  async delete(@Param('id') id: string): Promise<void> {
    return this.medicationService.delete(id);
  }

  // 获取客户的所有用药信息记录（包含操作人信息）
  @Get('all/:customerId')
  async findAllByCustomerId(
    @Param('customerId') customerId: string,
    @Query('dictId') dictId?: string
  ): Promise<any[]> {
    return this.medicationService.findAllByCustomerId(customerId, dictId);
  }

  // 获取客户的用药信息记录
  @Get(':customerId')
  async findByCustomerId(@Param('customerId') customerId: string): Promise<CustomerMedication[]> {
    return this.medicationService.findByCustomerId(customerId);
  }
} 