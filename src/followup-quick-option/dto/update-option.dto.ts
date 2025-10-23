import { PartialType } from '@nestjs/swagger';
import { CreateOptionDto } from './create-option.dto';

/**
 * 更新随访快捷选项DTO
 */
export class UpdateOptionDto extends PartialType(CreateOptionDto) {}

