import { IsNotEmpty, IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateAiScriptRecordDto {
  @IsNotEmpty()
  @IsNumber()
  customerId: number;

  @IsNotEmpty()
  @IsNumber()
  followupTypeId: number;

  @IsNotEmpty()
  @IsString()
  generatedContent: string;

  @IsOptional()
  @IsNumber()
  operatorId?: number;

  @IsOptional()
  @IsString()
  operatorName?: string;

  @IsOptional()
  @IsString()
  fieldsInfo?: string;
}
