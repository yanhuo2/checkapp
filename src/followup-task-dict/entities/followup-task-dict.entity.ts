import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("Followup_Task_Dict")
export class FollowupTaskDict {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "category", comment: '任务类别，如"检前提醒"、"检后随访"等' })
  category: string;

  @Column({
    name: "code",
    comment: '任务编码，唯一标识，如"before_check"、"after_check_vip"等',
  })
  code: string;

  @Column({
    name: "name",
    comment: '任务名称，如"检前提醒任务"、"VIP检后随访任务"等',
  })
  name: string;

  @Column({ name: "is_auto", comment: "是否有系统自动生成" })
  is_auto: boolean;

  @Column({ name: "weight_score", comment: "任务权重分值，用于工作量计算" })
  weight_score: number;

  @Column({ name: "sort_order", comment: "显示排序顺序" })
  sort_order: number;

  @Column({ name: "is_active", comment: "是否启用，1-启用，0-禁用" })
  is_active: number;

  @Column({ name: "parent_id", comment: "父级任务ID，用于构建任务层级关系" })
  parent_id: number;

  @Column({
    name: "handler_class",
    comment: "任务处理器类名，用于责任链模式实现",
  })
  handler_class: string;

  @Column({
    name: "icon",
    comment: '任务图标类名，如"fas fa-exclamation-triangle"',
  })
  icon: string;

  @Column({ name: "color", comment: '任务颜色代码，如"#dc3545"' })
  color: string;

  @Column({ name: "create_time", comment: "创建时间" })
  create_time: Date;

  @Column({ name: "update_time", comment: "更新时间" })
  update_time: Date;
}
