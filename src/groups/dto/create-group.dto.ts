import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGroupDto {
  @ApiProperty({
    description: 'The name of the group',
    example: '汉吉健康',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}
