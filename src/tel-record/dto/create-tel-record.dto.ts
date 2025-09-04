import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsObject,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateTelRecordDto {
  @ApiProperty({ description: "唯一请求ID" })
  @IsString()
  request_id: string;

  @ApiProperty({ description: "主叫号码", required: false })
  @IsOptional()
  @IsString()
  caller?: string;

  @ApiProperty({ description: "被叫号码", required: false })
  @IsOptional()
  @IsString()
  callee?: string;

  @ApiProperty({ description: "呼叫发起时间戳（Unix）", required: false })
  @IsOptional()
  @IsNumber()
  time?: number;

  @ApiProperty({ description: "呼入呼出方向：0呼入 1呼出", required: false })
  @IsOptional()
  @IsNumber()
  direction?: number;

  @ApiProperty({
    description: "通话类型：1呼出 2呼入 3音频呼入 5预测式外呼 6内线呼叫",
    required: false,
  })
  @IsOptional()
  @IsNumber()
  call_type?: number;

  @ApiProperty({ description: "通话时长（秒）", required: false })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiProperty({ description: "录音信息URL", required: false })
  @IsOptional()
  @IsString()
  record_url?: string;

  @ApiProperty({ description: "录音ID", required: false })
  @IsOptional()
  @IsString()
  record_id?: string;

  @ApiProperty({ description: "座席信息", required: false })
  @IsOptional()
  @IsObject()
  seat_user?: Record<string, any>;

  @ApiProperty({ description: "结束状态代码", required: false })
  @IsOptional()
  @IsNumber()
  end_status?: number;

  @ApiProperty({ description: "结束状态字符串", required: false })
  @IsOptional()
  @IsString()
  end_status_string?: string;

  @ApiProperty({ description: "技能组名称", required: false })
  @IsOptional()
  @IsString()
  skill_group?: string;

  @ApiProperty({ description: "技能组ID", required: false })
  @IsOptional()
  @IsNumber()
  skill_group_id?: number;

  @ApiProperty({ description: "主叫归属地", required: false })
  @IsOptional()
  @IsString()
  caller_location?: string;

  @ApiProperty({ description: "振铃时间戳（Unix秒）", required: false })
  @IsOptional()
  @IsNumber()
  ring_timestamp?: number;

  @ApiProperty({ description: "接听时间戳（Unix秒）", required: false })
  @IsOptional()
  @IsNumber()
  accept_timestamp?: number;

  @ApiProperty({ description: "结束时间戳（Unix秒）", required: false })
  @IsOptional()
  @IsNumber()
  ended_timestamp?: number;

  @ApiProperty({ description: "会话开始时间戳（Unix秒）", required: false })
  @IsOptional()
  @IsNumber()
  start_timestamp?: number;

  @ApiProperty({ description: "进入排队时间戳（Unix秒）", required: false })
  @IsOptional()
  @IsNumber()
  queued_timestamp?: number;

  @ApiProperty({ description: "挂机方：seat/user/system", required: false })
  @IsOptional()
  @IsString()
  hung_up_side?: string;

  @ApiProperty({ description: "服务参与者列表", required: false })
  @IsOptional()
  @IsArray()
  serve_participants?: Record<string, any>[];

  @ApiProperty({ description: "会话ID", required: false })
  @IsOptional()
  @IsString()
  session_id?: string;

  @ApiProperty({ description: "排队技能组ID", required: false })
  @IsOptional()
  @IsNumber()
  queued_skill_group_id?: number;

  @ApiProperty({ description: "主叫号码保护ID", required: false })
  @IsOptional()
  @IsString()
  protected_caller?: string;

  @ApiProperty({ description: "被叫号码保护ID", required: false })
  @IsOptional()
  @IsString()
  protected_callee?: string;

  @ApiProperty({ description: "UUI（客户自定义数据）", required: false })
  @IsOptional()
  @IsString()
  uui?: string;

  @ApiProperty({ description: "录音ASR文本信息地址", required: false })
  @IsOptional()
  @IsString()
  asr_url?: string;

  @ApiProperty({ description: "ASR状态", required: false })
  @IsOptional()
  @IsString()
  asr_status?: string;

  @ApiProperty({ description: "录音转存第三方COS地址", required: false })
  @IsOptional()
  @IsString()
  custom_record_url?: string;

  @ApiProperty({ description: "备注", required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ description: "排队技能组名称", required: false })
  @IsOptional()
  @IsString()
  queued_skill_group_name?: string;

  @ApiProperty({ description: "通话中语音留言录音URL数组", required: false })
  @IsOptional()
  @IsArray()
  voicemail_record_url?: string[];

  @ApiProperty({
    description: "通话中语音留言ASR文本信息地址数组",
    required: false,
  })
  @IsOptional()
  @IsArray()
  voicemail_asr_url?: string[];

  @ApiProperty({ description: "本地录音信息URL", required: false })
  @IsOptional()
  @IsString()
  local_record_url?: string;
}
