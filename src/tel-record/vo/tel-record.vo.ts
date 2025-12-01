import { ApiProperty } from "@nestjs/swagger";

export class TelRecordVo {
  @ApiProperty({ description: "主键" })
  id: number;

  @ApiProperty({ description: "唯一请求ID" })
  request_id: string;

  @ApiProperty({ description: "主叫号码", required: false })
  caller?: string;

  @ApiProperty({ description: "被叫号码", required: false })
  callee?: string;

  @ApiProperty({ description: "呼叫发起时间戳（Unix）", required: false })
  time?: number;

  @ApiProperty({ description: "呼入呼出方向：0呼入 1呼出", required: false })
  direction?: number;

  @ApiProperty({
    description: "通话类型：1呼出 2呼入 3音频呼入 5预测式外呼 6内线呼叫",
    required: false,
  })
  call_type?: number;

  @ApiProperty({ description: "通话时长（秒）", required: false })
  duration?: number;

  @ApiProperty({ description: "录音信息URL", required: false })
  record_url?: string;

  @ApiProperty({ description: "录音ID", required: false })
  record_id?: string;

  @ApiProperty({ description: "座席信息", required: false })
  seat_user?: Record<string, any>;

  @ApiProperty({ description: "结束状态代码", required: false })
  end_status?: number;

  @ApiProperty({ description: "结束状态字符串", required: false })
  end_status_string?: string;

  @ApiProperty({ description: "结束状态中文描述", required: false })
  end_status_string_zh?: string;

  @ApiProperty({ description: "技能组名称", required: false })
  skill_group?: string;

  @ApiProperty({ description: "技能组ID", required: false })
  skill_group_id?: number;

  @ApiProperty({ description: "主叫归属地", required: false })
  caller_location?: string;

  @ApiProperty({ description: "振铃时间戳（Unix秒）", required: false })
  ring_timestamp?: number;

  @ApiProperty({ description: "接听时间戳（Unix秒）", required: false })
  accept_timestamp?: number;

  @ApiProperty({ description: "结束时间戳（Unix秒）", required: false })
  ended_timestamp?: number;

  @ApiProperty({ description: "会话开始时间戳（Unix秒）", required: false })
  start_timestamp?: number;

  @ApiProperty({ description: "进入排队时间戳（Unix秒）", required: false })
  queued_timestamp?: number;

  @ApiProperty({ description: "挂机方：seat/user/system", required: false })
  hung_up_side?: string;

  @ApiProperty({ description: "服务参与者列表", required: false })
  serve_participants?: Record<string, any>[];

  @ApiProperty({ description: "会话ID", required: false })
  session_id?: string;

  @ApiProperty({ description: "排队技能组ID", required: false })
  queued_skill_group_id?: number;

  @ApiProperty({ description: "主叫号码保护ID", required: false })
  protected_caller?: string;

  @ApiProperty({ description: "被叫号码保护ID", required: false })
  protected_callee?: string;

  @ApiProperty({ description: "UUI（客户自定义数据）", required: false })
  uui?: string;

  @ApiProperty({ description: "录音ASR文本信息地址", required: false })
  asr_url?: string;

  @ApiProperty({ description: "ASR状态", required: false })
  asr_status?: string;

  @ApiProperty({ description: "录音转存第三方COS地址", required: false })
  custom_record_url?: string;

  @ApiProperty({ description: "备注", required: false })
  remark?: string;

  @ApiProperty({ description: "排队技能组名称", required: false })
  queued_skill_group_name?: string;

  @ApiProperty({ description: "通话中语音留言录音URL数组", required: false })
  voicemail_record_url?: string[];

  @ApiProperty({
    description: "通话中语音留言ASR文本信息地址数组",
    required: false,
  })
  voicemail_asr_url?: string[];

  @ApiProperty({ description: "创建时间" })
  created_at: Date;

  @ApiProperty({ description: "更新时间" })
  updated_at: Date;

  @ApiProperty({ description: "本地录音信息URL", required: false })
  local_record_url?: string;

  @ApiProperty({ description: "转录文本", required: false })
  transcription?: string;

  @ApiProperty({ description: "转录时间", required: false })
  transcription_date?: Date;

  constructor(partial: Partial<TelRecordVo>) {
    Object.assign(this, partial);
  }
}
