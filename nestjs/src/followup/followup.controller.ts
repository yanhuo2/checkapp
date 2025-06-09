import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { FollowupService } from './followup.service';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupDto } from './dto/update-followup.dto';
import { Followup } from './followup.entity';
import { FollowupDictionary } from './followup-dictionary.entity';
import { FollowupResponseDto } from './dto/followup-response.dto';

@Controller('api/followup')
export class FollowupController {
  constructor(private readonly followupService: FollowupService) {}

  @Post()
  async create(@Body() createFollowupDto: CreateFollowupDto): Promise<{ code: number; message: string; data: Followup }> {
    const followup = await this.followupService.create(createFollowupDto);
    return {
      code: 200,
      message: '创建随访记录成功',
      data: followup,
    };
  }

  @Get()
  async findAll(): Promise<{ code: number; message: string; data: Followup[] }> {
    const followups = await this.followupService.findAll();
    return {
      code: 200,
      message: '获取随访记录列表成功',
      data: followups,
    };
  }

  @Get('details')
  async findAllWithDetails(): Promise<{ code: number; message: string; data: FollowupResponseDto[] }> {
    const followups = await this.followupService.findAllWithDetails();
    return {
      code: 200,
      message: '获取随访记录详情列表成功',
      data: followups,
    };
  }

  @Get('customer/:customerId')
  async findByCustomerId(@Param('customerId') customerId: string): Promise<{ code: number; message: string; data: Followup[] }> {
    const followups = await this.followupService.findByCustomerId(+customerId);
    return {
      code: 200,
      message: '获取客户随访记录列表成功',
      data: followups,
    };
  }

  @Get('customer/:customerId/details')
  async findByCustomerIdWithDetails(@Param('customerId') customerId: string): Promise<{ code: number; message: string; data: FollowupResponseDto[] }> {
    const followups = await this.followupService.findByCustomerIdWithDetails(+customerId);
    return {
      code: 200,
      message: '获取客户随访记录详情列表成功',
      data: followups,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<{ code: number; message: string; data: Followup }> {
    const followup = await this.followupService.findOne(+id);
    return {
      code: 200,
      message: '获取随访记录成功',
      data: followup,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateFollowupDto: UpdateFollowupDto): Promise<{ code: number; message: string; data: Followup }> {
    const followup = await this.followupService.update(+id, updateFollowupDto);
    return {
      code: 200,
      message: '更新随访记录成功',
      data: followup,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ code: number; message: string }> {
    await this.followupService.remove(+id);
    return {
      code: 200,
      message: '删除随访记录成功',
    };
  }

  @Get('dictionary/:category')
  async getDictionaryByCategory(@Param('category') category: string): Promise<{ code: number; message: string; data: FollowupDictionary[] }> {
    const dictItems = await this.followupService.getDictionaryByCategory(category);
    return {
      code: 200,
      message: '获取字典数据成功',
      data: dictItems,
    };
  }
} 