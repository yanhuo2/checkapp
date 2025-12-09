/**
 * 录音响应 DTO
 */
export class RecordingResponseDto {
  /** 录音ID */
  recordingId: string;

  /** 音频URL（优先使用本地录音，其次使用远程录音） */
  audioUrl: string;

  /** 通话时长（秒） */
  duration: number;

  /** 客户姓名 */
  customerName: string;

  /** 通话时间 */
  callTime: Date;

  /** 通话方向 */
  direction: number;

  /** 主叫号码 */
  caller: string;

  /** 被叫号码 */
  callee: string;

  /** 录音转文字内容 */
  transcription?: string;

  /** 转文字时间 */
  transcriptionDate?: Date;

  /** 远程录音URL（Tel_Record.record_url） */
  remoteAudioUrl?: string;

  /** 本地录音URL（Tel_Record.local_record_url） */
  localAudioUrl?: string;

  /** 通话接听时间戳（秒），来源 Tel_Record.accept_timestamp */
  acceptTimestamp?: number;
}
