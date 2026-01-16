import { IsNumber, IsString, IsBoolean, IsOptional } from "class-validator";

/**
 * 创建话术审核记录DTO
 */
export class CreateScriptAuditDto {
  @IsNumber()
  scriptId: number;

  @IsNumber()
  @IsOptional()
  followupTaskId?: number;

  @IsNumber()
  auditorId: number;

  @IsString()
  auditorName: string;

  @IsBoolean()
  isApproved: boolean;

  @IsString()
  @IsOptional()
  auditComments?: string;
}
