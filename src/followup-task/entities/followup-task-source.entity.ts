import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { FollowupTask } from "./followup-task.entity";

@Entity("Followup_Task_Source")
export class FollowupTaskSource {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "task_id", comment: "关联的主随访任务ID" })
  task_id: number;

  @ManyToOne(() => FollowupTask, (task) => task.sources, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "task_id" })
  task: FollowupTask;

  @Column({ name: "rule_id", comment: "触发的规则ID", nullable: true })
  rule_id: number;

  @Column({
    name: "trigger_type",
    comment: "触发类型: ORDER_SYNC, SCHEDULED等",
    nullable: true,
  })
  trigger_type: string;

  @Column({ name: "task_dict_code", comment: "该来源对应的任务类型编码" })
  task_dict_code: string;

  @Column({ name: "task_dict_name", comment: "该来源对应的任务类型名称" })
  task_dict_name: string;

  @Column({
    name: "description",
    comment: "来源描述或规则描述",
    type: "text",
    nullable: true,
  })
  description: string;

  @Column({ name: "create_time", comment: "记录创建时间" })
  create_time: Date;
}
