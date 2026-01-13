import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { FollowupTaskDict } from "../../followup-task-dict/entities/followup-task-dict.entity";

import { FollowupTaskSource } from "./followup-task-source.entity";

@Entity("Followup_Task")
export class FollowupTask {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ name: "dict_id", comment: "关联随访任务字典表的ID" })
  dict_id: number;

  @ManyToOne(() => FollowupTaskDict)
  @JoinColumn({ name: "dict_id" })
  dict: FollowupTaskDict;

  @OneToMany(() => FollowupTaskSource, (source) => source.task)
  sources: FollowupTaskSource[];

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
  @Column({
    name: "contact_method",
    comment: '联系方式，如"phone"、"wechat"、"sms"',
  })
  contact_method: string;
  @Column({ name: "notes", comment: "备注信息" })
  notes: string;
  @Column({ name: "weight_score", comment: "任务权重分值(从字典表继承)" })
  weight_score: number;
  @Column({ name: "order_id", comment: "订单ID" })
  order_id: number;
  @Column({ name: "create_time", comment: "创建时间" })
  create_time: Date;
  @Column({ name: "update_time", comment: "更新时间" })
  update_time: Date;
  @Column({ name: "startDateTime", comment: "任务起始时间" })
  startDateTime: Date;
  @Column({ name: "endDateTime", comment: "任务截至时间" })
  endDateTime: Date;
  @Column({ name: "group_id", comment: "院区ID" })
  group_id: number;
  @Column({ name: "filter_json", comment: "筛选条件", nullable: true })
  filter_json?: string;

  @Column({
    name: "tags",
    type: "json",
    comment: "任务标签数组",
    nullable: true,
  })
  tags?: string[];

  @Column({ name: "last_auditor_id", comment: "最后审批人ID", nullable: true })
  last_auditor_id?: number;

  @Column({
    name: "last_auditor_name",
    comment: "最后审批人姓名",
    nullable: true,
  })
  last_auditor_name?: string;

  @Column({ name: "last_audit_time", comment: "最后审核时间", nullable: true })
  last_audit_time?: Date;

  @Column({
    name: "last_audit_approved",
    comment: "最后审核是否通过",
    nullable: true,
  })
  last_audit_approved?: boolean;

  // 虚拟字段，用于存储从连表查询获取的随访记录信息
  staff_name?: string;
  followup_type_name?: string;
  last_call_time?: Date;
  latest_call_duration?: number;
  latest_contact_result?: string;
  latest_customer_cooperation?: number;
  customer?: any;
}
