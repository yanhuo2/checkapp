import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto';

/**
 * 更新随访快捷选项分类DTO
 */
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

