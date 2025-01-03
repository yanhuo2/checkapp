import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsOptional()
  groupId?: number;

  @IsOptional()
  campusId?: number;

  @IsOptional()
  departmentId?: number;

  @IsOptional()
  positionId?: number;

  @IsOptional()
  enable?: boolean;
}
