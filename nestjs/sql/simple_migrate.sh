#!/bin/bash

# 简单数据迁移脚本：从check_in_app_test迁移到check_in_app_beta_c
# 使用直接的导出和导入方式，避免复杂的表结构匹配问题

# 数据库连接参数
HOST="210.12.11.251"
PORT="58033"
USER="root"
PASSWORD="G3nt00567@"
SOURCE_DB="check_in_app_test"
TARGET_DB="check_in_app_beta_c"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
NC='\033[0m' # No Color

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
EXPORT_DIR="db_migration_$TIMESTAMP"
BACKUP_FILE="$TARGET_DB"_backup_"$TIMESTAMP".sql

echo -e "${YELLOW}====================================================${NC}"
echo -e "${YELLOW}   简单数据迁移工具: $SOURCE_DB => $TARGET_DB ${NC}"
echo -e "${YELLOW}====================================================${NC}"

# 创建导出目录
mkdir -p $EXPORT_DIR
echo -e "${GREEN}创建导出目录：$EXPORT_DIR${NC}"

# 备份目标数据库
echo -e "${YELLOW}是否备份目标数据库? (y/n)${NC}"
read -p "" backup_choice
if [[ $backup_choice == "y" || $backup_choice == "Y" ]]; then
    echo -e "${YELLOW}正在备份目标数据库到 $BACKUP_FILE...${NC}"
    mysqldump -h $HOST -P $PORT -u $USER -p$PASSWORD $TARGET_DB > $BACKUP_FILE
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}备份完成: $BACKUP_FILE${NC}"
    else
        echo -e "${RED}备份失败!${NC}"
        read -p "是否继续? (y/n): " continue_choice
        if [[ $continue_choice != "y" && $continue_choice != "Y" ]]; then
            echo -e "${RED}用户取消操作${NC}"
            exit 1
        fi
    fi
fi

# 导出表数据函数
export_table() {
    local table=$1
    local condition=$2
    local filename="${EXPORT_DIR}/${table}.sql"
    
    echo -e "${YELLOW}导出表 $table 到 $filename ${NC}"
    
    if [ -z "$condition" ]; then
        # 导出不带条件
        mysqldump -h $HOST -P $PORT -u $USER -p$PASSWORD $SOURCE_DB $table > $filename
    else
        # 导出带条件
        mysqldump -h $HOST -P $PORT -u $USER -p$PASSWORD $SOURCE_DB $table --where="$condition" > $filename
    fi
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}表 $table 导出成功${NC}"
        return 0
    else
        echo -e "${RED}表 $table 导出失败${NC}"
        return 1
    fi
}

