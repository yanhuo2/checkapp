import { IsOptional, IsIn, IsNumber } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 查询AI话术配置DTO
 */
export class QueryAiScriptConfigDto {
  @ApiProperty({ 
    description: '配置类型', 
    enum: ['global', 'followup_type'],
    required: false
  })
  @IsOptional()
  @IsIn(['global', 'followup_type'])
  configType?: string;

  @ApiProperty({ 
    description: '随访类型ID', 
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  followupTypeId?: number;
}
