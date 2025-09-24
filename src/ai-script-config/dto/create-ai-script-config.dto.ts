import { IsNotEmpty, IsIn, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建AI话术配置DTO
 */
export class CreateAiScriptConfigDto {
  @ApiProperty({ 
    description: '配置类型', 
    enum: ['global', 'followup_type'] 
  })
  @IsNotEmpty()
  @IsIn(['global', 'followup_type'])
  configType: string;

  @ApiProperty({ 
    description: '随访类型ID，当configType为followup_type时必填',
    required: false
  })
  @IsOptional()
  @IsNumber()
  followupTypeId?: number;

  @ApiProperty({ 
    description: '是否启用：0=禁用，1=启用',
    enum: [0, 1]
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  isEnabled: number;
}
