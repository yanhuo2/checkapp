import { Variable, CalleeAttribute, TimeRange } from '../interfaces/tccc.interfaces';

/**
 * 创建 SDK 登录 Token 的请求 DTO
 */
export interface CreateTokenDto {
  userId: string;
}

/**
 * 创建自动外呼任务的请求 DTO
 */
export interface CreateAutoCalloutTaskDto {
  callees: string[];
  callers: string[];
  ivrId?: number;
  aiAgentId?: number;
  name?: string;
  description?: string;
  notBefore?: number;
  notAfter?: number;
  tries?: number;
  variables?: Variable[];
  uui?: string;
  calleeAttributes?: CalleeAttribute[];
  timeZone?: string;
  availableTime?: TimeRange[];
}
