import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

/**
 * 保存话术请求DTO
 */
export class SaveScriptDto {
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

  @IsString()
  @IsNotEmpty()
  generatedScript: string;

  @IsString()
  @IsOptional()
  aiInterfaceResponse?: string;
}
