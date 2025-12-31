/*
 Navicat Premium Dump SQL

 Source Server         : 检后管理开发环境
 Source Server Type    : MySQL
 Source Server Version : 80403 (8.4.3)
 Source Host           : 210.12.11.251:58033
 Source Schema         : check_in_app_beta_b

 Target Server Type    : MySQL
 Target Server Version : 80403 (8.4.3)
 File Encoding         : 65001

 Date: 28/12/2025 19:39:57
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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Advice_Module
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Module`;
CREATE TABLE `Advice_Module`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Ai_Agent_Configs
-- ----------------------------
DROP TABLE IF EXISTS `Ai_Agent_Configs`;
CREATE TABLE `Ai_Agent_Configs`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `aiAgentId` int NOT NULL COMMENT 'AI智能体ID',
  `name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配置名称',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '配置描述',
  `requiredFields` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '必选字段列表，以逗号分隔',
  `isActive` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_aiAgentId`(`aiAgentId` ASC) USING BTREE,
  INDEX `idx_isActive`(`isActive` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'AI智能体配置表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Ai_Script_Config
-- ----------------------------
DROP TABLE IF EXISTS `Ai_Script_Config`;
CREATE TABLE `Ai_Script_Config`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `config_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配置类型：global=全局控制，followup_type=按随访类型控制',
  `followup_type_id` int NULL DEFAULT NULL COMMENT '随访类型ID，当config_type=followup_type时使用',
  `is_enabled` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否启用AI话术生成：0=禁用，1=启用',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_config_type_followup_type`(`config_type` ASC, `followup_type_id` ASC) USING BTREE,
  INDEX `idx_config_type`(`config_type` ASC) USING BTREE,
  INDEX `idx_followup_type_id`(`followup_type_id` ASC) USING BTREE,
  CONSTRAINT `Ai_Script_Config_ibfk_1` FOREIGN KEY (`followup_type_id`) REFERENCES `Followup_Task_Dict` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'AI话术配置表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Ai_Script_Records
-- ----------------------------
DROP TABLE IF EXISTS `Ai_Script_Records`;
CREATE TABLE `Ai_Script_Records`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `customer_id` bigint NOT NULL COMMENT '客户ID',
  `followup_type_id` bigint NOT NULL COMMENT '随访类型ID（关联Followup_Task_Dict表）',
  `generated_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'AI生成的话术内容',
  `operator_id` bigint NULL DEFAULT NULL COMMENT '操作人员ID',
  `operator_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作人员姓名',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_followup_type_id`(`followup_type_id` ASC) USING BTREE,
  INDEX `idx_created_at`(`created_at` ASC) USING BTREE,
  INDEX `idx_operator_id`(`operator_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1218 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = 'AI话术生成记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Auto_Callout_Task_Details
-- ----------------------------
DROP TABLE IF EXISTS `Auto_Callout_Task_Details`;
CREATE TABLE `Auto_Callout_Task_Details`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `task_id` int NOT NULL COMMENT '关联的任务ID',
  `phone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '被叫号码',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '姓名',
  `attributes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '其他属性（JSON格式）',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `IDX_task_id`(`task_id` ASC) USING BTREE,
  INDEX `IDX_phone`(`phone` ASC) USING BTREE,
  CONSTRAINT `FK_Auto_Callout_Task_Details_task_id` FOREIGN KEY (`task_id`) REFERENCES `Auto_Callout_Tasks` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 2101 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '自动外呼任务详情表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Auto_Callout_Tasks
-- ----------------------------
DROP TABLE IF EXISTS `Auto_Callout_Tasks`;
CREATE TABLE `Auto_Callout_Tasks`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `task_id` int NOT NULL COMMENT '腾讯云返回的任务ID',
  `name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务名称',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '任务描述',
  `call_count` int NOT NULL COMMENT '拨打数量（被叫号码数）',
  `ai_agent_id` int NULL DEFAULT NULL COMMENT 'AI智能体ID',
  `ivr_id` int NULL DEFAULT NULL COMMENT 'IVR ID',
  `callees` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '被叫号码列表（JSON数组）',
  `callers` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '主叫号码列表（JSON数组）',
  `not_before` bigint NOT NULL COMMENT '任务起始时间戳',
  `not_after` bigint NULL DEFAULT NULL COMMENT '任务停止时间戳',
  `tries` int NOT NULL DEFAULT 1 COMMENT '最大尝试次数',
  `variables` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '自定义变量（JSON）',
  `uui` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '用户自定义数据',
  `callee_attributes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '被叫属性（JSON）',
  `available_time` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '可用时间段（JSON）',
  `request_params` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '完整的请求参数（JSON）',
  `response_params` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '完整的响应参数（JSON）',
  `request_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '请求ID',
  `source_task_ids` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '基于哪些任务进行重播（JSON数组）',
  `import_source` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '重播说明（记录重播的原因和来源任务信息）',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '创建时间',
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 42 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '自动外呼任务表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Campus
-- ----------------------------
DROP TABLE IF EXISTS `Campus`;
CREATE TABLE `Campus`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `GroupID` int NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Checkin_Interval
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Interval`;
CREATE TABLE `Checkin_Interval`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Checkin_Unit
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Unit`;
CREATE TABLE `Checkin_Unit`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Custom_Script_Template
-- ----------------------------
DROP TABLE IF EXISTS `Custom_Script_Template`;
CREATE TABLE `Custom_Script_Template`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键',
  `template_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '模板名称',
  `template_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '模板内容',
  `created_by` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '创建人',
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_template_name`(`template_name` ASC) USING BTREE COMMENT '模板名称唯一索引'
) ENGINE = InnoDB AUTO_INCREMENT = 12 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '自定义话术模板表' ROW_FORMAT = Dynamic;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '地址',
  `occupation` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '职业',
  `marital_status` tinyint NULL DEFAULT NULL COMMENT '婚姻状况(0-未知 1-未婚 2-已婚 3-离异 4-丧偶)',
  `insurance_type` tinyint NULL DEFAULT NULL COMMENT '医保类型(1-城镇职工 2-城乡居民 3-商业保险 4-自费)',
  `blood_type` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '血型',
  `emergency_contact` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '紧急联系人',
  `emergency_phone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '紧急联系电话',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_customer_number`(`Customer_Number` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 43816 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '生活方式表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户生活质量明细表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户既往病史表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户用药信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Phone
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Phone`;
CREATE TABLE `Customer_Phone`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Customer_ID` int NOT NULL COMMENT '关联客户主键ID',
  `Phone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '客户手机号码',
  `label` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT '本人' COMMENT '联系人关系标签，如：本人、儿子、女儿、配偶等',
  `is_primary` tinyint(1) NULL DEFAULT 0 COMMENT '是否为主要联系号码',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 43820 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户手机号码表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_Relationship
-- ----------------------------
DROP TABLE IF EXISTS `Customer_Relationship`;
CREATE TABLE `Customer_Relationship`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `customer_id` int NOT NULL COMMENT '客户ID（关系发起方）',
  `related_customer_id` int NOT NULL COMMENT '关联的客户ID（关系接收方）',
  `relationship_type_id` int NOT NULL COMMENT '关系类型ID',
  `is_primary` tinyint NOT NULL DEFAULT 0 COMMENT '是否为主要关系人，1-是，0-否',
  `notes` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '关系备注',
  `created_by` int NOT NULL COMMENT '创建人ID',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `emergency_contact` tinyint NULL DEFAULT 0 COMMENT '是否为紧急联系人，1-是，0-否',
  `contact_priority` int NULL DEFAULT 99 COMMENT '联系优先级，数字越小优先级越高',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'active' COMMENT '关系状态：active-有效，inactive-无效',
  `last_contact_time` datetime NULL DEFAULT NULL COMMENT '最后联系时间',
  `remarks` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '关系备注说明',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 23 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Customer_temp
-- ----------------------------
DROP TABLE IF EXISTS `Customer_temp`;
CREATE TABLE `Customer_temp`  (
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
) ENGINE = InnoDB AUTO_INCREMENT = 684 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Department
-- ----------------------------
DROP TABLE IF EXISTS `Department`;
CREATE TABLE `Department`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `CampusID` int NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '通用字典表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 760126 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户体检检查项目' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Exam_Detail_Source
-- ----------------------------
DROP TABLE IF EXISTS `Exam_Detail_Source`;
CREATE TABLE `Exam_Detail_Source`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `DetailID` int NOT NULL COMMENT '关联Exam_Details表的ID',
  `source_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '源系统检查项目详情ID',
  `hospital_id` int NOT NULL COMMENT '医院ID',
  `system_id` int NOT NULL COMMENT '系统ID',
  `api_id` int NOT NULL COMMENT '接口ID',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `idx_source_id`(`source_id` ASC, `hospital_id` ASC, `system_id` ASC, `api_id` ASC) USING BTREE,
  INDEX `idx_Detail_id`(`DetailID` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3716997 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '检查项目详情源数据ID映射表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Exam_Details
-- ----------------------------
DROP TABLE IF EXISTS `Exam_Details`;
CREATE TABLE `Exam_Details`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Exam_Main_ID` int NULL DEFAULT NULL COMMENT '检查项目编码',
  `Item_Name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '检查子项目',
  `Text_Value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '检验结果描述',
  `Diagnosis` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '诊断结论',
  `Unit` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '单位',
  `Ref_Range` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '参考范围',
  `Hint` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '提示',
  `Result_Flag` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '值标识',
  `Is_Risk` tinyint(1) NULL DEFAULT NULL COMMENT '是否阳性',
  `Sort` int NULL DEFAULT NULL COMMENT '排序',
  `hospital_id` int NOT NULL COMMENT '医院 ID',
  `system_id` int NOT NULL COMMENT '医院系统类型',
  `api_id` int NOT NULL COMMENT '医院系统接口',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_exam_details_composite`(`Exam_Main_ID` ASC, `Item_Name` ASC, `hospital_id` ASC, `system_id` ASC, `api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3905384 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '检查项目详情' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Exam_Source
-- ----------------------------
DROP TABLE IF EXISTS `Exam_Source`;
CREATE TABLE `Exam_Source`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `ExamID` int NOT NULL COMMENT '关联Exam表的ID',
  `source_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '源系统检查项目ID',
  `hospital_id` int NOT NULL COMMENT '医院ID',
  `system_id` int NOT NULL COMMENT '系统ID',
  `api_id` int NOT NULL COMMENT '接口ID',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `idx_source_id_uq`(`source_id` ASC, `hospital_id` ASC, `system_id` ASC, `api_id` ASC) USING BTREE,
  INDEX `idx_exam_id`(`ExamID` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 721003 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '检查项目源数据ID映射表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_Dictionary_bak
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Dictionary_bak`;
CREATE TABLE `Followup_Dictionary_bak`  (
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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访通用字典表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_Record
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Record`;
CREATE TABLE `Followup_Record`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `task_id` int NOT NULL COMMENT '关联随访任务实例表的ID',
  `customer_id` int NOT NULL COMMENT '关联客户表的ID',
  `staff_id` int NOT NULL COMMENT '执行随访的客服人员ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '随访内容记录',
  `contact_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系方式，如\"phone\"、\"wechat\"、\"sms\"',
  `contact_result` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '联系结果，如\"已接通\"、\"未接通\"、\"拒接\"等',
  `call_duration` int NULL DEFAULT NULL COMMENT '通话时长(秒)',
  `customer_cooperation` int NULL DEFAULT NULL COMMENT '客户配合度(1-5)',
  `has_recording` tinyint NULL DEFAULT 0 COMMENT '是否有录音，1-有，0-无',
  `recording_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '录音文件ID',
  `session_id` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '关联录音文件id（当前只有这个可用）',
  `payment_method` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '支付方式（三级联动选项）',
  `amount` decimal(10, 2) NULL DEFAULT NULL COMMENT '金额（元）',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_task_id`(`task_id` ASC) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_staff_id`(`staff_id` ASC) USING BTREE,
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE,
  INDEX `idx_session_id`(`session_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 46 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_Record_File
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Record_File`;
CREATE TABLE `Followup_Record_File`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `record_id` int NOT NULL COMMENT '关联的随访记录ID',
  `file_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '原始文件名',
  `file_path` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '文件存储路径',
  `file_size` bigint NOT NULL COMMENT '文件大小（字节）',
  `file_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '文件类型（MIME类型）',
  `uuid_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'UUID编码的文件名',
  `upload_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  `create_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `IDX_followup_record_file_record_id`(`record_id` ASC) USING BTREE,
  INDEX `IDX_followup_record_file_upload_time`(`upload_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访记录文件表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup_Task
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task`;
CREATE TABLE `Followup_Task`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `dict_id` int NOT NULL COMMENT '关联随访任务字典表的ID',
  `customer_id` int NULL DEFAULT NULL COMMENT '关联客户表的ID',
  `staff_id` int NULL DEFAULT NULL COMMENT '关联负责的客服人员ID',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务状态：pending(待处理)、processing(处理中)、completed(已完成)、cancelled(已取消)',
  `priority` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务优先级：high、normal、low',
  `expected_duration` int NULL DEFAULT NULL COMMENT '预期完成时长（分钟）',
  `contact_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系方式：phone、wechat、sms',
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '备注信息',
  `weight_score` decimal(5, 2) NULL DEFAULT NULL COMMENT '任务权重分值(从字典表继承)',
  `order_id` int NULL DEFAULT NULL COMMENT '订单ID',
  `startDateTime` datetime NULL DEFAULT NULL COMMENT '任务起始时间',
  `endDateTime` datetime NULL DEFAULT NULL COMMENT '任务截至时间',
  `group_id` int NULL DEFAULT NULL COMMENT '院区ID',
  `site_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '院区代码',
  `filter_json` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '筛选条件JSON',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_staff_id`(`staff_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_priority`(`priority` ASC) USING BTREE,
  INDEX `idx_start_end_time`(`startDateTime` ASC, `endDateTime` ASC) USING BTREE,
  INDEX `idx_order_id`(`order_id` ASC) USING BTREE,
  INDEX `idx_group_id`(`group_id` ASC) USING BTREE,
  INDEX `idx_site_code`(`site_code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 103787 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务实例表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup_Task_Dict
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Dict`;
CREATE TABLE `Followup_Task_Dict`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务类别，如\"检前提醒\"、\"检后随访\"等',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务编码，唯一标识，如\"before_check\"、\"after_check_vip\"等',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务名称，如\"检前提醒任务\"、\"VIP检后随访任务\"等',
  `is_auto` tinyint(1) NOT NULL COMMENT '是否有系统自动生成：1-是，0-否',
  `weight_score` decimal(5, 2) NULL DEFAULT NULL COMMENT '任务权重分值，用于工作量计算',
  `sort_order` int NOT NULL COMMENT '显示排序顺序',
  `is_active` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用：1-启用，0-禁用',
  `parent_id` int NULL DEFAULT NULL COMMENT '父级任务ID，用于构建任务层级关系',
  `icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务图标类名，如\'fas fa-exclamation-triangle\'',
  `color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务颜色代码，如\'#dc3545\'',
  `filter_json` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '筛选条件',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `merge_priority` int NULL DEFAULT 0 COMMENT '合并优先级：数值越大，优先级越高。用于在任务去重时决定保留哪个任务。',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `code`(`code` ASC) USING BTREE,
  INDEX `idx_code`(`code` ASC) USING BTREE,
  INDEX `idx_category`(`category` ASC) USING BTREE,
  INDEX `idx_parent_id`(`parent_id` ASC) USING BTREE,
  INDEX `idx_sort_order`(`sort_order` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 67 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务字典表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup_Task_Dict_bak
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Dict_bak`;
CREATE TABLE `Followup_Task_Dict_bak`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务类别，如\"检前提醒\"、\"检后随访\"等',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务编码，唯一标识，如\"before_check\"、\"after_check_vip\"等',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务名称，如\"检前提醒任务\"、\"VIP检后随访任务\"等',
  `is_auto` tinyint(1) NOT NULL COMMENT '是否有系统自动生成：1-是，0-否',
  `weight` int NULL DEFAULT NULL COMMENT '任务权重分值，用于工作量计算',
  `sort_order` int NOT NULL COMMENT '显示排序顺序',
  `is_active` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用：1-启用，0-禁用',
  `parent_id` int NULL DEFAULT NULL COMMENT '父级任务ID，用于构建任务层级关系',
  `handler_class` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务处理器类名，用于责任链模式实现',
  `icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务图标类名，如\'fas fa-exclamation-triangle\'',
  `color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务颜色代码，如\'#dc3545\'',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `code`(`code` ASC) USING BTREE,
  INDEX `idx_code`(`code` ASC) USING BTREE,
  INDEX `idx_category`(`category` ASC) USING BTREE,
  INDEX `idx_parent_id`(`parent_id` ASC) USING BTREE,
  INDEX `idx_sort_order`(`sort_order` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务字典表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup_Task_Generate_Log
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Generate_Log`;
CREATE TABLE `Followup_Task_Generate_Log`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '生成随访任务记录标题',
  `count` int NOT NULL COMMENT '数据量',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务状态：completed(已完成)、cancelled(已取消)、failed(失败)',
  `username` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作人',
  `mark` varchar(10000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_username`(`username` ASC) USING BTREE,
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4892 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务生成日志表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup_Task_Generate_Log_bak
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Generate_Log_bak`;
CREATE TABLE `Followup_Task_Generate_Log_bak`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '生成随访任务记录标题',
  `count` int NOT NULL COMMENT '数据量',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务状态：completed(已完成)、cancelled(已取消)、failed(失败)',
  `username` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作人',
  `mark` varchar(10000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_username`(`username` ASC) USING BTREE,
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 306 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务生成日志表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup_Task_New_bak
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_New_bak`;
CREATE TABLE `Followup_Task_New_bak`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `dict_id` int NOT NULL COMMENT '关联随访任务字典表的ID',
  `customer_id` int NULL DEFAULT NULL COMMENT '关联客户表的ID',
  `staff_id` int NULL DEFAULT NULL COMMENT '关联负责的客服人员ID',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务状态：pending(待处理)、processing(处理中)、completed(已完成)、cancelled(已取消)',
  `priority` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务优先级：high、normal、low',
  `scheduled_time` datetime NULL DEFAULT NULL COMMENT '预计下次拨打时间',
  `completed_time` datetime NULL DEFAULT NULL COMMENT '上次拨打时间',
  `call_duration` int NULL DEFAULT NULL COMMENT '通话时长(秒)',
  `result` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '任务处理结果：成功、拒绝、未接通等',
  `contact_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系方式：phone、wechat、sms',
  `next_followup_time` datetime NULL DEFAULT NULL COMMENT '下次随访时间',
  `customer_rate` int NULL DEFAULT NULL COMMENT '客户配合度评分(1-5星)',
  `has_recording` tinyint(1) NULL DEFAULT 0 COMMENT '是否有录音：1-有，0-无',
  `recording_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '录音文件ID',
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '备注信息',
  `weight_score` int NULL DEFAULT NULL COMMENT '任务权重分值(从字典表继承)',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `order_id` int NULL DEFAULT NULL COMMENT '订单ID',
  `startDateTime` datetime NULL DEFAULT NULL COMMENT '任务起始时间',
  `endDateTime` datetime NULL DEFAULT NULL COMMENT '任务截至时间',
  `group_id` int NULL DEFAULT NULL COMMENT '院区ID',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_dict_id`(`dict_id` ASC) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_staff_id`(`staff_id` ASC) USING BTREE,
  INDEX `idx_scheduled_time`(`scheduled_time` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_priority`(`priority` ASC) USING BTREE,
  INDEX `idx_start_end_time`(`startDateTime` ASC, `endDateTime` ASC) USING BTREE,
  INDEX `idx_order_id`(`order_id` ASC) USING BTREE,
  INDEX `idx_group_id`(`group_id` ASC) USING BTREE,
  CONSTRAINT `fk_task_customer` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_task_dict` FOREIGN KEY (`dict_id`) REFERENCES `Followup_Task_Dict_bak` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 276 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务实例表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Followup_Task_Rule
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Rule`;
CREATE TABLE `Followup_Task_Rule`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '规则ID',
  `task_dict_id` int NOT NULL COMMENT '关联的任务类型ID',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '规则描述',
  `trigger_type` enum('ORDER_SYNC','SCHEDULED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '触发类型：订单同步/定时任务',
  `priority` int NULL DEFAULT 100 COMMENT '执行优先级（越小越优先）',
  `stop_on_match` tinyint(1) NULL DEFAULT 1 COMMENT '匹配后是否停止执行后续规则',
  `enabled` tinyint(1) NULL DEFAULT 1 COMMENT '是否启用',
  `deduplication_strategy` enum('NONE','CHECK_TODAY','CHECK_TODAY_SAME_TYPE','CHECK_TODAY_ANY_TYPE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'CHECK_TODAY_SAME_TYPE' COMMENT '去重策略',
  `check_task_codes` json NULL COMMENT '需要检查的任务类型编码列表',
  `data_source_config` json NOT NULL COMMENT '数据源配置',
  `script` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'JavaScript脚本',
  `security_config` json NULL COMMENT '安全配置（超时、内存限制等）',
  `cron_expression` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'Cron表达式',
  `timezone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'Asia/Shanghai' COMMENT '时区',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'system' COMMENT '创建人',
  `updated_by` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '更新人',
  `version` int NULL DEFAULT 1 COMMENT '版本号',
  `merge_config` json NULL COMMENT '合并配置：{ note_template: \"自定义备注格式\" } (strategy属性已废弃，合并逻辑由优先级决定)',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_task_dict`(`task_dict_id` ASC) USING BTREE,
  INDEX `idx_trigger_enabled`(`trigger_type` ASC, `enabled` ASC, `priority` ASC) USING BTREE,
  INDEX `idx_created_at`(`created_at` ASC) USING BTREE,
  CONSTRAINT `fk_rule_task_dict` FOREIGN KEY (`task_dict_id`) REFERENCES `Followup_Task_Dict` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 23 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务规则配置表 - 用于存储可配置的任务生成规则' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_Task_Rule_Execution_Log
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Rule_Execution_Log`;
CREATE TABLE `Followup_Task_Rule_Execution_Log`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `rule_id` int NOT NULL COMMENT '规则ID',
  `trigger_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '触发类型',
  `trigger_id` int NULL DEFAULT NULL COMMENT '触发ID（订单ID或批次ID）',
  `execution_time` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '执行时间',
  `execution_duration` int NULL DEFAULT NULL COMMENT '执行时长（毫秒）',
  `status` enum('SUCCESS','FAILED','SKIPPED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '执行状态',
  `matched` tinyint(1) NULL DEFAULT 0 COMMENT '是否匹配',
  `tasks_generated` int NULL DEFAULT 0 COMMENT '生成的任务数量',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '错误信息',
  `context_data` json NULL COMMENT '执行上下文快照（用于调试）',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_rule_time`(`rule_id` ASC, `execution_time` ASC) USING BTREE,
  INDEX `idx_trigger`(`trigger_type` ASC, `trigger_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC, `execution_time` ASC) USING BTREE,
  INDEX `idx_execution_time`(`execution_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5972 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '规则执行日志表 - 记录每次规则执行的详细信息' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_Task_Rule_Version
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Rule_Version`;
CREATE TABLE `Followup_Task_Rule_Version`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '版本ID',
  `rule_id` int NOT NULL COMMENT '规则ID',
  `version` int NOT NULL COMMENT '版本号',
  `task_dict_id` int NOT NULL COMMENT '任务类型ID',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '规则描述',
  `trigger_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '触发类型',
  `priority` int NULL DEFAULT NULL COMMENT '优先级',
  `stop_on_match` tinyint(1) NULL DEFAULT NULL COMMENT '是否停止',
  `enabled` tinyint(1) NULL DEFAULT NULL COMMENT '是否启用',
  `deduplication_strategy` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '去重策略',
  `check_task_codes` json NULL COMMENT '检查任务编码',
  `data_source_config` json NULL COMMENT '数据源配置',
  `script` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'JavaScript脚本',
  `security_config` json NULL COMMENT '安全配置',
  `cron_expression` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'Cron表达式',
  `timezone` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '时区',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `created_by` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '创建人',
  `change_note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '变更说明',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_rule_version`(`rule_id` ASC, `version` ASC) USING BTREE,
  INDEX `idx_rule_version`(`rule_id` ASC, `version` ASC) USING BTREE,
  INDEX `idx_created_at`(`created_at` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 30 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '规则版本历史表 - 记录规则的所有历史版本' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_Task_Source
-- ----------------------------
DROP TABLE IF EXISTS `Followup_Task_Source`;
CREATE TABLE `Followup_Task_Source`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `task_id` int NOT NULL COMMENT '关联的主随访任务ID',
  `rule_id` int NULL DEFAULT NULL COMMENT '触发的规则ID',
  `trigger_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '触发类型: ORDER_SYNC, SCHEDULED等',
  `task_dict_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '该来源对应的任务类型编码',
  `task_dict_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '该来源对应的任务类型名称',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '来源描述或规则描述',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `IDX_Task_Source_TaskID`(`task_id` ASC) USING BTREE,
  INDEX `IDX_Task_Source_RuleID`(`rule_id` ASC) USING BTREE,
  CONSTRAINT `FK_Followup_Task_Source_Task` FOREIGN KEY (`task_id`) REFERENCES `Followup_Task` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 36 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '随访任务来源记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Followup_bak
-- ----------------------------
DROP TABLE IF EXISTS `Followup_bak`;
CREATE TABLE `Followup_bak`  (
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
  CONSTRAINT `FK_Followup_Dict` FOREIGN KEY (`dict_id`) REFERENCES `Followup_Dictionary_bak` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `FK_Followup_Status_Dict` FOREIGN KEY (`status_dict_id`) REFERENCES `Followup_Dictionary_bak` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户随访记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Groups
-- ----------------------------
DROP TABLE IF EXISTS `Groups`;
CREATE TABLE `Groups`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 25 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
  UNIQUE INDEX `idx_order_exam`(`OrderID` ASC, `ExamID` ASC) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 760120 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '客户订单与检查项目关联表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Order_Hash_Mapping
-- ----------------------------
DROP TABLE IF EXISTS `Order_Hash_Mapping`;
CREATE TABLE `Order_Hash_Mapping`  (
  `ID` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_id` int NOT NULL COMMENT '本地订单ID',
  `api_order_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'API系统的订单ID',
  `order_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '订单编号',
  `data_hash` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '订单数据的SHA256值',
  `api_id` int NOT NULL COMMENT 'API配置ID',
  `hospital_id` int NOT NULL COMMENT '医院ID',
  `system_id` int NOT NULL COMMENT '系统ID',
  `last_sync_time` datetime NOT NULL COMMENT '最后同步时间',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `completedDateTime` datetime NULL DEFAULT NULL COMMENT '订单完成时间',
  `createDateTime` datetime NULL DEFAULT NULL COMMENT '订单创建时间',
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `uk_api_order`(`api_order_id` ASC, `api_id` ASC) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE,
  INDEX `idx_hospital_system`(`hospital_id` ASC, `system_id` ASC) USING BTREE,
  INDEX `idx_last_sync_time`(`last_sync_time` ASC) USING BTREE,
  INDEX `idx_order_id`(`order_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 48834 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单Hash映射表-用于增量同步' ROW_FORMAT = Dynamic;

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
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_order_id`(`OrderID` ASC) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 61763 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_order_id`(`OrderID` ASC) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 295479 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单与总检小结表' ROW_FORMAT = DYNAMIC;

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
  `Cost` decimal(10, 2) NULL DEFAULT NULL COMMENT '订单金额',
  `Charge` decimal(10, 2) NULL DEFAULT NULL COMMENT '应付金额',
  `IsVip` tinyint(1) NULL DEFAULT 0 COMMENT '是否VIP',
  `bizType` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '体检类型',
  `subBizType` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '体检类别',
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `idx_order_unique`(`Order_Code` ASC, `hospital_id` ASC, `api_id` ASC) USING BTREE,
  INDEX `idx_order_code`(`Order_Code` ASC) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE,
  INDEX `idx_customer_order_time`(`Customer_ID` ASC, `Order_Time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 47726 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
  INDEX `idx_order_id`(`Order_ID` ASC) USING BTREE,
  INDEX `idx_customer_id`(`Customer_ID` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 35322 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '体检记录表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 15 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户提示词表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Queue_Config
-- ----------------------------
DROP TABLE IF EXISTS `Queue_Config`;
CREATE TABLE `Queue_Config`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `queue_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '队列名称，对应QUEUE_NAMES中的值',
  `job_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务类型，对应JOB_TYPES中的值',
  `is_enabled` tinyint NOT NULL DEFAULT 1 COMMENT '是否启用：1-启用，0-禁用',
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '配置描述',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '分类：order_sync-订单同步，health_record-健康记录，followup_task-随访任务等',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `IDX_QUEUE_CONFIG_QUEUE_JOB`(`queue_name` ASC, `job_type` ASC) USING BTREE,
  INDEX `IDX_QUEUE_CONFIG_CATEGORY`(`category` ASC) USING BTREE,
  INDEX `IDX_QUEUE_CONFIG_IS_ENABLED`(`is_enabled` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 17 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Relationship_Operation_Log
-- ----------------------------
DROP TABLE IF EXISTS `Relationship_Operation_Log`;
CREATE TABLE `Relationship_Operation_Log`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `relationship_id` int NULL DEFAULT NULL COMMENT '关系记录ID',
  `operation_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作类型：create-创建，update-更新，delete-删除',
  `operator_id` int NOT NULL COMMENT '操作人ID',
  `operator_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作人姓名',
  `operator_role` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作人角色',
  `operation_details` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '操作详情描述',
  `old_data` json NULL COMMENT '变更前的数据（JSON格式）',
  `new_data` json NULL COMMENT '变更后的数据（JSON格式）',
  `operation_reason` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作原因',
  `client_ip` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '客户端IP地址',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 29 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Relationship_Type
-- ----------------------------
DROP TABLE IF EXISTS `Relationship_Type`;
CREATE TABLE `Relationship_Type`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键，自增',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '关系类型编码',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '关系类型名称',
  `is_symmetric` tinyint NOT NULL DEFAULT 0 COMMENT '是否为对称关系，1-是，0-否',
  `is_active` tinyint NOT NULL DEFAULT 1 COMMENT '是否启用，1-启用，0-禁用',
  `sort_order` int NOT NULL DEFAULT 0 COMMENT '显示排序顺序',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 61763 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '电子报告表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Review_Summary
-- ----------------------------
DROP TABLE IF EXISTS `Review_Summary`;
CREATE TABLE `Review_Summary`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `ReviewID` int NOT NULL,
  `SummaryID` int NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Script_Prompt_Template
-- ----------------------------
DROP TABLE IF EXISTS `Script_Prompt_Template`;
CREATE TABLE `Script_Prompt_Template`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `version_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '版本名称',
  `main_prompt` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '主提示词（话术提示词）',
  `style_prompt` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '样式提示词',
  `is_official` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否设置为正式版本（0-否，1-是）',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_version_name`(`version_name` ASC) USING BTREE COMMENT '版本名称唯一索引',
  INDEX `idx_is_official`(`is_official` ASC) USING BTREE COMMENT '正式版本索引',
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE COMMENT '创建时间索引'
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '话术提示词模板表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Staff_Position
-- ----------------------------
DROP TABLE IF EXISTS `Staff_Position`;
CREATE TABLE `Staff_Position`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '职位代码',
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `UK_Staff_Position_Code`(`Code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Summary
-- ----------------------------
DROP TABLE IF EXISTS `Summary`;
CREATE TABLE `Summary`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `diagnosisCode` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '诊断编码',
  `diagnosisName` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '诊断名称',
  `summaryAdvise` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '总检建议',
  `consultAdvise` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '咨询建议',
  `hospital_id` int NOT NULL DEFAULT 1 COMMENT '医院ID',
  `system_id` int NOT NULL DEFAULT 1 COMMENT '系统ID',
  `api_id` int NOT NULL COMMENT '接口ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `isCritical` int NULL DEFAULT NULL COMMENT '是否重大阳性',
  `sort` int NULL DEFAULT NULL COMMENT '序号',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 295479 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '总检小结表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Summary_AiDify
-- ----------------------------
DROP TABLE IF EXISTS `Summary_AiDify`;
CREATE TABLE `Summary_AiDify`  (
  `ID` int NOT NULL AUTO_INCREMENT COMMENT '阳性小结Dify解析ID',
  `SummaryID` int NOT NULL COMMENT '阳性小结ID',
  `DiagnosisName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '阳性小结名称',
  `Content` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '阳性小结解析',
  `Interval` int NULL DEFAULT NULL COMMENT '复查时间/月',
  `CheckItem` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '复查项目',
  `Food` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '饮食建议',
  `Exercise` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '运动建议',
  `CreateTime` datetime NULL DEFAULT NULL COMMENT '创建时间',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10288 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Summary_Exam
-- ----------------------------
DROP TABLE IF EXISTS `Summary_Exam`;
CREATE TABLE `Summary_Exam`  (
  `summaryID` int NOT NULL,
  `examId` int NOT NULL,
  PRIMARY KEY (`summaryID`, `examId`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Summary_Recheck
-- ----------------------------
DROP TABLE IF EXISTS `Summary_Recheck`;
CREATE TABLE `Summary_Recheck`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `summary_id` int NOT NULL COMMENT '关联Summary表的ID',
  `months` int NOT NULL COMMENT '复查间隔月数',
  `union_name` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '复查项目名称',
  `hospital_id` int NOT NULL COMMENT '医院ID',
  `system_id` int NOT NULL COMMENT '系统ID',
  `api_id` int NOT NULL COMMENT '接口ID',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `recommended_departments` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '推荐科室',
  `data_source` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '数据来源,默认是数据同步DataSync,可选项为AiGnerated',
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `idx_summary_id`(`summary_id` ASC) USING BTREE,
  INDEX `idx_hospital_system_api`(`hospital_id` ASC, `system_id` ASC, `api_id` ASC) USING BTREE,
  INDEX `idx_months`(`months` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 19084 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '摘要复查建议表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Summary_Source
-- ----------------------------
DROP TABLE IF EXISTS `Summary_Source`;
CREATE TABLE `Summary_Source`  (
  `ID` int NOT NULL AUTO_INCREMENT,
  `SummaryID` int NOT NULL COMMENT '关联Summary表的ID',
  `source_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '源系统摘要ID',
  `hospital_id` int NOT NULL COMMENT '医院ID',
  `system_id` int NOT NULL COMMENT '系统ID',
  `api_id` int NOT NULL COMMENT '接口ID',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ID`) USING BTREE,
  UNIQUE INDEX `idx_summary_source_unique`(`SummaryID` ASC, `hospital_id` ASC, `system_id` ASC, `api_id` ASC) USING BTREE,
  UNIQUE INDEX `idx_source_id_uq`(`source_id` ASC, `hospital_id` ASC, `system_id` ASC, `api_id` ASC) USING BTREE,
  INDEX `idx_api_id`(`api_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 283894 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '摘要源数据ID映射表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for System_Config
-- ----------------------------
DROP TABLE IF EXISTS `System_Config`;
CREATE TABLE `System_Config`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `config_key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配置键（唯一）',
  `config_value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '配置值',
  `config_type` enum('string','number','boolean','json','text') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'string' COMMENT '配置类型',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配置分类',
  `label` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配置标签（显示名称）',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '配置说明',
  `is_sensitive` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否敏感信息（密码、密钥等）',
  `is_public` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否允许前端访问',
  `validation_rule` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '验证规则（JSON格式）',
  `default_value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '默认值',
  `sort_order` int NOT NULL DEFAULT 0 COMMENT '排序顺序',
  `is_enable` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `created_by` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '创建人',
  `updated_by` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '更新人',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `UQ_e71a5ab24574419be92289b673f`(`config_key` ASC) USING BTREE,
  INDEX `idx_category`(`category` ASC) USING BTREE,
  INDEX `idx_config_key`(`config_key` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 55 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for TCCC_Seat_Pool
-- ----------------------------
DROP TABLE IF EXISTS `TCCC_Seat_Pool`;
CREATE TABLE `TCCC_Seat_Pool`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `seat_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'TCCC座席ID（邮箱格式）',
  `seat_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '座席名称（便于识别）',
  `is_active` tinyint NOT NULL DEFAULT 1 COMMENT '是否启用：1-启用 0-禁用',
  `is_occupied` tinyint NOT NULL DEFAULT 0 COMMENT '是否被占用：1-占用中 0-空闲',
  `occupied_by_user_id` int NULL DEFAULT NULL COMMENT '当前占用该座席的用户ID',
  `occupied_at` datetime NULL DEFAULT NULL COMMENT '占用时间',
  `released_at` datetime NULL DEFAULT NULL COMMENT '释放时间',
  `last_used_at` datetime NULL DEFAULT NULL COMMENT '最后使用时间',
  `usage_count` int NOT NULL DEFAULT 0 COMMENT '使用次数统计',
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '备注信息',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `UQ_7d67d428f23907b0091277611af`(`seat_id` ASC) USING BTREE,
  INDEX `IDX_TCCC_SEAT_POOL_SEAT_ID`(`seat_id` ASC) USING BTREE,
  INDEX `IDX_TCCC_SEAT_POOL_OCCUPIED_BY_USER_ID`(`occupied_by_user_id` ASC) USING BTREE,
  INDEX `IDX_TCCC_SEAT_POOL_IS_OCCUPIED`(`is_occupied` ASC, `is_active` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for Tel_Record
-- ----------------------------
DROP TABLE IF EXISTS `Tel_Record`;
CREATE TABLE `Tel_Record`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `request_id` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '唯一请求ID，用于定位问题',
  `caller` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '主叫号码',
  `callee` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '被叫号码',
  `time` bigint NULL DEFAULT NULL COMMENT '呼叫发起时间戳（Unix）',
  `direction` tinyint NULL DEFAULT NULL COMMENT '呼入呼出方向：0呼入 1呼出',
  `call_type` tinyint NULL DEFAULT NULL COMMENT '通话类型：1呼出 2呼入 3音频呼入 5预测式外呼 6内线呼叫',
  `duration` int NULL DEFAULT NULL COMMENT '通话时长（秒）',
  `record_url` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '录音信息URL',
  `record_id` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '录音ID',
  `seat_user` json NULL COMMENT '座席信息（SeatUserInfo，原样JSON）',
  `end_status` int NULL DEFAULT NULL COMMENT '结束状态代码',
  `end_status_string` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '结束状态字符串',
  `skill_group` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '技能组名称',
  `skill_group_id` bigint NULL DEFAULT NULL COMMENT '技能组ID',
  `caller_location` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '主叫归属地',
  `ring_timestamp` bigint NULL DEFAULT NULL COMMENT '振铃时间戳（Unix秒）',
  `accept_timestamp` bigint NULL DEFAULT NULL COMMENT '接听时间戳（Unix秒）',
  `ended_timestamp` bigint NULL DEFAULT NULL COMMENT '结束时间戳（Unix秒）',
  `start_timestamp` bigint NULL DEFAULT NULL COMMENT '会话开始时间戳（Unix秒）',
  `queued_timestamp` bigint NULL DEFAULT NULL COMMENT '进入排队时间戳（Unix秒）',
  `hung_up_side` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '挂机方：seat/user/system',
  `serve_participants` json NULL COMMENT '服务参与者列表（原样JSON）',
  `session_id` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '会话ID',
  `queued_skill_group_id` bigint NULL DEFAULT NULL COMMENT '排队技能组ID',
  `protected_caller` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '主叫号码保护ID（开启号码保护时有效）',
  `protected_callee` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '被叫号码保护ID（开启号码保护时有效）',
  `uui_deprecated` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'Uui（废弃字段，保留存档）',
  `uui` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'UUI（客户自定义数据）',
  `asr_url` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '录音ASR文本信息地址',
  `asr_status` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'ASR状态：Complete/Processing/NotExists',
  `custom_record_url` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '录音转存第三方COS地址',
  `remark` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `queued_skill_group_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '排队技能组名称',
  `voicemail_record_url` json NULL COMMENT '通话中语音留言录音URL数组',
  `voicemail_asr_url` json NULL COMMENT '通话中语音留言ASR文本信息地址数组',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `local_record_url` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '本地存储文件地址',
  `transcription` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '转录文本',
  `transcription_date` datetime NULL DEFAULT NULL COMMENT '转录文本更新时间',
  `asr_transcription` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'asr转录文本',
  `asr_transcription_date` datetime NULL DEFAULT NULL COMMENT 'asr转录文本更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_request_id`(`request_id` ASC) USING BTREE,
  INDEX `idx_session_id`(`session_id` ASC) USING BTREE,
  INDEX `idx_record_id`(`record_id` ASC) USING BTREE,
  INDEX `idx_time`(`time` ASC) USING BTREE,
  INDEX `idx_direction_calltype`(`direction` ASC, `call_type` ASC) USING BTREE,
  INDEX `idx_req_sess_rec`(`request_id` ASC, `session_id` ASC, `record_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9571 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '通话记录（去除IVR相关字段）' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for Tel_Status_Dict
-- ----------------------------
DROP TABLE IF EXISTS `Tel_Status_Dict`;
CREATE TABLE `Tel_Status_Dict`  (
  `end_status` int NOT NULL COMMENT '结束状态代码（TCCC接口返回值）',
  `end_status_string` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '结束状态英文标识符',
  `end_status_string_zh` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '结束状态中文描述',
  PRIMARY KEY (`end_status`) USING BTREE,
  INDEX `idx_status_string`(`end_status_string` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '通话状态字典表' ROW_FORMAT = Dynamic;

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
  `Role_ID` int NULL DEFAULT NULL COMMENT '角色ID',
  `Enable` tinyint NULL DEFAULT 1,
  `TCCC_USER_ID` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '腾讯云呼叫中心座席ID',
  `can_call_out` tinyint NOT NULL DEFAULT 0 COMMENT '是否允许呼出：1-允许 0-不允许',
  `can_receive_call` tinyint NOT NULL DEFAULT 0 COMMENT '是否允许呼入：1-允许 0-不允许',
  `force_change_password` tinyint(1) NOT NULL,
  PRIMARY KEY (`ID`) USING BTREE,
  INDEX `FK_User_Role`(`Role_ID` ASC) USING BTREE,
  CONSTRAINT `FK_User_Role` FOREIGN KEY (`Role_ID`) REFERENCES `Staff_Position` (`ID`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 27 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for followup_payment_option
-- ----------------------------
DROP TABLE IF EXISTS `followup_payment_option`;
CREATE TABLE `followup_payment_option`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '支付方式名称',
  `sortOrder` int NOT NULL DEFAULT 0 COMMENT '排序顺序',
  `isActive` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for followup_quick_option
-- ----------------------------
DROP TABLE IF EXISTS `followup_quick_option`;
CREATE TABLE `followup_quick_option`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `categoryId` int NOT NULL COMMENT '分类ID',
  `content` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '选项内容',
  `sortOrder` int NOT NULL DEFAULT 0 COMMENT '排序顺序',
  `isActive` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `FK_cd9c72a9c0870ab136d1cdb8d13`(`categoryId` ASC) USING BTREE,
  CONSTRAINT `FK_cd9c72a9c0870ab136d1cdb8d13` FOREIGN KEY (`categoryId`) REFERENCES `followup_quick_option_category` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 31 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for followup_quick_option_category
-- ----------------------------
DROP TABLE IF EXISTS `followup_quick_option_category`;
CREATE TABLE `followup_quick_option_category`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `categoryId` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类标识符',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类名称',
  `sortOrder` int NOT NULL DEFAULT 0 COMMENT '排序顺序',
  `isActive` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `hasPaymentOptions` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否显示支付方式',
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '分类颜色',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for groups
-- ----------------------------
DROP TABLE IF EXISTS `groups`;
CREATE TABLE `groups`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for health_plans
-- ----------------------------
DROP TABLE IF EXISTS `health_plans`;
CREATE TABLE `health_plans`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL COMMENT '客户ID',
  `type` enum('cardiovascular','cancer','metabolism','musculoskeletal','menopause') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '方案类型',
  `title` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '方案标题',
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '方案内容',
  `status` enum('draft','pending_review','approved','rejected') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft' COMMENT '方案状态',
  `version` int NOT NULL DEFAULT 1 COMMENT '版本号',
  `remark` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '备注',
  `created_by` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '创建人',
  `updated_by` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '更新人',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_customer_id`(`customer_id` ASC) USING BTREE,
  INDEX `idx_type`(`type` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  CONSTRAINT `fk_health_plans_customer` FOREIGN KEY (`customer_id`) REFERENCES `Customer` (`ID`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 20 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '健康管理方案表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Table structure for migrations
-- ----------------------------
DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `timestamp` bigint NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
-- Table structure for referral_operation_logs
-- ----------------------------
DROP TABLE IF EXISTS `referral_operation_logs`;
CREATE TABLE `referral_operation_logs`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `referral_id` int NOT NULL COMMENT '转诊记录ID（关联 referral_records）',
  `operation_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作类型（create-创建, update-更新, delete-删除, print-打印, approve-审批等）',
  `operation_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '操作内容描述（JSON格式记录变更详情）',
  `operator_id` int NULL DEFAULT NULL COMMENT '操作人ID',
  `operator_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作人姓名',
  `operator_role` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作人角色',
  `ip_address` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'IP地址',
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '用户代理（浏览器信息）',
  `operation_result` enum('success','failed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'success' COMMENT '操作结果',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '错误信息（如果失败）',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_referral`(`referral_id` ASC) USING BTREE COMMENT '转诊记录索引',
  INDEX `idx_operator`(`operator_id` ASC) USING BTREE COMMENT '操作人索引',
  INDEX `idx_type`(`operation_type` ASC) USING BTREE COMMENT '操作类型索引',
  INDEX `idx_created`(`created_at` ASC) USING BTREE COMMENT '操作时间索引',
  INDEX `idx_result`(`operation_result` ASC) USING BTREE COMMENT '操作结果索引',
  CONSTRAINT `referral_operation_logs_ibfk_1` FOREIGN KEY (`referral_id`) REFERENCES `referral_records` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 129 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '转诊操作日志表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for referral_reason_analysis
-- ----------------------------
DROP TABLE IF EXISTS `referral_reason_analysis`;
CREATE TABLE `referral_reason_analysis`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `referral_id` int NULL DEFAULT NULL COMMENT '转诊记录ID（关联 referral_records）',
  `order_id` int NULL DEFAULT NULL,
  `reason_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '原因描述',
  `severity` enum('low','medium','high') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'medium' COMMENT '严重程度：low-轻度, medium-中度, high-重度',
  `source` enum('manual','ai','system') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'manual' COMMENT '来源：manual-手动, ai-AI生成, system-系统自动',
  `health_indicator_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '健康指标类型（如：血压、血脂、BMI等）',
  `health_indicator_value` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '健康指标值',
  `suggestion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '建议/提示文本，显示在转诊原因下方',
  `created_by` int NULL DEFAULT NULL COMMENT '创建人ID',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `recommended_department_key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '推荐科室标识',
  `recommended_department_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '推荐科室名称',
  `recommended_department_icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '推荐科室图标类名',
  `recommended_department_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '推荐科室描述',
  `recommended_department_icon_color` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '推荐科室图标颜色',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_referral`(`referral_id` ASC) USING BTREE COMMENT '转诊记录索引',
  INDEX `idx_severity`(`severity` ASC) USING BTREE COMMENT '严重程度索引',
  INDEX `idx_source`(`source` ASC) USING BTREE COMMENT '来源索引',
  INDEX `idx_referral_reason_order_id`(`order_id` ASC) USING BTREE,
  CONSTRAINT `referral_reason_analysis_ibfk_1` FOREIGN KEY (`referral_id`) REFERENCES `referral_records` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1054 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '转诊原因分析表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for referral_records
-- ----------------------------
DROP TABLE IF EXISTS `referral_records`;
CREATE TABLE `referral_records`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `referral_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '转诊单号，格式：REF+时间戳',
  `order_id` int NOT NULL COMMENT '订单ID（体检订单）',
  `customer_id` int NOT NULL COMMENT '客户ID',
  `doctor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '转诊医生',
  `expected_visit_date` datetime NULL DEFAULT NULL COMMENT '期望就诊日期',
  `department_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '转诊科室名称',
  `referral_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '转诊描述，记录人工填写的转诊详情',
  `referral_date` datetime NULL DEFAULT NULL COMMENT '转诊日期',
  `appointment_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '预约电话（预留）',
  `appointment_status` enum('none','pending','confirmed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'none' COMMENT '预约状态（预留）',
  `notification_status` enum('none','sent','failed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'none' COMMENT '通知状态（预留）',
  `ai_suggestion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'AI生成的转诊建议',
  `ai_model_version` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'AI模型版本号',
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '备注说明',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `priority` enum('urgent','high','normal') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'normal' COMMENT '转诊优先级：urgent(紧急)、high(高)、normal(正常)',
  `status` enum('submitted','revoked','deleted') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'submitted' COMMENT '转诊单状态：submitted(已提交)、revoked(已撤回)、deleted(已删除)',
  `submitted_at` timestamp NULL DEFAULT NULL COMMENT '提交时间（首次提交或重新提交时更新）',
  `revoked_at` timestamp NULL DEFAULT NULL COMMENT '撤回时间',
  `revoked_by_id` int NULL DEFAULT NULL COMMENT '撤回人ID（关联 users 表）',
  `revoke_reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '撤回原因',
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间（软删除标记）',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `referral_no`(`referral_no` ASC) USING BTREE,
  INDEX `idx_order`(`order_id` ASC) USING BTREE COMMENT '订单索引',
  INDEX `idx_customer`(`customer_id` ASC) USING BTREE COMMENT '客户索引',
  INDEX `idx_created`(`created_at` ASC) USING BTREE COMMENT '创建时间索引',
  INDEX `idx_referral_no`(`referral_no` ASC) USING BTREE COMMENT '转诊单号索引',
  INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 56 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '转诊记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for sms_scenario_template
-- ----------------------------
DROP TABLE IF EXISTS `sms_scenario_template`;
CREATE TABLE `sms_scenario_template`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `scenario_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '场景类型: ai_call_missed(AI外呼未接通), ai_call_connected(AI外呼已接通), checkup_payment(检后付款链接), checkup_other(其他检后短信), login_verification(登录验证码)',
  `scenario_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '场景名称',
  `scenario_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '场景编码',
  `template_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '短信模板ID',
  `template_variables` json NULL COMMENT '短信模板模板变量配置(JSON格式)，定义变量名和对应的数据源字段及类型',
  `template_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '短信模板内容',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '场景描述',
  `is_active` tinyint(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `scenario_key`(`scenario_type` ASC) USING BTREE,
  UNIQUE INDEX `IDX_SMS_TEMPLATE_SCENARIO_KEY`(`scenario_type` ASC) USING BTREE,
  INDEX `IDX_SMS_TEMPLATE_IS_ACTIVE`(`is_active` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 12 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '短信模板配置表' ROW_FORMAT = Dynamic;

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
-- View structure for View_Order_Summary
-- ----------------------------
DROP VIEW IF EXISTS `View_Order_Summary`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `View_Order_Summary` AS select `o`.`ID` AS `OrderPrimaryID`,`o`.`Order_Code` AS `Order_Code`,`o`.`Order_Time` AS `Order_Time`,`o`.`Customer_ID` AS `Customer_ID`,`o`.`Order_Type` AS `Order_Type`,`o`.`Check_Group_Name` AS `Check_Group_Name`,`o`.`pkg_name` AS `pkg_name`,`o`.`Cost` AS `Cost`,`o`.`Charge` AS `Charge`,`o`.`IsVip` AS `IsVip`,`o`.`data_source` AS `data_source`,`s`.`ID` AS `SummaryPrimaryID`,`s`.`diagnosisCode` AS `diagnosisCode`,`s`.`diagnosisName` AS `diagnosisName`,`s`.`summaryAdvise` AS `summaryAdvise`,`s`.`consultAdvise` AS `consultAdvise`,`s`.`isCritical` AS `isCritical`,`s`.`create_time` AS `SummaryCreateTime`,`s`.`sort` AS `SummarySort`,`os`.`ID` AS `OrderSummaryLinkID`,`o`.`hospital_id` AS `hospital_id`,`o`.`system_id` AS `system_id`,`o`.`api_id` AS `api_id` from ((`Orders` `o` left join `Order_Summary` `os` on((`o`.`ID` = `os`.`OrderID`))) left join `Summary` `s` on((`os`.`SummaryID` = `s`.`ID`)));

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

-- ----------------------------
-- View structure for survey_combined
-- ----------------------------
DROP VIEW IF EXISTS `survey_combined`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `survey_combined` AS select `su`.`id` AS `user_id`,`su`.`name` AS `user_name`,`su`.`phone` AS `user_phone`,`sps`.`questionnaire_status` AS `process_questionnaire_status`,`sps`.`health_check_status` AS `process_health_check_status`,`sps`.`dify_analysis_status` AS `process_dify_analysis_status`,`sps`.`questionnaire_md_id` AS `process_questionnaire_md_id`,`sps`.`health_check_md_id` AS `process_health_check_md_id`,`sps`.`dify_result_id` AS `process_dify_result_id`,`sps`.`last_check_time` AS `process_last_check_time`,`smf`.`id` AS `md_id`,`smf`.`file_type` AS `md_file_type`,`smf`.`content` AS `md_content`,`smf`.`user_id` AS `md_user_id`,`smf`.`eligible_check` AS `md_eligible_check`,`smf`.`program_eligible` AS `md_program_eligible`,`smf`.`unqualify_reason` AS `md_unqualify_reason`,`smf`.`created_at` AS `md_created_at`,`smf`.`updated_at` AS `md_updated_at`,`sd`.`id` AS `dify_id`,`sd`.`section_name` AS `dify_section_name`,`sd`.`section_content` AS `dify_section_content` from (((`survey_users` `su` left join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) left join `survey_md_files` `smf` on((`su`.`id` = `smf`.`user_id`))) left join `survey_dify_sections` `sd` on((`sps`.`dify_result_id` = `sd`.`dify_result_id`)));

-- ----------------------------
-- View structure for v_followup_task_rule_detail
-- ----------------------------
DROP VIEW IF EXISTS `v_followup_task_rule_detail`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `v_followup_task_rule_detail` AS select `r`.`id` AS `id`,`r`.`description` AS `description`,`d`.`name` AS `task_type_name`,`d`.`code` AS `task_type_code`,`r`.`trigger_type` AS `trigger_type`,`r`.`priority` AS `priority`,`r`.`stop_on_match` AS `stop_on_match`,`r`.`enabled` AS `enabled`,`r`.`deduplication_strategy` AS `deduplication_strategy`,`r`.`created_at` AS `created_at`,`r`.`updated_at` AS `updated_at`,`r`.`created_by` AS `created_by`,`r`.`updated_by` AS `updated_by`,`r`.`version` AS `version` from (`Followup_Task_Rule` `r` left join `Followup_Task_Dict` `d` on((`r`.`task_dict_id` = `d`.`id`)));

-- ----------------------------
-- View structure for v_referral_statistics
-- ----------------------------
DROP VIEW IF EXISTS `v_referral_statistics`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `v_referral_statistics` AS select `rd`.`id` AS `department_id`,`rd`.`dept_name` AS `dept_name`,count(`rr`.`id`) AS `total_referrals`,count((case when (`rr`.`status` = 'completed') then 1 end)) AS `completed_referrals`,count((case when (`rr`.`status` = 'pending') then 1 end)) AS `pending_referrals`,count((case when (`rr`.`status` = 'cancelled') then 1 end)) AS `cancelled_referrals`,round(((count((case when (`rr`.`status` = 'completed') then 1 end)) * 100.0) / nullif(count(`rr`.`id`),0)),2) AS `success_rate`,date_format(max(`rr`.`created_at`),'%Y-%m-%d') AS `last_referral_date` from (`referral_departments` `rd` left join `referral_records` `rr` on((`rd`.`id` = `rr`.`department_id`))) group by `rd`.`id`,`rd`.`dept_name`;

-- ----------------------------
-- View structure for view_dify_sections
-- ----------------------------
DROP VIEW IF EXISTS `view_dify_sections`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `view_dify_sections` AS select `su`.`name` AS `name`,`su`.`phone` AS `phone`,`sps`.`dify_result_id` AS `dify_result_id`,`sds`.`section_name` AS `section_name`,`sds`.`section_content` AS `section_content` from ((`survey_users` `su` join `survey_process_status` `sps` on((`su`.`id` = `sps`.`user_id`))) join `survey_dify_sections` `sds` on((`sps`.`dify_result_id` = `sds`.`dify_result_id`)));

SET FOREIGN_KEY_CHECKS = 1;
