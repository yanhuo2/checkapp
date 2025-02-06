import { Controller, Get, Post, Body, Put, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AdviceModuleService } from './advice-module.service';
import { AdviceModule } from './entities/advice-module.entity';
import { CreateAdviceModuleDto } from './dto/create-advice-module.dto';
import { UpdateAdviceModuleDto } from './dto/update-advice-module.dto';

@ApiTags('advice-module')
@Controller('api/advice-module')
export class AdviceModuleController {
  constructor(private readonly adviceModuleService: AdviceModuleService) {}

  @Post()
  @ApiOperation({ summary: '创建建议模块' })
  @ApiResponse({ status: 201, description: '建议模块创建成功' })
  async create(@Body() createAdviceModuleDto: CreateAdviceModuleDto) {
    return this.adviceModuleService.create(
      createAdviceModuleDto.name,
      createAdviceModuleDto.adviceTypes || []
    );
  }

  @Get()
  @ApiOperation({ summary: '获取所有建议模块' })
  @ApiResponse({ status: 200, description: '返回所有建议模块' })
  findAll() {
    return this.adviceModuleService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取指定建议模块' })
  @ApiResponse({ status: 200, description: '返回指定建议模块' })
  findOne(@Param('id') id: string) {
    return this.adviceModuleService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新建议模块' })
  @ApiResponse({ status: 200, description: '建议模块更新成功' })
  async update(@Param('id') id: string, @Body() updateAdviceModuleDto: UpdateAdviceModuleDto) {
    return this.adviceModuleService.update(
      +id,
      updateAdviceModuleDto.name,
      updateAdviceModuleDto.adviceTypes || []
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除建议模块' })
  @ApiResponse({ status: 200, description: '建议模块删除成功' })
  remove(@Param('id') id: string) {
    return this.adviceModuleService.remove(+id);
  }
}
