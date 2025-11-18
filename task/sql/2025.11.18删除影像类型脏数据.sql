-- =====================================================
-- 清理无效影像检查明细数据
-- 创建时间: 2025-11-18
-- 说明: 清理两种情况的无效Detail记录
-- =====================================================

-- =====================================================
-- 情况1: 一个exam有多个detail，只有一个满足影像检查，其他detail完全为空
-- =====================================================

-- 【查询SQL - 情况1】查看待删除的记录
-- 找出那些Exam_Main_ID下，有多条detail，但只有一条是有效影像数据，其他都完全为空
SELECT 
    ed.ID AS detail_id,
    ed.Exam_Main_ID,
    ed.Item_Name,
    ed.Text_Value,
    ed.Diagnosis,
    ed.Unit,
    ed.Ref_Range,
    e.Exam_Name
FROM Exam_Details ed
INNER JOIN Exam e ON ed.Exam_Main_ID = e.ID
WHERE ed.Exam_Main_ID IN (
    -- 找出有多条detail的Exam
    SELECT Exam_Main_ID
    FROM Exam_Details
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) > 1
)
AND ed.Exam_Main_ID IN (
    -- 找出只有1条有效影像数据的Exam
    SELECT Exam_Main_ID
    FROM Exam_Details
    WHERE (Unit IS NULL OR Unit = '')
      AND (Ref_Range IS NULL OR Ref_Range = '')
      AND ((Text_Value IS NOT NULL AND TRIM(Text_Value) != '')
           OR (Diagnosis IS NOT NULL AND TRIM(Diagnosis) != ''))
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) = 1
)
-- 当前这条detail是完全空的记录
AND (Item_Name IS NULL OR TRIM(Item_Name) = '')
AND (Text_Value IS NULL OR TRIM(Text_Value) = '')
AND (Diagnosis IS NULL OR TRIM(Diagnosis) = '')
ORDER BY ed.Exam_Main_ID, ed.ID;

-- 【删除SQL - 情况1】删除无效的空记录
-- 警告: 执行删除前请先执行查询SQL确认数据
/*
-- 方法1: 使用JOIN方式删除（推荐）
DELETE ed FROM Exam_Details ed
INNER JOIN (
    -- 找出有多条detail的Exam
    SELECT DISTINCT ed1.Exam_Main_ID
    FROM Exam_Details ed1
    GROUP BY ed1.Exam_Main_ID
    HAVING COUNT(*) > 1
) multi_detail ON ed.Exam_Main_ID = multi_detail.Exam_Main_ID
INNER JOIN (
    -- 找出只有1条有效影像数据的Exam
    SELECT ed2.Exam_Main_ID
    FROM Exam_Details ed2
    WHERE (ed2.Unit IS NULL OR ed2.Unit = '')
      AND (ed2.Ref_Range IS NULL OR ed2.Ref_Range = '')
      AND ((ed2.Text_Value IS NOT NULL AND TRIM(ed2.Text_Value) != '')
           OR (ed2.Diagnosis IS NOT NULL AND TRIM(ed2.Diagnosis) != ''))
    GROUP BY ed2.Exam_Main_ID
    HAVING COUNT(*) = 1
) valid_imaging ON ed.Exam_Main_ID = valid_imaging.Exam_Main_ID
WHERE (ed.Item_Name IS NULL OR TRIM(ed.Item_Name) = '')
  AND (ed.Text_Value IS NULL OR TRIM(ed.Text_Value) = '')
  AND (ed.Diagnosis IS NULL OR TRIM(ed.Diagnosis) = '');
*/

/*
-- 方法2: 使用临时表方式删除（更安全）
-- Step 1: 创建临时表存储要删除的ID
CREATE TEMPORARY TABLE temp_delete_ids_case1 AS
SELECT ed.ID
FROM Exam_Details ed
WHERE ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM (
        SELECT Exam_Main_ID
        FROM Exam_Details
        GROUP BY Exam_Main_ID
        HAVING COUNT(*) > 1
    ) AS t1
)
AND ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM (
        SELECT Exam_Main_ID
        FROM Exam_Details
        WHERE (Unit IS NULL OR Unit = '')
          AND (Ref_Range IS NULL OR Ref_Range = '')
          AND ((Text_Value IS NOT NULL AND TRIM(Text_Value) != '')
               OR (Diagnosis IS NOT NULL AND TRIM(Diagnosis) != ''))
        GROUP BY Exam_Main_ID
        HAVING COUNT(*) = 1
    ) AS t2
)
AND (Item_Name IS NULL OR TRIM(Item_Name) = '')
AND (Text_Value IS NULL OR TRIM(Text_Value) = '')
AND (Diagnosis IS NULL OR TRIM(Diagnosis) = '');

-- Step 2: 执行删除
DELETE FROM Exam_Details WHERE ID IN (SELECT ID FROM temp_delete_ids_case1);

-- Step 3: 清理临时表
DROP TEMPORARY TABLE IF EXISTS temp_delete_ids_case1;
*/


