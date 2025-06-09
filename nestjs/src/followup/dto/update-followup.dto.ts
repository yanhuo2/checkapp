import { IsOptional, IsNumber, IsString, IsDateString } from 'class-validator';

export class UpdateFollowupDto {
  @IsOptional()
  @IsNumber()
  dictId?: number;

  @IsOptional()
  @IsString()
  followupRole?: string;

  @IsOptional()
  @IsDateString()
  followupDate?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsDateString()
  nextFollowupDate?: string;

  @IsOptional()
  @IsNumber()
  statusDictId?: number;

  @IsOptional()
  @IsString()
  operatorBy?: string;
} 