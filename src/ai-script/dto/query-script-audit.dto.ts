import { IsNumber, IsOptional } from "class-validator";

/**
 * 查询话术审核记录DTO
 */
export class QueryScriptAuditDto {
  @IsNumber()
  @IsOptional()
  scriptId?: number;

  @IsNumber()
  @IsOptional()
  followupTaskId?: number;

  @IsNumber()
  @IsOptional()
  auditorId?: number;
}
