import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAdviceTypeDto {
  @ApiProperty({
    description: '建议类型名称',
    example: '运动建议',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}
