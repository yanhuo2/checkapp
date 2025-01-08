import { ApiProperty } from '@nestjs/swagger';

export class UpdateAdviceDto {
  @ApiProperty({ 
    description: '建议ID',
    type: 'string',
    example: '1'
  })
  adviceId: string;

  @ApiProperty({ description: '建议内容' })
  adviceText: string;
} 