import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("Followup_Task_New")
export class FollowupTaskNew {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ name: "dict_id", comment: "关联随访任务字典表的ID" })
  dict_id: number;
  @Column({ name: "customer_id", comment: "关联客户表的ID" })
  customer_id: number;
  @Column({ name: "staff_id", comment: "关联负责的客服人员ID" })
  staff_id: number;
  @Column({
    name: "status",
    comment:
      '任务状态，如"pending"(待处理)、"processing"(处理中)、"completed"(已完成)、"cancelled"(已取消)',
  })
  status: string;
  @Column({
    name: "priority",
    comment: '任务优先级，如"high"、"normal"、"low"',
  })
  priority: string;
  @Column({ name: "scheduled_time", comment: "预计下次拨打时间" })
  scheduled_time: Date;
  @Column({ name: "completed_time", comment: "上次拨打时间" })
  completed_time: Date;
  @Column({ name: "call_duration", comment: "通话时长(秒)" })
  call_duration: number;
  @Column({
    name: "result",
    comment: '任务处理结果，如"成功"、"拒绝"、"未接通"等',
  })
  result: string;
  @Column({
    name: "contact_method",
    comment: '联系方式，如"phone"、"wechat"、"sms"',
  })
  contact_method: string;
  @Column({ name: "next_followup_time", comment: "下次随访时间" })
  next_followup_time: Date;
  @Column({ name: "customer_rate", comment: "客户配合度(1-5星评分)" })
  customer_rate: number;
  @Column({ name: "has_recording", comment: "是否有录音，1-有，0-无" })
  has_recording: number;
  @Column({ name: "recording_id", comment: "录音文件ID" })
  recording_id: string;
  @Column({ name: "notes", comment: "备注信息" })
  notes: string;
  @Column({ name: "weight_score", comment: "任务权重分值(从字典表继承)" })
  weight_score: number;
  @Column({ name: "create_time", comment: "创建时间" })
  create_time: Date;
  @Column({ name: "update_time", comment: "更新时间" })
  update_time: Date;
  @Column({ name: "order_id", comment: "订单ID" })
  order_id: number;
  @Column({ name: "startDateTime", comment: "任务起始时间" })
  startDateTime: Date;
  @Column({ name: "endDateTime", comment: "任务截至时间" })
  endDateTime: Date;
  @Column({ name: "group_id", comment: "院区ID" })
  group_id: number;
}
