import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AiScriptConfigService } from './ai-script-config.service';
import { CreateAiScriptConfigDto, UpdateAiScriptConfigDto, QueryAiScriptConfigDto } from './dto';

/**
 * AI话术配置控制器
 */
@ApiTags('ai-script-config')
@Controller('api/ai-script-config')
export class AiScriptConfigController {
  constructor(private readonly aiScriptConfigService: AiScriptConfigService) {}

  @Post()
  @ApiOperation({ summary: '创建AI话术配置' })
  @ApiResponse({ status: 201, description: '创建成功' })
  @ApiResponse({ status: 400, description: '参数错误' })
  async create(@Body() createDto: CreateAiScriptConfigDto) {
    try {
      return await this.aiScriptConfigService.create(createDto);
    } catch (error) {
      throw new HttpException(
        `创建配置失败: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get()
  @ApiOperation({ summary: '查询AI话术配置列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findAll(@Query() queryDto: QueryAiScriptConfigDto) {
    return await this.aiScriptConfigService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID查询AI话术配置' })
  @ApiResponse({ status: 200, description: '查询成功' })
  @ApiResponse({ status: 404, description: '配置不存在' })
  async findOne(@Param('id') id: string) {
    return await this.aiScriptConfigService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新AI话术配置' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '配置不存在' })
  async update(@Param('id') id: string, @Body() updateDto: UpdateAiScriptConfigDto) {
    try {
      return await this.aiScriptConfigService.update(+id, updateDto);
    } catch (error) {
      throw new HttpException(
        `更新配置失败: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除AI话术配置' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '配置不存在' })
  async remove(@Param('id') id: string) {
    await this.aiScriptConfigService.remove(+id);
    return { message: '删除成功' };
  }
}
