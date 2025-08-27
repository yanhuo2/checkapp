### 随访报表方案（总览）

本目录包含基于现有随访模型（Followup_Task、Followup_Task_Dict、Followup_Record）设计的报表开发文档与实现规范。注意：Followup 主表已取消，统计均以任务与记录为事实来源。

- 口径约定：统一 UTC+8；任务以 startDateTime/endDateTime、记录以 create_time 为准
- 指标词典：完成率=completed/(pending+processing+completed)；取消不计入分母
- 数据源：Followup_Task、Followup_Task_Dict、Followup_Record、User、Customer、Groups（院区）
- 性能建议：为 dict_id、status、staff_id、customer_id、startDateTime 建索引

文件列表：
- report-specs.md：各报表功能说明、字段映射、示例SQL与接口定义


