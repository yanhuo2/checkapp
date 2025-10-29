/**
 * 腾讯云呼叫中心相关接口定义
 */

/**
 * 腾讯云呼叫中心配置接口
 */
export interface TcccConfig {
  sdkAppId: string;
  secretId: string;
  secretKey: string;
  region?: string;
}

/**
 * 创建 SDK 登录 Token 的响应接口
 */
export interface CreateSDKLoginTokenResponse {
  token: string;
  sdkUrl: string;
  sdkAppId: string;
  userId: string;
}

/**
 * 自定义变量接口
 */
export interface Variable {
  Key: string;
  Value: string;
}

/**
 * 被叫属性接口
 */
export interface CalleeAttribute {
  Callee: string;
  UUI?: string;
  Variables?: Variable[];
}

/**
 * 时间范围接口
 */
export interface TimeRange {
  StartTime: string;
  EndTime: string;
}

/**
 * 创建自动外呼任务请求参数接口
 */
export interface CreateAutoCalloutTaskRequest {
  SdkAppId: number;
  NotBefore: number;
  Callees: string[];
  Callers: string[];
  IvrId?: number;
  Name?: string;
  Description?: string;
  NotAfter?: number;
  Tries?: number;
  Variables?: Variable[];
  UUI?: string;
  CalleeAttributes?: CalleeAttribute[];
  TimeZone?: string;
  AvailableTime?: TimeRange[];
  AIAgentId?: number;
}

/**
 * 创建自动外呼任务响应接口
 */
export interface CreateAutoCalloutTaskResponse {
  TaskId: number;
  RequestId: string;
}

/**
 * 号码信息接口
 */
export interface NumberInfo {
  Number: string;
  State: number;
  CallOutSkillGroupIds: number[];
}

/**
 * 查询号码列表响应接口
 */
export interface DescribeNumbersResponse {
  TotalCount: number;
  Numbers: NumberInfo[];
  RequestId: string;
}

/**
 * 自动外呼任务被叫信息接口
 */
export interface AutoCalloutTaskCalleeInfo {
  Callee: string;
  State: number;
  Sessions: string[];
}

/**
 * 查询自动外呼任务详情请求参数接口
 */
export interface DescribeAutoCalloutTaskRequest {
  SdkAppId: number;
  TaskId: number;
}

/**
 * 查询自动外呼任务详情响应接口
 */
export interface DescribeAutoCalloutTaskResponse {
  Name: string;
  Description: string;
  NotBefore: number;
  NotAfter: number;
  Callers: string[];
  Callees: AutoCalloutTaskCalleeInfo[];
  IvrId?: number;
  AIAgentId?: number;
  State: number;
  RequestId: string;
}