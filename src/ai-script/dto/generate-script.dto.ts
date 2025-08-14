import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

/**
 * 生成随访话术请求DTO
 */
export class GenerateScriptDto {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsString()
  @IsNotEmpty()
  followupType: string;

  @IsString()
  @IsNotEmpty()
  scriptTone: string;

  @IsString()
  @IsNotEmpty()
  scriptLength: string;

  @IsString()
  @IsNotEmpty()
  keyPoints: string;

  @IsString()
  @IsOptional()
  additionalRequirements?: string;
}
