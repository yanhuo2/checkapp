import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("Tel_Record")
export class TelRecord {
  @PrimaryGeneratedColumn({ type: "bigint", unsigned: true, comment: "主键" })
  id: number;

  @Column({ length: 128, comment: "唯一请求ID，用于定位问题" })
  request_id: string;

  @Column({ length: 32, nullable: true, comment: "主叫号码" })
  caller: string;

  @Column({ length: 32, nullable: true, comment: "被叫号码" })
  callee: string;

  @Column({ type: "bigint", nullable: true, comment: "呼叫发起时间戳（Unix）" })
  time: number;

  @Column({
    type: "tinyint",
    nullable: true,
    comment: "呼入呼出方向：0呼入 1呼出",
  })
  direction: number;

  @Column({
    type: "tinyint",
    nullable: true,
    comment: "通话类型：1呼出 2呼入 3音频呼入 5预测式外呼 6内线呼叫",
  })
  call_type: number;

  @Column({ type: "int", nullable: true, comment: "通话时长（秒）" })
  duration: number;

  @Column({ length: 1024, nullable: true, comment: "录音信息URL" })
  record_url: string;

  @Column({ length: 128, nullable: true, comment: "录音ID" })
  record_id: string;

  @Column({
    type: "json",
    nullable: true,
    comment: "座席信息（SeatUserInfo，原样JSON）",
  })
  seat_user: Record<string, any>;

  @Column({ type: "int", nullable: true, comment: "结束状态代码" })
  end_status: number;

  @Column({ length: 64, nullable: true, comment: "结束状态字符串" })
  end_status_string: string;

  @Column({ length: 128, nullable: true, comment: "技能组名称" })
  skill_group: string;

  @Column({ type: "bigint", nullable: true, comment: "技能组ID" })
  skill_group_id: number;

  @Column({ length: 128, nullable: true, comment: "主叫归属地" })
  caller_location: string;

  @Column({ type: "bigint", nullable: true, comment: "振铃时间戳（Unix秒）" })
  ring_timestamp: number;

  @Column({ type: "bigint", nullable: true, comment: "接听时间戳（Unix秒）" })
  accept_timestamp: number;

  @Column({ type: "bigint", nullable: true, comment: "结束时间戳（Unix秒）" })
  ended_timestamp: number;

  @Column({
    type: "bigint",
    nullable: true,
    comment: "会话开始时间戳（Unix秒）",
  })
  start_timestamp: number;

  @Column({
    type: "bigint",
    nullable: true,
    comment: "进入排队时间戳（Unix秒）",
  })
  queued_timestamp: number;

  @Column({ length: 16, nullable: true, comment: "挂机方：seat/user/system" })
  hung_up_side: string;

  @Column({
    type: "json",
    nullable: true,
    comment: "服务参与者列表（原样JSON）",
  })
  serve_participants: Record<string, any>[];

  @Column({ length: 128, nullable: true, comment: "会话ID" })
  session_id: string;

  @Column({ type: "bigint", nullable: true, comment: "排队技能组ID" })
  queued_skill_group_id: number;

  @Column({
    length: 64,
    nullable: true,
    comment: "主叫号码保护ID（开启号码保护时有效）",
  })
  protected_caller: string;

  @Column({
    length: 64,
    nullable: true,
    comment: "被叫号码保护ID（开启号码保护时有效）",
  })
  protected_callee: string;

  @Column({ length: 512, nullable: true, comment: "Uui（废弃字段，保留存档）" })
  uui_deprecated: string;

  @Column({ length: 512, nullable: true, comment: "UUI（客户自定义数据）" })
  uui: string;

  @Column({ length: 1024, nullable: true, comment: "录音ASR文本信息地址" })
  asr_url: string;

  @Column({
    length: 16,
    nullable: true,
    comment: "ASR状态：Complete/Processing/NotExists",
  })
  asr_status: string;

  @Column({ length: 1024, nullable: true, comment: "录音转存第三方COS地址" })
  custom_record_url: string;

  @Column({ length: 512, nullable: true, comment: "备注" })
  remark: string;

  @Column({ length: 128, nullable: true, comment: "排队技能组名称" })
  queued_skill_group_name: string;

  @Column({
    type: "json",
    nullable: true,
    comment: "通话中语音留言录音URL数组",
  })
  voicemail_record_url: string[];

  @Column({
    type: "json",
    nullable: true,
    comment: "通话中语音留言ASR文本信息地址数组",
  })
  voicemail_asr_url: string[];

  @CreateDateColumn({ comment: "创建时间" })
  created_at: Date;

  @UpdateDateColumn({ comment: "更新时间" })
  updated_at: Date;

  @Column({ length: 1024, nullable: true, comment: "录音信息URL" })
  local_record_url: string;

  @Column({ name: 'transcription', type: 'text', nullable: true, comment: '转录文本' })
  transcription: string;

  @Column({ name: 'transcription_date', type: 'datetime', nullable: true, comment: '转录时间' })
  transcription_date: Date;
}