-- =====================================================
-- 情况2: 一个exam有多个detail，只有一个完整满足影像检查，
--        其他detail虽然Unit、Ref_Range为空，但Text_Value、Diagnosis也为空
-- =====================================================

-- 【查询SQL - 情况2】查看待删除的记录
-- 找出那些Exam_Main_ID下，有多条detail都符合基本影像特征(Unit、Ref_Range为空)，
-- 但只有一条有内容(Text_Value或Diagnosis不为空)，其他都没有内容
SELECT 
    ed.ID AS detail_id,
    ed.Exam_Main_ID,
    ed.Item_Name,
    ed.Text_Value,
    ed.Diagnosis,
    ed.Unit,
    ed.Ref_Range,
    e.Exam_Name
FROM Exam_Details ed
INNER JOIN Exam e ON ed.Exam_Main_ID = e.ID
WHERE ed.Exam_Main_ID IN (
    -- 找出有多条基本影像特征detail的Exam
    SELECT Exam_Main_ID
    FROM Exam_Details
    WHERE (Unit IS NULL OR Unit = '')
      AND (Ref_Range IS NULL OR Ref_Range = '')
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) > 1
)
AND ed.Exam_Main_ID IN (
    -- 找出只有1条有完整内容的Exam
    SELECT Exam_Main_ID
    FROM Exam_Details
    WHERE (Unit IS NULL OR Unit = '')
      AND (Ref_Range IS NULL OR Ref_Range = '')
      AND ((Text_Value IS NOT NULL AND TRIM(Text_Value) != '')
           OR (Diagnosis IS NOT NULL AND TRIM(Diagnosis) != ''))
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) = 1
)
-- 当前这条detail符合基本影像特征但没有内容
AND (Unit IS NULL OR Unit = '')
AND (Ref_Range IS NULL OR Ref_Range = '')
AND (Text_Value IS NULL OR TRIM(Text_Value) = '')
AND (Diagnosis IS NULL OR TRIM(Diagnosis) = '')
ORDER BY ed.Exam_Main_ID, ed.ID;

-- 【删除SQL - 情况2】删除无效的影像空记录
-- 警告: 执行删除前请先执行查询SQL确认数据
/*
-- 方法1: 使用JOIN方式删除（推荐）
DELETE ed FROM Exam_Details ed
INNER JOIN (
    -- 找出有多条基本影像特征detail的Exam
    SELECT ed1.Exam_Main_ID
    FROM Exam_Details ed1
    WHERE (ed1.Unit IS NULL OR ed1.Unit = '')
      AND (ed1.Ref_Range IS NULL OR ed1.Ref_Range = '')
    GROUP BY ed1.Exam_Main_ID
    HAVING COUNT(*) > 1
) multi_imaging ON ed.Exam_Main_ID = multi_imaging.Exam_Main_ID
INNER JOIN (
    -- 找出只有1条有完整内容的Exam
    SELECT ed2.Exam_Main_ID
    FROM Exam_Details ed2
    WHERE (ed2.Unit IS NULL OR ed2.Unit = '')
      AND (ed2.Ref_Range IS NULL OR ed2.Ref_Range = '')
      AND ((ed2.Text_Value IS NOT NULL AND TRIM(ed2.Text_Value) != '')
           OR (ed2.Diagnosis IS NOT NULL AND TRIM(ed2.Diagnosis) != ''))
    GROUP BY ed2.Exam_Main_ID
    HAVING COUNT(*) = 1
) valid_content ON ed.Exam_Main_ID = valid_content.Exam_Main_ID
WHERE (ed.Unit IS NULL OR ed.Unit = '')
  AND (ed.Ref_Range IS NULL OR ed.Ref_Range = '')
  AND (ed.Text_Value IS NULL OR TRIM(ed.Text_Value) = '')
  AND (ed.Diagnosis IS NULL OR TRIM(ed.Diagnosis) = '');
*/

