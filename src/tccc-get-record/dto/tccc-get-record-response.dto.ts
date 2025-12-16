export interface TranscriptionDatabaseResult {
  databaseName: string;
  success: boolean;
  recordId: string;
  transcriptionUrl: string;
  transcriptionLength: number;
}

export interface TranscriptionResult {
  sessionId: string;
  success: boolean;
  databases: TranscriptionDatabaseResult[];
}

export interface TranscriptionSummary {
  total: number;
  success: number;
  failed: number;
  duration: number;
}

export interface TcccGetRecordResponse {
  success: boolean;
  code: number;
  msg: string;
  data: {
    requestId: string;
    summary: TranscriptionSummary;
    results: TranscriptionResult[];
  };
}
