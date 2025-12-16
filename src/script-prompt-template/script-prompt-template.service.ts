import { Injectable, Logger, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScriptPromptTemplate } from './entities/script-prompt-template.entity';
import { CreateScriptPromptTemplateDto } from './dto/create-script-prompt-template.dto';
import { UpdateScriptPromptTemplateDto } from './dto/update-script-prompt-template.dto';
import { 
  ScriptPromptTemplateResponseDto, 
  ScriptPromptTemplateListItemDto,
  DifyPromptResponseDto 
} from './dto/script-prompt-template-response.dto';

@Injectable()
export class ScriptPromptTemplateService {
  private readonly logger = new Logger(ScriptPromptTemplateService.name);

  constructor(
    @InjectRepository(ScriptPromptTemplate)
    private readonly scriptPromptTemplateRepository: Repository<ScriptPromptTemplate>,
  ) {}

  /**
   * 创建新的提示词模板
   */
  async create(createDto: CreateScriptPromptTemplateDto): Promise<ScriptPromptTemplateResponseDto> {
    this.logger.log(`创建提示词模板: ${createDto.versionName}`);

    // 检查版本名称是否已存在
    const existingTemplate = await this.scriptPromptTemplateRepository.findOne({
      where: { versionName: createDto.versionName }
    });

    if (existingTemplate) {
      throw new ConflictException(`版本名称 "${createDto.versionName}" 已存在`);
    }

    // 如果设置为正式版本，需要先将其他正式版本设为非正式
    if (createDto.isOfficial) {
      await this.scriptPromptTemplateRepository.update(
        { isOfficial: 1 },
        { isOfficial: 0 }
      );
      this.logger.log('已将其他版本设为非正式版本');
    }

    // 创建新模板
    const template = this.scriptPromptTemplateRepository.create({
      versionName: createDto.versionName,
      mainPrompt: createDto.mainPrompt,
      stylePrompt: createDto.stylePrompt || '',
      isOfficial: createDto.isOfficial ? 1 : 0,
    });

    const savedTemplate = await this.scriptPromptTemplateRepository.save(template);
    this.logger.log(`提示词模板创建成功，ID: ${savedTemplate.id}`);

    return this.mapToResponseDto(savedTemplate);
  }

  /**
   * 获取所有模板列表（用于下拉框）
   */
  async findAll(): Promise<ScriptPromptTemplateListItemDto[]> {
    this.logger.log('获取提示词模板列表');

    const templates = await this.scriptPromptTemplateRepository.find({
      select: ['id', 'versionName', 'isOfficial', 'createTime'],
      order: { createTime: 'DESC' }
    });

    return templates.map(template => ({
      id: template.id,
      versionName: template.versionName,
      isOfficial: template.isOfficial === 1,
      createTime: template.createTime,
    }));
  }

  /**
   * 根据ID获取模板详情
   */
  async findOne(id: number): Promise<ScriptPromptTemplateResponseDto> {
    this.logger.log(`获取提示词模板详情，ID: ${id}`);

    const template = await this.scriptPromptTemplateRepository.findOne({
      where: { id }
    });

    if (!template) {
      throw new NotFoundException(`ID为 ${id} 的模板不存在`);
    }

    return this.mapToResponseDto(template);
  }

  /**
   * 获取正式版本的提示词（供Dify调用）
   */
  async getOfficialPrompt(): Promise<DifyPromptResponseDto> {
    this.logger.log('获取正式版本提示词');

    const officialTemplate = await this.scriptPromptTemplateRepository.findOne({
      where: { isOfficial: 1 }
    });

    if (!officialTemplate) {
      // 如果没有正式版本，返回默认值
      this.logger.warn('未找到正式版本，返回默认提示词');
      return {
        mainPrompt: '请生成专业的随访话术',
        stylePrompt: '语气要温和亲切',
        versionName: '默认版本'
      };
    }

    return {
      mainPrompt: officialTemplate.mainPrompt,
      stylePrompt: officialTemplate.stylePrompt || '',
      versionName: officialTemplate.versionName
    };
  }

