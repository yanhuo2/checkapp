/*
 Navicat Premium Dump SQL

 Source Server         : check_in_app_beta
 Source Server Type    : MySQL
 Source Server Version : 80403 (8.4.3)
 Source Host           : 210.12.11.251:58033
 Source Schema         : check_in_app

 Target Server Type    : MySQL
 Target Server Version : 80403 (8.4.3)
 File Encoding         : 65001

 Date: 19/06/2025 16:49:52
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
) ENGINE = InnoDB AUTO_INCREMENT = 317 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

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
) ENGINE = InnoDB AUTO_INCREMENT = 16143 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户表' ROW_FORMAT = DYNAMIC;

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
  PRIMARY KEY (`detail_id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  CONSTRAINT `FK_Customer_Lifestyle` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Lifestyle_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 45 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户生活质量明细表' ROW_FORMAT = DYNAMIC;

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
  PRIMARY KEY (`history_id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  CONSTRAINT `FK_Customer_Medical_History` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Medical_History_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 19 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户既往病史表' ROW_FORMAT = DYNAMIC;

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
  PRIMARY KEY (`medication_id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  CONSTRAINT `FK_Customer_Medication` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Medication_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Dictionary` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户用药信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Phone
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Phone`;
CREATE TABLE `Customer_Phone`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL COMMENT '关联客户主键ID',
  `Phone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '客户手机号码',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 16104 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户手机号码表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 205332 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户体检检查项目' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1179025 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '检查项目详情' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 219227 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户订单与检查项目关联表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 17243 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 85931 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单与总检小结表' ROW_FORMAT = DYNAMIC;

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
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_order_code`(`Order_Code` ASC) USING BTREE,
  INDEX `idx_order_unique`(`Order_Code` ASC, `hospital_id` ASC, `api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 17049 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 220 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 11556 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '体检记录表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 17243 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '电子报告表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 85931 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '总检小结表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for position
-- ----------------------------
DROP TABLE IF EXISTS `position`;
CREATE TABLE `position`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 144 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_system_answers
-- ----------------------------
DROP TABLE IF EXISTS `survey_system_answers`;
CREATE TABLE `survey_system_answers`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `survey_id` int NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `survey_data` json NULL,
  `answers` json NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `survey_id`(`survey_id` ASC) USING BTREE,
  CONSTRAINT `survey_system_answers_ibfk_1` FOREIGN KEY (`survey_id`) REFERENCES `survey_system_question` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for survey_system_question
-- ----------------------------
DROP TABLE IF EXISTS `survey_system_question`;
CREATE TABLE `survey_system_question`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `questions` json NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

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
-- View structure for View_Survey_Combined
-- ----------------------------
DROP VIEW IF EXISTS `View_Survey_Combined`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Survey_Combined` AS select `su`.`id` AS `user_id`,`su`.`name` AS `user_name`,`su`.`phone` AS `user_phone`,`sps`.`questionnaire_status` AS `process_questionnaire_status`,`sps`.`health_check_status` AS `process_health_check_status`,`sps`.`dify_analysis_status` AS `process_dify_analysis_status`,`sps`.`questionnaire_md_id` AS `process_questionnaire_md_id`,`sps`.`health_check_md_id` AS `process_health_check_md_id`,`sps`.`dify_result_id` AS `process_dify_result_id`,`sps`.`last_check_time` AS `process_last_check_time`,`smf`.`id` AS `md_id`,`smf`.`file_type` AS `md_file_type`,`smf`.`content` AS `md_content`,`smf`.`user_id` AS `md_user_id`,`smf`.`eligible_check` AS `md_eligible_check`,`smf`.`program_eligible` AS `md_program_eligible`,`smf`.`unqualify_reason` AS `md_unqualify_reason`,`smf`.`created_at` AS `md_created_at`,`smf`.`updated_at` AS `md_updated_at`,`sd`.`id` AS `dify_id`,`sd`.`section_name` AS `dify_section_name`,`sd`.`section_content` AS `dify_section_content` from (((`survey_users` `su` left join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) left join `survey_md_files` `smf` on((`su`.`id` = `smf`.`user_id`))) left join `survey_dify_sections` `sd` on((`sps`.`dify_result_id` = `sd`.`dify_result_id`)));

-- ----------------------------
-- View structure for View_Survey_Response_Status
-- ----------------------------
DROP VIEW IF EXISTS `View_Survey_Response_Status`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Survey_Response_Status` AS select `su`.`id` AS `id`,`su`.`name` AS `name`,`su`.`phone` AS `phone`,`su`.`Customer_ID` AS `Customer_ID`,`su`.`created_at` AS `created_at`,`sps`.`id` AS `process_status_id`,`sps`.`questionnaire_status` AS `questionnaire_status`,`sps`.`health_check_status` AS `health_check_status`,`sps`.`dify_analysis_status` AS `dify_analysis_status`,`sr`.`id` AS `survey_responses_id` from ((`survey_users` `su` left join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) left join `survey_responses` `sr` on((`su`.`id` = `sr`.`user_id`)));

-- ----------------------------
-- View structure for View_Survey_Status
-- ----------------------------
DROP VIEW IF EXISTS `View_Survey_Status`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Survey_Status` AS select `su`.`id` AS `user_id`,`su`.`name` AS `user_name`,`su`.`phone` AS `user_phone`,`su`.`Customer_ID` AS `Customer_ID`,max(`sps`.`questionnaire_status`) AS `questionnaire_status`,max(`sps`.`health_check_status`) AS `health_check_status`,max(`sps`.`dify_analysis_status`) AS `dify_analysis_status`,max(`dfr`.`id`) AS `dify_result_id`,max((case when (`smf`.`file_type` = 'questionnaire') then `smf`.`id` end)) AS `questionnaire_md_id`,max((case when (`smf`.`file_type` = 'questionnaire') then `smf`.`content` end)) AS `questionnaire_md_content`,max((case when (`smf`.`file_type` = 'health_check') then `smf`.`id` end)) AS `health_check_md_id`,max((case when (`smf`.`file_type` = 'health_check') then `smf`.`content` end)) AS `health_check_md_content` from (((`survey_users` `su` left join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) left join `survey_dify_results` `dfr` on((`sps`.`dify_result_id` = `dfr`.`id`))) left join `survey_md_files` `smf` on((`su`.`id` = `smf`.`user_id`))) group by `su`.`id`;

-- ----------------------------
-- View structure for View_dify_sections
-- ----------------------------
DROP VIEW IF EXISTS `View_dify_sections`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_dify_sections` AS select `su`.`name` AS `name`,`su`.`phone` AS `phone`,`sps`.`dify_result_id` AS `dify_result_id`,`sds`.`section_name` AS `section_name`,`sds`.`section_content` AS `section_content` from ((`survey_users` `su` join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) join `survey_dify_sections` `sds` on((`sps`.`dify_result_id` = `sds`.`dify_result_id`)));

-- ----------------------------
-- Procedure structure for drop_all_tables
-- ----------------------------
DROP PROCEDURE IF EXISTS `drop_all_tables`;
delimiter ;;
CREATE PROCEDURE `drop_all_tables`()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE table_name VARCHAR(255);
    
    -- 获取所有表名的游标
    DECLARE cur CURSOR FOR 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'check_in_app';
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    -- 打开游标
    OPEN cur;
    
    -- 循环处理所有表
    drop_loop: LOOP
        FETCH cur INTO table_name;
        IF done THEN
            LEAVE drop_loop;
        END IF;
        
        -- 构建并执行DROP TABLE语句
        SET @drop_statement = CONCAT('DROP TABLE `', table_name, '`;');
        PREPARE stmt FROM @drop_statement;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END LOOP;
    
    -- 关闭游标
    CLOSE cur;
END
;;
delimiter ;

-- ----------------------------
-- Procedure structure for GetOrders
-- ----------------------------
DROP PROCEDURE IF EXISTS `GetOrders`;
delimiter ;;
CREATE PROCEDURE `GetOrders`()
BEGIN
    SET @codes = '1000066554,241226001154,1000066551,1000066541,1000066539,1000066538,250102000605,1000066534,250102000627,1000066531,250102000330,250102000074,250102000187,250102000595,250102000354,250102000346,1000066519,1000066515,240715000053,250102000692,250102000693,250102000694,250102000638,250102000392,1000066501,241122000088,250102000084,250102000379,250102000522,250102000452,250102000339,250102000378,250102000271,250102000555,250116000191,250102000737,250114000034,241226002389,241226000624,1000066482,240511000006,250102000556,250102000286,1000066473,1000066470,1000066447,250102000145,1000066445,250116000161,1000066441,1000066439,250102000521,1000066435,250102000310,1000066431,1000066429,241214000084,1000066424,1000066423,1000066421,1000066420,1000066419,1000066417,241226000109,240819000167,241226000992,1000066412,1000066411,1000066405,1000066388,241226001738,250102000673,1000066365,1000066364,1000066363,241031000064,241226000474,1000066360,1000066358,1000066357,250102000086,240808000016,241226001271,241226002611,1000066351,1000066350,241231000137,1000066345,231110000145,1000066343,250102000180,240819000163,241226000506,1000066337,1000066336,241226002439,1000066284,241226001303,1000066275,1000066274,1000066271,1000066266,250102000199,1000066263,1000066256,241114000034,241025000083,1000066246,250102000245,1000066243,1000066242,1000066240,240325000020,1000066238,241226001089,241226000431,1000066234,1000066226,1000066225,250102000230,250102000133,250102000323,250102000703,250102000204,1000066216,250102000045,241123000012,1000066203,1000066202,240402000032,1000066199,1000066198,241122000038,1000066195,1000066193,241025000051,1000066187,240802000079,240713000195,240713000138,241231000176,1000066179,1000066178,1000066176,1000066175,1000066174,250102000790,1000066172,1000066171,1000066168,1000066167,1000066166,231109000099,1000066161,241029000023,1000066145,241123000038,241123000116,241219000002,1000066106,1000066105,1000066102,250110000032,241123000029,1000066093,241226002024,1000066089,250102000295,1000066086,1000066085,1000066080,1000066076,1000066074,1000066073,1000066072,241226000442,241123000067,241011000004,1000066054,240622000088,241226002096,241226002228,250102000581,1000066039,1000066038,240416000020,240815000016,250106000142,1000066034,1000066033,1000066032,1000066030,1000066028,1000066027,1000066025,1000066022,1000066021,1000066019,1000066018,1000066016,1000066003,241226002079,1000065996,250102000569,241031000093,241226001060,250102000755,1000065963,1000065924,1000065923,1000065915,1000065914,1000065911,1000065909,1000065908,1000065905,240123000215,1000065898,1000065897,1000065896,1000065895,1000065894,241113000057,1000065892,1000065887,1000065884,240806000266,1000065882,240730000031,1000065879,1000065875,241226001672,1000065861,250102000447,250102000660,1000065845,1000065844,1000065841,241226002684,241226000670,241226000795,250102000047,1000065828,1000065826,241031000045,1000065823,1000065820,250102000642,1000065818,250102000776,250102000716,250102000221,240715000876,1000065811,1000065809,1000065808,1000065807,250102000498,241122000403,241122000073,1000065803,250102000211,1000065801,250102000326,1000065798,1000065797,1000065796,250106000131,1000065794,1000065793,1000065792,250106000095,1000065790,250106000158,240815000185,1000065786,250102000299,1000065784,241031000213,1000065780,240613000374,250102000436,250102000687,250102000781,250102000463,250102000677,250102000249,250102000765,250102000728,250102000623,250102000655,250102000449,250102000352,250102000206,250102000646,250102000064,250102000786,250102000637,250102000594,1000065759,1000065758,250102000122,250102000098,250102000356,250102000400,250102000598,250102000224,250102000795,250102000044,250102000591,241123000052,250102000148,1000065745,250102000497,250102000675,250102000787,250102000719,1000065741,250102000290,250102000303,250102000560,250102000763,250102000172,250102000217,250102000227,250102000334,250102000640,250102000473,250102000248,250102000659,250102000761,250102000381,250102000337,250102000499,250102000513,250102000283,250102000050,250102000669,250102000491,250102000738,250102000123,250102000519,250102000348,250102000484,250102000149,250102000632,250102000571,250102000701,250102000800,250102000590,250102000349,250102000127,250102000037,250102000073,250102000597,250102000270,250102000472,1000065698,1000065697,250102000298,250102000726,250102000152,250102000740,250102000314,250102000478,250102000685,250102000641,250102000635,250102000012,250102000336,250102000419,250102000543,250102000407,250102000565,250102000760,250102000342,250102000587,250102000126,250102000713,250102000554,250102000481,250102000008,250102000302,250102000366,250102000550,250102000070,250102000385,250102000389,250102000783,250102000293,250102000328,250102000476,250102000391,250102000670,250102000508,250102000439,250102000771,250102000380,250102000592,250102000043,250102000714,250102000218,250102000024,250102000482,250102000264,250102000282,250102000520,250102000538,250102000779,250102000796,250102000131,250102000718,250102000770,250102000782,1000065641,250102000359,250102000411,250102000507,250102000777,250102000702,250102000386,250102000242,250102000662,250102000162,250102000493,250102000004,250102000477,250102000362,250102000035,250102000778,250102000280,250102000557,250102000168,250102000744,250102000017,1000065619,250102000087,250102000698,250102000502,250102000416,250102000428,250102000506,250102000589,250102000235,250102000430,250102000601,250102000681,250102000799,250102000103,250102000071,250102000077,250102000532,250102000429,250102000492,250102000446,250102000177,250102000109,250102000105,250102000723,250102000653,250102000393,250102000260,250102000488,250102000288,250102000072,250102000511,250102000371,250102000684,250102000644,250102000417,250102000361,250102000721,250102000135,250102000056,250102000054,250102000069,250102000147,250102000210,250102000621,1000065574,250102000434,250102000095,250102000525,250102000459,250102000251,250102000602,250102000343,250102000022,250102000559,250102000503,250102000198,250102000408,250102000216,250102000036,250102000564,250102000350,250102000441,250102000563,250102000628,250102000276,250102000222,250102000399,250102000396,250102000252,250102000167,250102000112,250102000090,250102000027,250102000028,250102000159,250102000489,250102000707,250102000376,250102000191,250102000469,250102000066,250102000367,250102000651,250102000287,250102000188,250102000495,250102000088,250102000654,250102000712,250102000440,250102000173,250102000512,250102000748,250102000139,250102000570,250102000735,1000065518,250102000320,1000065514,240619000066,250102000610,241203000014,240808000088,240808000072,241226001348,1000065498,231208000026,1000065496,1000065495,241226001046,1000065493,240522000193,241016000059,1000065490,1000065488,241113000005,1000065486,240715000338,250106000044,1000065482,1000065481,1000065473,1000065471,250102000418,240910000156,1000065457,1000065455,1000065446,241123000077,241123000025,1000065442,241123000028,241216000118,241122000395,241211000015,1000065435,240522000176,1000065432,1000065430,1000065429,1000065428,240819000135,1000065424,240626000062,240903000153,240719000069,250102000683,250102000425,250102000212,250102000686,250102000680,250102000192,250102000688,250102000009,250102000161,250102000029,250102000166,250102000016,250102000010,1000065387,1000065376,241123000096,241226000525,241231000103,241203000013,241226001618,241211000013,1000065358,1000065356,1000065354,1000065352,1000065351,1000065350,240626000016,240626000010,241226000062,1000065343,240829000009,240829000038,241205000155,1000065339,241231000007,241216000015,241122000006,241226001930,1000065319,1000065317,241123000034,1000065307,240712000167,1000065298,1000065296,250102000197,1000065290,1000065289,241226001365,240402000027,241226002200,1000065276,1000065275,241226000778,241226000564,1000065272,1000065271,241226001959,241016000057,1000065264,1000065260,1000065259,1000065257,1000065256,1000065255,1000065254,1000065253,1000065250,241226000446,1000065216,241226000193,231017000388,1000065208,1000065204,1000065205,1000065202,1000065201,1000065199,1000065197,1000065195,241025000038,1000065191,241211000004,240806000254,1000065188,1000065186,1000065185,1000065183,241226001508,1000065181,1000065180,241211000001,241214000219,241216000114,1000065175,1000065174,241226001095,1000065171,241226000766,1000065168,240511000102,250106000019,1000065162,241226000951,241226000217,240513000017,1000065158,241226002732,241226000497,240523000012,1000065129,1000065128,1000065115,1000065114,241113000090,1000065104,241226000477,1000065099,1000065097,1000065096,240724000016,1000065093,1000065085,241226000549,241226001185,1000065080,1000065079,1000065076,241226000103,241216000007,1000065067,241226000032,240827000016,1000065062,241226000331,241226000930,1000065059,1000065058,1000065056,1000065053,250102000759,250102000671,250102000048,250102000514,250102000277,250102000374,250102000462,1000065033,1000065032,250102000527,250102000794,250102000450,1000065027,250102000231,250102000785,250102000734,250102000353,1000065022,250102000113,250102000767,250102000500,250102000308,250102000068,250102000558,250102000058,250102000096,250102000409,250102000080,250102000196,250102000257,250102000443,250102000753,250102000164,250102000455,250102000144,250102000691,250102000780,250102000038,250102000613,250102000485,250102000553,250102000700,250102000468,250102000573,250102000423,250102000544,250102000788,250102000319,250102000304,1000064989,1000064988,250102000630,250102000412,250102000301,250102000219,250102000631,250102000083,250102000365,250102000236,250102000699,250102000579,250102000576,1000064975,250102000542,250102000007,250102000250,250102000432,250102000061,250102000079,250102000445,250102000754,250102000062,250102000451,250102000575,1000064963,250102000202,250102000325,250102000102,250102000294,250102000614,250102000414,250102000588,250102000300,250102000200,250102000475,250102000388,250102000321,250102000060,250102000458,250102000285,250102000101,250102000040,250102000561,250102000774,250102000540,250102000762,250102000756,250102000335,231121000177,250102000487,250102000233,250102000266,250102000306,250102000185,250102000577,250102000115,250102000578,250102000006,250102000382,250102000259,250102000390,250102000053,250102000226,250102000184,250102000743,250102000490,1000064919,250102000710,250102000262,250102000106,250102000526,250102000132,250102000401,250102000158,250102000247,250102000574,250102000435,250102000281,250102000606,250102000107,250102000768,250102000769,250102000607,1000064902,250102000586,250102000551,250102000223,250102000274,240910000169,250102000013,241123000098,250102000360,250102000082,250102000005,250102000041,250102000018,250102000003,250102000034,250102000307,250102000039,250102000181,250102000377,250102000373,250102000372,250102000709,250102000244,1000064874,240627000231,241226001655,241123000058,1000064865,1000064864,1000064863,241226000428,241226001626,1000064860,1000064859,241123000043,241214000024,240723000097,1000064853,1000064854,1000064852,1000064850,1000064847,1000064846,1000064844,241004000030,1000064840,1000064839,241025000086,241204000038,1000064836,1000064835,240829000012,241226002314,241226002481,241226001696,241226000616,1000064801,1000064792,1000064788,1000064787,1000064785,1000064784,240819000199,1000064778,241226000565,241226000434,1000064775,241214000026,1000064772,1000064770,1000064769,1000064768,241226002757,241226002496,241226002811,241226000558,1000064763,241231000021,1000064760,1000064759,1000064758,240513000002,1000064751,1000064750,1000064748,1000064747,240806000315,1000064745,241018000014,1000064743,1000064742,1000064741,1000064739,1000064738,241226001143,1000064736,1000064731,241226001188,240622000135,240420000007,1000064706,1000064703,241226001522,1000064697,1000064695,1000064693,1000064689,1000064688,241226001342,1000064683,1000064678,1000064677,1000064676,240622000234,1000064672,1000064669,1000064668,1000064665,1000064664,1000064663,1000064662,1000064661,1000064658,1000064656,1000064655,1000064653,241113000007,231110000003,240906000165,1000064637,1000064636,1000064635';
    SET @sql = CONCAT(
        'SELECT * FROM Orders WHERE Order_Time BETWEEN ''2025-01-01 00:00:00'' AND ''2025-01-23 23:59:59'' AND api_id = 23 AND FIND_IN_SET(Order_Code, ''', @codes, ''') = 0'
    );
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
END
;;
delimiter ;

SET FOREIGN_KEY_CHECKS = 1;
