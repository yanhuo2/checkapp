import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AdviceModuleService } from './advice-module.service';
import { AdviceModule } from './entities/advice-module.entity';
import { CreateAdviceModuleDto } from './dto/create-advice-module.dto';
import { UpdateAdviceModuleDto } from './dto/update-advice-module.dto';

@ApiTags('advice-module')
@Controller('api/advice-module')
export class AdviceModuleController {
  private readonly logger = new Logger(AdviceModuleController.name);

  constructor(private readonly adviceModuleService: AdviceModuleService) {}

  @Post()
  @ApiOperation({ summary: '创建建议模块' })
  @ApiResponse({ status: 201, description: '建议模块创建成功' })
  async create(@Body() createAdviceModuleDto: CreateAdviceModuleDto) {
    return this.adviceModuleService.create(
      createAdviceModuleDto.name,
      createAdviceModuleDto.adviceTypes || [],
    );
  }

  @Get()
  @ApiOperation({ summary: '获取所有建议模块' })
  @ApiResponse({ status: 200, description: '返回所有建议模块' })
  async findAll() {
    this.logger.log('获取所有建议模块');
    try {
      const result = await this.adviceModuleService.findAll();
      this.logger.log(`成功获取建议模块: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`获取建议模块失败: ${error.message}`, error.stack);
      throw error;
    }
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
  async update(
    @Param('id') id: string,
    @Body() updateAdviceModuleDto: UpdateAdviceModuleDto,
  ) {
    return this.adviceModuleService.update(
      +id,
      updateAdviceModuleDto.name,
      updateAdviceModuleDto.adviceTypes || [],
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除建议模块' })
  @ApiResponse({ status: 200, description: '建议模块删除成功' })
  remove(@Param('id') id: string) {
    return this.adviceModuleService.remove(+id);
  }
}