/*
-- 方法2: 使用临时表方式删除（更安全）
-- Step 1: 创建临时表存储要删除的ID
CREATE TEMPORARY TABLE temp_delete_ids_case2 AS
SELECT ed.ID
FROM Exam_Details ed
WHERE ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM (
        SELECT Exam_Main_ID
        FROM Exam_Details
        WHERE (Unit IS NULL OR Unit = '')
          AND (Ref_Range IS NULL OR Ref_Range = '')
        GROUP BY Exam_Main_ID
        HAVING COUNT(*) > 1
    ) AS t1
)
AND ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM (
        SELECT Exam_Main_ID
        FROM Exam_Details
        WHERE (Unit IS NULL OR Unit = '')
          AND (Ref_Range IS NULL OR Ref_Range = '')
          AND ((Text_Value IS NOT NULL AND TRIM(Text_Value) != '')
               OR (Diagnosis IS NOT NULL AND TRIM(Diagnosis) != ''))
        GROUP BY Exam_Main_ID
        HAVING COUNT(*) = 1
    ) AS t2
)
AND (Unit IS NULL OR Unit = '')
AND (Ref_Range IS NULL OR Ref_Range = '')
AND (Text_Value IS NULL OR TRIM(Text_Value) = '')
AND (Diagnosis IS NULL OR TRIM(Diagnosis) = '');

-- Step 2: 执行删除
DELETE FROM Exam_Details WHERE ID IN (SELECT ID FROM temp_delete_ids_case2);

-- Step 3: 清理临时表
DROP TEMPORARY TABLE IF EXISTS temp_delete_ids_case2;
*/


-- =====================================================
-- 综合查询: 查看所有待清理的记录统计
-- =====================================================
SELECT 
    '情况1: 完全空的记录' AS situation,
    COUNT(*) AS count
FROM Exam_Details ed
WHERE ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM Exam_Details
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) > 1
)
AND ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM Exam_Details
    WHERE (Unit IS NULL OR Unit = '')
      AND (Ref_Range IS NULL OR Ref_Range = '')
      AND ((Text_Value IS NOT NULL AND TRIM(Text_Value) != '')
           OR (Diagnosis IS NOT NULL AND TRIM(Diagnosis) != ''))
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) = 1
)
AND (Item_Name IS NULL OR TRIM(Item_Name) = '')
AND (Text_Value IS NULL OR TRIM(Text_Value) = '')
AND (Diagnosis IS NULL OR TRIM(Diagnosis) = '')

UNION ALL

SELECT 
    '情况2: 影像空内容记录' AS situation,
    COUNT(*) AS count
FROM Exam_Details ed
WHERE ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM Exam_Details
    WHERE (Unit IS NULL OR Unit = '')
      AND (Ref_Range IS NULL OR Ref_Range = '')
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) > 1
)
AND ed.Exam_Main_ID IN (
    SELECT Exam_Main_ID
    FROM Exam_Details
    WHERE (Unit IS NULL OR Unit = '')
      AND (Ref_Range IS NULL OR Ref_Range = '')
      AND ((Text_Value IS NOT NULL AND TRIM(Text_Value) != '')
           OR (Diagnosis IS NOT NULL AND TRIM(Diagnosis) != ''))
    GROUP BY Exam_Main_ID
    HAVING COUNT(*) = 1
)
AND (Unit IS NULL OR Unit = '')
AND (Ref_Range IS NULL OR Ref_Range = '')
AND (Text_Value IS NULL OR TRIM(Text_Value) = '')
AND (Diagnosis IS NULL OR TRIM(Diagnosis) = '');


-- =====================================================
-- 使用说明
-- =====================================================
-- 1. 先执行对应情况的查询SQL，确认要删除的数据是否正确
-- 2. 执行综合统计查询，了解影响范围
-- 3. 生产环境执行前建议先备份相关表数据
--    备份命令: CREATE TABLE Exam_Details_backup_20251118 AS SELECT * FROM Exam_Details;
-- 4. 选择删除方法：
--    【方法1 - JOIN方式】性能较好，推荐用于数据量不大的情况
--    【方法2 - 临时表方式】更安全，分步执行，可以在删除前再次确认
-- 5. 取消对应删除SQL的注释并执行
-- 6. 建议先在测试环境验证

-- =====================================================
-- 执行示例（推荐顺序）
-- =====================================================
-- Step 1: 备份表
-- CREATE TABLE Exam_Details_backup_20251118 AS SELECT * FROM Exam_Details;

-- Step 2: 查看要删除的数据
-- 执行【查询SQL - 情况1】和【查询SQL - 情况2】

-- Step 3: 查看统计信息
-- 执行【综合查询】

-- Step 4: 执行删除（选择方法1或方法2）
-- 取消注释对应的删除SQL并执行
