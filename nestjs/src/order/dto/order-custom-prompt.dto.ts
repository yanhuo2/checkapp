import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateOrderCustomPromptDto {
  @ApiProperty({ description: '订单ID' })
  @IsString()
  @IsNotEmpty()
  orderId: string;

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
