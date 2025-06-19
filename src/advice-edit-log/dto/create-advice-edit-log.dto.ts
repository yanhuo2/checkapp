import { IsString, IsNotEmpty, IsNumber, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAdviceEditLogDto {
  @ApiProperty({
    description: '建议ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  adviceId: number;

  @ApiProperty({
    description: '建议内容',
    example: '建议增加运动量...',
  })
  @IsString()
  @IsNotEmpty()
  adviceText: string;

  @ApiProperty({
    description: '建议类型ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  adviceTypeId: number;

  @ApiProperty({
    description: '提交用户ID',
    example: 1,
  })
  @IsNumber()
  submitUserId: number;

  @ApiProperty({
    description: '是否AI生成',
    example: false,
  })
  @IsBoolean()
  isAiGenerated: boolean;
}
