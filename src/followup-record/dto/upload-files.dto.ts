import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty } from 'class-validator';

export class UploadFilesDto {
  @ApiProperty({
    description: '随访记录ID',
    example: 123,
  })
  @IsNumber()
  @IsNotEmpty()
  recordId: number;
}
