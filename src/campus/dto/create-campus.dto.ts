import { IsString, IsNotEmpty, MaxLength, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCampusDto {
  @ApiProperty({
    description: 'The name of the campus',
    example: '南昌院区',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'The ID of the group this campus belongs to',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  groupId: number;
}
