import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 通话记录实体
 * 对应数据库表 Tel_Record
 */
@Entity('Tel_Record')
export class TelRecord {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ name: 'request_id', comment: '请求ID' })
  requestId: string;

  @Column({ name: 'caller', nullable: true, comment: '主叫号码' })
  caller: string;

  @Column({ name: 'callee', nullable: true, comment: '被叫号码' })
  callee: string;

  @Column({ name: 'time', type: 'bigint', nullable: true, comment: '通话时间戳' })
  time: number;

  @Column({ name: 'direction', type: 'tinyint', nullable: true, comment: '通话方向' })
  direction: number;

  @Column({ name: 'call_type', type: 'tinyint', nullable: true, comment: '通话类型' })
  callType: number;

  @Column({ name: 'duration', nullable: true, comment: '通话时长' })
  duration: number;

  @Column({ name: 'record_url', nullable: true, comment: '录音URL' })
  recordUrl: string;

  @Column({ name: 'record_id', nullable: true, comment: '录音ID' })
  recordId: string;

  @Column({ name: 'seat_user', type: 'json', nullable: true, comment: '座席用户信息' })
  seatUser: any;

  @Column({ name: 'end_status', nullable: true, comment: '结束状态' })
  endStatus: number;

  @Column({ name: 'end_status_string', nullable: true, comment: '结束状态描述' })
  endStatusString: string;

  @Column({ name: 'skill_group', nullable: true, comment: '技能组' })
  skillGroup: string;

  @Column({ name: 'skill_group_id', type: 'bigint', nullable: true, comment: '技能组ID' })
  skillGroupId: number;

  @Column({ name: 'caller_location', nullable: true, comment: '主叫位置' })
  callerLocation: string;

  @Column({ name: 'ring_timestamp', type: 'bigint', nullable: true, comment: '振铃时间戳' })
  ringTimestamp: number;

  @Column({ name: 'accept_timestamp', type: 'bigint', nullable: true, comment: '接听时间戳' })
  acceptTimestamp: number;

  @Column({ name: 'ended_timestamp', type: 'bigint', nullable: true, comment: '结束时间戳' })
  endedTimestamp: number;

  @Column({ name: 'start_timestamp', type: 'bigint', nullable: true, comment: '开始时间戳' })
  startTimestamp: number;

  @Column({ name: 'queued_timestamp', type: 'bigint', nullable: true, comment: '排队时间戳' })
  queuedTimestamp: number;

  @Column({ name: 'hung_up_side', nullable: true, comment: '挂机方' })
  hungUpSide: string;

  @Column({ name: 'serve_participants', type: 'json', nullable: true, comment: '服务参与者' })
  serveParticipants: any;

  @Column({ name: 'session_id', nullable: true, comment: '会话ID' })
  sessionId: string;

  @Column({ name: 'queued_skill_group_id', type: 'bigint', nullable: true, comment: '排队技能组ID' })
  queuedSkillGroupId: number;

  @Column({ name: 'protected_caller', nullable: true, comment: '保护主叫' })
  protectedCaller: string;

  @Column({ name: 'protected_callee', nullable: true, comment: '保护被叫' })
  protectedCallee: string;

  @Column({ name: 'uui_deprecated', nullable: true, comment: '已废弃UUI' })
  uuiDeprecated: string;

  @Column({ name: 'uui', nullable: true, comment: 'UUI' })
  uui: string;

  @Column({ name: 'asr_url', nullable: true, comment: 'ASR URL' })
  asrUrl: string;

  @Column({ name: 'asr_status', nullable: true, comment: 'ASR状态' })
  asrStatus: string;

  @Column({ name: 'custom_record_url', nullable: true, comment: '自定义录音URL' })
  customRecordUrl: string;

  @Column({ name: 'remark', nullable: true, comment: '备注' })
  remark: string;

  @Column({ name: 'queued_skill_group_name', nullable: true, comment: '排队技能组名称' })
  queuedSkillGroupName: string;

  @Column({ name: 'voicemail_record_url', type: 'json', nullable: true, comment: '语音邮件录音URL' })
  voicemailRecordUrl: any;

  @Column({ name: 'voicemail_asr_url', type: 'json', nullable: true, comment: '语音邮件ASR URL' })
  voicemailAsrUrl: any;

  @Column({ name: 'local_record_url', nullable: true, comment: '本地录音URL' })
  localRecordUrl: string;

  @Column({ name: 'transcription', type: 'longtext', nullable: true, comment: '录音转文字内容' })
  transcription: string;

  @Column({ name: 'transcription_date', type: 'datetime', nullable: true, comment: '转文字时间' })
  transcriptionDate: Date;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;
}
