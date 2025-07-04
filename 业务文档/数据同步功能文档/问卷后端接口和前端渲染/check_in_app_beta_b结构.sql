/*
 Navicat Premium Dump SQL

 Source Server         : check_in_app_beta
 Source Server Type    : MySQL
 Source Server Version : 80403 (8.4.3)
 Source Host           : 210.12.11.251:58033
 Source Schema         : check_in_app_beta_b

 Target Server Type    : MySQL
 Target Server Version : 80403 (8.4.3)
 File Encoding         : 65001

 Date: 01/07/2025 09:28:08
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for AI_Model
-- ----------------------------
DROP TABLE IF EXISTS `AI_Model`;
CREATE TABLE `AI_Model`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `ai_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `ai_tag` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `ai_desc` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `is_enable` int NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Advice
-- ----------------------------
DROP TABLE IF EXISTS `Advice`;
CREATE TABLE `Advice`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NULL DEFAULT NULL,
  `Advice_Module_ID` int NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  `Advice_Text` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Assign_User_ID` int NOT NULL,
  `Advice_User_ID` int NOT NULL,
  `datetime` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Enable` tinyint NULL DEFAULT 0,
  `AI_Created` tinyint NULL DEFAULT NULL,
  `service_notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '服务备注',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 323 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Advice_Edit_Log
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Edit_Log`;
CREATE TABLE `Advice_Edit_Log`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Advice_ID` int NOT NULL,
  `Advice_Text` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  `Submit_User_ID` int NOT NULL DEFAULT 0,
  `Submit_Time` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Is_AI_Generated` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 600 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Advice_Module
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Module`;
CREATE TABLE `Advice_Module`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Advice_Module_Advice_Type
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Module_Advice_Type`;
CREATE TABLE `Advice_Module_Advice_Type`  (
  `Advice_Module_ID` int NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  PRIMARY KEY (`Advice_Module_ID`, `Advice_Type_ID`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Advice_Type
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Type`;
CREATE TABLE `Advice_Type`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Campus
-- ----------------------------
DROP TABLE IF EXISTS `Campus`;
CREATE TABLE `Campus`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `GroupID` int NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Checkin_Goal
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Goal`;
CREATE TABLE `Checkin_Goal`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL,
  `Checkin_Type_ID` int NOT NULL,
  `Quantity` decimal(10, 2) NOT NULL,
  `Unit_ID` int NOT NULL,
  `Interval_ID` int NOT NULL,
  `comparison_operator` varchar(2) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT '>=',
  `is_quantity_required` tinyint NULL DEFAULT 1,
  PRIMARY KEY (`ID`, `Customer_ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 255 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Checkin_Interval
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Interval`;
CREATE TABLE `Checkin_Interval`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Checkin_Record
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Record`;
CREATE TABLE `Checkin_Record`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL,
  `Checkin_Type_ID` int NOT NULL,
  `Quantity` decimal(10, 2) NULL DEFAULT NULL,
  `calories` decimal(10, 2) NULL DEFAULT NULL,
  `Unit_ID` int NOT NULL,
  `Completion_Time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`, `Customer_ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 450 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Checkin_Type
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Type`;
CREATE TABLE `Checkin_Type`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Icon` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'icon svg图标',
  `Met` decimal(4, 1) NULL DEFAULT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 19 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Checkin_Unit
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Unit`;
CREATE TABLE `Checkin_Unit`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Custom_Supplementary_Prompt
-- ----------------------------
DROP TABLE IF EXISTS `Custom_Supplementary_Prompt`;
CREATE TABLE `Custom_Supplementary_Prompt`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL,
  `Custom_Prompt` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Created_At` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 39 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer
-- ----------------------------
DROP TABLE IF EXISTS `Customer`;
CREATE TABLE `Customer`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_Number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '客户身份证号码',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '姓名',
  `gender` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '性别',
  `birthday` date NULL DEFAULT NULL COMMENT '生日',
  `status` int NULL DEFAULT 0 COMMENT '状态',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮箱',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '地址',
  `occupation` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '职业',
  `marital_status` tinyint NULL DEFAULT NULL COMMENT '婚姻状况(0-未知 1-未婚 2-已婚 3-离异 4-丧偶)',
  `insurance_type` tinyint NULL DEFAULT NULL COMMENT '医保类型(1-城镇职工 2-城乡居民 3-商业保险 4-自费)',
  `blood_type` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '血型',
  `emergency_contact` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '紧急联系人',
  `emergency_phone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '紧急联系电话',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_customer_number`(`Customer_Number` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 28718 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Lifestyle
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Lifestyle`;
CREATE TABLE `Customer_Lifestyle`  (
  `lifestyle_id` bigint NOT NULL AUTO_INCREMENT COMMENT '生活方式ID',
  `customer_id` bigint NOT NULL COMMENT '客户ID',
  `smoking_status` tinyint NULL DEFAULT NULL COMMENT '吸烟状况(0-不吸 1-偶尔 2-经常 3-已戒)',
  `drinking_status` tinyint NULL DEFAULT NULL COMMENT '饮酒状况(0-不饮 1-偶尔 2-经常 3-已戒)',
  `exercise_frequency` tinyint NULL DEFAULT NULL COMMENT '锻炼频率(0-不锻炼 1-每周1-2次 2-每周3-5次 3-每天)',
  `exercise_duration` int NULL DEFAULT NULL COMMENT '每次锻炼时长(分钟)',
  `sleep_quality` tinyint NULL DEFAULT NULL COMMENT '睡眠质量(1-很好 2-较好 3-一般 4-较差 5-很差)',
  `sleep_duration` decimal(3, 1) NULL DEFAULT NULL COMMENT '平均睡眠时长(小时)',
  `diet_habit` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '饮食习惯',
  `psychological_status` tinyint NULL DEFAULT NULL COMMENT '心理状态(1-很好 2-较好 3-一般 4-较差 5-很差)',
  `stress_level` tinyint NULL DEFAULT NULL COMMENT '压力水平(1-很低 2-较低 3-中等 4-较高 5-很高)',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`lifestyle_id`) USING BTREE,
  UNIQUE INDEX `uk_customer_id`(`customer_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '生活方式表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Lifestyle_Detail
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Lifestyle_Detail`;
CREATE TABLE `Customer_Lifestyle_Detail`  (
  `detail_id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL COMMENT '客户ID',
  `dict_id` bigint NOT NULL COMMENT '字典类型ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '内容描述',
  `operator` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `operator_id` int NULL DEFAULT NULL COMMENT '操作人ID，对应User表的ID',
  PRIMARY KEY (`detail_id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  CONSTRAINT `FK_Customer_Lifestyle` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Lifestyle_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 46 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户生活质量明细表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Medical_History
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Medical_History`;
CREATE TABLE `Customer_Medical_History`  (
  `history_id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL COMMENT '客户ID',
  `dict_id` bigint NOT NULL COMMENT '字典类型ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '内容描述',
  `operator` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `operator_id` int NULL DEFAULT NULL COMMENT '操作人ID，对应User表的ID',
  PRIMARY KEY (`history_id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  CONSTRAINT `FK_Customer_Medical_History` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Medical_History_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 29 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户既往病史表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Medication
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Medication`;
CREATE TABLE `Customer_Medication`  (
  `medication_id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL COMMENT '客户ID',
  `dict_id` bigint NOT NULL COMMENT '字典类型ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '内容描述',
  `operator` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `operator_id` int NULL DEFAULT NULL COMMENT '操作人ID，对应User表的ID',
  PRIMARY KEY (`medication_id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  CONSTRAINT `FK_Customer_Medication` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Medication_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户用药信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Phone
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Phone`;
CREATE TABLE `Customer_Phone`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL COMMENT '关联客户主键ID',
  `Phone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '客户手机号码',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 28707 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户手机号码表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Department
-- ----------------------------
DROP TABLE IF EXISTS `Department`;
CREATE TABLE `Department`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `CampusID` int NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Dictionary
-- ----------------------------
DROP TABLE IF EXISTS `Dictionary`;
CREATE TABLE `Dictionary`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类别:MEDICAL_HISTORY-病史类型,MEDICATION-用药类型,LIFESTYLE-生活方式类型',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类型编码',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类型名称',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '类型描述',
  `sort_order` int NULL DEFAULT 0 COMMENT '排序顺序',
  `is_active` tinyint NULL DEFAULT 1 COMMENT '是否启用',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_category_code`(`category` ASC, `code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 25 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '通用字典表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Diet_Record
-- ----------------------------
DROP TABLE IF EXISTS `Diet_Record`;
CREATE TABLE `Diet_Record`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL,
  `meal_type_id` int NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `calories` decimal(10, 2) NULL DEFAULT NULL,
  `record_time` timestamp NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 518 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Exam
-- ----------------------------
DROP TABLE IF EXISTS `Exam`;
CREATE TABLE `Exam`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Exam_Name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '检查项目名称',
  `Report_Datetime` datetime NULL DEFAULT NULL,
  `Review_Datetime` datetime NULL DEFAULT NULL,
  `hospital_id` int NOT NULL COMMENT '医院 ID',
  `system_id` int NOT NULL COMMENT '医院系统类型',
  `api_id` int NOT NULL COMMENT '医院系统接口',
  `Created_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '创建时间',
  `Updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `ReportURL` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '电子报告',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 306944 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户体检检查项目' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Exam_Details
-- ----------------------------
DROP TABLE IF EXISTS `Exam_Details`;
CREATE TABLE `Exam_Details`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Exam_Main_ID` int NULL DEFAULT NULL COMMENT '检查项目编码',
  `Item_Name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '检查子项目',
  `Text_Value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '检验结果描述',
  `Diagnosis` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '诊断结论',
  `Unit` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '单位',
  `Ref_Range` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '参考范围',
  `Hint` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '提示',
  `Result_Flag` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '值标识',
  `Is_Risk` tinyint(1) NULL DEFAULT NULL COMMENT '是否阳性',
  `Sort` int NULL DEFAULT NULL COMMENT '排序',
  `hospital_id` int NOT NULL COMMENT '医院 ID',
  `system_id` int NOT NULL COMMENT '医院系统类型',
  `api_id` int NOT NULL COMMENT '医院系统接口',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_exam_details_composite`(`Exam_Main_ID` ASC, `Item_Name` ASC, `hospital_id` ASC, `system_id` ASC, `api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2244483 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '检查项目详情' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup
-- ----------------------------
DROP TABLE IF EXISTS `Followup`;
CREATE TABLE `Followup`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL COMMENT '客户ID（外键，关联Customer.ID）',
  `dict_id` bigint NOT NULL COMMENT '字典类型ID（外键，关联Followup_Dictionary表，存储随访类型）',
  `followup_role` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '随访角色（如医生、健管师等）【已弃用，保留向后兼容】',
  `role_id` int NULL DEFAULT NULL COMMENT '角色ID（关联系统角色表）',
  `staff_id` int NULL DEFAULT NULL COMMENT '人员ID（关联系统用户表）',
  `followup_date` date NOT NULL COMMENT '随访日期',
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '随访内容',
  `next_followup_date` date NULL DEFAULT NULL COMMENT '下次随访日期（可选，非必填）',
  `status_dict_id` bigint NOT NULL COMMENT '字典类型ID（外键，关联Followup_Dictionary表，存储随访状态）',
  `operator_at` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  `operator_by` int NULL DEFAULT NULL COMMENT '操作人ID（关联系统用户表）',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  INDEX `idx_status_dict_id`(`status_dict_id` ASC) USING BTREE,
  INDEX `idx_role_id`(`role_id` ASC) USING BTREE,
  INDEX `idx_staff_id`(`staff_id` ASC) USING BTREE,
  CONSTRAINT `FK_Followup_Customer` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Followup_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Followup_Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Followup_Status_Dict` FOREIGN KEY (`status_dict_id`) REFERENCES `Followup_Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 20 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户随访记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_Dictionary
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Dictionary`;
CREATE TABLE `Followup_Dictionary`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类别:FOLLOWUP_TYPE-随访类型,FOLLOWUP_STATUS-随访状态',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类型编码',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '类型名称',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '类型描述',
  `sort_order` int NULL DEFAULT 0 COMMENT '排序顺序',
  `is_active` tinyint NULL DEFAULT 1 COMMENT '是否启用',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_category_code`(`category` ASC, `code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访通用字典表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Groups
-- ----------------------------
DROP TABLE IF EXISTS `Groups`;
CREATE TABLE `Groups`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Hospital
-- ----------------------------
DROP TABLE IF EXISTS `Hospital`;
CREATE TABLE `Hospital`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '医院名称',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '医院代码',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '医院地址',
  `contact_person` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系人',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Hospital_System
-- ----------------------------
DROP TABLE IF EXISTS `Hospital_System`;
CREATE TABLE `Hospital_System`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '系统提供商名称',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '系统提供商代码',
  `system_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '系统类型',
  `contact_person` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系人',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Hospital_System_Api
-- ----------------------------
DROP TABLE IF EXISTS `Hospital_System_Api`;
CREATE TABLE `Hospital_System_Api`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `hospital_id` int NULL DEFAULT NULL COMMENT '关联的医院ID',
  `system_id` int NULL DEFAULT NULL COMMENT '关联的系统提供商ID',
  `tag` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '标签',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'API名称',
  `api_tenant_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '租户ID',
  `api_tenant_url` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '租户URL',
  `api_client_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '客户端ID',
  `api_client_secret` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '客户端密钥',
  `report_url_prefix` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '报告URL前缀',
  `is_enable` int NULL DEFAULT 0 COMMENT '是否启用',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `article_url` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '文章 URL 链接',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 24 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Meal_Type
-- ----------------------------
DROP TABLE IF EXISTS `Meal_Type`;
CREATE TABLE `Meal_Type`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `is_active` tinyint(1) NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Order_Custom_Prompt
-- ----------------------------
DROP TABLE IF EXISTS `Order_Custom_Prompt`;
CREATE TABLE `Order_Custom_Prompt`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Order_ID` int NULL DEFAULT NULL,
  `Custom_Prompt` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `Created_At` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_At` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Order_Exam
-- ----------------------------
DROP TABLE IF EXISTS `Order_Exam`;
CREATE TABLE `Order_Exam`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` int NOT NULL COMMENT '订单ID',
  `ExamID` int NOT NULL COMMENT '检查项目ID',
  `hospital_id` int NOT NULL DEFAULT 1 COMMENT '医院ID',
  `system_id` int NOT NULL DEFAULT 1 COMMENT '系统ID',
  `api_id` int NULL DEFAULT NULL COMMENT '接口ID',
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `idx_order_exam`(`OrderID` ASC, `ExamID` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 326924 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户订单与检查项目关联表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Order_Review
-- ----------------------------
DROP TABLE IF EXISTS `Order_Review`;
CREATE TABLE `Order_Review`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` int NOT NULL COMMENT '订单ID',
  `ReviewID` int NOT NULL COMMENT '电子报告ID',
  `hospital_id` int NOT NULL DEFAULT 1 COMMENT '医院ID',
  `system_id` int NOT NULL DEFAULT 1 COMMENT '系统ID',
  `api_id` int NULL DEFAULT NULL COMMENT '接口ID',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 33410 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Order_Summary
-- ----------------------------
DROP TABLE IF EXISTS `Order_Summary`;
CREATE TABLE `Order_Summary`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` int NOT NULL COMMENT '订单ID',
  `SummaryID` int NOT NULL COMMENT '总检小结ID',
  `hospital_id` int NOT NULL DEFAULT 1 COMMENT '医院ID',
  `system_id` int NOT NULL DEFAULT 1 COMMENT '系统ID',
  `api_id` int NULL DEFAULT NULL COMMENT '接口ID',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 156862 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单与总检小结表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Orders
-- ----------------------------
DROP TABLE IF EXISTS `Orders`;
CREATE TABLE `Orders`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NULL DEFAULT NULL COMMENT '客户关联ID',
  `Order_Code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '订单号',
  `Order_Time` datetime NULL DEFAULT NULL COMMENT '订单日期',
  `Order_Type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '订单类型',
  `Check_Group_ID` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '团检组织ID',
  `Check_Group_Name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '团检组织名称',
  `pkg_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '套餐ID',
  `pkg_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '套餐名称',
  `hospital_id` int NULL DEFAULT 1 COMMENT '医院ID',
  `system_id` int NULL DEFAULT 1 COMMENT '系统ID',
  `api_id` int NULL DEFAULT NULL COMMENT '接口ID',
  `data_source` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT '-',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_order_code`(`Order_Code` ASC) USING BTREE,
  INDEX `idx_order_unique`(`Order_Code` ASC, `hospital_id` ASC, `api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 30288 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Phone_Record
-- ----------------------------
DROP TABLE IF EXISTS `Phone_Record`;
CREATE TABLE `Phone_Record`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `jobId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customerName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `customerMobilePhone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `projectName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `projectCategoryName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `jobGroupName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `callDateTime` datetime NULL DEFAULT NULL,
  `seatName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `employeeMobilePhone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `duration` int NULL DEFAULT NULL,
  `voiceUrl` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `tenant_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `unique_job_tenant`(`jobId` ASC, `tenant_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5923 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Physical_Exam_Record
-- ----------------------------
DROP TABLE IF EXISTS `Physical_Exam_Record`;
CREATE TABLE `Physical_Exam_Record`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL,
  `Order_ID` int NULL DEFAULT NULL,
  `exam_date` datetime NOT NULL COMMENT '体检时间',
  `height` decimal(5, 1) NULL DEFAULT NULL COMMENT '身高(cm)',
  `weight` decimal(5, 1) NULL DEFAULT NULL COMMENT '体重(kg)',
  `bmi` decimal(4, 1) NULL DEFAULT NULL COMMENT 'BMI指数',
  `bust` decimal(5, 2) NULL DEFAULT NULL COMMENT '胸围(cm)',
  `waist` decimal(5, 1) NULL DEFAULT NULL COMMENT '腰围(cm)',
  `hip` decimal(5, 1) NULL DEFAULT NULL COMMENT '臀围(cm)',
  `systolic_pressure` int NULL DEFAULT NULL COMMENT '收缩压',
  `diastolic_pressure` int NULL DEFAULT NULL COMMENT '舒张压',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_exam_date`(`exam_date` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 17657 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '体检记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Prompt
-- ----------------------------
DROP TABLE IF EXISTS `Prompt`;
CREATE TABLE `Prompt`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `UserID` int NOT NULL,
  `Advice_Module_ID` int NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  `Prompt` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint NULL DEFAULT 1,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 17 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Prompt_migration
-- ----------------------------
DROP TABLE IF EXISTS `Prompt_migration`;
CREATE TABLE `Prompt_migration`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `UserID` int NOT NULL COMMENT '客户身份证号',
  `Advice_Module_ID` int NOT NULL COMMENT '所属管理模块',
  `Advice_Type_ID` int NOT NULL COMMENT '所属建议类型',
  `Prompt_migration` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '提示词内容',
  `isActive` tinyint NULL DEFAULT 1 COMMENT '是否启用',
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `unique_prompt`(`UserID` ASC, `Advice_Module_ID` ASC, `Advice_Type_ID` ASC) USING BTREE,
  INDEX `Advice_Module_ID`(`Advice_Module_ID` ASC) USING BTREE,
  INDEX `Advice_Type_ID`(`Advice_Type_ID` ASC) USING BTREE,
  CONSTRAINT `prompt_ibfk_1` FOREIGN KEY (`UserID`) REFERENCES `User` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `prompt_ibfk_2` FOREIGN KEY (`Advice_Module_ID`) REFERENCES `Advice_Module` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `prompt_ibfk_3` FOREIGN KEY (`Advice_Type_ID`) REFERENCES `Advice_Type` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 17 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户提示词表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Review
-- ----------------------------
DROP TABLE IF EXISTS `Review`;
CREATE TABLE `Review`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `ReportName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '电子报告名称',
  `ReportURL` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '电子报告URL',
  `hospital_id` int NULL DEFAULT 1 COMMENT '医院ID',
  `system_id` int NULL DEFAULT 1 COMMENT '系统ID',
  `api_id` int NULL DEFAULT NULL COMMENT '接口ID',
  `Status` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '电子报告状态',
  `version` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '版本',
  `generateDateTime` datetime NULL DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 33409 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '电子报告表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Staff_Position
-- ----------------------------
DROP TABLE IF EXISTS `Staff_Position`;
CREATE TABLE `Staff_Position`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Summary
-- ----------------------------
DROP TABLE IF EXISTS `Summary`;
CREATE TABLE `Summary`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `diagnosisCode` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '诊断编码',
  `diagnosisName` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '诊断名称',
  `summaryAdvise` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '总检建议',
  `consultAdvise` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '咨询建议',
  `hospital_id` int NOT NULL DEFAULT 1 COMMENT '医院ID',
  `system_id` int NOT NULL DEFAULT 1 COMMENT '系统ID',
  `api_id` int NOT NULL COMMENT '接口ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 156862 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '总检小结表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Survey
-- ----------------------------
DROP TABLE IF EXISTS `Survey`;
CREATE TABLE `Survey`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '问卷标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '问卷描述',
  `json_schema` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '问卷JSON结构',
  `css` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '问卷自定义CSS',
  `status` tinyint NOT NULL DEFAULT 0 COMMENT '状态：0-草稿，1-已发布，2-已关闭',
  `start_time` datetime NULL DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime NULL DEFAULT NULL COMMENT '结束时间',
  `created_by` int NULL DEFAULT NULL COMMENT '创建人ID',
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_created_by`(`created_by` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for User
-- ----------------------------
DROP TABLE IF EXISTS `User`;
CREATE TABLE `User`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Password` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `GroupID` int NULL DEFAULT NULL,
  `CampusID` int NULL DEFAULT NULL,
  `DepartmentID` int NULL DEFAULT NULL,
  `PositionID` int NULL DEFAULT NULL,
  `Enable` tinyint NULL DEFAULT 1,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 18 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Weight_Target
-- ----------------------------
DROP TABLE IF EXISTS `Weight_Target`;
CREATE TABLE `Weight_Target`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL,
  `target_weight` decimal(5, 2) NOT NULL,
  `target_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for migrations
-- ----------------------------
DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `timestamp` bigint NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for survey_HealthReport_MD_files
-- ----------------------------
DROP TABLE IF EXISTS `survey_HealthReport_MD_files`;
CREATE TABLE `survey_HealthReport_MD_files`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `file_type` enum('questionnaire','health_check') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'MD 文件的内容\r\n',
  `AI_suggestion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `customer_id` int NULL DEFAULT NULL COMMENT 'Customer 表中的 ID',
  `order_id` int NULL DEFAULT NULL COMMENT '总表中的 order_id，如果是调查问卷，可能为空。如果是体检报告，不为空。',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `order_id`(`order_id` ASC) USING BTREE,
  CONSTRAINT `survey_HealthReport_MD_files_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `survey_HealthReport_MD_files_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `Orders` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 103 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_check_report
-- ----------------------------
DROP TABLE IF EXISTS `survey_check_report`;
CREATE TABLE `survey_check_report`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `report_url` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `user_id`(`user_id` ASC) USING BTREE,
  CONSTRAINT `survey_check_report_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `survey_users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_dify_results
-- ----------------------------
DROP TABLE IF EXISTS `survey_dify_results`;
CREATE TABLE `survey_dify_results`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `questionnaire_md_id` int NULL DEFAULT NULL,
  `health_check_md_id` int NULL DEFAULT NULL,
  `result_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `analysis_summary` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `analysis_details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `questionnaire_md_id`(`questionnaire_md_id` ASC) USING BTREE,
  INDEX `health_check_md_id`(`health_check_md_id` ASC) USING BTREE,
  CONSTRAINT `survey_dify_results_ibfk_1` FOREIGN KEY (`questionnaire_md_id`) REFERENCES `survey_md_files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `survey_dify_results_ibfk_2` FOREIGN KEY (`health_check_md_id`) REFERENCES `survey_md_files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 31 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_dify_sections
-- ----------------------------
DROP TABLE IF EXISTS `survey_dify_sections`;
CREATE TABLE `survey_dify_sections`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `dify_result_id` int NULL DEFAULT NULL,
  `section_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `section_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `md_id` int NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `dify_result_id`(`dify_result_id` ASC) USING BTREE,
  CONSTRAINT `survey_dify_sections_ibfk_1` FOREIGN KEY (`dify_result_id`) REFERENCES `survey_dify_results` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 298 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_md_files
-- ----------------------------
DROP TABLE IF EXISTS `survey_md_files`;
CREATE TABLE `survey_md_files`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `file_type` enum('questionnaire','health_check') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int NULL DEFAULT NULL,
  `eligible_check` int NULL DEFAULT 0,
  `program_eligible` int NULL DEFAULT NULL,
  `unqualify_reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 84 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_process_status
-- ----------------------------
DROP TABLE IF EXISTS `survey_process_status`;
CREATE TABLE `survey_process_status`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `questionnaire_status` enum('pending','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'pending',
  `health_check_status` enum('pending','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'pending',
  `dify_analysis_status` enum('pending','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'pending',
  `questionnaire_md_id` int NULL DEFAULT NULL,
  `health_check_md_id` int NULL DEFAULT NULL,
  `dify_result_id` int NULL DEFAULT NULL,
  `last_check_time` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_id`(`user_id` ASC) USING BTREE,
  INDEX `questionnaire_md_id`(`questionnaire_md_id` ASC) USING BTREE,
  INDEX `health_check_md_id`(`health_check_md_id` ASC) USING BTREE,
  INDEX `dify_result_id`(`dify_result_id` ASC) USING BTREE,
  CONSTRAINT `survey_process_status_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `survey_users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `survey_process_status_ibfk_2` FOREIGN KEY (`questionnaire_md_id`) REFERENCES `survey_md_files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `survey_process_status_ibfk_3` FOREIGN KEY (`health_check_md_id`) REFERENCES `survey_md_files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `survey_process_status_ibfk_4` FOREIGN KEY (`dify_result_id`) REFERENCES `survey_dify_results` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 41 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_responses
-- ----------------------------
DROP TABLE IF EXISTS `survey_responses`;
CREATE TABLE `survey_responses`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `birth_date` date NULL DEFAULT NULL,
  `height` decimal(5, 2) NULL DEFAULT NULL,
  `weight` decimal(5, 2) NULL DEFAULT NULL,
  `waist` decimal(5, 2) NULL DEFAULT NULL,
  `is_menopause` tinyint(1) NULL DEFAULT NULL,
  `last_period_date` date NULL DEFAULT NULL,
  `cycle_disorder` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `disorder_frequency` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `cycle_length` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `period_length` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `menstrual_volume` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `disease_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `disease_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `hot_flash_sweating` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `sensory_disturbance` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `diarrhea` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `insomnia` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `palpitation` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `formication` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `depression_suspicion` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `irritability` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `headache` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `vertigo` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `fatigue` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `bone_joint_pain` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `urinary_tract_infection` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `sexual_quality_change` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `uterus_removed` tinyint(1) NULL DEFAULT NULL,
  `breast_benign_lesions` tinyint(1) NULL DEFAULT NULL,
  `uterine_fibroids` tinyint(1) NULL DEFAULT NULL,
  `endometriosis` tinyint(1) NULL DEFAULT NULL,
  `endometrial_hyperplasia` tinyint(1) NULL DEFAULT NULL,
  `gallstones` tinyint(1) NULL DEFAULT NULL,
  `epilepsy` tinyint(1) NULL DEFAULT NULL,
  `migraine` tinyint(1) NULL DEFAULT NULL,
  `asthma` tinyint(1) NULL DEFAULT NULL,
  `meningioma` tinyint(1) NULL DEFAULT NULL,
  `lupus` tinyint(1) NULL DEFAULT NULL,
  `hypertension` tinyint(1) NULL DEFAULT NULL,
  `diabetes` tinyint(1) NULL DEFAULT NULL,
  `rheumatoid_arthritis` tinyint(1) NULL DEFAULT NULL,
  `porphyria` tinyint(1) NULL DEFAULT NULL,
  `otosclerosis` tinyint(1) NULL DEFAULT NULL,
  `unexplained_vaginal_bleeding` tinyint(1) NULL DEFAULT NULL,
  `breast_cancer` tinyint(1) NULL DEFAULT NULL,
  `ovarian_cancer` tinyint(1) NULL DEFAULT NULL,
  `endometrial_cancer` tinyint(1) NULL DEFAULT NULL,
  `other_cancer` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `thrombosis_family_history` tinyint(1) NULL DEFAULT NULL,
  `breast_cancer_family_history` tinyint(1) NULL DEFAULT NULL,
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `menarche_age` int NULL DEFAULT NULL COMMENT '初潮年龄',
  `parity` int NULL DEFAULT NULL COMMENT '生产次数',
  `has_mirena` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '是否放置曼月乐环: 0-否, 1-是',
  `mirena_placement_date` date NULL DEFAULT NULL COMMENT '曼月乐环放置日期',
  `menopause_genital_dryness` tinyint(1) NULL DEFAULT 0,
  `menopause_genital_burning` tinyint(1) NULL DEFAULT 0,
  `menopause_genital_irritation` tinyint(1) NULL DEFAULT 0,
  `menopause_urinary_frequency` tinyint(1) NULL DEFAULT 0,
  `menopause_urinary_urgency` tinyint(1) NULL DEFAULT 0,
  `menopause_urinary_pain` tinyint(1) NULL DEFAULT 0,
  `menopause_duration` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '停经时间: A≥12个月, B6-12个月, C3-6个月',
  `menstrual_notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '其它需要描述的月经状况',
  `want_resume_menstruation` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '是否希望恢复月经: A接受, B不接受',
  `uterine_sarcoma` tinyint(1) NULL DEFAULT 0,
  `ovarian_removed` tinyint(1) NULL DEFAULT 0,
  `hyperlipidemia` tinyint(1) NULL DEFAULT 0,
  `fragility_fracture` tinyint(1) NULL DEFAULT 0,
  `thrombosis` tinyint(1) NULL DEFAULT 0,
  `other_disease` tinyint(1) NULL DEFAULT 0,
  `other_disease_value` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `current_medication` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `user_id`(`user_id` ASC) USING BTREE,
  CONSTRAINT `survey_responses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `survey_users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 134 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_users
-- ----------------------------
DROP TABLE IF EXISTS `survey_users`;
CREATE TABLE `survey_users`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Customer_ID` int NULL DEFAULT NULL,
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `Customer_ID`(`Customer_ID` ASC) USING BTREE,
  CONSTRAINT `Customer_ID` FOREIGN KEY (`Customer_ID`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 28 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_video
-- ----------------------------
DROP TABLE IF EXISTS `survey_video`;
CREATE TABLE `survey_video`  (
  `feedId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `finderUserName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `image` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `text` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`feedId`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for xshort_link
-- ----------------------------
DROP TABLE IF EXISTS `xshort_link`;
CREATE TABLE `xshort_link`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `short_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '短链接代码',
  `target_type` enum('survey','order','report','custom') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '目标类型',
  `target_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '目标ID或标识符',
  `target_url` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '目标URL',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '链接标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '链接描述',
  `status` enum('active','disabled','expired') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_by` int NOT NULL COMMENT '创建者ID',
  `click_count` int NOT NULL DEFAULT 0 COMMENT '点击次数',
  `last_clicked_at` timestamp NULL DEFAULT NULL COMMENT '最后点击时间',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT '过期时间',
  `settings` json NULL COMMENT '扩展配置',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `IDX_SHORT_LINK_CODE`(`short_code` ASC) USING BTREE,
  INDEX `IDX_SHORT_LINK_TARGET`(`target_type` ASC, `target_id` ASC) USING BTREE,
  INDEX `IDX_SHORT_LINK_STATUS`(`status` ASC) USING BTREE,
  INDEX `IDX_SHORT_LINK_CREATED_BY`(`created_by` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '短链接表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for xsurvey
-- ----------------------------
DROP TABLE IF EXISTS `xsurvey`;
CREATE TABLE `xsurvey`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `survey_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '问卷JSON配置',
  `short_url` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '短链接标识',
  `status` enum('draft','published','closed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft' COMMENT '状态',
  `created_by` int NOT NULL COMMENT '创建者ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `published_at` timestamp NULL DEFAULT NULL COMMENT '发布时间',
  `closed_at` timestamp NULL DEFAULT NULL COMMENT '关闭时间',
  `settings` json NULL COMMENT '问卷设置',
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '问卷名称(用于列表显示)',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `IDX_SURVEY_SHORT_URL`(`short_url` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '问卷表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for xsurvey_response
-- ----------------------------
DROP TABLE IF EXISTS `xsurvey_response`;
CREATE TABLE `xsurvey_response`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `survey_id` int NOT NULL COMMENT '问卷ID',
  `user_identifier` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '用户标识符(如手机号、邮箱等)',
  `user_id` int NULL DEFAULT NULL COMMENT '用户ID(如果已登录)',
  `fingerprint` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '浏览器指纹',
  `response_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '回复JSON数据',
  `respondent_info` json NULL COMMENT '回复者信息',
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'IP地址',
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '用户代理',
  `completed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '完成时间',
  `duration_seconds` int NULL DEFAULT NULL COMMENT '填写耗时(秒)',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `IDX_SURVEY_RESPONSE_SURVEY_ID`(`survey_id` ASC) USING BTREE,
  INDEX `IDX_SURVEY_RESPONSE_COMPLETED_AT`(`completed_at` ASC) USING BTREE,
  INDEX `IDX_SURVEY_RESPONSE_USER_IDENTIFIER`(`survey_id` ASC, `user_identifier` ASC) USING BTREE,
  INDEX `IDX_SURVEY_RESPONSE_USER_ID`(`survey_id` ASC, `user_id` ASC) USING BTREE,
  INDEX `IDX_SURVEY_RESPONSE_FINGERPRINT`(`survey_id` ASC, `fingerprint` ASC) USING BTREE,
  CONSTRAINT `FK_SURVEY_RESPONSE_SURVEY` FOREIGN KEY (`survey_id`) REFERENCES `xsurvey` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '问卷回复表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for xsurvey_statistics
-- ----------------------------
DROP TABLE IF EXISTS `xsurvey_statistics`;
CREATE TABLE `xsurvey_statistics`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `survey_id` int NOT NULL COMMENT '问卷ID',
  `total_responses` int NOT NULL DEFAULT 0 COMMENT '总回复数',
  `completed_responses` int NOT NULL DEFAULT 0 COMMENT '完成回复数',
  `average_duration` int NULL DEFAULT NULL COMMENT '平均耗时(秒)',
  `last_response_at` timestamp NULL DEFAULT NULL COMMENT '最后回复时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `IDX_SURVEY_STATISTICS_SURVEY_ID`(`survey_id` ASC) USING BTREE,
  CONSTRAINT `FK_SURVEY_STATISTICS_SURVEY` FOREIGN KEY (`survey_id`) REFERENCES `xsurvey` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '问卷统计表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- View structure for Survey_Combined
-- ----------------------------
DROP VIEW IF EXISTS `Survey_Combined`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `Survey_Combined` AS select `su`.`id` AS `user_id`,`su`.`name` AS `user_name`,`su`.`phone` AS `user_phone`,`sps`.`questionnaire_status` AS `process_questionnaire_status`,`sps`.`health_check_status` AS `process_health_check_status`,`sps`.`dify_analysis_status` AS `process_dify_analysis_status`,`sps`.`questionnaire_md_id` AS `process_questionnaire_md_id`,`sps`.`health_check_md_id` AS `process_health_check_md_id`,`sps`.`dify_result_id` AS `process_dify_result_id`,`sps`.`last_check_time` AS `process_last_check_time`,`smf`.`id` AS `md_id`,`smf`.`file_type` AS `md_file_type`,`smf`.`content` AS `md_content`,`smf`.`user_id` AS `md_user_id`,`smf`.`eligible_check` AS `md_eligible_check`,`smf`.`program_eligible` AS `md_program_eligible`,`smf`.`unqualify_reason` AS `md_unqualify_reason`,`smf`.`created_at` AS `md_created_at`,`smf`.`updated_at` AS `md_updated_at`,`sd`.`id` AS `dify_id`,`sd`.`section_name` AS `dify_section_name`,`sd`.`section_content` AS `dify_section_content` from (((`survey_users` `su` left join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) left join `survey_md_files` `smf` on((`su`.`id` = `smf`.`user_id`))) left join `survey_dify_sections` `sd` on((`sps`.`dify_result_id` = `sd`.`dify_result_id`)));

-- ----------------------------
-- View structure for View_Health_Records
-- ----------------------------
DROP VIEW IF EXISTS `View_Health_Records`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Health_Records` AS select `o`.`ID` AS `OrderID`,`o`.`Order_Time` AS `Order_Time`,`o`.`Order_Code` AS `Order_Code`,`h`.`ID` AS `hospital_id`,`h`.`name` AS `Hospital_Name`,`r`.`ReportName` AS `ReportName`,`r`.`ReportURL` AS `ReportURL`,`o`.`Customer_ID` AS `Customer_ID`,`cus`.`name` AS `CustomerName`,`cus`.`gender` AS `CustomerGender`,`cus`.`birthday` AS `CustomerBirthday`,`cus_phone`.`Phone` AS `Phone`,`o`.`Order_Type` AS `Order_Type`,`e`.`ID` AS `Exam_ID`,`e`.`Exam_Name` AS `Exam_Name`,`e`.`Report_Datetime` AS `Report_Datetime`,`ed`.`Item_Name` AS `Item_Name`,`ed`.`Text_Value` AS `Text_Value`,`ed`.`Unit` AS `Unit`,`ed`.`Ref_Range` AS `Ref_Range`,`ed`.`Diagnosis` AS `Diagnosis`,`ed`.`Result_Flag` AS `Result_Flag`,`ed`.`Is_Risk` AS `Is_Risk` from ((((((((`Orders` `o` left join `Order_Exam` `oe` on((`oe`.`OrderID` = `o`.`ID`))) left join `Customer` `cus` on((`o`.`Customer_ID` = `cus`.`ID`))) left join `Customer_Phone` `cus_phone` on((`cus_phone`.`Customer_ID` = `cus`.`ID`))) left join `Order_Review` `or` on((`or`.`OrderID` = `o`.`ID`))) left join `Review` `r` on((`or`.`ID` = `r`.`ID`))) left join `Exam` `e` on((`e`.`ID` = `oe`.`ExamID`))) left join `Exam_Details` `ed` on((`ed`.`Exam_Main_ID` = `e`.`ID`))) left join `Hospital` `h` on((`h`.`ID` = `o`.`hospital_id`)));

-- ----------------------------
-- View structure for View_Health_Records_With_Conditions
-- ----------------------------
DROP VIEW IF EXISTS `View_Health_Records_With_Conditions`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Health_Records_With_Conditions` AS select `View_Health_Records`.`OrderID` AS `OrderID`,`View_Health_Records`.`CustomerName` AS `name`,`View_Health_Records`.`CustomerGender` AS `CustomerGender`,`View_Health_Records`.`CustomerBirthday` AS `CustomerBirthday`,`View_Health_Records`.`Phone` AS `Phone`,group_concat(distinct `View_Health_Records`.`Exam_Name` separator ',') AS `Categories` from `View_Health_Records` where ((`View_Health_Records`.`Exam_Name` like '%肝功能%') or (`View_Health_Records`.`Exam_Name` like '%阴道%') or (`View_Health_Records`.`Exam_Name` like '%乳腺%')) group by `View_Health_Records`.`OrderID`,`View_Health_Records`.`CustomerName`,`View_Health_Records`.`Phone` having ((sum((case when (`View_Health_Records`.`Exam_Name` like '%肝功能%') then 1 else 0 end)) > 0) and (sum((case when (`View_Health_Records`.`Exam_Name` like '%阴道%') then 1 else 0 end)) > 0) and (sum((case when (`View_Health_Records`.`Exam_Name` like '%乳腺%') then 1 else 0 end)) > 0));

-- ----------------------------
-- View structure for View_Order_Customer_Review
-- ----------------------------
DROP VIEW IF EXISTS `View_Order_Customer_Review`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Order_Customer_Review` AS select `Orders`.`ID` AS `ID`,`Orders`.`Customer_ID` AS `Customer_ID`,`Orders`.`Order_Code` AS `Order_Code`,`Orders`.`Order_Time` AS `Order_Time`,`Orders`.`Order_Type` AS `Order_Type`,`Orders`.`Check_Group_ID` AS `Check_Group_ID`,`Orders`.`Check_Group_Name` AS `Check_Group_Name`,`Orders`.`hospital_id` AS `hospital_id`,`Orders`.`system_id` AS `system_id`,`Orders`.`api_id` AS `api_id`,`Customer`.`Customer_Number` AS `Customer_Number`,`Customer`.`name` AS `NAME`,`Customer`.`gender` AS `gender`,`Customer`.`birthday` AS `birthday`,`Customer`.`status` AS `STATUS`,`Customer`.`email` AS `email`,`Customer`.`address` AS `address`,`Customer`.`occupation` AS `occupation`,`Customer`.`marital_status` AS `marital_status`,`Customer`.`insurance_type` AS `insurance_type`,`Customer`.`blood_type` AS `blood_type`,`Customer`.`emergency_contact` AS `emergency_contact`,`Customer`.`emergency_phone` AS `emergency_phone`,`Customer_Phone`.`Phone` AS `Phone`,`Order_Review`.`ReviewID` AS `ReviewID`,`Review`.`ReportName` AS `ReportName`,`Review`.`ReportURL` AS `ReportURL`,`Review`.`Status` AS `Review_Status`,`Review`.`version` AS `version`,`Review`.`generateDateTime` AS `generateDateTime` from ((((`Orders` join `Customer` on((`Orders`.`Customer_ID` = `Customer`.`ID`))) join `Customer_Phone` on((`Customer_Phone`.`Customer_ID` = `Customer`.`ID`))) join `Order_Review` on((`Order_Review`.`OrderID` = `Orders`.`ID`))) join `Review` on((`Order_Review`.`ReviewID` = `Review`.`ID`)));

-- ----------------------------
-- View structure for View_Order_Exam
-- ----------------------------
DROP VIEW IF EXISTS `View_Order_Exam`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Order_Exam` AS select `o`.`ID` AS `OrderID`,`o`.`Order_Time` AS `Order_Time`,`o`.`Order_Code` AS `Order_Code`,`o`.`Customer_ID` AS `Customer_ID`,`o`.`Order_Type` AS `Order_Type`,`e`.`ID` AS `Exam_ID`,`e`.`Exam_Name` AS `Exam_Name`,`e`.`Report_Datetime` AS `Report_Datetime` from ((`Orders` `o` left join `Order_Exam` `oe` on((`oe`.`OrderID` = `o`.`ID`))) left join `Exam` `e` on((`e`.`ID` = `oe`.`ExamID`)));

-- ----------------------------
-- View structure for View_Survey_Status
-- ----------------------------
DROP VIEW IF EXISTS `View_Survey_Status`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Survey_Status` AS select `su`.`id` AS `user_id`,`su`.`name` AS `user_name`,`su`.`phone` AS `user_phone`,max(`sps`.`questionnaire_status`) AS `questionnaire_status`,max(`sps`.`health_check_status`) AS `health_check_status`,max(`sps`.`dify_analysis_status`) AS `dify_analysis_status`,max(`dfr`.`id`) AS `dify_result_id`,max((case when (`smf`.`file_type` = 'questionnaire') then `smf`.`id` end)) AS `questionnaire_md_id`,max((case when (`smf`.`file_type` = 'questionnaire') then `smf`.`content` end)) AS `questionnaire_md_content`,max((case when (`smf`.`file_type` = 'health_check') then `smf`.`id` end)) AS `health_check_md_id`,max((case when (`smf`.`file_type` = 'health_check') then `smf`.`content` end)) AS `health_check_md_content` from (((`survey_users` `su` left join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) left join `survey_dify_results` `dfr` on((`sps`.`dify_result_id` = `dfr`.`id`))) left join `survey_md_files` `smf` on((`su`.`id` = `smf`.`user_id`))) group by `su`.`id`;

-- ----------------------------
-- View structure for View_dify_sections
-- ----------------------------
DROP VIEW IF EXISTS `View_dify_sections`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_dify_sections` AS select `su`.`name` AS `name`,`su`.`phone` AS `phone`,`sps`.`dify_result_id` AS `dify_result_id`,`sds`.`section_name` AS `section_name`,`sds`.`section_content` AS `section_content` from ((`survey_users` `su` join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) join `survey_dify_sections` `sds` on((`sps`.`dify_result_id` = `sds`.`dify_result_id`)));

SET FOREIGN_KEY_CHECKS = 1;
