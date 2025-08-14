/**
 * AI话术模块类型定义
 */

export interface FollowupTypeResponse {
  id: number;
  typeName: string;
  typeCode: string;
  description?: string;
  isActive: boolean;
}

export interface CustomerScriptResponse {
  id: number;
  customerId: string;
  followupType: string;
  scriptTone: string;
  scriptLength: string;
  keyPoints: string;
  additionalRequirements?: string;
  generatedScript: string;
  aiInterfaceResponse?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GenerateScriptResponse {
  script: string;
}

export interface SaveScriptResponse {
  id: number;
  customerId: string;
  followupType: string;
  scriptTone: string;
  scriptLength: string;
  keyPoints: string;
  additionalRequirements?: string;
  generatedScript: string;
  aiInterfaceResponse?: string;
  createdAt: Date;
  updatedAt: Date;
}
