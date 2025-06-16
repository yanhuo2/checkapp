import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateOrderCustomPromptDto {
  @ApiProperty({ description: '订单ID' })
  @IsNumber()
  @IsNotEmpty()
  orderId: number;

  @ApiProperty({ description: '补充提示词' })
  @IsString()
  @IsNotEmpty()
  customPrompt: string;
}

export class UpdateOrderCustomPromptDto {
  @ApiProperty({ description: '补充提示词' })
  @IsString()
  @IsNotEmpty()
  customPrompt: string;
}
