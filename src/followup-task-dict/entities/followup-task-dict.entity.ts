import { FollowupTaskRule } from "src/followup-task-rule/entities/followup-task-rule.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity("Followup_Task_Dict")
export class FollowupTaskDict {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    name: "category",
    type: "varchar",
    length: 50,
    comment: '任务类别，如"检前提醒"、"检后随访"等',
  })
  category: string;

  @Column({
    name: "code",
    type: "varchar",
    length: 50,
    unique: true,
    comment: '任务编码，唯一标识，如"before_check"、"after_check_vip"等',
  })
  code: string;

  @Column({
    name: "name",
    type: "varchar",
    length: 100,
    comment: '任务名称，如"检前提醒任务"、"VIP检后随访任务"等',
  })
  name: string;

  @Column({
    name: "is_auto",
    type: "tinyint",
    width: 1,
    comment: "是否有系统自动生成：1-是，0-否",
  })
  is_auto: boolean;

  @Column({
    name: "weight_score",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
    comment: "任务权重分值，用于工作量计算",
  })
  weight_score: number;

  @Column({
    name: "merge_priority",
    type: "int",
    default: 0,
    comment:
      "合并优先级：数值越大，优先级越高。用于在任务去重时决定保留哪个任务。",
  })
  merge_priority: number;

  @Column({
    name: "sort_order",
    type: "int",
    comment: "显示排序顺序",
  })
  sort_order: number;

  @Column({
    name: "is_active",
    type: "tinyint",
    width: 1,
    default: 1,
    comment: "是否启用：1-启用，0-禁用",
  })
  is_active: boolean;

  @Column({
    name: "parent_id",
    type: "int",
    nullable: true,
    comment: "父级任务ID，用于构建任务层级关系",
  })
  parent_id: number;

  @Column({
    name: "icon",
    type: "varchar",
    length: 100,
    nullable: true,
    comment: '任务图标类名，如"fas fa-exclamation-triangle"',
  })
  icon: string;

  @Column({
    name: "color",
    type: "varchar",
    length: 20,
    nullable: true,
    comment: '任务颜色代码，如"#dc3545"',
  })
  color: string;

  @Column({
    name: "filter_json",
    type: "varchar",
    length: 255,
    nullable: true,
    comment: "筛选条件",
  })
  filter_json: string;

  @Column({
    name: "create_time",
    type: "datetime",
    default: () => "CURRENT_TIMESTAMP",
    comment: "创建时间",
  })
  create_time: Date;

  @Column({
    name: "update_time",
    type: "datetime",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
    comment: "更新时间",
  })
  update_time: Date;
}
