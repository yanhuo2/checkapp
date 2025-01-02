import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { AdviceModuleService } from './advice-module.service';
import { ApiTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { AdviceModule } from './entities/advice-module.entity';

@ApiTags('advice-module')
@Controller('advice-module')
export class AdviceModuleController {
  constructor(private readonly adviceModuleService: AdviceModuleService) {}

  @ApiOperation({ summary: '获取所有 Advice Modules' })
  @ApiResponse({ status: 200, description: '返回所有 Advice Modules 列表', type: [AdviceModule] })
  @Get()
  findAll(): Promise<AdviceModule[]> {
    return this.adviceModuleService.findAll();
  }

  @ApiOperation({ summary: '创建新的 Advice Module' })
  @ApiResponse({ status: 201, description: '返回创建的 Advice Module', type: AdviceModule })
  @Post()
  create(@Body() createAdviceModuleDto: { name: string; adviceTypeIds: number[] }): Promise<AdviceModule> {
    return this.adviceModuleService.create(createAdviceModuleDto);
  }

  @ApiOperation({ summary: '获取单个 Advice Module' })
  @ApiResponse({ status: 200, description: '返回指定 ID 的 Advice Module', type: AdviceModule })
  @Get(':id')
  findOne(@Param('id') id: number): Promise<AdviceModule> {
    return this.adviceModuleService.findOne(+id);
  }

  @ApiOperation({ summary: '更新 Advice Module' })
  @ApiResponse({ status: 200, description: '返回更新后的 Advice Module', type: AdviceModule })
  @Put(':id')
  update(@Param('id') id: number, @Body() updateAdviceModuleDto: { name?: string; adviceTypeIds?: number[] }): Promise<AdviceModule> {
    return this.adviceModuleService.update(+id, updateAdviceModuleDto);
  }

  @ApiOperation({ summary: '删除 Advice Module' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.adviceModuleService.remove(+id);
  }

  @ApiOperation({ summary: '为 Advice Module 创建 Advice Type' })
  @ApiResponse({ status: 200, description: '创建成功' })
  @Post(':id/advice-types')
  createAdviceType(@Param('id') adviseModuleId: number, @Body() { adviseTypeId }: { adviseTypeId: number }): Promise<void> {
    return this.adviceModuleService.createAdviceType(+adviseModuleId, +adviseTypeId);
  }

  @ApiOperation({ summary: '获取 Advice Module 的 Advice Types' })
  @ApiResponse({ status: 200, description: '返回 Advice Type IDs 列表', type: [Number] })
  @Get(':id/advice-types')
  readAdviceTypes(@Param('id') id: number): Promise<number[]> {
    return this.adviceModuleService.readAdviceTypes(+id);
  }

  @ApiOperation({ summary: '更新 Advice Module 的 Advice Types' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @Put(':id/advice-types')
  updateAdviceTypes(@Param('id') adviseModuleId: number, @Body() { adviseTypeIds }: { adviseTypeIds: number[] }): Promise<void> {
    return this.adviceModuleService.updateAdviceTypes(+adviseModuleId, adviseTypeIds);
  }

  @ApiOperation({ summary: '删除 Advice Module 的 Advice Type' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @Delete(':id/advice-types/:adviseTypeId')
  deleteAdviceType(@Param('id') adviseModuleId: number, @Param('adviseTypeId') adviseTypeId: number): Promise<void> {
    return this.adviceModuleService.deleteAdviceType(+adviseModuleId, +adviseTypeId);
  }
}
