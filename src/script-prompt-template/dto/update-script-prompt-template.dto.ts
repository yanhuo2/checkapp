import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateScriptPromptTemplateDto {
  @ApiProperty({ description: '版本名称', example: 'v1.0.0', required: false })
  @IsString()
  @IsOptional()
  versionName?: string;

  @ApiProperty({ description: '主提示词（话术提示词）', example: '请生成专业的随访话术' })
  @IsString()
  @IsNotEmpty()
  mainPrompt: string;

  @ApiProperty({ description: '样式提示词', example: '语气要温和亲切', required: false })
  @IsString()
  @IsOptional()
  stylePrompt?: string;

  @ApiProperty({ description: '是否设置为正式版本', example: false, required: false })
  @IsBoolean()
  @IsOptional()
  isOfficial?: boolean;
}
