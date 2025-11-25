import { ApiProperty } from '@nestjs/swagger';

export class ScriptPromptTemplateResponseDto {
  @ApiProperty({ description: 'ID' })
  id: number;

  @ApiProperty({ description: '版本名称' })
  versionName: string;

  @ApiProperty({ description: '主提示词' })
  mainPrompt: string;

  @ApiProperty({ description: '样式提示词' })
  stylePrompt: string;

  @ApiProperty({ description: '是否为正式版本' })
  isOfficial: boolean;

  @ApiProperty({ description: '创建时间' })
  createTime: Date;

  @ApiProperty({ description: '更新时间' })
  updateTime: Date;
}

export class ScriptPromptTemplateListItemDto {
  @ApiProperty({ description: 'ID' })
  id: number;

  @ApiProperty({ description: '版本名称' })
  versionName: string;

  @ApiProperty({ description: '是否为正式版本' })
  isOfficial: boolean;

  @ApiProperty({ description: '创建时间' })
  createTime: Date;
}

export class DifyPromptResponseDto {
  @ApiProperty({ description: '主提示词' })
  mainPrompt: string;

  @ApiProperty({ description: '样式提示词' })
  stylePrompt: string;

  @ApiProperty({ description: '版本名称' })
  versionName: string;
}
