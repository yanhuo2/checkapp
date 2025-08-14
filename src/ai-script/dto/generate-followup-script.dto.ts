import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

/**
 * 生成随访话术的DTO
 */
export class GenerateFollowupScriptDto {
  @IsNotEmpty()
  @IsString()
  customerId: string;

  @IsNotEmpty()
  @IsString()
  followupType: string;

  @IsNotEmpty()
  @IsNumber()
  typeId: number;

  @IsNotEmpty()
  @IsString()
  scriptTone: string;

  @IsNotEmpty()
  @IsString()
  scriptLength: string;

  @IsNotEmpty()
  @IsString()
  keyContent: string;

  @IsOptional()
  @IsString()
  supplementaryRequirements?: string;

  @IsOptional()
  @IsString()
  fieldsInfo?: string;
}



