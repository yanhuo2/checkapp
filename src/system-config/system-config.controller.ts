import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Render,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SystemConfigService } from './system-config.service';
import { CreateSystemConfigDto } from './dto/create-system-config.dto';
import { UpdateSystemConfigDto } from './dto/update-system-config.dto';
import { QuerySystemConfigDto } from './dto/query-system-config.dto';
import { SystemConfig } from './entities/system-config.entity';

/**
 * 系统配置控制器
 */
@ApiTags('系统配置')
@Controller('system-config')
export class SystemConfigController {
  constructor(private readonly systemConfigService: SystemConfigService) {}

  /**
   * 系统配置管理页面
   */
  @Get('management')
  @Render('system-config-management')
  async managementPage(@Req() req: any) {
    // 获取公开配置用于导航栏显示
    const systemConfig = await this.systemConfigService.findPublicConfigs();
    
    return {
      user: req.session?.user || { name: '管理员', role: '系统管理员' },
      session: req.session || {},
      currentPage: 'system-config',
      path: req.path || '',
      title: '系统配置管理',
      systemConfig,
    };
  }

  /**
   * 创建配置
   */
  @Post()
  @ApiOperation({ summary: '创建系统配置' })
  @ApiResponse({ status: 201, description: '创建成功', type: SystemConfig })
  async create(@Body() createDto: CreateSystemConfigDto, @Req() req: any) {
    if (req.session.user?.username) {
      createDto.createdBy = req.session.user.username;
    }
    return await this.systemConfigService.create(createDto);
  }

  /**
   * 查询所有配置
   */
  @Get()
  @ApiOperation({ summary: '查询所有配置' })
  @ApiResponse({ status: 200, description: '查询成功', type: [SystemConfig] })
  async findAll(@Query() queryDto: QuerySystemConfigDto) {
    return await this.systemConfigService.findAll(queryDto);
  }

  /**
   * 获取公开配置
   */
  @Get('public')
  @ApiOperation({ summary: '获取公开配置（供前端使用）' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findPublicConfigs() {
    return await this.systemConfigService.findPublicConfigs();
  }

  /**
   * 获取所有分类
   */
  @Get('categories')
  @ApiOperation({ summary: '获取所有配置分类' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getAllCategories() {
    return await this.systemConfigService.getAllCategories();
  }

  /**
   * 根据分类查询配置
   */
  @Get('category/:category')
  @ApiOperation({ summary: '根据分类查询配置' })
  @ApiResponse({ status: 200, description: '查询成功', type: [SystemConfig] })
  async findByCategory(@Param('category') category: string) {
    return await this.systemConfigService.findByCategory(category);
  }

  /**
   * 根据配置键查询配置
   */
  @Get('key/:configKey')
  @ApiOperation({ summary: '根据配置键查询配置' })
  @ApiResponse({ status: 200, description: '查询成功', type: SystemConfig })
  async findByKey(@Param('configKey') configKey: string) {
    return await this.systemConfigService.findByKey(configKey);
  }

  /**
   * 获取配置值
   */
  @Get('value/:configKey')
  @ApiOperation({ summary: '获取配置值' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async getConfigValue(@Param('configKey') configKey: string) {
    const value = await this.systemConfigService.getConfigValue(configKey);
    return { configKey, value };
  }

  /**
   * 根据ID查询配置
   */
  @Get(':id')
  @ApiOperation({ summary: '根据ID查询配置' })
  @ApiResponse({ status: 200, description: '查询成功', type: SystemConfig })
  async findOne(@Param('id') id: string) {
    return await this.systemConfigService.findOne(+id);
  }

  /**
   * 更新配置
   */
  @Put(':id')
  @ApiOperation({ summary: '更新配置' })
  @ApiResponse({ status: 200, description: '更新成功', type: SystemConfig })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateSystemConfigDto,
    @Req() req: any,
  ) {
    if (req.session.user?.username) {
      updateDto.updatedBy = req.session.user.username;
    }
    return await this.systemConfigService.update(+id, updateDto);
  }

  /**
   * 批量更新配置
   */
  @Post('batch-update')
  @ApiOperation({ summary: '批量更新配置' })
  @ApiResponse({ status: 200, description: '更新成功' })
  async batchUpdate(
    @Body() body: { updates: Array<{ id: number; configValue: string }> },
    @Req() req: any,
  ) {
    const updatedBy = req.session.user?.username;
    const updates = body.updates.map((item) => ({
      ...item,
      updatedBy,
    }));

    await this.systemConfigService.batchUpdate(updates);
    return { success: true, message: '批量更新成功' };
  }

  /**
   * 设置配置值
   */
  @Post('value/:configKey')
  @ApiOperation({ summary: '设置配置值' })
  @ApiResponse({ status: 200, description: '设置成功' })
  async setConfigValue(
    @Param('configKey') configKey: string,
    @Body() body: { value: any },
    @Req() req: any,
  ) {
    const updatedBy = req.session.user?.username;
    await this.systemConfigService.setConfigValue(configKey, body.value, updatedBy);
    return { success: true, message: '设置成功' };
  }

  /**
   * 删除配置
   */
  @Delete(':id')
  @ApiOperation({ summary: '删除配置' })
  @ApiResponse({ status: 200, description: '删除成功' })
  async remove(@Param('id') id: string) {
    await this.systemConfigService.remove(+id);
    return { success: true, message: '删除成功' };
  }

  /**
   * 管理员测试接口
   */
  @Get('admin/test')
  @ApiOperation({ summary: '测试接口' })
  async adminTest() {
    return {
      success: true,
      message: '系统配置模块运行正常',
      timestamp: new Date(),
    };
  }
}

