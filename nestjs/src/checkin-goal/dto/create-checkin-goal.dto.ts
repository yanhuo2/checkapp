import { IsString, IsInt, Min, IsBoolean, IsOptional } from 'class-validator';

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

  @IsString()
  @IsOptional()
  comparisonOperator?: string = '>=';

  @IsBoolean()
  @IsOptional()
  isQuantityRequired?: boolean = true;
}