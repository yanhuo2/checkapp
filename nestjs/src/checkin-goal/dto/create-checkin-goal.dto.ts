import { IsString, IsInt, Min } from 'class-validator';

export class CreateCheckinGoalDto {
  @IsString()
  phone: string;

  @IsInt()
  checkinTypeId: number;

  @IsInt()
  @Min(0)
  quantity: number;

  @IsInt()
  unitId: number;

  @IsInt()
  intervalId: number;
}