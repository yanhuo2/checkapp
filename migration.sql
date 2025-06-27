-- 为Customer_Medical_History表添加operator_id列
ALTER TABLE Customer_Medical_History
ADD COLUMN operator_id INT NULL COMMENT '操作人ID，对应User表的ID';

-- 为Customer_Medication表添加operator_id列
ALTER TABLE Customer_Medication
ADD COLUMN operator_id INT NULL COMMENT '操作人ID，对应User表的ID';

-- 为Customer_Lifestyle_Detail表添加operator_id列
ALTER TABLE Customer_Lifestyle_Detail
ADD COLUMN operator_id INT NULL COMMENT '操作人ID，对应User表的ID'; 