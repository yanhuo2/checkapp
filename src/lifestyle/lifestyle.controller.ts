import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { LifestyleService } from './lifestyle.service';
import { CustomerLifestyleDetail } from './entities/lifestyle.entity';
import { CreateLifestyleDto } from './dto/create-lifestyle.dto';
import { UpdateLifestyleDto } from './dto/update-lifestyle.dto';

@Controller('api/lifestyle')
export class LifestyleController {
  constructor(private readonly lifestyleService: LifestyleService) {}

  // 创建生活质量记录
  @Post()
  async create(@Body() createDto: CreateLifestyleDto): Promise<CustomerLifestyleDetail> {
    return this.lifestyleService.create(createDto);
  }

  // 更新生活质量记录
  @Put()
  async update(@Body() updateDto: UpdateLifestyleDto): Promise<CustomerLifestyleDetail> {
    return this.lifestyleService.update(updateDto);
  }

  // 删除生活质量记录
  @Delete(':id')
  async delete(@Param('id') id: string): Promise<void> {
    return this.lifestyleService.delete(id);
  }

  // 获取客户的所有生活质量记录（包含操作人信息）
  @Get('all/:customerId')
  async findAllByCustomerId(
    @Param('customerId') customerId: string,
    @Query('dictId') dictId?: string
  ): Promise<any[]> {
    return this.lifestyleService.findAllByCustomerId(customerId, dictId);
  }

  // 获取客户的生活质量记录
  @Get(':customerId')
  async findByCustomerId(@Param('customerId') customerId: string): Promise<CustomerLifestyleDetail[]> {
    return this.lifestyleService.findByCustomerId(customerId);
  }
} 