-- Add merge_priority to Followup_Task_Dict table
ALTER TABLE `Followup_Task_Dict` 
ADD COLUMN `merge_priority` INT DEFAULT 0 COMMENT '合并优先级：数值越大，优先级越高。用于在任务去重时决定保留哪个任务。';

-- Add merge_config to Followup_Task_Rule table
ALTER TABLE `Followup_Task_Rule` 
ADD COLUMN `merge_config` JSON NULL COMMENT '合并配置：{ strategy: "SKIP", note_template: "[${taskName}] ${note}" }';