# 检查目标数据库中是否已有数据
check_existing_data() {
    local result=$(mysql -h $HOST -P $PORT -u $USER -p$PASSWORD -N -e "
        SELECT COUNT(*) FROM $TARGET_DB.Orders;
    ")
    
    if [ "$result" -gt 0 ]; then
        echo -e "${YELLOW}目标数据库中已存在 $result 条Orders记录${NC}"
        echo -e "${YELLOW}是否清空目标数据库中的现有数据? (y/n)${NC}"
        read -p "" clear_choice
        if [[ $clear_choice == "y" || $clear_choice == "Y" ]]; then
            echo -e "${YELLOW}正在清空目标数据库中的数据...${NC}"
            mysql -h $HOST -P $PORT -u $USER -p$PASSWORD $TARGET_DB -e "
                SET FOREIGN_KEY_CHECKS = 0;
                TRUNCATE TABLE Order_Review;
                TRUNCATE TABLE Orders;
                TRUNCATE TABLE Review;
                TRUNCATE TABLE Customer_Phone;
                TRUNCATE TABLE Customer;
                SET FOREIGN_KEY_CHECKS = 1;
            "
            if [ $? -eq 0 ]; then
                echo -e "${GREEN}目标数据库已清空${NC}"
            else
                echo -e "${RED}清空目标数据库失败${NC}"
                exit 1
            fi
        else
            echo -e "${YELLOW}将尝试跳过已存在的数据进行迁移${NC}"
        fi
    else
        echo -e "${GREEN}目标数据库为空，可以进行迁移${NC}"
    fi
}

# 导出所需表
echo -e "${YELLOW}正在检查目标数据库...${NC}"
check_existing_data

echo -e "${YELLOW}正在导出必要的表...${NC}"

# 定义要导出的表和可选的条件
tables=(
    "Customer"
    "Orders"
    "Review"
    "Review_Summary"
    "Summary"
    "Exam"
    "Advice"
    "data_source"
    "Physical_Exam_Record"
    "Checkin_Record"
    "Diet_Record"
    "Weight_Target"
    "Checkin_Unit"
    "Checkin_Type"
    "Checkin_Goal"
    "Prompt"
)

# 导出所有表
success=true
for table in "${tables[@]}"; do
    export_table "$table" ""
    if [ $? -ne 0 ]; then
        success=false
    fi
done

if [ "$success" = false ]; then
    echo -e "${RED}一些表导出失败，查看上面的错误信息${NC}"
    read -p "是否继续进行导入? (y/n): " continue_choice
    if [[ $continue_choice != "y" && $continue_choice != "Y" ]]; then
        echo -e "${RED}用户取消操作${NC}"
        exit 1
    fi
fi

# 修改导出的SQL文件，处理表名和列名差异
echo -e "${YELLOW}正在处理导出的SQL文件...${NC}"

# 处理Customer表
if [ -f "${EXPORT_DIR}/Customer.sql" ]; then
    echo -e "${YELLOW}处理Customer表的映射...${NC}"
    sed -i '' 's/`Customer`/`Customer_migration`/g' "${EXPORT_DIR}/Customer.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Customer_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Customer_migration\`;
CREATE TABLE IF NOT EXISTS \`Customer_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`customer_id\` varchar(50) NOT NULL,
  \`name\` varchar(255) DEFAULT NULL,
  \`gender\` varchar(10) DEFAULT NULL,
  \`birthday\` date DEFAULT NULL,
  \`phone\` varchar(20) DEFAULT NULL,
  \`status\` int DEFAULT '0',
  PRIMARY KEY (\`ID\`),
  KEY \`customer_id\` (\`customer_id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Customer.sql;

-- 先查询已存在的Customer_Number
CREATE TEMPORARY TABLE IF NOT EXISTS existing_customers AS
SELECT Customer_Number FROM Customer;

-- 将不存在的customer_id保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS customers_to_insert AS
SELECT 
    customer_id, 
    name, 
    gender, 
    birthday, 
    status
FROM 
    Customer_migration
WHERE 
    NOT EXISTS (
        SELECT 1 FROM existing_customers ec 
        WHERE ec.Customer_Number = Customer_migration.customer_id
    );

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Customer (Customer_Number, name, gender, birthday, status)
SELECT * FROM customers_to_insert;

-- 先获取已插入的客户ID
CREATE TEMPORARY TABLE IF NOT EXISTS customer_mapping AS
SELECT 
    c.ID, 
    cm.phone
FROM 
    Customer_migration cm
JOIN 
    Customer c ON c.Customer_Number = cm.customer_id
WHERE 
    cm.phone IS NOT NULL AND cm.phone != '';

-- 将不存在的电话号码保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS phones_to_insert AS
SELECT 
    cm.ID as Customer_ID, 
    cm.phone as Phone
FROM 
    customer_mapping cm
WHERE 
    NOT EXISTS (
        SELECT 1 FROM Customer_Phone cp 
        WHERE cp.Customer_ID = cm.ID AND cp.Phone = cm.phone
    );

-- 迁移电话号码到Customer_Phone表
INSERT IGNORE INTO Customer_Phone (Customer_ID, Phone)
SELECT * FROM phones_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS existing_customers;
DROP TEMPORARY TABLE IF EXISTS customers_to_insert;
DROP TEMPORARY TABLE IF EXISTS customer_mapping;
DROP TEMPORARY TABLE IF EXISTS phones_to_insert;
DROP TABLE IF EXISTS Customer_migration;
EOF
fi

# 处理Orders表
if [ -f "${EXPORT_DIR}/Orders.sql" ]; then
    echo -e "${YELLOW}处理Orders表的映射...${NC}"
    sed -i '' 's/`Orders`/`Orders_migration`/g' "${EXPORT_DIR}/Orders.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Orders_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Orders_migration\`;
CREATE TABLE IF NOT EXISTS \`Orders_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`OrderID\` varchar(50) NOT NULL,
  \`UserID\` varchar(50) NOT NULL,
  \`Order_Code\` varchar(50) NOT NULL,
  \`Order_Time\` datetime NOT NULL,
  \`Order_Type\` varchar(255) DEFAULT NULL,
  \`Check_Group_ID\` varchar(50) DEFAULT NULL,
  \`Check_Group_Name\` varchar(255) DEFAULT NULL,
  \`data_source\` varchar(50) DEFAULT NULL,
  PRIMARY KEY (\`ID\`),
  KEY \`OrderID\` (\`OrderID\`),
  KEY \`UserID\` (\`UserID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Orders.sql;

-- 先查询已存在的OrderID
CREATE TEMPORARY TABLE IF NOT EXISTS existing_orders AS
SELECT OrderID FROM Orders;

-- 将不存在的OrderID保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS orders_to_insert AS
SELECT 
    om.OrderID,
    c.ID as Customer_ID,
    om.Order_Code,
    om.Order_Time,
    om.Order_Type,
    om.Check_Group_ID,
    om.Check_Group_Name,
    1 as hospital_id,
    5 as system_id,
    IFNULL((SELECT ID FROM Hospital_System_Api WHERE name = om.data_source LIMIT 1), 1) as api_id
FROM 
    Orders_migration om
JOIN 
    Customer c ON c.Customer_Number = om.UserID
WHERE 
    NOT EXISTS (
        SELECT 1 FROM existing_orders eo WHERE eo.OrderID = om.OrderID
    );

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Orders (OrderID, Customer_ID, Order_Code, Order_Time, Order_Type, Check_Group_ID, Check_Group_Name, hospital_id, system_id, api_id)
SELECT * FROM orders_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS existing_orders;
DROP TEMPORARY TABLE IF EXISTS orders_to_insert;
DROP TABLE IF EXISTS Orders_migration;
EOF
fi

# 处理Review表
if [ -f "${EXPORT_DIR}/Review.sql" ]; then
    echo -e "${YELLOW}处理Review表的映射...${NC}"
    sed -i '' 's/`Review`/`Review_migration`/g' "${EXPORT_DIR}/Review.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Review_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Review_migration\`;
CREATE TABLE IF NOT EXISTS \`Review_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`OrderID\` varchar(50) NOT NULL,
  \`reviewId\` varchar(50) NOT NULL,
  \`ReportURL\` text NOT NULL,
  PRIMARY KEY (\`ID\`),
  KEY \`OrderID\` (\`OrderID\`),
  KEY \`reviewId\` (\`reviewId\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Review.sql;

-- 先查询已存在的reviewId
CREATE TEMPORARY TABLE IF NOT EXISTS existing_reviews AS
SELECT reviewId FROM Review WHERE reviewId IS NOT NULL;

-- 将不存在的reviewId保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS reviews_to_insert AS
SELECT 
    rm.reviewId,
    rm.ReportURL
FROM 
    Review_migration rm
WHERE
    rm.reviewId IS NOT NULL AND rm.reviewId != '' AND
    NOT EXISTS (
        SELECT 1 FROM existing_reviews er WHERE er.reviewId = rm.reviewId
    );

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Review (reviewId, ReportURL, hospital_id, system_id, api_id)
SELECT 
    reviewId,
    ReportURL,
    1 as hospital_id,
    5 as system_id,
    1 as api_id
FROM reviews_to_insert;

-- 处理Order_Review表关联
-- 先获取Orders与Review的对应关系
CREATE TEMPORARY TABLE IF NOT EXISTS order_review_relations AS
SELECT 
    o.ID as OrderID,
    r.ID as ReviewID
FROM 
    Review_migration rm
JOIN 
    Orders o ON o.OrderID = rm.OrderID
JOIN
    Review r ON r.reviewId = rm.reviewId
WHERE rm.reviewId IS NOT NULL
AND NOT EXISTS (
    SELECT 1 FROM Order_Review orv
    WHERE orv.OrderID = o.ID AND orv.ReviewID = r.ID
);

-- 插入Order_Review关联
INSERT IGNORE INTO Order_Review (OrderID, ReviewID, hospital_id, system_id, api_id)
SELECT 
    OrderID,
    ReviewID,
    1 as hospital_id,
    5 as system_id,
    1 as api_id
FROM order_review_relations;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS existing_reviews;
DROP TEMPORARY TABLE IF EXISTS reviews_to_insert;
DROP TEMPORARY TABLE IF EXISTS order_review_relations;
DROP TABLE IF EXISTS Review_migration;
EOF
fi

# 处理Exam表
if [ -f "${EXPORT_DIR}/Exam.sql" ]; then
    echo -e "${YELLOW}处理Exam表的映射...${NC}"
    sed -i '' 's/`Exam`/`Exam_migration`/g' "${EXPORT_DIR}/Exam.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Exam_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Exam_migration\`;
CREATE TABLE IF NOT EXISTS \`Exam_migration\` (
  \`examId\` varchar(50) NOT NULL,
  \`examName\` varchar(200) NOT NULL,
  PRIMARY KEY (\`examId\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Exam.sql;

-- 先查询已存在的Exam_ID
CREATE TEMPORARY TABLE IF NOT EXISTS existing_exams AS
SELECT Exam_ID FROM Exam;

-- 将不存在的examId保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS exams_to_insert AS
SELECT 
    em.examId AS Exam_ID,
    em.examName AS Exam_Name,
    NULL AS Order_ID,
    NULL AS Report_Datetime,
    NULL AS Review_Datetime,
    1 AS hospital_id,
    5 AS system_id,
    1 AS api_id,
    NULL AS ReportURL
FROM 
    Exam_migration em
WHERE
    NOT EXISTS (
        SELECT 1 FROM existing_exams ee WHERE ee.Exam_ID = em.examId
    );

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Exam (Exam_ID, Exam_Name, Order_ID, Report_Datetime, Review_Datetime, hospital_id, system_id, api_id, ReportURL)
SELECT 
    Exam_ID, 
    Exam_Name, 
    Order_ID, 
    Report_Datetime, 
    Review_Datetime, 
    hospital_id, 
    system_id, 
    api_id, 
    ReportURL
FROM exams_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS existing_exams;
DROP TEMPORARY TABLE IF EXISTS exams_to_insert;
DROP TABLE IF EXISTS Exam_migration;
EOF
fi

# 处理Summary表
if [ -f "${EXPORT_DIR}/Summary.sql" ]; then
    echo -e "${YELLOW}处理Summary表的映射...${NC}"
    sed -i '' 's/`Summary`/`Summary_migration`/g' "${EXPORT_DIR}/Summary.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Summary_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Summary_migration\`;
CREATE TABLE IF NOT EXISTS \`Summary_migration\` (
  \`summaryID\` varchar(50) NOT NULL,
  \`diagnosisCode\` varchar(50) NOT NULL,
  \`diagnosisName\` varchar(200) NOT NULL,
  \`summaryAdvise\` longtext NOT NULL,
  \`consultAdvise\` longtext NOT NULL,
  PRIMARY KEY (\`summaryID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Summary.sql;

-- 先查询已存在的summaryID
CREATE TEMPORARY TABLE IF NOT EXISTS existing_summaries AS
SELECT summaryID FROM Summary;

-- 将不存在的summaryID保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS summaries_to_insert AS
SELECT 
    sm.summaryID,
    sm.diagnosisCode,
    sm.diagnosisName,
    sm.summaryAdvise,
    sm.consultAdvise
FROM 
    Summary_migration sm
WHERE
    NOT EXISTS (
        SELECT 1 FROM existing_summaries es WHERE es.summaryID = sm.summaryID
    );

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Summary (summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise, hospital_id, system_id, api_id)
SELECT 
    summaryID,
    diagnosisCode,
    diagnosisName,
    summaryAdvise, 
    consultAdvise,
    1 as hospital_id,
    5 as system_id,
    1 as api_id
FROM summaries_to_insert;

-- 处理Order_Summary表关联
-- 先获取Orders与Summary的对应关系
CREATE TEMPORARY TABLE IF NOT EXISTS order_summary_relations AS
SELECT 
    o.ID as OrderID,
    s.ID as SummaryID
FROM Summary_migration sm
JOIN Summary s ON s.summaryID = sm.summaryID
JOIN Review_Summary rs ON rs.SummaryID = sm.summaryID
JOIN Review r ON r.reviewId = rs.ReviewID
JOIN Review_migration rm ON rm.reviewId = r.reviewId
JOIN Orders o ON o.OrderID = rm.OrderID
WHERE NOT EXISTS (
    SELECT 1 FROM Order_Summary os
    WHERE os.OrderID = o.ID AND os.SummaryID = s.ID
);

-- 插入Order_Summary关联
INSERT IGNORE INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id)
SELECT 
    OrderID,
    SummaryID,
    1 as hospital_id,
    5 as system_id,
    1 as api_id
FROM order_summary_relations;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS existing_summaries;
DROP TEMPORARY TABLE IF EXISTS summaries_to_insert;
DROP TEMPORARY TABLE IF EXISTS order_summary_relations;
DROP TABLE IF EXISTS Summary_migration;
EOF
fi

# 处理Review_Summary表
if [ -f "${EXPORT_DIR}/Review_Summary.sql" ]; then
    echo -e "${YELLOW}处理Review_Summary表的关系映射...${NC}"
    sed -i '' 's/`Review_Summary`/`Review_Summary_migration`/g' "${EXPORT_DIR}/Review_Summary.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Review_Summary_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Review_Summary_migration\`;
CREATE TABLE IF NOT EXISTS \`Review_Summary_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`ReviewID\` varchar(50) NOT NULL,
  \`SummaryID\` varchar(50) NOT NULL,
  PRIMARY KEY (\`ID\`),
  KEY \`ReviewID\` (\`ReviewID\`),
  KEY \`SummaryID\` (\`SummaryID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Review_Summary.sql;

-- 创建临时表存储Review和Summary对应的OrderID
CREATE TEMPORARY TABLE IF NOT EXISTS review_summary_orders AS
SELECT DISTINCT
    o1.ID as OrderID,
    r.ID as ReviewID,
    s.ID as SummaryID
FROM 
    Review_Summary_migration rsm
JOIN 
    Review r ON r.reviewId = rsm.ReviewID
JOIN 
    Summary s ON s.summaryID = rsm.SummaryID
JOIN 
    Order_Review orv ON orv.ReviewID = r.ID
JOIN 
    Orders o1 ON o1.ID = orv.OrderID
WHERE NOT EXISTS (
    SELECT 1 FROM Order_Summary os
    WHERE os.OrderID = o1.ID
    AND os.SummaryID = s.ID
);

-- 插入Order_Summary关系
INSERT IGNORE INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id)
SELECT 
    OrderID,
    SummaryID,
    1 as hospital_id,
    5 as system_id,
    1 as api_id
FROM review_summary_orders;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS review_summary_orders;
DROP TABLE IF EXISTS Review_Summary_migration;
EOF
fi

# 处理Summary_Exam表（修改为Exam_Details）
if [ -f "${EXPORT_DIR}/Summary_Exam.sql" ]; then
    echo -e "${YELLOW}处理Summary_Exam表到Exam_Details的映射...${NC}"
    sed -i '' 's/`Summary_Exam`/`Summary_Exam_migration`/g' "${EXPORT_DIR}/Summary_Exam.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Summary_Exam_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Summary_Exam_migration\`;
CREATE TABLE IF NOT EXISTS \`Summary_Exam_migration\` (
  \`summaryID\` varchar(50) NOT NULL,
  \`examId\` varchar(50) NOT NULL,
  PRIMARY KEY (\`summaryID\`, \`examId\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Summary_Exam.sql;

-- 通过关系链查询对应的OrderID和ExamID
CREATE TEMPORARY TABLE IF NOT EXISTS exam_details_to_insert AS
SELECT 
    o.ID as Order_ID,
    e.ID as Exam_Main_ID,
    e.Exam_Name as Item_Name,
    NULL as Text_Value,
    NULL as Diagnosis,
    NULL as Unit,
    NULL as Ref_Range,
    NULL as Hint,
    NULL as Result_Flag,
    0 as Is_Risk,
    0 as Sort,
    1 as hospital_id,
    5 as system_id,
    1 as api_id
FROM 
    Summary_Exam_migration sem
JOIN 
    Summary s ON s.summaryID = sem.summaryID
JOIN 
    Order_Summary os ON os.SummaryID = s.ID
JOIN 
    Orders o ON o.ID = os.OrderID
JOIN 
    Exam e ON e.Exam_ID = sem.examId
WHERE NOT EXISTS (
    SELECT 1 FROM Exam_Details ed
    WHERE ed.Order_ID = o.ID
    AND ed.Exam_Main_ID = e.ID
);

-- 插入Exam_Details
INSERT IGNORE INTO Exam_Details (Order_ID, Exam_Main_ID, Item_Name, Text_Value, Diagnosis, Unit, Ref_Range, Hint, Result_Flag, Is_Risk, Sort, hospital_id, system_id, api_id)
SELECT * FROM exam_details_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS exam_details_to_insert;
DROP TABLE IF EXISTS Summary_Exam_migration;
EOF
fi

# 处理Advice表
if [ -f "${EXPORT_DIR}/Advice.sql" ]; then
    echo -e "${YELLOW}处理Advice表的映射...${NC}"
    sed -i '' 's/`Advice`/`Advice_migration`/g' "${EXPORT_DIR}/Advice.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Advice_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Advice_migration\`;
CREATE TABLE IF NOT EXISTS \`Advice_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`OrderID\` varchar(50) NOT NULL,
  \`Advice_Module_ID\` int NOT NULL,
  \`Advice_Type_ID\` int NOT NULL,
  \`Prompt_ID\` int DEFAULT NULL,
  \`Advice_Text\` text NOT NULL,
  \`Assign_User_ID\` int NOT NULL,
  \`Advice_User_ID\` int NOT NULL,
  \`datetime\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`Enable\` tinyint DEFAULT '0',
  \`AI_Created\` tinyint DEFAULT NULL,
  PRIMARY KEY (\`ID\`),
  KEY \`OrderID\` (\`OrderID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Advice.sql;

-- 将不存在的建议保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS advice_to_insert AS
SELECT 
    o.ID as OrderID,
    am.Advice_Module_ID,
    am.Advice_Type_ID,
    am.Advice_Text,
    am.Assign_User_ID,
    am.Advice_User_ID,
    am.datetime,
    am.Enable,
    am.AI_Created
FROM 
    Advice_migration am
JOIN 
    Orders o ON o.OrderID = am.OrderID
WHERE NOT EXISTS (
    SELECT 1 FROM Advice a 
    WHERE a.OrderID = o.ID
    AND a.Advice_Text = am.Advice_Text
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Advice (OrderID, Advice_Module_ID, Advice_Type_ID, Advice_Text, Assign_User_ID, Advice_User_ID, datetime, Enable, AI_Created)
SELECT * FROM advice_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS advice_to_insert;
DROP TABLE IF EXISTS Advice_migration;
EOF
fi

# 处理Physical_Exam_Record表
if [ -f "${EXPORT_DIR}/Physical_Exam_Record.sql" ]; then
    echo -e "${YELLOW}处理Physical_Exam_Record表的映射...${NC}"
    sed -i '' 's/`Physical_Exam_Record`/`Physical_Exam_Record_migration`/g' "${EXPORT_DIR}/Physical_Exam_Record.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Physical_Exam_Record_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Physical_Exam_Record_migration\`;
CREATE TABLE IF NOT EXISTS \`Physical_Exam_Record_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`customer_id\` varchar(50) NOT NULL,
  \`order_code\` varchar(50) DEFAULT NULL,
  \`exam_date\` datetime NOT NULL,
  \`height\` decimal(5,1) DEFAULT NULL,
  \`weight\` decimal(5,1) DEFAULT NULL,
  \`bmi\` decimal(4,1) DEFAULT NULL,
  \`waist\` decimal(5,1) DEFAULT NULL,
  \`hip\` decimal(5,1) DEFAULT NULL,
  \`systolic_pressure\` int DEFAULT NULL,
  \`diastolic_pressure\` int DEFAULT NULL,
  \`create_time\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`update_time\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`ID\`),
  KEY \`customer_id\` (\`customer_id\`),
  KEY \`order_code\` (\`order_code\`),
  KEY \`exam_date\` (\`exam_date\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Physical_Exam_Record.sql;

-- 将不存在的记录保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS physical_exam_to_insert AS
SELECT 
    c.ID as Customer_ID,
    o.ID as Order_ID,
    pem.exam_date,
    pem.height,
    pem.weight,
    pem.bmi,
    NULL as bust,
    pem.waist,
    pem.hip,
    pem.systolic_pressure,
    pem.diastolic_pressure,
    pem.create_time,
    pem.update_time
FROM 
    Physical_Exam_Record_migration pem
JOIN 
    Customer c ON c.Customer_Number = pem.customer_id
LEFT JOIN
    Orders o ON o.Order_Code = pem.order_code
WHERE NOT EXISTS (
    SELECT 1 FROM Physical_Exam_Record per 
    WHERE per.Customer_ID = c.ID
    AND per.exam_date = pem.exam_date
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Physical_Exam_Record (Customer_ID, Order_ID, exam_date, height, weight, bmi, bust, waist, hip, systolic_pressure, diastolic_pressure, create_time, update_time)
SELECT * FROM physical_exam_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS physical_exam_to_insert;
DROP TABLE IF EXISTS Physical_Exam_Record_migration;
EOF
fi

# 处理Checkin_Record表
if [ -f "${EXPORT_DIR}/Checkin_Record.sql" ]; then
    echo -e "${YELLOW}处理Checkin_Record表的映射...${NC}"
    sed -i '' 's/`Checkin_Record`/`Checkin_Record_migration`/g' "${EXPORT_DIR}/Checkin_Record.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Checkin_Record_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Checkin_Record_migration\`;
CREATE TABLE IF NOT EXISTS \`Checkin_Record_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`phone\` varchar(20) NOT NULL,
  \`customer_id\` varchar(50) NOT NULL,
  \`Checkin_Type_ID\` int NOT NULL,
  \`Quantity\` decimal(10,2) DEFAULT NULL,
  \`calories\` decimal(10,2) DEFAULT NULL,
  \`Unit_ID\` int NOT NULL,
  \`Completion_Time\` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`ID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Checkin_Record.sql;

-- 将不存在的记录保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS checkin_records_to_insert AS
SELECT 
    c.ID as Customer_ID,
    crm.Checkin_Type_ID,
    crm.Quantity,
    crm.calories,
    crm.Unit_ID,
    crm.Completion_Time
FROM 
    Checkin_Record_migration crm
JOIN 
    Customer c ON c.Customer_Number = crm.customer_id
WHERE NOT EXISTS (
    SELECT 1 FROM Checkin_Record cr 
    WHERE cr.Customer_ID = c.ID
    AND cr.Checkin_Type_ID = crm.Checkin_Type_ID
    AND cr.Completion_Time = crm.Completion_Time
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Checkin_Record (Customer_ID, Checkin_Type_ID, Quantity, calories, Unit_ID, Completion_Time)
SELECT * FROM checkin_records_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS checkin_records_to_insert;
DROP TABLE IF EXISTS Checkin_Record_migration;
EOF
fi

# 处理Checkin_Type表
if [ -f "${EXPORT_DIR}/Checkin_Type.sql" ]; then
    echo -e "${YELLOW}处理Checkin_Type表的映射...${NC}"
    sed -i '' 's/`Checkin_Type`/`Checkin_Type_migration`/g' "${EXPORT_DIR}/Checkin_Type.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Checkin_Type_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Checkin_Type_migration\`;
CREATE TABLE IF NOT EXISTS \`Checkin_Type_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`Name\` varchar(100) NOT NULL,
  \`Icon\` text,
  \`Met\` decimal(4,1) DEFAULT NULL,
  PRIMARY KEY (\`ID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Checkin_Type.sql;

-- 将不存在的记录保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS checkin_types_to_insert AS
SELECT 
    ctm.ID,
    ctm.Name,
    ctm.Icon,
    ctm.Met
FROM 
    Checkin_Type_migration ctm
WHERE NOT EXISTS (
    SELECT 1 FROM Checkin_Type ct 
    WHERE ct.ID = ctm.ID
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Checkin_Type (ID, Name, Icon, Met)
SELECT * FROM checkin_types_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS checkin_types_to_insert;
DROP TABLE IF EXISTS Checkin_Type_migration;
EOF
fi

# 处理Checkin_Unit表
if [ -f "${EXPORT_DIR}/Checkin_Unit.sql" ]; then
    echo -e "${YELLOW}处理Checkin_Unit表的映射...${NC}"
    sed -i '' 's/`Checkin_Unit`/`Checkin_Unit_migration`/g' "${EXPORT_DIR}/Checkin_Unit.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Checkin_Unit_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Checkin_Unit_migration\`;
CREATE TABLE IF NOT EXISTS \`Checkin_Unit_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`Name\` varchar(50) NOT NULL,
  PRIMARY KEY (\`ID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Checkin_Unit.sql;

-- 将不存在的记录保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS checkin_units_to_insert AS
SELECT 
    cum.ID,
    cum.Name
FROM 
    Checkin_Unit_migration cum
WHERE NOT EXISTS (
    SELECT 1 FROM Checkin_Unit cu 
    WHERE cu.ID = cum.ID
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Checkin_Unit (ID, Name)
SELECT * FROM checkin_units_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS checkin_units_to_insert;
DROP TABLE IF EXISTS Checkin_Unit_migration;
EOF
fi

# 处理Diet_Record表
if [ -f "${EXPORT_DIR}/Diet_Record.sql" ]; then
    echo -e "${YELLOW}处理Diet_Record表的映射...${NC}"
    sed -i '' 's/`Diet_Record`/`Diet_Record_migration`/g' "${EXPORT_DIR}/Diet_Record.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Diet_Record_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Diet_Record_migration\`;
CREATE TABLE IF NOT EXISTS \`Diet_Record_migration\` (
  \`id\` int NOT NULL AUTO_INCREMENT,
  \`phone\` varchar(20) NOT NULL,
  \`meal_type_id\` int NOT NULL,
  \`description\` text NOT NULL,
  \`calories\` decimal(10,2) DEFAULT NULL,
  \`record_time\` timestamp NOT NULL,
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`meal_type_id\` (\`meal_type_id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Diet_Record.sql;

-- 将不存在的记录保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS diet_records_to_insert AS
SELECT 
    c.ID as Customer_ID,
    drm.meal_type_id,
    drm.description,
    drm.calories,
    drm.record_time,
    drm.created_at,
    drm.updated_at
FROM 
    Diet_Record_migration drm
JOIN 
    Customer_Phone cp ON cp.Phone = drm.phone
JOIN 
    Customer c ON c.ID = cp.Customer_ID
WHERE NOT EXISTS (
    SELECT 1 FROM Diet_Record dr 
    WHERE dr.Customer_ID = c.ID
    AND dr.record_time = drm.record_time
    AND dr.description = drm.description
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Diet_Record (Customer_ID, meal_type_id, description, calories, record_time, created_at, updated_at)
SELECT * FROM diet_records_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS diet_records_to_insert;
DROP TABLE IF EXISTS Diet_Record_migration;
EOF
fi

# 处理Checkin_Goal表
if [ -f "${EXPORT_DIR}/Checkin_Goal.sql" ]; then
    echo -e "${YELLOW}处理Checkin_Goal表的映射...${NC}"
    sed -i '' 's/`Checkin_Goal`/`Checkin_Goal_migration`/g' "${EXPORT_DIR}/Checkin_Goal.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Checkin_Goal_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Checkin_Goal_migration\`;
CREATE TABLE IF NOT EXISTS \`Checkin_Goal_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`phone\` varchar(20) NOT NULL,
  \`customer_id\` varchar(50) NOT NULL,
  \`Checkin_Type_ID\` int NOT NULL,
  \`Quantity\` decimal(10,2) NOT NULL,
  \`Unit_ID\` int NOT NULL,
  \`Interval_ID\` int NOT NULL,
  \`comparison_operator\` varchar(2) DEFAULT '>=',
  \`is_quantity_required\` tinyint DEFAULT '1',
  PRIMARY KEY (\`ID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Checkin_Goal.sql;

-- 将不存在的记录保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS checkin_goals_to_insert AS
SELECT 
    c.ID as Customer_ID,
    cgm.Checkin_Type_ID,
    cgm.Quantity,
    cgm.Unit_ID,
    cgm.Interval_ID,
    cgm.comparison_operator,
    cgm.is_quantity_required
FROM 
    Checkin_Goal_migration cgm
JOIN 
    Customer c ON c.Customer_Number = cgm.customer_id
WHERE NOT EXISTS (
    SELECT 1 FROM Checkin_Goal cg 
    WHERE cg.Customer_ID = c.ID
    AND cg.Checkin_Type_ID = cgm.Checkin_Type_ID
    AND cg.Interval_ID = cgm.Interval_ID
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Checkin_Goal (Customer_ID, Checkin_Type_ID, Quantity, Unit_ID, Interval_ID, comparison_operator, is_quantity_required)
SELECT * FROM checkin_goals_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS checkin_goals_to_insert;
DROP TABLE IF EXISTS Checkin_Goal_migration;
EOF
fi

# 处理Prompt表
if [ -f "${EXPORT_DIR}/Prompt.sql" ]; then
    echo -e "${YELLOW}处理Prompt表的映射...${NC}"
    sed -i '' 's/`Prompt`/`Prompt_migration`/g' "${EXPORT_DIR}/Prompt.sql"
    # 添加临时表创建语句
    cat > "${EXPORT_DIR}/Prompt_transform.sql" << EOF
-- 在目标数据库创建临时表
DROP TABLE IF EXISTS \`Prompt_migration\`;
CREATE TABLE IF NOT EXISTS \`Prompt_migration\` (
  \`ID\` int NOT NULL AUTO_INCREMENT,
  \`UserID\` int NOT NULL,
  \`Advice_Module_ID\` int NOT NULL,
  \`Advice_Type_ID\` int NOT NULL,
  \`Prompt\` text NOT NULL,
  \`isActive\` tinyint DEFAULT '1',
  PRIMARY KEY (\`ID\`),
  KEY \`UserID\` (\`UserID\`),
  KEY \`Advice_Module_ID\` (\`Advice_Module_ID\`),
  KEY \`Advice_Type_ID\` (\`Advice_Type_ID\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入数据 (使用相对路径)
SOURCE ${EXPORT_DIR}/Prompt.sql;

-- 将不存在的记录保存到临时表
CREATE TEMPORARY TABLE IF NOT EXISTS prompts_to_insert AS
SELECT 
    pm.ID,
    pm.UserID,
    pm.Advice_Module_ID,
    pm.Advice_Type_ID,
    pm.Prompt,
    pm.isActive
FROM 
    Prompt_migration pm
WHERE NOT EXISTS (
    SELECT 1 FROM Prompt p 
    WHERE p.ID = pm.ID
);

-- 将数据从临时表转移到目标表（使用INSERT IGNORE跳过冲突）
INSERT IGNORE INTO Prompt (ID, UserID, Advice_Module_ID, Advice_Type_ID, Prompt, isActive)
SELECT * FROM prompts_to_insert;

-- 删除临时表
DROP TEMPORARY TABLE IF EXISTS prompts_to_insert;
DROP TABLE IF EXISTS Prompt_migration;
EOF
fi

# 合并所有转换脚本到一个文件
cat > "${EXPORT_DIR}/complete_migration.sql" << EOF
-- 完整迁移脚本
-- 生成时间：$(date)

-- 设置安全模式
SET SQL_SAFE_UPDATES = 0;
SET FOREIGN_KEY_CHECKS = 0;

-- 导入和转换表数据
EOF

# 需要按照正确的顺序添加转换脚本（先创建表，再处理依赖关系）
# 添加各个转换脚本
if [ -f "${EXPORT_DIR}/Customer_transform.sql" ]; then
    cat "${EXPORT_DIR}/Customer_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

if [ -f "${EXPORT_DIR}/Orders_transform.sql" ]; then
    cat "${EXPORT_DIR}/Orders_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

if [ -f "${EXPORT_DIR}/Review_transform.sql" ]; then
    cat "${EXPORT_DIR}/Review_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

if [ -f "${EXPORT_DIR}/Exam_transform.sql" ]; then
    cat "${EXPORT_DIR}/Exam_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

if [ -f "${EXPORT_DIR}/Summary_transform.sql" ]; then
    cat "${EXPORT_DIR}/Summary_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Review_Summary映射到Order_Summary关系
if [ -f "${EXPORT_DIR}/Review_Summary_transform.sql" ]; then
    cat "${EXPORT_DIR}/Review_Summary_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Summary_Exam映射到Exam_Details
if [ -f "${EXPORT_DIR}/Summary_Exam_transform.sql" ]; then
    cat "${EXPORT_DIR}/Summary_Exam_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Advice表迁移逻辑
if [ -f "${EXPORT_DIR}/Advice_transform.sql" ]; then
    cat "${EXPORT_DIR}/Advice_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Physical_Exam_Record表迁移逻辑
if [ -f "${EXPORT_DIR}/Physical_Exam_Record_transform.sql" ]; then
    cat "${EXPORT_DIR}/Physical_Exam_Record_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Checkin_Record表迁移逻辑
if [ -f "${EXPORT_DIR}/Checkin_Record_transform.sql" ]; then
    cat "${EXPORT_DIR}/Checkin_Record_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Checkin_Type表迁移逻辑
if [ -f "${EXPORT_DIR}/Checkin_Type_transform.sql" ]; then
    cat "${EXPORT_DIR}/Checkin_Type_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Checkin_Unit表迁移逻辑
if [ -f "${EXPORT_DIR}/Checkin_Unit_transform.sql" ]; then
    cat "${EXPORT_DIR}/Checkin_Unit_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Diet_Record表迁移逻辑
if [ -f "${EXPORT_DIR}/Diet_Record_transform.sql" ]; then
    cat "${EXPORT_DIR}/Diet_Record_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Checkin_Goal表迁移逻辑
if [ -f "${EXPORT_DIR}/Checkin_Goal_transform.sql" ]; then
    cat "${EXPORT_DIR}/Checkin_Goal_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加Prompt表迁移逻辑
if [ -f "${EXPORT_DIR}/Prompt_transform.sql" ]; then
    cat "${EXPORT_DIR}/Prompt_transform.sql" >> "${EXPORT_DIR}/complete_migration.sql"
    echo "" >> "${EXPORT_DIR}/complete_migration.sql"
fi

# 添加结束语句
cat >> "${EXPORT_DIR}/complete_migration.sql" << EOF
-- 恢复安全设置
SET FOREIGN_KEY_CHECKS = 1;
SET SQL_SAFE_UPDATES = 1;

-- 迁移完成
SELECT 'Migration completed successfully' as Status;
EOF

echo -e "${GREEN}完整迁移脚本已生成：${EXPORT_DIR}/complete_migration.sql${NC}"

# 执行迁移脚本
execute_migration() {
    # 通过管道执行SQL脚本，能够获取执行路径
    local sql_file=$1
    local db=$2
    
    # 获取当前工作目录的绝对路径
    local current_dir=$(pwd)
    
    echo -e "${YELLOW}执行脚本: $sql_file${NC}"
    echo -e "${YELLOW}从目录: $current_dir${NC}"
    
    # 创建一个临时文件，添加工作目录设置
    local temp_sql="/tmp/temp_migration_${TIMESTAMP}.sql"
    echo "-- 设置工作目录" > $temp_sql
    echo "USE $db;" >> $temp_sql
    echo "SOURCE $current_dir/$sql_file;" >> $temp_sql
    
    # 执行SQL脚本
    mysql -h $HOST -P $PORT -u $USER -p$PASSWORD < $temp_sql
    
    # 清理临时文件
    rm -f $temp_sql
    
    # 返回执行结果
    return $?
}

# 验证迁移结果
verify_migration() {
    echo -e "${YELLOW}正在验证迁移结果...${NC}"
    
    # 获取源数据库和目标数据库的统计信息
    echo -e "${YELLOW}源数据库(${SOURCE_DB})和目标数据库(${TARGET_DB})的数据统计:${NC}"
    
    mysql -h $HOST -P $PORT -u $USER -p$PASSWORD -e "
    SELECT 'Customer表' as Table_Name, 
        (SELECT COUNT(*) FROM ${SOURCE_DB}.Customer) as Source_Count, 
        (SELECT COUNT(*) FROM ${TARGET_DB}.Customer) as Target_Count;
        
    SELECT 'Orders表' as Table_Name,
        (SELECT COUNT(*) FROM ${SOURCE_DB}.Orders) as Source_Count,
        (SELECT COUNT(*) FROM ${TARGET_DB}.Orders) as Target_Count;
        
    SELECT 'Review表' as Table_Name,
        (SELECT COUNT(*) FROM ${SOURCE_DB}.Review WHERE reviewId IS NOT NULL) as Source_Count,
        (SELECT COUNT(*) FROM ${TARGET_DB}.Review WHERE reviewId IS NOT NULL) as Target_Count;
        
    SELECT 'Exam表' as Table_Name,
        (SELECT COUNT(*) FROM ${SOURCE_DB}.Exam) as Source_Count,
        (SELECT COUNT(*) FROM ${TARGET_DB}.Exam) as Target_Count;
        
    SELECT 'Summary表' as Table_Name,
        (SELECT COUNT(*) FROM ${SOURCE_DB}.Summary) as Source_Count,
        (SELECT COUNT(*) FROM ${TARGET_DB}.Summary) as Target_Count;
        
    SELECT 'Prompt表' as Table_Name,
        (SELECT COUNT(*) FROM ${SOURCE_DB}.Prompt) as Source_Count,
        (SELECT COUNT(*) FROM ${TARGET_DB}.Prompt) as Target_Count;
    "
    
    # 检查是否有未迁移的数据
    echo -e "${YELLOW}检查是否有未迁移的数据...${NC}"
    
    # 创建临时SQL文件
    local temp_verify="/tmp/verify_migration_$TIMESTAMP.sql"
    cat > $temp_verify << EOF
    -- 检查是否所有客户都已迁移
    SELECT 
        'Customer' as Table_Name,
        COUNT(*) as Missing_Records
    FROM 
        ${SOURCE_DB}.Customer sc
    WHERE 
        NOT EXISTS (
            SELECT 1 FROM ${TARGET_DB}.Customer tc 
            WHERE tc.Customer_Number = sc.customer_id
        )
    UNION
    -- 检查是否所有订单都已迁移
    SELECT 
        'Orders' as Table_Name,
        COUNT(*) as Missing_Records
    FROM 
        ${SOURCE_DB}.Orders so
    WHERE 
        NOT EXISTS (
            SELECT 1 FROM ${TARGET_DB}.Orders o 
            WHERE o.OrderID = so.OrderID
        )
    UNION
    -- 检查是否所有评审都已迁移
    SELECT 
        'Review' as Table_Name,
        COUNT(*) as Missing_Records
    FROM 
        ${SOURCE_DB}.Review sr
    WHERE 
        sr.reviewId IS NOT NULL AND sr.reviewId != '' AND
        NOT EXISTS (
            SELECT 1 FROM ${TARGET_DB}.Review r 
            WHERE r.reviewId = sr.reviewId
        )
    UNION
    -- 检查是否所有总结都已迁移
    SELECT 
        'Summary' as Table_Name,
        COUNT(*) as Missing_Records
    FROM 
        ${SOURCE_DB}.Summary ss
    WHERE 
        NOT EXISTS (
            SELECT 1 FROM ${TARGET_DB}.Summary s 
            WHERE s.summaryID = ss.summaryID
        )
    UNION
    -- 检查是否所有Prompt都已迁移
    SELECT 
        'Prompt' as Table_Name,
        COUNT(*) as Missing_Records
    FROM 
        ${SOURCE_DB}.Prompt sp
    WHERE 
        NOT EXISTS (
            SELECT 1 FROM ${TARGET_DB}.Prompt p 
            WHERE p.ID = sp.ID
        );
EOF
    
    # 执行验证
    mysql -h $HOST -P $PORT -u $USER -p$PASSWORD < $temp_verify
    
    # 清理临时文件
    rm -f $temp_verify
}

# 询问是否执行迁移
echo -e "${YELLOW}是否执行迁移脚本? (y/n)${NC}"
read -p "" execute_choice
if [[ $execute_choice == "y" || $execute_choice == "Y" ]]; then
    # 首先确保目标数据库表结构已创建
    echo -e "${YELLOW}首先确保目标数据库表结构已创建...${NC}"
    if [ -f "nestjs/sql/create_tables.sql" ]; then
        # 使用临时变量存储当前目录
        current_dir=$(pwd)
        
        # 创建临时SQL文件用于执行表结构创建
        temp_tables_sql="/tmp/create_tables_${TIMESTAMP}.sql"
        echo "-- 设置目标数据库" > $temp_tables_sql
        echo "USE $TARGET_DB;" >> $temp_tables_sql
        cat "nestjs/sql/create_tables.sql" >> $temp_tables_sql
        
        echo -e "${YELLOW}执行表结构创建脚本...${NC}"
        mysql -h $HOST -P $PORT -u $USER -p$PASSWORD < $temp_tables_sql
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}表结构创建成功${NC}"
        else
            echo -e "${RED}表结构创建失败，请检查错误信息${NC}"
            read -p "是否继续迁移数据? (y/n): " continue_choice
            if [[ $continue_choice != "y" && $continue_choice != "Y" ]]; then
                echo -e "${RED}用户取消操作${NC}"
                exit 1
            fi
        fi
        
        # 清理临时文件
        rm -f $temp_tables_sql
    else
        echo -e "${YELLOW}未找到create_tables.sql文件，跳过表结构创建${NC}"
        echo -e "${RED}警告：如果目标数据库中缺少必要的表结构，迁移可能会失败${NC}"
        read -p "是否继续? (y/n): " continue_choice
        if [[ $continue_choice != "y" && $continue_choice != "Y" ]]; then
            echo -e "${RED}用户取消操作${NC}"
            exit 1
        fi
    fi
    
    # 执行Customer表迁移
    echo -e "${YELLOW}执行Customer表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Customer_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Customer_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Customer表迁移成功${NC}"
        else
            echo -e "${RED}Customer表迁移失败${NC}"
        fi
    fi
    
    # 执行Orders表迁移
    echo -e "${YELLOW}执行Orders表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Orders_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Orders_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Orders表迁移成功${NC}"
        else
            echo -e "${RED}Orders表迁移失败${NC}"
        fi
    fi
    
    # 执行Review表迁移
    echo -e "${YELLOW}执行Review表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Review_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Review_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Review表迁移成功${NC}"
        else
            echo -e "${RED}Review表迁移失败${NC}"
        fi
    fi
    
    # 执行Exam表迁移
    echo -e "${YELLOW}执行Exam表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Exam_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Exam_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Exam表迁移成功${NC}"
        else
            echo -e "${RED}Exam表迁移失败${NC}"
        fi
    fi
    
    # 执行Summary表迁移
    echo -e "${YELLOW}执行Summary表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Summary_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Summary_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Summary表迁移成功${NC}"
        else
            echo -e "${RED}Summary表迁移失败${NC}"
        fi
    fi
    
    # 执行Review_Summary表迁移
    echo -e "${YELLOW}执行Review_Summary表的关系映射...${NC}"
    if [ -f "${EXPORT_DIR}/Review_Summary_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Review_Summary_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Review_Summary关系映射成功${NC}"
        else
            echo -e "${RED}Review_Summary关系映射失败${NC}"
        fi
    fi
    
    # 执行Summary_Exam表到Exam_Details的映射
    echo -e "${YELLOW}执行Summary_Exam表到Exam_Details的映射...${NC}"
    if [ -f "${EXPORT_DIR}/Summary_Exam_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Summary_Exam_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Summary_Exam到Exam_Details映射成功${NC}"
        else
            echo -e "${RED}Summary_Exam到Exam_Details映射失败${NC}"
        fi
    fi
    
    # 执行Advice表迁移
    echo -e "${YELLOW}执行Advice表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Advice_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Advice_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Advice表迁移成功${NC}"
        else
            echo -e "${RED}Advice表迁移失败${NC}"
        fi
    fi
    
    # 执行Physical_Exam_Record表迁移
    echo -e "${YELLOW}执行Physical_Exam_Record表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Physical_Exam_Record_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Physical_Exam_Record_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Physical_Exam_Record表迁移成功${NC}"
        else
            echo -e "${RED}Physical_Exam_Record表迁移失败${NC}"
        fi
    fi
    
    # 执行Checkin_Record表迁移
    echo -e "${YELLOW}执行Checkin_Record表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Checkin_Record_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Checkin_Record_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Checkin_Record表迁移成功${NC}"
        else
            echo -e "${RED}Checkin_Record表迁移失败${NC}"
        fi
    fi
    
    # 执行Checkin_Type表迁移
    echo -e "${YELLOW}执行Checkin_Type表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Checkin_Type_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Checkin_Type_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Checkin_Type表迁移成功${NC}"
        else
            echo -e "${RED}Checkin_Type表迁移失败${NC}"
        fi
    fi
    
    # 执行Checkin_Unit表迁移
    echo -e "${YELLOW}执行Checkin_Unit表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Checkin_Unit_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Checkin_Unit_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Checkin_Unit表迁移成功${NC}"
        else
            echo -e "${RED}Checkin_Unit表迁移失败${NC}"
        fi
    fi
    
    # 执行Diet_Record表迁移
    echo -e "${YELLOW}执行Diet_Record表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Diet_Record_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Diet_Record_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Diet_Record表迁移成功${NC}"
        else
            echo -e "${RED}Diet_Record表迁移失败${NC}"
        fi
    fi
    
    # 执行Checkin_Goal表迁移
    echo -e "${YELLOW}执行Checkin_Goal表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Checkin_Goal_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Checkin_Goal_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Checkin_Goal表迁移成功${NC}"
        else
            echo -e "${RED}Checkin_Goal表迁移失败${NC}"
        fi
    fi
    
    # 执行Prompt表迁移
    echo -e "${YELLOW}执行Prompt表迁移...${NC}"
    if [ -f "${EXPORT_DIR}/Prompt_transform.sql" ]; then
        execute_migration "${EXPORT_DIR}/Prompt_transform.sql" $TARGET_DB
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}Prompt表迁移成功${NC}"
        else
            echo -e "${RED}Prompt表迁移失败${NC}"
        fi
    fi
    
    # 验证所有迁移结果
    verify_migration
else
    echo -e "${YELLOW}已跳过执行迁移脚本${NC}"
    echo -e "${YELLOW}您可以稍后手动执行:${NC}"
    echo -e "${YELLOW}mysql -h $HOST -P $PORT -u $USER -p$PASSWORD -e \"USE $TARGET_DB; SOURCE $(pwd)/${EXPORT_DIR}/complete_migration.sql;\"${NC}"
fi

echo -e "${YELLOW}====================================================${NC}"
echo -e "${YELLOW}====================================================${NC}"
