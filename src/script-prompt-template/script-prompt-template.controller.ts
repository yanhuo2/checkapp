import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Delete, 
  Put,
  ParseIntPipe,
  Logger 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { ScriptPromptTemplateService } from './script-prompt-template.service';
import { CreateScriptPromptTemplateDto } from './dto/create-script-prompt-template.dto';
import { UpdateScriptPromptTemplateDto } from './dto/update-script-prompt-template.dto';
import { 
  ScriptPromptTemplateResponseDto, 
  ScriptPromptTemplateListItemDto,
  DifyPromptResponseDto 
} from './dto/script-prompt-template-response.dto';

@ApiTags('script-prompt-template')
@Controller('api/script-prompt-template')
export class ScriptPromptTemplateController {
  private readonly logger = new Logger(ScriptPromptTemplateController.name);

  constructor(
    private readonly scriptPromptTemplateService: ScriptPromptTemplateService
  ) {}

  @Post()
  @ApiOperation({ summary: '创建新的提示词模板' })
  @ApiResponse({ 
    status: 201, 
    description: '创建成功', 
    type: ScriptPromptTemplateResponseDto 
  })
  @ApiResponse({ status: 409, description: '版本名称已存在' })
  async create(@Body() createDto: CreateScriptPromptTemplateDto) {
    this.logger.log(`创建提示词模板请求: ${JSON.stringify(createDto)}`);
    
    try {
      const result = await this.scriptPromptTemplateService.create(createDto);
      return {
        success: true,
        message: '创建成功',
        data: result
      };
    } catch (error) {
      this.logger.error(`创建提示词模板失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  @Get()
  @ApiOperation({ summary: '获取所有提示词模板列表' })
  @ApiResponse({ 
    status: 200, 
    description: '获取成功', 
    type: [ScriptPromptTemplateListItemDto] 
  })
  async findAll() {
    this.logger.log('获取提示词模板列表请求');
    
    try {
      const result = await this.scriptPromptTemplateService.findAll();
      return {
        success: true,
        message: '获取成功',
        data: result
      };
    } catch (error) {
      this.logger.error(`获取提示词模板列表失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: []
      };
    }
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取提示词模板详情' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ 
    status: 200, 
    description: '获取成功', 
    type: ScriptPromptTemplateResponseDto 
  })
  @ApiResponse({ status: 404, description: '模板不存在' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    this.logger.log(`获取提示词模板详情请求，ID: ${id}`);
    
    try {
      const result = await this.scriptPromptTemplateService.findOne(id);
      return {
        success: true,
        message: '获取成功',
        data: result
      };
    } catch (error) {
      this.logger.error(`获取提示词模板详情失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  @Get('official/prompt')
  @ApiOperation({ summary: '获取正式版本的提示词（供Dify调用）' })
  @ApiResponse({ 
    status: 200, 
    description: '获取成功', 
    type: DifyPromptResponseDto 
  })
  async getOfficialPrompt() {
    this.logger.log('Dify调用：获取正式版本提示词');
    
    try {
      const result = await this.scriptPromptTemplateService.getOfficialPrompt();
      return {
        success: true,
        message: '获取成功',
        data: result
      };
    } catch (error) {
      this.logger.error(`获取正式版本提示词失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: {
          mainPrompt: '请生成专业的随访话术',
          stylePrompt: '语气要温和亲切',
          versionName: '默认版本'
        }
      };
    }
  }

  @Put(':id')
  @ApiOperation({ summary: '更新提示词模板' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ 
    status: 200, 
    description: '更新成功', 
    type: ScriptPromptTemplateResponseDto 
  })
  @ApiResponse({ status: 404, description: '模板不存在' })
  @ApiResponse({ status: 409, description: '版本名称已存在' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: UpdateScriptPromptTemplateDto) {
    this.logger.log(`更新提示词模板请求，ID: ${id}, 数据: ${JSON.stringify(updateDto)}`);
    
    try {
      const result = await this.scriptPromptTemplateService.update(id, updateDto);
      return {
        success: true,
        message: '更新成功',
        data: result
      };
    } catch (error) {
      this.logger.error(`更新提示词模板失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  @Put(':id/set-official')
  @ApiOperation({ summary: '设置指定版本为正式版本' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '设置成功' })
  @ApiResponse({ status: 404, description: '模板不存在' })
  async setOfficial(@Param('id', ParseIntPipe) id: number) {
    this.logger.log(`设置正式版本请求，ID: ${id}`);
    
    try {
      await this.scriptPromptTemplateService.setOfficial(id);
      return {
        success: true,
        message: '设置成功',
        data: null
      };
    } catch (error) {
      this.logger.error(`设置正式版本失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除提示词模板' })
  @ApiParam({ name: 'id', description: '模板ID' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '模板不存在' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    this.logger.log(`删除提示词模板请求，ID: ${id}`);
    
    try {
      await this.scriptPromptTemplateService.remove(id);
      return {
        success: true,
        message: '删除成功',
        data: null
      };
    } catch (error) {
      this.logger.error(`删除提示词模板失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  @Post('validate-cancel-official')
  @ApiOperation({ summary: '校验是否可以取消正式版' })
  @ApiResponse({ status: 200, description: '校验成功' })
  async validateCancelOfficial(@Body() body: { versionId: number }) {
    this.logger.log(`校验取消正式版请求，版本ID: ${body.versionId}`);
    
    try {
      const result = await this.scriptPromptTemplateService.validateCancelOfficial(body.versionId);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      this.logger.error(`校验失败: ${error.message}`, error.stack);
      return {
        success: false,
        message: error.message,
        data: { canCancel: false, message: '校验失败' }
      };
    }
  }
}
