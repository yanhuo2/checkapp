import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  ValidationPipe,
  Render,
  Req,
} from '@nestjs/common';
import { AiAgentConfigService } from './ai-agent-config.service';
import { CreateAiAgentConfigDto, UpdateAiAgentConfigDto, QueryAiAgentConfigDto } from './dto';

/**
 * AI智能体配置控制器
 */
@Controller('ai-agent-config')
export class AiAgentConfigController {
  constructor(private readonly aiAgentConfigService: AiAgentConfigService) {}

  /**
   * 渲染AI智能体配置管理页面
   */
  @Get()
  @Render('ai-agent-configs')
  async renderPage(@Req() req: any): Promise<any> {
    return {
      session: req.session,
      path: '/ai-agent-config',
    };
  }

  /**
   * 创建AI智能体配置
   */
  @Post('api')
  async create(@Body(ValidationPipe) createDto: CreateAiAgentConfigDto): Promise<any> {
    const config = await this.aiAgentConfigService.create(createDto);
    return {
      success: true,
      message: '创建成功',
      data: config,
    };
  }

  /**
   * 查询AI智能体配置列表
   */
  @Get('api')
  async findAll(@Query(ValidationPipe) queryDto: QueryAiAgentConfigDto): Promise<any> {
    const result = await this.aiAgentConfigService.findAll(queryDto);
    return {
      success: true,
      data: result.data,
      total: result.total,
      page: queryDto.page || 1,
      pageSize: queryDto.pageSize || 10,
    };
  }

  /**
   * 获取所有启用的配置（用于下拉选择）
   */
  @Get('api/active')
  async findAllActive(): Promise<any> {
    const configs = await this.aiAgentConfigService.findAllActive();
    return {
      success: true,
      data: configs,
    };
  }

  /**
   * 根据ID查询AI智能体配置
   */
  @Get('api/:id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
    const config = await this.aiAgentConfigService.findOne(id);
    return {
      success: true,
      data: config,
    };
  }

  /**
   * 更新AI智能体配置
   */
  @Put('api/:id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateDto: UpdateAiAgentConfigDto,
  ): Promise<any> {
    const config = await this.aiAgentConfigService.update(id, updateDto);
    return {
      success: true,
      message: '更新成功',
      data: config,
    };
  }

  /**
   * 删除AI智能体配置
   */
  @Delete('api/:id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<any> {
    await this.aiAgentConfigService.remove(id);
    return {
      success: true,
      message: '删除成功',
    };
  }
}

