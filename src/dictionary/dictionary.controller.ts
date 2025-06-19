import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { DictionaryService } from './dictionary.service';
import { Dictionary } from './entities/dictionary.entity';

@Controller('api/dictionary')
export class DictionaryController {
  constructor(private readonly dictionaryService: DictionaryService) {}

  // 获取所有字典数据
  @Get()
  async findAll(): Promise<Dictionary[]> {
    return this.dictionaryService.findAll();
  }

  // 根据类别获取字典数据
  @Get(':category')
  async findByCategory(@Param('category') category: string): Promise<Dictionary[]> {
    return this.dictionaryService.findByCategory(category);
  }

  // 根据ID获取字典项
  @Get('id/:id')
  async findById(@Param('id') id: number): Promise<Dictionary> {
    return this.dictionaryService.findById(id);
  }
} 