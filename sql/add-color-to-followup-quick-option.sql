-- ========================================
-- 修正颜色字段位置：从选项表移到分类表
-- ========================================

-- 1. 给分类表添加颜色字段
ALTER TABLE followup_quick_option_category 
ADD COLUMN color VARCHAR(20) NULL COMMENT '分类颜色';

-- 2. 为现有分类设置默认颜色
-- 根据分类名称匹配设置颜色

-- 已随访相关分类 - 绿色
UPDATE followup_quick_option_category 
SET color = '#28a745' 
WHERE name LIKE '%随访%' OR name LIKE '%已联系%' OR categoryId IN ('casual_rang','casual_fang');

-- 已确定会复查分类 - 蓝色
UPDATE followup_quick_option_category 
SET color = '#007bff' 
WHERE name LIKE '%确定%' OR name LIKE '%复查%' OR categoryId IN ('confirmed');

-- 拒绝/没结果分类 - 灰色
UPDATE followup_quick_option_category 
SET color = '#6c757d' 
WHERE name LIKE '%拒绝%' OR name LIKE '%未接%' OR categoryId IN ('refused','self-visit','unreachable','other');

-- 待跟进分类 - 黄色
UPDATE followup_quick_option_category 
SET color = '#ffc107' 
WHERE name LIKE '%待%' OR name LIKE '%考虑%' OR categoryId IN ('pending');

-- 3. 验证结果
SELECT id, categoryId, name, color, isActive 
FROM followup_quick_option_category 
ORDER BY sortOrder;