  /**
   * 更新提示词模板
   */
  async update(id: number, updateDto: UpdateScriptPromptTemplateDto): Promise<ScriptPromptTemplateResponseDto> {
    this.logger.log(`更新提示词模板，ID: ${id}`);

    const template = await this.scriptPromptTemplateRepository.findOne({
      where: { id }
    });

    if (!template) {
      throw new NotFoundException(`ID为 ${id} 的模板不存在`);
    }

    // 如果更新版本名称，检查是否与其他模板重复
    if (updateDto.versionName && updateDto.versionName !== template.versionName) {
      const existingTemplate = await this.scriptPromptTemplateRepository.findOne({
        where: { versionName: updateDto.versionName }
      });

      if (existingTemplate) {
        throw new ConflictException(`版本名称 \"${updateDto.versionName}\" 已存在`);
      }
    }

    // 如果设置为正式版本，需要先将其他正式版本设为非正式
    if (updateDto.isOfficial) {
      await this.scriptPromptTemplateRepository.update(
        { isOfficial: 1 },
        { isOfficial: 0 }
      );
      this.logger.log('已将其他版本设为非正式版本');
    }

    // 更新模板
    const updateData: Partial<ScriptPromptTemplate> = {
      mainPrompt: updateDto.mainPrompt,
      stylePrompt: updateDto.stylePrompt || '',
      isOfficial: updateDto.isOfficial ? 1 : 0,
    };

    if (updateDto.versionName) {
      updateData.versionName = updateDto.versionName;
    }

    await this.scriptPromptTemplateRepository.update({ id }, updateData);

    const updatedTemplate = await this.scriptPromptTemplateRepository.findOne({
      where: { id }
    });

    this.logger.log(`提示词模板更新成功，ID: ${id}`);
    return this.mapToResponseDto(updatedTemplate!);
  }

  /**
   * 设置指定版本为正式版本
   */
  async setOfficial(id: number): Promise<void> {
    this.logger.log(`设置版本为正式版本，ID: ${id}`);

    const template = await this.scriptPromptTemplateRepository.findOne({
      where: { id }
    });

    if (!template) {
      throw new NotFoundException(`ID为 ${id} 的模板不存在`);
    }

    // 先将所有版本设为非正式
    await this.scriptPromptTemplateRepository.update(
      { isOfficial: 1 },
      { isOfficial: 0 }
    );

    // 设置指定版本为正式
    await this.scriptPromptTemplateRepository.update(
      { id },
      { isOfficial: 1 }
    );

    this.logger.log(`版本 "${template.versionName}" 已设为正式版本`);
  }

  /**
   * 删除模板
   */
  async remove(id: number): Promise<void> {
    this.logger.log(`删除提示词模板，ID: ${id}`);

    const template = await this.scriptPromptTemplateRepository.findOne({
      where: { id }
    });

    if (!template) {
      throw new NotFoundException(`ID为 ${id} 的模板不存在`);
    }

    await this.scriptPromptTemplateRepository.delete(id);
    this.logger.log(`模板 "${template.versionName}" 删除成功`);
  }

  /**
   * 校验是否可以取消正式版
   */
  async validateCancelOfficial(versionId: number): Promise<{ canCancel: boolean; message?: string }> {
    this.logger.log(`校验是否可以取消正式版，版本ID: ${versionId}`);

    // 查询数据库中当前的正式版本
    const officialTemplate = await this.scriptPromptTemplateRepository.findOne({
      where: { isOfficial: 1 }
    });

    // 如果没有正式版本，也不允许取消（系统必须保留至少一个正式版）
    if (!officialTemplate) {
      return {
        canCancel: false,
        message: '必须保留至少一个正式版本，请先设置其他版本为正式版后再取消当前版本'
      };
    }

    // 判断要取消的版本是否就是当前的正式版
    if (officialTemplate.id === versionId) {
      return {
        canCancel: false,
        message: '必须保留至少一个正式版本，请先设置其他版本为正式版后再取消当前版本'
      };
    }

    // 不是正式版，可以取消
    return { canCancel: true };
  }

  /**
   * 将实体转换为响应DTO
   */
  private mapToResponseDto(template: ScriptPromptTemplate): ScriptPromptTemplateResponseDto {
    return {
      id: template.id,
      versionName: template.versionName,
      mainPrompt: template.mainPrompt,
      stylePrompt: template.stylePrompt || '',
      isOfficial: template.isOfficial === 1,
      createTime: template.createTime,
      updateTime: template.updateTime,
    };
  }
}
