import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsNumber,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AdviceType } from '../../advice-type/entities/advice-type.entity';

export class CreateAdviceModuleDto {
  @ApiProperty({
    description: '建议模块名称',
    example: 'BMI 管理',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: '建议类型列表',
    type: [AdviceType],
    required: false,
  })
  @IsArray()
  @IsOptional()
  adviceTypes?: AdviceType[];
}
