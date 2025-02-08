/*
 Navicat Premium Dump SQL

 Source Server         : 本地mysql8.4.3
 Source Server Type    : MySQL
 Source Server Version : 80403 (8.4.3)
 Source Host           : localhost:3306
 Source Schema         : check_in_app

 Target Server Type    : MySQL
 Target Server Version : 80403 (8.4.3)
 File Encoding         : 65001

 Date: 08/02/2025 14:56:44
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for Advice
-- ----------------------------
DROP TABLE IF EXISTS `Advice`;
CREATE TABLE `Advice` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Advice_Module_ID` int NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  `Prompt_ID` int DEFAULT NULL,
  `Advice_Text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `Assign_User_ID` int NOT NULL,
  `Advice_User_ID` int NOT NULL,
  `datetime` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Enable` tinyint DEFAULT '0',
  `AI_Created` tinyint DEFAULT '0',
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Advice
-- ----------------------------
BEGIN;
INSERT INTO `Advice` (`ID`, `OrderID`, `Advice_Module_ID`, `Advice_Type_ID`, `Prompt_ID`, `Advice_Text`, `Assign_User_ID`, `Advice_User_ID`, `datetime`, `Enable`, `AI_Created`) VALUES (25, '3a17eb4a-1b46-2a68-7da1-691632a8bb0d', 2, 1, NULL, '1', 4, 2, '2025-02-08 14:15:32', 0, 0);
INSERT INTO `Advice` (`ID`, `OrderID`, `Advice_Module_ID`, `Advice_Type_ID`, `Prompt_ID`, `Advice_Text`, `Assign_User_ID`, `Advice_User_ID`, `datetime`, `Enable`, `AI_Created`) VALUES (26, '3a17eb4a-1b46-2a68-7da1-691632a8bb0d', 2, 2, NULL, '2', 4, 2, '2025-02-08 14:15:32', 0, 0);
COMMIT;

-- ----------------------------
-- Table structure for Advice_Edit_Log
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Edit_Log`;
CREATE TABLE `Advice_Edit_Log` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Advice_ID` int NOT NULL,
  `Advice_Text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  `Submit_User_ID` int NOT NULL DEFAULT '0',
  `Submit_Time` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Is_AI_Generated` tinyint DEFAULT '0',
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Advice_Edit_Log
-- ----------------------------
BEGIN;
INSERT INTO `Advice_Edit_Log` (`ID`, `Advice_ID`, `Advice_Text`, `Advice_Type_ID`, `Submit_User_ID`, `Submit_Time`, `Is_AI_Generated`) VALUES (19, 25, '1', 1, 4, '2025-02-08 14:21:20', 0);
INSERT INTO `Advice_Edit_Log` (`ID`, `Advice_ID`, `Advice_Text`, `Advice_Type_ID`, `Submit_User_ID`, `Submit_Time`, `Is_AI_Generated`) VALUES (20, 26, '2', 2, 4, '2025-02-08 14:21:20', 0);
COMMIT;

-- ----------------------------
-- Table structure for Advice_Module
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Module`;
CREATE TABLE `Advice_Module` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Advice_Module
-- ----------------------------
BEGIN;
INSERT INTO `Advice_Module` (`ID`, `Name`) VALUES (2, 'BMI 管理');
INSERT INTO `Advice_Module` (`ID`, `Name`) VALUES (3, '血脂管理');
COMMIT;

-- ----------------------------
-- Table structure for Advice_Module_Advice_Type
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Module_Advice_Type`;
CREATE TABLE `Advice_Module_Advice_Type` (
  `Advice_Module_ID` int NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  PRIMARY KEY (`Advice_Module_ID`,`Advice_Type_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Advice_Module_Advice_Type
-- ----------------------------
BEGIN;
INSERT INTO `Advice_Module_Advice_Type` (`Advice_Module_ID`, `Advice_Type_ID`) VALUES (2, 1);
INSERT INTO `Advice_Module_Advice_Type` (`Advice_Module_ID`, `Advice_Type_ID`) VALUES (2, 2);
INSERT INTO `Advice_Module_Advice_Type` (`Advice_Module_ID`, `Advice_Type_ID`) VALUES (3, 1);
INSERT INTO `Advice_Module_Advice_Type` (`Advice_Module_ID`, `Advice_Type_ID`) VALUES (3, 2);
COMMIT;

-- ----------------------------
-- Table structure for Advice_Type
-- ----------------------------
DROP TABLE IF EXISTS `Advice_Type`;
CREATE TABLE `Advice_Type` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Advice_Type
-- ----------------------------
BEGIN;
INSERT INTO `Advice_Type` (`ID`, `Name`) VALUES (1, '运动建议');
INSERT INTO `Advice_Type` (`ID`, `Name`) VALUES (2, '饮食建议');
COMMIT;

-- ----------------------------
-- Table structure for Campus
-- ----------------------------
DROP TABLE IF EXISTS `Campus`;
CREATE TABLE `Campus` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `GroupID` int NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Campus
-- ----------------------------
BEGIN;
INSERT INTO `Campus` (`ID`, `Name`, `GroupID`) VALUES (1, '南昌院区', 1);
INSERT INTO `Campus` (`ID`, `Name`, `GroupID`) VALUES (2, '黄冈中心医院', 2);
COMMIT;

-- ----------------------------
-- Table structure for Checkin_Goal
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Goal`;
CREATE TABLE `Checkin_Goal` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Checkin_Type_ID` int NOT NULL,
  `Quantity` decimal(10,2) NOT NULL,
  `Unit_ID` int NOT NULL,
  `Interval_ID` int NOT NULL,
  `comparison_operator` varchar(2) COLLATE utf8mb4_unicode_ci DEFAULT '>=',
  `is_quantity_required` tinyint DEFAULT '1',
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Checkin_Goal
-- ----------------------------
BEGIN;
INSERT INTO `Checkin_Goal` (`ID`, `phone`, `customer_id`, `Checkin_Type_ID`, `Quantity`, `Unit_ID`, `Interval_ID`, `comparison_operator`, `is_quantity_required`) VALUES (14, '15322680754', '362329197209258710', 1, 10000.00, 2, 1, '=', 1);
COMMIT;

-- ----------------------------
-- Table structure for Checkin_Interval
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Interval`;
CREATE TABLE `Checkin_Interval` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Checkin_Interval
-- ----------------------------
BEGIN;
INSERT INTO `Checkin_Interval` (`ID`, `Name`) VALUES (1, '每天');
INSERT INTO `Checkin_Interval` (`ID`, `Name`) VALUES (2, '每周');
COMMIT;

-- ----------------------------
-- Table structure for Checkin_Record
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Record`;
CREATE TABLE `Checkin_Record` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Checkin_Type_ID` int NOT NULL,
  `Quantity` decimal(10,2) NOT NULL,
  `Unit_ID` int NOT NULL,
  `Completion_Time` date DEFAULT (curdate()),
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Checkin_Record
-- ----------------------------
BEGIN;
INSERT INTO `Checkin_Record` (`ID`, `phone`, `customer_id`, `Checkin_Type_ID`, `Quantity`, `Unit_ID`, `Completion_Time`) VALUES (2, '15322680754', '362329197209258710', 1, 333.00, 1, '2024-01-21');
INSERT INTO `Checkin_Record` (`ID`, `phone`, `customer_id`, `Checkin_Type_ID`, `Quantity`, `Unit_ID`, `Completion_Time`) VALUES (3, '15322680754', '362329197209258710', 1, 333.00, 1, '2024-01-21');
COMMIT;

-- ----------------------------
-- Table structure for Checkin_Type
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Type`;
CREATE TABLE `Checkin_Type` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Checkin_Type
-- ----------------------------
BEGIN;
INSERT INTO `Checkin_Type` (`ID`, `Name`) VALUES (1, '走路');
INSERT INTO `Checkin_Type` (`ID`, `Name`) VALUES (2, '跑步');
INSERT INTO `Checkin_Type` (`ID`, `Name`) VALUES (4, '饮食');
COMMIT;

-- ----------------------------
-- Table structure for Checkin_Unit
-- ----------------------------
DROP TABLE IF EXISTS `Checkin_Unit`;
CREATE TABLE `Checkin_Unit` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Checkin_Unit
-- ----------------------------
BEGIN;
INSERT INTO `Checkin_Unit` (`ID`, `Name`) VALUES (2, '步数');
INSERT INTO `Checkin_Unit` (`ID`, `Name`) VALUES (3, '千卡');
INSERT INTO `Checkin_Unit` (`ID`, `Name`) VALUES (4, '公里');
COMMIT;

-- ----------------------------
-- Table structure for Customer
-- ----------------------------
DROP TABLE IF EXISTS `Customer`;
CREATE TABLE `Customer` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `customer_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gender` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Customer
-- ----------------------------
BEGIN;
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (1, '362329199411050824', '赵燕芳', '15307036377', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (2, '362329199308070616', '张平平', '13335067983', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (3, '361127197312250624', '江彩虹', '18279378430', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (4, '362329198506206110', '章小虎', '13979363788', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (5, '361127200311030624', '张鑫霞', '18170383429', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (6, '361127200612191114', '叶宇华', '19979349449', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (7, '361127200601141138', '章松鹤', '18279376896', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (8, '362331200412022718', '张歆良', '15757411840', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (9, '362528200105226510', '唐志斌', '13647941417', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (10, '362202199905192050', '吴玉宣', '13879123668', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (11, '362329198909023538', '刘少庆', '15711555895', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (12, '362329198510140011', '黄天乐', '18170375195', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (13, '362329199311260015', '范启东', '18070537177', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (14, '362329199211181133', '何人彰', '15079873818', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (15, '362329196609064857', '张永长', '15870978799', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (16, '362329196610123076', '史继明', '13879397104', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (17, '362101197911121952', '郑文宾', '13879397122', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (18, '362329198107010882', '揭会青', '18379738726', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (19, '362329199110061140', '胡园园', '18279379580', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (20, '362329199309070829', '余美玲', '15270369813', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (21, '362329199407091113', '王海波', '18370334170', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (22, '362329197912121177', '万志文', '13870377826', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (23, '362329198808082512', '吴平', '18807987978', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (24, '362329197505083812', '陈永烈', '13870358350', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (25, '362329199006123014', '朱小罗', '18370396258', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (26, '362329198809062820', '王亚平', '13979314291', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (27, '361127198807160019', '涂永保', '15707084031', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (28, '362329196807121146', '盛忠兰', '19916096116', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (29, '362329196808171153', '盛四青', '19916096116', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (30, '362329195605010822', '吴荣花', '18270184044', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (31, '362329194406010833', '杨济春', '18270184044', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (32, '362329195412210051', '苏进鹏', '13907933723', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (33, '362329197210060015', '金景华', '18979372707', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (34, '362301198010102557', '史小军', '13870397686', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (35, '360102198206210510', '朱会军', '13879322129', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (36, '362329199202152517', '高样旦', '13576397131', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (37, '36232919591018532x', '许双英', '15946845325', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (38, '362329196807013874', '宋玄亚', '15270086788', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (39, '36232919600622353X', '张伏水', '13979374454', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (40, '361127200703055142', '李依莲', '15370322129', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (41, '361127200703055126', '李依蒂', '15370322129', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (42, '362329197802223041', '李春美', '15070324721', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (43, '362426198103011024', '钟琴兰', '15387810084', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (44, '361127200604271114', '王海超', '19970434766', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (45, '362329196503227128', '章罕英', '19170384586', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (46, '361127200804290627', '邹艳', '14779852550', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (47, '362329197111021205', '曹贵云', '17511663982', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (48, '362329199803066614', '刘志国', '13646565107', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (49, '360424200009013002', '陈慧子', '13646565107', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (50, '362329197107170064', '吴小芳', '19914604663', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (51, '362329196504051144', '章慧根', '13767339934', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (52, '362329195110101917', '谭建安', '18170326946', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (53, '362329195607011984', '李木连', '18170326946', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (54, '362329197704068615', '曹建辉', '18296332659', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (55, '362329199207297619', '胡友龙', '15058587090', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (56, '362329197408245365', '朱美兰', '15216048138', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (57, '362329197609150397', '齐美彬', '18782917897', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (58, '36232919920814119X', '郑梦平', '15710059867', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (59, '362329198408251153', '涂少安', '15718515658', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (60, '362329199104051122', '汤露露', '15079399262', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (61, '362329196407114254', '江汉灵', '13665767537', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (62, '362329196407104267', '徐细兰', '13665767537', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (63, '361127200701062218', '毛惠鹏', '17307171747', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (64, '361127200308291137', '彭文吉', '18679698935', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (65, '36232919791008574X', '戴小霞', '13097397975', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (66, '362329197105151206', '胡祖英', '18296337857', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (67, '361127200807062240', '彭粤', '18679883084', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (68, '36252719790406342X', '陈英凤', '18279360355', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (69, '362329198312223019', '张小平', '15921973816', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (70, '362329197209258710', '彭建军', '15322680754', '男');
COMMIT;

-- ----------------------------
-- Table structure for Department
-- ----------------------------
DROP TABLE IF EXISTS `Department`;
CREATE TABLE `Department` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `CampusID` int NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Department
-- ----------------------------
BEGIN;
INSERT INTO `Department` (`ID`, `Name`, `CampusID`) VALUES (1, '客户运营部', 1);
COMMIT;

-- ----------------------------
-- Table structure for Exam
-- ----------------------------
DROP TABLE IF EXISTS `Exam`;
CREATE TABLE `Exam` (
  `examId` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `examName` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`examId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Exam
-- ----------------------------
BEGIN;
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a16f3ad-710c-e5a0-2f60-d9772698d640', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a16f3ad-710e-b4d7-7df6-23f2a6511e03', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a16f3ad-710f-4f0a-e099-61c71f9f927e', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a16f3ad-7111-6964-eaee-61c804f1d988', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a16f3ad-7113-0019-2f07-3aeafd9bda9d', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a16f3ad-7115-1c7b-0fe9-963305852429', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1708c1-4829-3d72-2711-59e851cebb1e', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1709aa-54a0-b7e5-1564-ac15e0028cba', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1709aa-54a1-9c14-e426-043873a7f8d6', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1709aa-54a3-2109-1ed4-a9167388a75d', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a170d6c-5d2f-90e0-71e3-b40fa2fd99a6', '生殖内分泌激素大项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a170d6c-5d34-f1c1-7352-24f80d7eb8a2', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a170d6c-5d36-7b7f-64b6-3b3cf7296f3a', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a170d6d-3186-2943-2f06-4411a980da1a', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17270b-833c-40ba-fd75-09bdae80b2c2', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17270b-833e-daa3-bf1c-1a9ad36a0e67', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17272f-e054-d066-d9f6-f48b89e63cb7', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f72-685a-400b-3127a9340624', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f73-097d-693a-3501dbef5047', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f74-4936-a228-c594fadcd30b', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f75-3c1d-dc9b-b3bf24300485', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f76-2c7f-4964-efc9dd6a479b', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f78-6790-e18d-297dc6d54da8', '胸部正位片');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f7a-fa5d-cbac-2e00adb326c8', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17273c-ec48-0480-1b4e-9882808c8e11', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172747-fde5-e83f-d5df-a2bdb7779b93', '肝胆胰脾、泌尿系统、子宫附件彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172747-fdea-6a04-b77e-b6ecc83a91b5', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172766-dccc-e827-ae9e-80e908a57c4d', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2b-ac57-5b08-24f4-fe6b91e1dfc2', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2b-ac59-d990-ff12-48bc3ef849de', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2c-5cb1-234f-465a-ecac5fe65ef2', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2c-5cb2-efe7-8695-4cf6f048ca03', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2c-5cb3-42d4-6f6b-79eda2149ec2', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2c-5cb5-f06e-3f82-2f57b4ead941', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2c-5cb8-4936-cee0-2a1b7db984f1', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2c-5cb9-6e48-fb48-7849e8aa4e64', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2d-8497-da8c-030e-1cf596d7c970', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2d-d446-55e1-77ce-77692625c97f', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2d-d447-e309-1c82-3d32940f3b7c', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c2d-d44a-951b-6553-fe33c13c1eab', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d53-cf59-26e5-adeb415e11b9', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d55-466e-885a-48b7956361be', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d56-e695-8c6c-09951dda9c35', '碳14呼气试验');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d59-12bb-9470-a440b4e43b6e', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c47-600e-4fb6-a14a-36f71fa56533', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c47-6010-efef-3e07-7ed42e602463', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c47-6011-5fff-724d-dcd0714539ec', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4b-b4ab-f32a-ac1d-e2a4f3ed649f', '颈动脉彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4b-b4ad-1b68-7e8f-ce8ee81dc274', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4b-b4ae-879f-2d52-9858e9875656', '糖化血红蛋白(色谱法)');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4b-b4af-ffc8-d424-f0d94056c471', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4b-b4b2-3bcc-cf5a-ebab2cc6161c', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4d-d9ea-9ed4-45b1-3a7f5c933eae', '泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4d-d9ec-a146-e3cf-f347291beff9', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4e-f4cb-7392-50df-7412103d24b8', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4e-f4cd-dcb2-61bf-a9c01977b655', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4f-a0b5-fd80-8434-a84a4b831f51', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4f-a0b7-907b-4774-765cced9b934', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4f-a0b8-7a1e-3960-fc55ad50ca2b', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4f-a0b9-02b9-7620-835ebab4d620', '碳14呼气试验');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c4f-a0be-122c-d868-992b8210efba', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c55-1a8a-b5a2-3c20-eb21eba1403a', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c55-1a8c-abe8-01cb-0041f653c11c', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c55-1a8e-283d-36d5-edfbc5e4f245', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c55-1a8e-d37d-c776-9a274cad02d4', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c56-9bb5-1e38-0620-62562b4f38ed', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c56-9bb5-4104-6355-c4d57471b242', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c56-9bb6-a1bb-2115-cf92261adff7', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c56-9bb8-7800-e6e8-3cdf45ece219', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c56-9bbb-4072-016e-41fd76b8c229', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c56-9bbd-785b-536b-e87015a55a30', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c58-01cb-ccbd-a1ea-e81411360070', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c58-01cd-0c99-d488-54495b0600ff', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c58-01cd-1f67-7f29-f11e1e2dcd8a', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c59-4230-8e13-c1e6-bdb7abfa7a73', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c59-4231-dd26-e97a-a03876a84321', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c59-4236-4071-40da-95c74a4d241b', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c59-4237-d8fa-8d0b-256fafcbf9c2', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5b-100a-dd59-ee32-da416eaa39b1', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5b-100b-56c0-7160-05f1a58758c8', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5b-1011-f05a-a9c9-454f13a3f2a9', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5e-7519-6817-3164-8d8941508bb6', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5e-7519-f66a-066a-6be2abbad856', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5e-751b-6c2e-b662-52926222fbd9', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5e-751c-f3c4-27e2-e8db26c68f6f', '碳14呼气试验');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5e-751e-91b6-8724-b1bf55bf86a4', '癌胚抗原');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5e-7521-dcd8-65e1-81d7461f3980', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c62-5537-b85e-4bba-82ed52529b5f', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c62-5538-3f31-0429-1c3fc58dc359', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c62-553c-cd86-9e86-f9590b9827ab', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c62-553d-5d51-3f09-2c2a6ed9622d', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c6a-81b3-bf31-f535-89e36188b5fe', '餐后1小时血糖');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c78-d014-2f5f-9313-df557a0b2ec0', '鼻咽部CT');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c80-d9db-805c-b977-ae6eb141a07e', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c80-d9de-185d-d1e4-36fbc5e8df2e', '碳14呼气试验');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c80-d9df-08a1-6920-0ad6f3bdf56c', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c80-d9e2-5400-515f-8d4449fe9067', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c80-d9e3-13ec-b752-e0cd7e364c39', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c83-b7d5-c7f9-b391-4b7c3d714b4c', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c83-b7dc-cfc8-d54e-00e5013302ba', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c83-b7de-c3b5-2b0a-61c0f080d183', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-3a37-8126-e42c-e62e130d9e8f', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-3a39-35e0-81be-01675b664603', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-3a3a-9612-927e-dca9bc3c3933', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-3a3b-de1e-18fb-922a646932b8', '碳14呼气试验');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-3a3c-f801-58dd-28a17862ca91', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-3a41-3179-1d38-a098424cc16f', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-cfe4-9d31-72d1-6bfcbb8ab300', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-cfe5-f842-cf77-2b21a12a179f', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-cfe7-7d8b-0482-7c6bce381860', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c86-cfec-e5c6-9adf-4bb8a9b3de13', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c95-64e9-0cb6-1383-35d3c83d7197', '泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c95-64ef-a90e-85ad-0be73a08a022', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c95-64f3-d901-60ae-7eec3bc49c12', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c96-b3ed-daac-3d14-ca176a0980e9', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c96-b3ef-ab7b-9d6b-2e9db17f1836', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c96-b3f0-3374-3b57-73251d8496bb', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c96-b3f0-9d80-a1c6-26974ef078ff', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c96-b3f1-65c7-91ce-dda46d1345e6', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c96-b3f3-ff19-837b-36ac39b8a7cf', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c96-b3f6-2ffe-a26d-42bdcc78eb53', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c97-2f81-ec52-85ac-974340e01dcd', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c97-2f82-0247-87fa-3fe2ce0600cc', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c97-2f88-b976-bf43-af4cfd9cb08e', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c97-2f89-249a-bb0d-9beec39cb10f', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c97-2f8b-6a07-780b-1c76fdf96659', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c97-2f8b-921a-1cf8-07ea845f74a5', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c99-5678-2542-0edb-d495d09e6efe', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c9e-1bad-3dd2-13c8-3867909ad351', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c9e-1bb3-4715-85d5-b84a2bdbe84a', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172ca7-c946-ea33-de47-68e88355cb32', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172ca7-c94a-82d5-6a4d-5a79ecd645cb', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17b2c0-2e73-dbb9-b1d7-6cabdfe41c70', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17b2c0-2e7b-5a5d-8d96-7466408ea2ab', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17b2c1-23d6-521e-f166-ee9363bea0f7', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17b2c1-23d8-7fa7-ceb7-ff1ae9467328', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5ae-45cf-9d42-8b2e-4059656bc0e1', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5ae-45d1-fbb7-c3fa-8c78eec78793', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5ae-45d8-572f-a001-5c5428f0df6b', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5ae-45d8-f6c3-b014-6ced939570a9', '肝胆胰脾、泌尿系统、子宫附件彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5ae-45d9-cefb-ddfb-cf3d2bae6ae1', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b7-d174-b0f2-ca96-a6c960e5211f', '双侧颈部淋巴结彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b7-d175-09c6-e751-618bb28590e9', '甲状腺彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b7-d177-fce8-d436-3661f89620da', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b7-d17f-7c1f-f96f-af4523281a5b', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b7-d182-fa15-5d40-8b5bf538dac9', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b067-50f8-e623-fafbe6bc89e1', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b06a-fd7a-e0af-9604be937569', '甲状腺彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b06b-16d6-9147-2dfcafce90e0', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b06d-06e7-ca97-a5ab630be218', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b06f-3dc3-0aeb-844069b6e1e1', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b071-1eaf-4890-9f96d1aac095', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b072-cd72-72a5-dd2989c09eb6', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17e5b8-b074-af17-ac17-4993ff9e0442', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eabd-c36c-f484-6f00-3703e102ec58', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eabd-c36d-1025-6240-007cbfd4d085', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eabd-c372-e36c-ff7d-0df4b71f515a', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eabd-c373-32c6-1eaa-36043159aacd', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eac8-f1eb-22c6-6c93-a3e3ed7a00ab', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eae7-7f35-696e-99ab-3ed90a7b976f', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eae7-7f36-67c4-dd5d-70255f206e3e', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eae7-7f38-cae0-492f-93893a7bcf7e', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eae7-7f39-323c-2090-ea1299727bc3', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eae9-7b60-d93b-34f9-f197b6b876ce', '肝胆胰脾、泌尿系统、子宫附件彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaeb-b44a-a2e7-994f-6baa58948224', '小肝功能');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaeb-b44b-f2ad-ab87-ec70691ea876', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaeb-b44d-8dbe-31a5-377dea77ef66', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaeb-b44f-e469-2422-b75e85da4eaf', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaef-5a0a-b458-36c5-d6807124f55a', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaef-5a0c-4432-eff4-b9411324cbf6', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaf5-6de5-cc9a-2f42-aa92b29b8d03', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eaf5-6ded-a03d-2e22-14b4fda784cc', '乳腺彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb11-4457-a7a5-efd4-a51e33b2ddec', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb11-445a-7c98-465c-9cbce993556b', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb11-445d-e06c-3ac1-22e4da4a8a99', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb11-445f-14d4-fa8b-be9af815c4a2', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb24-9d2c-2a5c-0c4e-a489c3ee36b4', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb26-f461-ed35-77a2-48bbb8a052bf', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb26-f470-e4ab-019e-b9e9b3823717', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb4a-2a78-0552-be9c-8047cdac0c54', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb4a-2a79-9186-416c-47c661d5c3ce', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb4a-2a7f-a222-c5bc-1a4e861f8e89', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17eb4b-3ee7-6fcd-07ae-b07df012e1af', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17ec5a-4109-a7e2-5c07-443450cb7dc4', '肝功能七项');
COMMIT;

-- ----------------------------
-- Table structure for Groups
-- ----------------------------
DROP TABLE IF EXISTS `Groups`;
CREATE TABLE `Groups` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Groups
-- ----------------------------
BEGIN;
INSERT INTO `Groups` (`ID`, `Name`) VALUES (1, '汉吉健康');
INSERT INTO `Groups` (`ID`, `Name`) VALUES (2, '黄冈医疗集团');
COMMIT;

-- ----------------------------
-- Table structure for Orders
-- ----------------------------
DROP TABLE IF EXISTS `Orders`;
CREATE TABLE `Orders` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `UserID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Order_Code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Order_Time` datetime NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Orders
-- ----------------------------
BEGIN;
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (1, '3a1728dd-2d05-6389-9896-4d798c380d44', '362329199411050824', '2412300076', '2024-12-30 16:30:42');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (2, '3a172733-7183-1396-345d-f8dd75cb61f4', '362329199308070616', '2412300031', '2024-12-30 08:45:41');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (3, '3a172747-f152-8647-81ed-8ae8911ddae0', '361127197312250624', '2412300040', '2024-12-30 09:08:05');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (4, '3a172c96-a4f8-8eff-ab83-7916b508c787', '362329198506206110', '2412310040', '2024-12-31 09:52:08');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (5, '3a172cdf-6f47-5224-8afe-45250d7f7495', '361127200311030624', '2412310051', '2024-12-31 11:11:39');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (6, '3a172dcf-cf29-684f-9bad-8451c570797e', '361127200612191114', '2412310053', '2024-12-31 15:34:12');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (7, '3a172df3-67ee-991f-b3e3-23d258dab659', '361127200601141138', '2412310056', '2024-12-31 16:13:05');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (8, '3a172c97-2162-74bd-9803-bb307bb2e8a1', '362331200412022718', '2412310041', '2024-12-31 09:52:40');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (9, '3a172c86-c13b-f651-be8d-9ac5616fa17e', '362528200105226510', '2412310036', '2024-12-31 09:34:47');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (10, '3a172c86-2be5-a2e3-07e5-0a1b27d756ae', '362202199905192050', '2412310035', '2024-12-31 09:34:09');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (11, '3a1709aa-4244-2345-79ef-83be414f61a6', '362329198909023538', '2412240049', '2024-12-24 15:06:51');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (12, '3a172c83-aa93-65e8-7225-5e7153bcaf9c', '362329198510140011', '2412310034', '2024-12-31 09:31:25');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (13, '3a172c80-ccdd-cc18-68e4-ea58fd12ffd1', '362329199311260015', '2412310033', '2024-12-31 09:28:17');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (14, '3a172c5e-663a-4ca2-1b80-271f617ba929', '362329199211181133', '2412310025', '2024-12-31 08:50:42');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (15, '3a172c4f-9281-ac90-02eb-2977ecdf26ca', '362329196609064857', '2412310016', '2024-12-31 08:34:31');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (16, '3a172c47-4f8e-0610-8dd7-0f03ae40f4d4', '362329196610123076', '2412310010', '2024-12-31 08:25:29');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (17, '3a172c3f-5eed-9b2b-3ed1-dd92baced76b', '362101197911121952', '2412310008', '2024-12-31 08:16:49');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (18, '3a17272f-c097-ce48-fcba-c97c7f03af0f', '362329198107010882', '2412300027', '2024-12-30 08:41:39');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (19, '3a172c95-5792-05e3-ff8e-58acb4a00a21', '362329199110061140', '2412310039', '2024-12-31 09:50:43');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (20, '3a16f3ad-640c-c436-fd3c-64a527dcf01a', '362329199309070829', '2412200011', '2024-12-20 08:38:38');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (21, '3a17270b-6ed9-d858-679a-41c041fa3283', '362329199407091113', '2412300001', '2024-12-30 08:01:59');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (22, '3a172c62-4841-4f59-62a6-bcfbcbf72d23', '362329197912121177', '2412310026', '2024-12-31 08:54:57');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (23, '3a172c59-3547-1960-c156-2afea4b4c24e', '362329198808082512', '2412310022', '2024-12-31 08:45:02');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (24, '3a172c56-8e76-0f5d-0689-8dc175c66ba6', '362329197505083812', '2412310020', '2024-12-31 08:42:08');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (25, '3a172c5b-030c-13fe-8b0a-a50395d69b2a', '362329199006123014', '2412310023', '2024-12-31 08:47:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (26, '3a172c57-f31c-782f-d82d-1f16812eacb4', '362329198809062820', '2412310021', '2024-12-31 08:43:40');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (27, '3a172c55-0dc9-fc46-af3f-2f8176ea7d14', '361127198807160019', '2412310019', '2024-12-31 08:40:30');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (28, '3a172c4d-cf96-a1c2-9d48-e0d890b14b1e', '362329196807121146', '2412310014', '2024-12-31 08:32:35');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (29, '3a172c4e-ea23-69c0-153c-61ffa9573422', '362329196808171153', '2412310015', '2024-12-31 08:33:48');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (30, '3a172c2d-79df-fbc0-45d8-7c61158d6e0a', '362329195605010822', '2412310003', '2024-12-31 07:57:16');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (31, '3a172c2d-ca34-c6ee-7cf7-ba1fab060751', '362329194406010833', '2412310004', '2024-12-31 07:57:37');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (32, '3a172c4b-a82e-4790-84d8-ffece64fba1f', '362329195412210051', '2412310012', '2024-12-31 08:30:14');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (33, '3a170d6c-4f4e-baed-caa8-73d33627b3c5', '362329197210060015', '2412250013', '2024-12-25 08:37:40');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (34, '3a172c2b-9bb7-0b1e-d329-7dee1838923a', '362301198010102557', '2412310001', '2024-12-31 07:55:14');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (35, '3a172c2c-4ea5-4473-ccad-a71b0caf19ab', '360102198206210510', '2412310002', '2024-12-31 07:56:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (36, '3a172ca7-bc7b-af41-e030-b262fbff9d90', '362329199202152517', '2412310046', '2024-12-31 10:10:49');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (37, '3a172c78-c46a-e9db-761d-77a34b045ef2', '36232919591018532x', '2412310031', '2024-12-31 09:19:30');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (38, '3a1708c1-3929-7af0-40c5-f5ac4957904f', '362329196807013874', '2412240046', '2024-12-24 10:52:19');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (39, '3a17eb13-6431-57b7-6075-0253a9f7843b', '36232919600622353X', '2502060027', '2025-02-06 09:36:15');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (40, '3a17b2c1-1469-8ec8-4dee-8cae0af7aea0', '361127200703055142', '2501260018', '2025-01-26 11:07:36');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (41, '3a17b2c0-1ce3-1ea1-5007-73db7ae77486', '361127200703055126', '2501260017', '2025-01-26 11:06:33');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (42, '3a17eb56-3c75-b0b5-4d4c-e2c920936f55', '362329197802223041', '2502060036', '2025-02-06 10:49:16');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (43, '3a17eb4b-2fad-f080-053c-65cb40562d32', '362426198103011024', '2502060035', '2025-02-06 10:37:11');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (44, '3a17eb24-8b8f-3a96-e3ad-241cfac02cb1', '361127200604271114', '2502060031', '2025-02-06 09:54:59');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (45, '3a17eaf0-6eca-00ea-810e-15dfc94699ba', '362329196503227128', '2502060018', '2025-02-06 08:58:04');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (46, '3a17eaea-220e-89a7-f22d-3fd9b8faa7b4', '361127200804290627', '2502060013', '2025-02-06 08:51:11');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (47, '3a17eadf-6fec-c54a-9fbb-e4c03b9b1547', '362329197111021205', '2502060008', '2025-02-06 08:39:30');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (48, '3a17ead4-1003-32eb-059c-0e286e205af5', '362329199803066614', '2502060007', '2025-02-06 08:27:05');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (49, '3a17ead3-8dfd-6c0c-2e41-ac84109d1f8c', '360424200009013002', '2502060006', '2025-02-06 08:26:31');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (50, '3a17eacb-8b92-9cb8-74df-be1d725508a8', '362329197107170064', '2502060004', '2025-02-06 08:17:46');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (51, '3a17eb36-ff8e-1719-3f60-ee84d689d871', '362329196504051144', '2502060033', '2025-02-06 10:15:08');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (52, '3a17eaeb-a99a-9123-d373-b0569c53907e', '362329195110101917', '2502060014', '2025-02-06 08:52:51');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (53, '3a17eae9-6ecb-aa12-8cfa-20f51caf5146', '362329195607011984', '2502060012', '2025-02-06 08:50:25');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (54, '3a17eae7-7217-4f15-a22b-8bdb360df7a8', '362329197704068615', '2502060011', '2025-02-06 08:48:15');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (55, '3a17eac8-e3b0-be40-078b-ff428d7c13a5', '362329199207297619', '2502060003', '2025-02-06 08:14:52');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (56, '3a17e5ae-37ee-e7b5-1a4a-18eaf6a8ba0b', '362329197408245365', '2502050007', '2025-02-05 08:27:38');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (57, '3a17eb26-e6f8-d9dd-def4-6635e22c7c6f', '362329197609150397', '2502060032', '2025-02-06 09:57:34');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (58, '3a172c9e-0d64-1ea2-c2ea-4369b9a3f251', '36232919920814119X', '2412310043', '2024-12-31 10:00:14');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (59, '3a17eaef-4973-9bae-c053-2dad98858355', '362329198408251153', '2502060016', '2025-02-06 08:56:49');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (60, '3a17eb11-34dc-2926-0d7e-18aeae446bc2', '362329199104051122', '2502060026', '2025-02-06 09:33:52');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (61, '3a17e5b8-a2df-0bda-bcc4-f270d622219e', '362329196407114254', '2502050017', '2025-02-05 08:39:01');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (62, '3a17e5b7-c3e9-3ace-e243-a6257fa235d5', '362329196407104267', '2502050016', '2025-02-05 08:38:04');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (63, '3a17eafa-196b-8c5e-f3ec-1a57cf95885e', '361127200701062218', '2502060020', '2025-02-06 09:08:37');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (64, '3a17eb0c-5587-dcbb-03f9-49d48c682e6a', '361127200308291137', '2502060025', '2025-02-06 09:28:32');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (65, '3a17eaf5-5f93-1a97-e20c-14c86c37a362', '36232919791008574X', '2502060019', '2025-02-06 09:03:28');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (66, '3a17ec5a-3337-9a73-c4ac-935f01336541', '362329197105151206', '2502060039', '2025-02-06 15:33:13');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (67, '3a17ec35-1dca-7d3b-82fa-3a78f9072b02', '361127200807062240', '2502060038', '2025-02-06 14:52:42');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (68, '3a17ec31-f238-16ce-187d-40639869e102', '36252719790406342X', '2502060037', '2025-02-06 14:49:15');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (69, '3a17eabd-b0f3-c5d5-06dd-7c5b3594954b', '362329198312223019', '2502060001', '2025-02-06 08:02:38');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (70, '3a17eb4a-1b46-2a68-7da1-691632a8bb0d', '362329197209258710', '2502060034', '2025-02-06 10:36:01');
COMMIT;

-- ----------------------------
-- Table structure for Prompt
-- ----------------------------
DROP TABLE IF EXISTS `Prompt`;
CREATE TABLE `Prompt` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `UserID` int NOT NULL,
  `Advice_Module_ID` int NOT NULL,
  `Advice_Type_ID` int NOT NULL,
  `Prompt` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint DEFAULT '1',
  PRIMARY KEY (`ID`),
  UNIQUE KEY `unique_prompt` (`UserID`,`Advice_Module_ID`,`Advice_Type_ID`),
  KEY `Advice_Module_ID` (`Advice_Module_ID`),
  KEY `Advice_Type_ID` (`Advice_Type_ID`),
  CONSTRAINT `prompt_ibfk_1` FOREIGN KEY (`UserID`) REFERENCES `User` (`ID`),
  CONSTRAINT `prompt_ibfk_2` FOREIGN KEY (`Advice_Module_ID`) REFERENCES `Advice_Module` (`ID`),
  CONSTRAINT `prompt_ibfk_3` FOREIGN KEY (`Advice_Type_ID`) REFERENCES `Advice_Type` (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Prompt
-- ----------------------------
BEGIN;
INSERT INTO `Prompt` (`ID`, `UserID`, `Advice_Module_ID`, `Advice_Type_ID`, `Prompt`, `isActive`) VALUES (5, 1, 2, 1, '根据用户的体能水平、时间和兴趣，制定适合的运动计划。包括运动类型（如有氧运动、力量训练、柔韧性训练）、频率、强度和持续时间。确保运动计划安全可行，并有助于实现用户的健康管理目标。为用户设立以体重控制为核心的短期（1-3个月）和长期（3-12个月）健康管理目标。重点考虑用户的当前体重状况、血糖水平、血脂指标（如总胆固醇、低密度脂蛋白、高密度脂蛋白、甘油三酯），以及其他与体重相关的阳性体检指标（如血压、尿酸等）。同时，结合用户的病史、家族史和预期的健康管理时间，制定出切实可行且具有挑战性的目标。\n\n根据用户的体能水平、时间和兴趣，制定适合的运动计划。包括运动类型（如有氧运动、力量训练、柔韧性训练）、频率、强度和持续时间。确保运动计划安全可行，并有助于实现用户的健康管理目标。', 1);
INSERT INTO `Prompt` (`ID`, `UserID`, `Advice_Module_ID`, `Advice_Type_ID`, `Prompt`, `isActive`) VALUES (6, 1, 2, 2, '根据提供的客户体检结果，提供客户的BMI管理的饮食建议', 1);
INSERT INTO `Prompt` (`ID`, `UserID`, `Advice_Module_ID`, `Advice_Type_ID`, `Prompt`, `isActive`) VALUES (7, 4, 2, 1, 'aaaaa', 1);
INSERT INTO `Prompt` (`ID`, `UserID`, `Advice_Module_ID`, `Advice_Type_ID`, `Prompt`, `isActive`) VALUES (8, 4, 2, 2, 'bbbbbb', 1);
COMMIT;

-- ----------------------------
-- Table structure for Review
-- ----------------------------
DROP TABLE IF EXISTS `Review`;
CREATE TABLE `Review` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reviewId` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ReportURL` text COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Review
-- ----------------------------
BEGIN;
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (1, '3a1728dd-2d05-6389-9896-4d798c380d44', '3a172c97-8ebc-dfbd-35a5-b57bf021c2ce', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (2, '3a172733-7183-1396-345d-f8dd75cb61f4', '3a172c98-6211-4f2c-811d-902b23478b0e', 'UploadFiles/2025-01-02_review-rpt/00-25-40_7bd50b4e3cb448c997f628bf2b4aba56.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (3, '3a172747-f152-8647-81ed-8ae8911ddae0', '3a172c98-fbaf-728a-e574-2c1919a5bfe6', 'UploadFiles/2025-01-02_review-rpt/00-25-46_5522589b1fba45fab11c04a269ae4cc7.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (4, '3a172c96-a4f8-8eff-ab83-7916b508c787', '3a1736a1-f60f-b49f-3ae8-10bb30272159', 'UploadFiles/2025-01-02_review-rpt/00-44-04_03250835471f4a5db09cfc66670db2dc.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (5, '3a172cdf-6f47-5224-8afe-45250d7f7495', '3a1736a1-3858-a47e-ff56-638ee8ada50c', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (6, '3a172dcf-cf29-684f-9bad-8451c570797e', '3a1736a0-f50e-395b-e576-0976647be9be', 'UploadFiles/2025-01-02_review-rpt/00-44-34_43bcb63ec21144e4a36eee8885ba46f4.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (7, '3a172df3-67ee-991f-b3e3-23d258dab659', '3a1736a0-9720-5de5-86a5-67cec3ab45a9', 'UploadFiles/2025-01-02_review-rpt/00-44-38_5bedb3b1c36342eaa78feca066a96c63.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (8, '3a172c97-2162-74bd-9803-bb307bb2e8a1', '3a1736a6-8952-5b8b-8ccc-626513334d59', 'UploadFiles/2025-01-02_review-rpt/00-58-41_21f05b4f3ca747eebeb531e1b9b460a2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (9, '3a172c86-c13b-f651-be8d-9ac5616fa17e', '3a1736a7-7972-98f9-7d5b-3a855b093983', 'UploadFiles/2025-01-02_review-rpt/00-58-54_1b4a5cdb976948a09af503eff6cf91e9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (10, '3a172c86-2be5-a2e3-07e5-0a1b27d756ae', '3a1736a8-241a-fdea-738c-2d09b83e681f', 'UploadFiles/2025-01-02_review-rpt/00-58-58_8b5dacc089604c11ace87e203a0f074c.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (11, '3a1709aa-4244-2345-79ef-83be414f61a6', '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', 'UploadFiles/2025-01-02_review-rpt/00-59-00_9721c9f01b4a4db89e656d9f467e1f2a.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (12, '3a172c83-aa93-65e8-7225-5e7153bcaf9c', '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', 'UploadFiles/2025-01-02_review-rpt/00-59-04_d56150d8c18044d39a6c5e9719c23123.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (13, '3a172c80-ccdd-cc18-68e4-ea58fd12ffd1', '3a1736a8-0641-bd82-7db3-25f716f4dd64', 'UploadFiles/2025-01-02_review-rpt/00-59-06_6d1c444d7d98470c81f13bdc1efdbef0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (14, '3a172c5e-663a-4ca2-1b80-271f617ba929', '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', 'UploadFiles/2025-01-02_review-rpt/00-59-09_30be1588c36d4136b579612fe219c8f6.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (15, '3a172c4f-9281-ac90-02eb-2977ecdf26ca', '3a1736aa-78f3-cb2d-dad0-7cfbea194613', 'UploadFiles/2025-01-02_review-rpt/00-59-12_702958b8544e4dd1ad5da0e0d3496096.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (16, '3a172c47-4f8e-0610-8dd7-0f03ae40f4d4', '3a1736aa-a578-00ce-8378-594c4dabb90c', 'UploadFiles/2025-01-02_review-rpt/00-59-16_f2dd4511d78b4a30af3ba4966c1169f4.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (17, '3a172c3f-5eed-9b2b-3ed1-dd92baced76b', '3a1736ab-ac39-4ede-6334-c5a28665c49c', 'UploadFiles/2025-01-02_review-rpt/00-59-18_eae50ea75f7245e691b3e5f26c7313fe.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (18, '3a17272f-c097-ce48-fcba-c97c7f03af0f', '3a1736ad-7e4d-984c-a10b-8616ab5eb658', 'UploadFiles/2025-01-02_review-rpt/00-59-19_fad4660c4e1e4de89622040e202dac3e.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (19, '3a172c95-5792-05e3-ff8e-58acb4a00a21', '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', 'UploadFiles/2025-01-02_review-rpt/00-59-24_002f0291562a4a8b8172fd1a8a9d6903.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (20, '3a16f3ad-640c-c436-fd3c-64a527dcf01a', '3a1736a8-9c14-588c-eadc-57680d4097e6', 'UploadFiles/2025-01-02_review-rpt/00-59-28_a78d1f290e994beeb8354e5098cbd41d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (21, '3a17270b-6ed9-d858-679a-41c041fa3283', '3a1736a9-121f-8292-001a-41690c638108', 'UploadFiles/2025-01-02_review-rpt/00-59-34_f15de2aab46647379ad1534e0b2e0d07.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (22, '3a172c62-4841-4f59-62a6-bcfbcbf72d23', '3a1736a9-52b8-167b-1009-049f07b462ff', 'UploadFiles/2025-01-02_review-rpt/00-59-36_7e962d73bbd74033bf0c67cda84ef592.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (23, '3a172c59-3547-1960-c156-2afea4b4c24e', '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', 'UploadFiles/2025-01-02_review-rpt/00-59-40_f6c367632831477e8665bd3c99d6147f.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (24, '3a172c56-8e76-0f5d-0689-8dc175c66ba6', '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', 'UploadFiles/2025-01-02_review-rpt/00-59-42_7792b605893c4e1697ae530e6762de7d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (25, '3a172c5b-030c-13fe-8b0a-a50395d69b2a', '3a1736a9-e0db-d7c6-c671-579d4ccbae18', 'UploadFiles/2025-01-02_review-rpt/00-59-45_8f99bd8a97e74f45bc7dc718f15fed9b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (26, '3a172c57-f31c-782f-d82d-1f16812eacb4', '3a1736ac-1084-afa6-c3f3-ab4510970250', 'UploadFiles/2025-01-02_review-rpt/00-59-48_3f71540154184b718f062bc056b41271.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (27, '3a172c55-0dc9-fc46-af3f-2f8176ea7d14', '3a1736ac-8145-83da-1ca0-eda777c783c8', 'UploadFiles/2025-01-02_review-rpt/00-59-50_e0c3a6e0bc564c0f8e924ed0738daf81.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (28, '3a172c4d-cf96-a1c2-9d48-e0d890b14b1e', '3a1736aa-ee0a-a59f-188f-3162645e8ba6', 'UploadFiles/2025-01-02_review-rpt/00-59-57_65586c585e734143bff85dd9851db5f2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (29, '3a172c4e-ea23-69c0-153c-61ffa9573422', '3a1736ab-2970-3466-02e7-a69121dcda32', 'UploadFiles/2025-01-02_review-rpt/01-00-02_40226e37abf449e89eee3ab4acc22d68.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (30, '3a172c2d-79df-fbc0-45d8-7c61158d6e0a', '3a1736ac-dfb1-0eb2-184a-d924806e9b54', 'UploadFiles/2025-01-02_review-rpt/01-00-06_faa2c7f874af4ab2b078029329110005.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (31, '3a172c2d-ca34-c6ee-7cf7-ba1fab060751', '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', 'UploadFiles/2025-01-02_review-rpt/01-00-07_184ac61d00124207842043b61e6d3937.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (32, '3a172c4b-a82e-4790-84d8-ffece64fba1f', '3a1736ab-8c85-e49c-ea67-c2fa36791aab', 'UploadFiles/2025-01-02_review-rpt/01-00-13_d168301cad674c37959ab8755857c3c1.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (33, '3a170d6c-4f4e-baed-caa8-73d33627b3c5', '3a1736ba-0701-bfc3-278d-fbb10835a6a9', 'UploadFiles/2025-01-02_review-rpt/01-08-25_2efa02e0952044b082f4deabc8b79361.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (34, '3a172c2b-9bb7-0b1e-d329-7dee1838923a', '3a1736bc-a1d0-3fda-170c-978515e0f757', 'UploadFiles/2025-01-02_review-rpt/01-10-24_58ad7e9243f04f73bf2dd7423242f247.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (35, '3a172c2c-4ea5-4473-ccad-a71b0caf19ab', '3a1736ba-79f5-336b-c044-9deae0a7865a', 'UploadFiles/2025-01-02_review-rpt/01-23-26_33010a0f4d684d8d99886aae7b030024.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (36, '3a172ca7-bc7b-af41-e030-b262fbff9d90', '3a1736c7-92e4-6be8-7146-c147f492a625', 'UploadFiles/2025-01-02_review-rpt/01-23-30_b9bc545cfee344cc943852d5fe4173db.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (37, '3a172c78-c46a-e9db-761d-77a34b045ef2', '3a1736c8-aee5-0c3f-e46c-e64d79eda224', 'UploadFiles/2025-01-02_review-rpt/01-24-05_dc8e5ffc0fcb4de3a12bb292dd51efa2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (38, '3a1708c1-3929-7af0-40c5-f5ac4957904f', '3a173733-12a4-3b9d-7ad2-34d20aa2f4ba', 'UploadFiles/2025-01-02_review-rpt/03-20-35_1d80b48ca4a3421eb2922de7959905aa.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (39, '3a17eb13-6431-57b7-6075-0253a9f7843b', '3a17ec49-cdda-b3b8-c114-1d4292003acd', 'UploadFiles/2025-02-07_review-rpt/00-40-21_2606937cbd8c4d1b991b09f190fdb433.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (40, '3a17b2c1-1469-8ec8-4dee-8cae0af7aea0', '3a17effa-2b38-6815-2c45-4a6ff7712a38', 'UploadFiles/2025-02-07_review-rpt/00-49-11_f2b75bdcd8a046eebc985615674d4123.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (41, '3a17b2c0-1ce3-1ea1-5007-73db7ae77486', '3a17effa-3a97-5fa8-dddf-3fc0b4375ac1', 'UploadFiles/2025-02-07_review-rpt/00-49-15_6f29e6f8a1f34899967c15f308ad3cf5.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (42, '3a17eb56-3c75-b0b5-4d4c-e2c920936f55', '3a17ec46-5122-ebe9-5698-4b3911025b01', 'UploadFiles/2025-02-07_review-rpt/00-49-23_f9e9cae0898f465c90e1557b8551491e.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (43, '3a17eb4b-2fad-f080-053c-65cb40562d32', '3a17ec46-a1b3-d3ee-d0d8-7d744d009a52', 'UploadFiles/2025-02-07_review-rpt/00-49-56_62a44f1767124b77b44f70c9b2a8a47e.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (44, '3a17eb24-8b8f-3a96-e3ad-241cfac02cb1', '3a17ec46-de32-d655-c0dc-01896f9e860c', 'UploadFiles/2025-02-07_review-rpt/00-50-47_b52741d62a1f4156bc1e4468875228f9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (45, '3a17eaf0-6eca-00ea-810e-15dfc94699ba', '3a17ec47-afb9-6480-c03e-47eb364f5b94', 'UploadFiles/2025-02-07_review-rpt/00-50-05_c30b01ced29d46d69f342dcd601ea143.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (46, '3a17eaea-220e-89a7-f22d-3fd9b8faa7b4', '3a17ec48-2a91-a0ff-c5aa-03632fab1195', 'UploadFiles/2025-02-07_review-rpt/00-51-09_bc1931b9d2b24e01a3b04d9448b9dbfc.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (47, '3a17eadf-6fec-c54a-9fbb-e4c03b9b1547', '3a17ec48-73af-a33e-bf00-2f1cd08468ac', 'UploadFiles/2025-02-07_review-rpt/00-50-14_1c76782c97e74ea0a35ccc0b94d48bf9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (48, '3a17ead4-1003-32eb-059c-0e286e205af5', '3a17ec48-9635-ba5a-e867-468e164589cc', 'UploadFiles/2025-02-07_review-rpt/00-50-19_0bc1593997e94d88ab2e60bef8355435.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (49, '3a17ead3-8dfd-6c0c-2e41-ac84109d1f8c', '3a17ec48-b2a4-bb64-25a2-69589858443d', 'UploadFiles/2025-02-07_review-rpt/00-50-22_d76058911e0c4c80ac49322a9d7d3c48.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (50, '3a17eacb-8b92-9cb8-74df-be1d725508a8', '3a17ec48-e990-74a8-1c0e-8cf63c5d2818', 'UploadFiles/2025-02-07_review-rpt/00-50-27_d96e5b750d9a45998341cde94ed14312.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (51, '3a17eb36-ff8e-1719-3f60-ee84d689d871', '3a17ecab-1d48-c10c-0507-3ac3c20b76c3', 'UploadFiles/2025-02-07_review-rpt/00-50-32_dd64244f510742afa9e07bf5a1aa7197.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (52, '3a17eaeb-a99a-9123-d373-b0569c53907e', '3a17ec48-054f-2d47-587c-9735a1bbe745', 'UploadFiles/2025-02-07_review-rpt/00-50-39_2f8a879819474fc8b1b664fd812938cd.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (53, '3a17eae9-6ecb-aa12-8cfa-20f51caf5146', '3a17ec48-4591-7aaa-c6d3-dc235b981fac', 'UploadFiles/2025-02-07_review-rpt/00-50-39_d9e92e9f61884f449b6f3fbe811c0902.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (54, '3a17eae7-7217-4f15-a22b-8bdb360df7a8', '3a17ec48-5d6e-c34b-99cd-f57d895ad00f', 'UploadFiles/2025-02-07_review-rpt/00-50-41_3c90e64d3b6f42858bb679af30cee8e8.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (55, '3a17eac8-e3b0-be40-078b-ff428d7c13a5', '3a17ec4a-b42c-e706-4a46-e73b76ad690d', 'UploadFiles/2025-02-07_review-rpt/00-50-44_9df9e7a4c3ed46fcafdd5e748e756e7b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (56, '3a17e5ae-37ee-e7b5-1a4a-18eaf6a8ba0b', '3a17eca8-9c95-dfff-c88c-d030442151f0', 'UploadFiles/2025-02-07_review-rpt/00-50-56_5a8c069b0591478cba33edbd57abe6e7.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (57, '3a17eb26-e6f8-d9dd-def4-6635e22c7c6f', '3a17ecab-6ed4-f5f0-4e6c-12a34e221a39', 'UploadFiles/2025-02-07_review-rpt/00-50-57_5b046ac546c64e77973145dd0f1efee5.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (58, '3a172c9e-0d64-1ea2-c2ea-4369b9a3f251', '3a17eb5d-f3f1-8257-166d-e237c5ad2515', 'UploadFiles/2025-02-07_review-rpt/00-51-01_71ecbff4fb044059b2e0ea30789d09c2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (59, '3a17eaef-4973-9bae-c053-2dad98858355', '3a17effc-d7b4-7a83-4c7e-9ac97e460057', 'UploadFiles/2025-02-07_review-rpt/00-51-03_c7bae874ec644d2fa66336960bb16c52.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (60, '3a17eb11-34dc-2926-0d7e-18aeae446bc2', '3a17efff-12d8-c043-c6ab-5cc4b12c8b68', 'UploadFiles/2025-02-07_review-rpt/00-51-14_83e8d2f8760b42c7b31cb76a9a047ec2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (61, '3a17e5b8-a2df-0bda-bcc4-f270d622219e', '3a17f001-fa15-fe8e-4a88-15c3513cea70', 'UploadFiles/2025-02-07_review-rpt/00-51-19_281b0e0c82734cc78e64d99718b64d36.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (62, '3a17e5b7-c3e9-3ace-e243-a6257fa235d5', '3a17f005-9f35-e0e5-9522-7334d8381be7', 'UploadFiles/2025-02-07_review-rpt/00-51-21_1f4ad9d2e04e49a3aa390239923b4a88.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (63, '3a17eafa-196b-8c5e-f3ec-1a57cf95885e', '3a17f004-e540-956e-496e-e61d9a5af2aa', 'UploadFiles/2025-02-07_review-rpt/00-51-29_3232bbde81884882abc9a06ab75cffe7.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (64, '3a17eb0c-5587-dcbb-03f9-49d48c682e6a', '3a17f00d-c53a-24c0-6ad7-d8d5779cc6c9', 'UploadFiles/2025-02-07_review-rpt/00-51-33_181695b741e64cb68a52389bf8f440cf.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (65, '3a17eaf5-5f93-1a97-e20c-14c86c37a362', '3a17f008-86fd-9480-09c6-c4457ee8f398', 'UploadFiles/2025-02-07_review-rpt/00-51-43_152d2d68a02845789664dbaf8b6795e0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (66, '3a17ec5a-3337-9a73-c4ac-935f01336541', '3a17f01b-f810-751d-2773-f95191a887fa', 'UploadFiles/2025-02-07_review-rpt/01-08-21_3fea63125d04468c962048aed9edf181.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (67, '3a17ec35-1dca-7d3b-82fa-3a78f9072b02', '3a17f01c-08fa-b4ef-df12-0240db48b7a9', 'UploadFiles/2025-02-07_review-rpt/01-07-35_17a97b40fbed414bbf520998e8304109.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (68, '3a17ec31-f238-16ce-187d-40639869e102', '3a17f01c-1c65-fe1f-8f99-964e2fc50663', 'UploadFiles/2025-02-07_review-rpt/01-07-40_c852b951a79c436a8ba99f8eb106dd23.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (69, '3a17eabd-b0f3-c5d5-06dd-7c5b3594954b', '3a17f031-8559-8fdf-8aa1-da55fc8a781d', 'UploadFiles/2025-02-07_review-rpt/01-28-30_7941bd5a8ce943c984c0f35871e71586.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (70, '3a17eb4a-1b46-2a68-7da1-691632a8bb0d', '3a17f01b-d79f-3f95-c4aa-1bd47e158fb6', 'UploadFiles/2025-02-07_review-rpt/07-48-32_9f618aeb4c8c455b9754918171cbba4e.pdf');
COMMIT;

-- ----------------------------
-- Table structure for Review_Summary
-- ----------------------------
DROP TABLE IF EXISTS `Review_Summary`;
CREATE TABLE `Review_Summary` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `ReviewID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `SummaryID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=333 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Review_Summary
-- ----------------------------
BEGIN;
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (1, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-0cd0-5e58-9280776cb94a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (2, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-1d5f-2b34-e1c0ee7ef9d8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (3, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-25d3-8762-f239d3b27859');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (4, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-2e7d-433f-0fe2af7f62b1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (5, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-318f-7d02-e5a9b7f9a1f4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (6, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-325b-e410-705b10ff70b5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (7, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-49f5-84d6-c8a4e6d6290d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (8, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-6b49-2c4d-a56a77b834bd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (9, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-966e-6e7f-f2c5394b97da');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (10, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-b961-bf9a-d7fd19898c97');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (11, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-ece4-c04b-48a177ddf0b3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (12, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-faf1-801e-a877beb5dd01');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (13, '3a172c98-fbaf-728a-e574-2c1919a5bfe6', '3a173693-a7ca-cba2-5ece-11ab49dfca81');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (14, '3a172c98-fbaf-728a-e574-2c1919a5bfe6', '3a173693-a7ca-e51f-0fe6-0c3ae79c0a68');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (15, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c90-3533-a69b-8389925077b9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (16, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c90-8aa4-3b40-bd0007dc3013');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (17, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-1b50-bcce-bfc0d25ea8de');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (18, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-5f4d-0cb2-c2090b97750c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (19, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-5ffb-5602-4e4dfe8ff303');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (20, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-b0ba-4aaf-351fce366b76');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (21, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-decb-05fd-5f15009dbf50');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (22, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-e8e1-7b8c-90715d0e86ea');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (23, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-f2a8-995b-615509d46f4d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (24, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-feb5-2ca9-eac1aae1412d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (25, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-077e-c123-7d66b5681811');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (26, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-1467-b6d1-024fde3c808f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (27, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-4d10-917d-06ea0b992ebc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (28, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-5b50-96e6-15b999e58106');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (29, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-9020-04c1-c2d1f78c592b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (30, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-92cb-734c-06bf17e8cc9f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (31, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-9792-8774-231cf6727382');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (32, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-afbc-7c45-2dd1673c6eaf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (33, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-e286-dbb4-092d4e556d86');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (34, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-e448-1f8e-3eb4f26b1589');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (35, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-ec43-cd42-1a560d88f3b8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (36, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-17b9-1c17-3cc6ea6b2e72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (37, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-a629-229b-3e5148f39fd6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (38, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-bbb7-aa4c-0c0ce413bc55');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (39, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-c55b-ff3e-2d71aaa17d12');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (40, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-efac-974e-c413eaa438e9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (41, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-f614-5e56-bfe5ddd2d021');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (42, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-2b2f-e149-4f1aee4a0b2f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (43, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-55ca-a077-6c56a003431d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (44, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-7e65-bb47-7c99f2601b4d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (45, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-82bb-7ccd-8519def3382d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (46, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-8ba8-b398-6a0876d169a2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (47, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-9904-e86e-898e4e05c9ac');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (48, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-bede-8bda-b9e1de7eab1b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (49, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-d35e-0138-884a58649084');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (50, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-d9b4-35b2-8ee00c81d31e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (51, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51ea-8f1a-0f97-0f9bd3d3c58e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (52, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51ea-da07-5c1d-7095f56a80fb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (53, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-01aa-6aaf-351659a26d0b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (54, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-1620-2f48-6c4902c03509');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (55, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-30db-7cdc-13a3ce4df937');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (56, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-327d-cccc-2d267b4def79');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (57, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-645f-e68f-b9fb5e8ad04c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (58, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-6f19-bc8a-9834c36d7dd6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (59, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-b702-19e0-642106659297');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (60, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-0aaf-e61f-9c0c6740b089');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (61, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-341d-fde4-81d48c916fea');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (62, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-550e-b9f0-6e41e820802d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (63, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-9f66-70bf-87151ae50b99');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (64, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-b84c-fbe9-c44aa0894327');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (65, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-f951-7222-fd7960eaa095');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (66, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-2fcc-573c-cb69ade1ccd5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (67, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-461f-7254-0b8108ecd479');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (68, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-4bb7-9533-1fa2cdd3f9be');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (69, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-5d33-4900-245320dc043e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (70, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-89d1-8ace-aa8fd52c8ef1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (71, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-b5d8-d19a-0731d39b5e83');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (72, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-cfaf-08f8-8655b9c83a6b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (73, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-d15c-1d9d-41b835536dbb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (74, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-621a-3720-03fbd67fd145');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (75, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-72ea-6a6d-e2088aba9d67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (76, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-82c6-5aa3-1964e8812f14');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (77, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-8332-1679-26a5e5f12b61');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (78, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-84f1-de68-6f38cd12b48e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (79, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-8c1a-b0a0-f0176ca7d695');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (80, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-8ff5-a040-e508960a1808');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (81, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-9877-a348-eee151e55395');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (82, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-b9aa-3895-5b3f371627fb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (83, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-c809-8ebe-4b38d39b0480');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (84, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-f254-ec26-e3feed4b1b01');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (85, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-f683-625c-a8eec72ac373');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (86, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-5526-e0d6-d67db5312a53');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (87, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-57ce-dad1-4936a1fe4338');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (88, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-6d3a-1a53-8f1bec1fc56d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (89, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-e31e-2975-6525478d5973');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (90, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-29a3-44f4-705d2e58f01e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (91, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-2a6e-8a0e-1a7df0d678d1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (92, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-3176-903b-53c4cf510c7e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (93, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-340b-5582-6c37a64517e3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (94, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-4e51-5174-ca5d203e7789');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (95, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-7838-8676-01985f318b89');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (96, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-799b-2612-75f997932062');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (97, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-b134-bdfb-51a08545e6c5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (98, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-b838-3bcf-efa6698c2a47');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (99, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-d96f-9df9-ece35146fd1b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (100, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-2207-2f4b-f26c9542a408');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (101, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-2b26-896b-1b28a6d54efc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (102, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-4d00-1c7e-54e011aec5cc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (103, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-55e4-44df-82bbdfeadd28');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (104, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-9c51-07e8-11619c45849e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (105, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-a099-201f-6909d862078a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (106, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-aed6-17bd-70c74976c718');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (107, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-cdf2-444f-58dad68d9683');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (108, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-e755-dcc8-ff936da9d849');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (109, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56a-5f80-dfc0-8bed2f2e1494');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (110, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56a-6b74-d959-bb31de37073c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (111, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56a-8c15-63c1-c8a58c8c1fb7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (112, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-18e8-f6b1-76ee80b91cd7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (113, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-2448-785e-3c6f7f3f687d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (114, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-6263-8750-1b0d22c91400');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (115, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-776e-4184-d0094655f9de');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (116, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-8d75-e92a-6b591012b2ed');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (117, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-cba9-cd6d-2eab76c236eb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (118, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-1602-8510-333b4654072a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (119, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-b8c6-9745-6e66fcfb0943');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (120, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-cdcb-d775-992bac0e7ed7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (121, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-fbf6-d243-ccf5c5aa5f3e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (122, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-326a-1c67-a95a034e9b67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (123, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-643b-601d-ee7d9bcf1114');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (124, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-6a27-0105-d261003f2595');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (125, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-7f5e-4ece-e83db64d8e23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (126, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-b8e3-575b-5ad1fbd17a95');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (127, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-28da-247a-ce4d30bb5a8b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (128, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-47ba-a0a8-b4c40591af45');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (129, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-672a-4a03-717968158ffa');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (130, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-72a6-d276-8c88610f47a9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (131, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-aefd-d10d-11a81f66b04b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (132, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-d99f-9b00-20ea5e3f5255');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (133, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-e1db-d676-2ff3913bc7ee');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (134, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-fedc-4a7b-e8117c402c23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (135, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81da-0e66-9a94-bd963619f6bd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (136, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81da-4b24-291c-63ff4e66818f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (137, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81da-5f58-9c8e-9d288e603efd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (138, '3a1736a9-121f-8292-001a-41690c638108', '3a1736ab-bd3a-b278-23da-68b2281a58d2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (139, '3a1736a9-121f-8292-001a-41690c638108', '3a1736ab-bd3a-c072-da62-9dc7972d1654');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (140, '3a1736a9-121f-8292-001a-41690c638108', '3a1736ab-bd3a-c6d8-2251-1c4ae0b99009');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (141, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a8-5c12-dac8-8dc61235225e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (142, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-2b10-fd24-7d75d3a158bb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (143, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-788c-51ac-75afd08b7ddb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (144, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-87b1-7efb-e05143a18ae1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (145, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-8a09-e3f0-12132043b600');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (146, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736aa-1e18-d494-0322-cb03f741e3a0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (147, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736aa-1e18-df2d-8c3f-423ce9587e3b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (148, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-18c8-defa-fea4e134b359');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (149, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-52d6-bdbe-224c95c3d1cb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (150, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-54d2-6f46-4454f7593e23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (151, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-620e-e5b4-e0aa91d8a8a3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (152, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-83f8-2741-c4e793a1dc49');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (153, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-aa7e-1f68-37a9c2714b5c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (154, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-fca5-279f-dece937ba932');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (155, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736a9-8ed4-2d7c-339f-0e3d1cf306f9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (156, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-0785-a13a-90a3132dee56');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (157, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-1c40-d9be-522014a3aec7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (158, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-29e4-c5de-d8d1fd45f82e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (159, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-423a-bdf3-62a703c34a07');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (160, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-6645-db3c-ff85768bf813');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (161, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-7fb4-f746-f5bbdc70d2f3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (162, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-a41b-f10c-07589c5115ef');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (163, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-05aa-d250-8f2e23ebfe66');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (164, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-0faa-d449-a5d4dd9b962d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (165, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-1255-56ad-b04c22099863');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (166, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-49a7-130c-2b6092661b58');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (167, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-6685-d820-6a9f73b37833');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (168, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-6a70-241d-df2109686c3c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (169, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-ac3a-ccbf-a1d1b889717b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (170, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-b190-ad23-91c3182801ee');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (171, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-b5ad-f13b-69dde1bff472');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (172, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-bf36-27ac-54cbe767219f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (173, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-d034-ed73-3d7aaa52a109');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (174, '3a1736ac-1084-afa6-c3f3-ab4510970250', '3a1736af-bce5-f2ab-bd0e-b7645f2e01b2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (175, '3a1736ac-1084-afa6-c3f3-ab4510970250', '3a1736af-bce6-384a-c76b-bcea03c9da08');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (176, '3a1736ac-1084-afa6-c3f3-ab4510970250', '3a1736af-bce6-99af-eee3-5cc73809c90a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (177, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-1ffd-51ca-e1a1ef3ae864');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (178, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-73d3-e8c0-5c991a878398');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (179, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-d541-c857-0ff91ddea3c4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (180, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-dff5-8091-e7f83416cf93');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (181, '3a1736aa-ee0a-a59f-188f-3162645e8ba6', '3a1736ae-2d19-19db-227d-870b3c251ce7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (182, '3a1736aa-ee0a-a59f-188f-3162645e8ba6', '3a1736ae-2d1a-2a11-ffd9-51b6e15aba32');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (183, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-12f4-5a64-615afb737744');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (184, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-4d8e-73d0-c5f182c0cf18');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (185, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-5ac2-d96e-112b24b36d05');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (186, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-e75e-d6b9-a4a3a60e839f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (187, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-0f9e-13ec-0ae071a436b6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (188, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-3dff-9f0e-03906001a11b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (189, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-5134-ec4c-aeb2ad325a67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (190, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-65c9-67b6-5bb4772359c7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (191, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-edf6-c868-a1fa3ae6e547');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (192, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-32ad-9a69-c769ace3f38f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (193, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-4bd0-d778-dabacf6d28fb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (194, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-c209-0624-ecad268ff57f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (195, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-dd44-2b72-9e3ca4f1e00c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (196, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-e041-ee9b-d90ce834bd6d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (197, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-f706-0b87-c7a2e318487b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (198, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-042b-aa70-05767d41bae2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (199, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-2809-601b-71eecfb610d5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (200, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-73ff-eb65-f2272037a790');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (201, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-a224-5ae0-3340f4e973d3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (202, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-a31a-3e44-57fb3acf2d54');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (203, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-c70d-f826-b32a7093035d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (204, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-e1b3-8bec-f0d74da69546');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (205, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-f4f4-847a-2a7a4e43ea25');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (206, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-f50a-1d92-94045c874097');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (207, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d69-397e-1eae-4281e9a8554d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (208, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-065f-e132-fa421a76695a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (209, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-0a9b-5a49-7d98c62a3f14');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (210, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-1421-c3f9-5a94a9c47616');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (211, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-3a8b-4cec-f487b90ae025');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (212, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-3b9f-c7d5-0e4a196dee32');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (213, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-b5a7-4a8d-dcb374e97c23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (214, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-b606-47f3-c1f3a789f3c8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (215, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-c27c-e48b-566afdd56545');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (216, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-a1d9-b022-57b3-91ab5bbb926f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (217, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-104e-1647-a491f14c3e00');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (218, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-2bd8-192c-df5f01d177ce');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (219, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-41ae-9ed2-a1c13b75fd72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (220, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-4dfa-9d20-f56cab86ea80');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (221, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-5d2a-1bb3-ff1d45402752');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (222, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-0827-647a-163662088e26');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (223, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-0cd5-d068-6a758c607a13');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (224, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-0d6e-60bb-1b2256a112b3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (225, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-1368-a306-932cba23a6a6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (226, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-275d-f191-28f1c4a34c47');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (227, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-3546-78e0-9ede9f02d146');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (228, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-48c8-1ab0-647c07154b72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (229, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-5569-fb37-d4bb9d630cc4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (230, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-5f43-11e3-8c6dc75cef3d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (231, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-8cbd-531a-fe03eec580d8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (232, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-abc7-2ab0-4f0236b2a568');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (233, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-ae2d-9b9b-a54794d7add1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (234, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-c205-1b15-19624d3b5ade');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (235, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-c512-6e74-be66f72fad87');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (236, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-fabd-4403-f13ac838b3d6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (237, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-fb9c-5f96-f090d101752b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (238, '3a1736c7-92e4-6be8-7146-c147f492a625', '3a1736c8-cf02-4686-3dcb-33011a04bf2a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (239, '3a1736c7-92e4-6be8-7146-c147f492a625', '3a1736c8-cf02-74a6-e0f5-a6dff506b59d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (240, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-0d10-52df-c5f86875aed2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (241, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-8f97-90ac-d537351bf034');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (242, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-ab8b-58e2-3a14053f6c56');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (243, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-b58f-c116-27a362005d2c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (244, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-f21f-b1b9-9e9c44696045');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (245, '3a173733-12a4-3b9d-7ad2-34d20aa2f4ba', '3a173734-0968-ea43-d3b3-ac02de398e51');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (246, '3a17effa-2b38-6815-2c45-4a6ff7712a38', '3a17f003-b36c-3c65-6cfd-1e72b97ced84');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (247, '3a17effa-2b38-6815-2c45-4a6ff7712a38', '3a17f003-b36c-4649-2eab-cf6f4a68cf8f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (248, '3a17effa-2b38-6815-2c45-4a6ff7712a38', '3a17f003-b36c-c925-7586-2af76e90153c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (249, '3a17effa-3a97-5fa8-dddf-3fc0b4375ac1', '3a17f003-fac4-0967-83d7-22fd196b138c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (250, '3a17effa-3a97-5fa8-dddf-3fc0b4375ac1', '3a17f003-fac4-558a-82fd-421a4a243b7b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (251, '3a17effa-3a97-5fa8-dddf-3fc0b4375ac1', '3a17f003-fac4-8615-580c-5eebcbe8a905');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (252, '3a17ec46-a1b3-d3ee-d0d8-7d744d009a52', '3a17f004-a495-969d-ee0e-6bbd0c536cd6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (253, '3a17ec46-de32-d655-c0dc-01896f9e860c', '3a17f004-f5c7-7a8c-da1b-915dd275fc2c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (254, '3a17ec46-de32-d655-c0dc-01896f9e860c', '3a17f004-f5c7-da58-d681-c13aab63e5f3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (255, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17ec48-055d-cb27-af2e-cb510b6f1c06');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (256, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17f007-3e57-0237-6d40-19b9b9d04fbf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (257, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17f007-3e57-1e6a-a100-fe469d8fddb7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (258, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17f007-3e57-23ff-715b-b501f914ac44');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (259, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17f007-3e57-3c93-fda3-e1368042da43');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (260, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17f007-3e57-6b84-45ed-985362f62267');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (261, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17f007-3e57-9b36-fde5-e00de3584374');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (262, '3a17ec48-054f-2d47-587c-9735a1bbe745', '3a17f007-3e57-e816-60c9-71dbce21bccb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (263, '3a17ec48-4591-7aaa-c6d3-dc235b981fac', '3a17f007-797e-637b-508f-b140af447f72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (264, '3a17ec48-4591-7aaa-c6d3-dc235b981fac', '3a17f007-797e-de1d-d8a3-3d8e152b24e6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (265, '3a17ec48-5d6e-c34b-99cd-f57d895ad00f', '3a17ec48-5d79-c004-765c-8cfcc962cece');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (266, '3a17ec48-5d6e-c34b-99cd-f57d895ad00f', '3a17f007-ea31-0116-b0e2-a27b1bde9f3e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (267, '3a17ec48-5d6e-c34b-99cd-f57d895ad00f', '3a17f007-ea31-12a7-973f-ed8bbdaaabb3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (268, '3a17ec48-5d6e-c34b-99cd-f57d895ad00f', '3a17f007-ea31-9950-d111-8b73f6242db9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (269, '3a17ec48-5d6e-c34b-99cd-f57d895ad00f', '3a17f007-ea31-d8ef-7be8-706e104df00c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (270, '3a17ec4a-b42c-e706-4a46-e73b76ad690d', '3a17f008-5773-bf56-843d-54d3586102b1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (271, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f422-13fd-ce18-343df903628c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (272, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f422-b6c6-9367-891b8553d744');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (273, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f422-d96b-f9c8-ff2d80d498b0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (274, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f423-6660-53cb-7166bb109ce0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (275, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f423-6c6f-d128-31f025b051c5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (276, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f423-d503-7017-c5ebbc37e5e4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (277, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f423-dbce-efa5-9975cb4ed250');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (278, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f423-ebc9-d2f1-4ca20b0592b5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (279, '3a17eca8-9c95-dfff-c88c-d030442151f0', '3a17f008-f423-ef66-7666-9c26c2f5beaf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (280, '3a17ecab-6ed4-f5f0-4e6c-12a34e221a39', '3a17f009-4a98-3ec4-7d1e-b3d89ae70eef');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (281, '3a17ecab-6ed4-f5f0-4e6c-12a34e221a39', '3a17f009-4a98-9a2e-33bd-581d9ba11598');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (282, '3a17ecab-6ed4-f5f0-4e6c-12a34e221a39', '3a17f009-4a98-b260-fe0b-77e1dac2b024');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (283, '3a17eb5d-f3f1-8257-166d-e237c5ad2515', '3a17f00a-1444-419b-8af2-2637373b2ede');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (284, '3a17eb5d-f3f1-8257-166d-e237c5ad2515', '3a17f00a-1444-74cd-86d8-cbc7fd61e41c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (285, '3a17eb5d-f3f1-8257-166d-e237c5ad2515', '3a17f00a-1444-d2b1-ae28-95ad201f6def');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (286, '3a17effc-d7b4-7a83-4c7e-9ac97e460057', '3a17f00a-4f61-4503-5662-77dac45b3d55');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (287, '3a17effc-d7b4-7a83-4c7e-9ac97e460057', '3a17f00a-4f61-c208-8033-d45790d2e950');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (288, '3a17effc-d7b4-7a83-4c7e-9ac97e460057', '3a17f00a-4f61-cdc5-4f63-131bee5d04ef');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (289, '3a17efff-12d8-c043-c6ab-5cc4b12c8b68', '3a17f00a-cec8-43cd-1670-47ced4c23fb9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (290, '3a17efff-12d8-c043-c6ab-5cc4b12c8b68', '3a17f00a-cec8-a84f-1be4-4d6aaa516256');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (291, '3a17efff-12d8-c043-c6ab-5cc4b12c8b68', '3a17f00a-cec9-1c92-9ae2-a6db8205f783');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (292, '3a17efff-12d8-c043-c6ab-5cc4b12c8b68', '3a17f00a-cec9-5e33-49b6-91f15fdcdc93');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (293, '3a17efff-12d8-c043-c6ab-5cc4b12c8b68', '3a17f00a-cec9-64fe-d8b0-80d402409f09');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (294, '3a17efff-12d8-c043-c6ab-5cc4b12c8b68', '3a17f00a-cec9-961a-fb34-7321f517d7e5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (295, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f001-fa1f-f254-1634-db7bc6caff8a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (296, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-0737-760b-28b67f4f9d06');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (297, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-29c1-538d-793ec94a0d63');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (298, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-29eb-85fe-db24fa5d0f9e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (299, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-2ce1-9f79-71fe4986a6ab');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (300, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-3ae9-8b0c-2624b518de10');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (301, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-4676-07a4-d8ffb2d03d55');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (302, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-7160-91ad-83f1f76ce6e0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (303, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-9731-1b20-18ed2108db76');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (304, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-97f9-3a18-bf21a36f5388');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (305, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-b2fd-2501-9b7481761de5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (306, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-c168-c381-78ddddcb1c15');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (307, '3a17f001-fa15-fe8e-4a88-15c3513cea70', '3a17f00b-bb8a-c3aa-fb66-3d5cf9a89f6e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (308, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-0750-c627-e5aa9d5859c4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (309, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-206e-843b-0137edfe7d9d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (310, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-2879-e11f-13c797dc22dc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (311, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-2a59-5e28-7b32c393e290');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (312, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-5d80-fc69-c18f9e366a26');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (313, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-8c82-38f9-fb4cfc8b7213');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (314, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-95e1-a21b-2b7bda424292');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (315, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-a0b2-0a7b-e0d3e8d78e05');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (316, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-c86b-18a2-9d119a55ba79');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (317, '3a17f005-9f35-e0e5-9522-7334d8381be7', '3a17f00c-c446-ee2c-7645-e2fd3963d045');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (318, '3a17f008-86fd-9480-09c6-c4457ee8f398', '3a17f00d-c8a1-3e40-d75d-5a959a2e0683');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (319, '3a17f008-86fd-9480-09c6-c4457ee8f398', '3a17f00d-c8a2-6dfb-2325-17cbf2dedff9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (320, '3a17f008-86fd-9480-09c6-c4457ee8f398', '3a17f00d-c8a2-7d2f-c4ac-fcb6cd76ddef');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (321, '3a17f01b-f810-751d-2773-f95191a887fa', '3a17f01e-7a31-10bc-836a-3ca28db3d400');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (322, '3a17f031-8559-8fdf-8aa1-da55fc8a781d', '3a17f032-5072-28f5-2d16-71923e992922');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (323, '3a17f031-8559-8fdf-8aa1-da55fc8a781d', '3a17f032-5072-3985-f78b-0c1929b263a5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (324, '3a17f031-8559-8fdf-8aa1-da55fc8a781d', '3a17f032-5072-3ffd-b78d-87330726284d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (325, '3a17f031-8559-8fdf-8aa1-da55fc8a781d', '3a17f032-5072-7036-350a-6ccf88772c0c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (326, '3a17f031-8559-8fdf-8aa1-da55fc8a781d', '3a17f032-5072-79b7-df82-f0cc9c6f8fb1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (327, '3a17f031-8559-8fdf-8aa1-da55fc8a781d', '3a17f032-5072-bdac-c70d-d83d81c064bf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (328, '3a17f031-8559-8fdf-8aa1-da55fc8a781d', '3a17f032-5072-cc80-150a-1486e926af4f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (329, '3a17f01b-d79f-3f95-c4aa-1bd47e158fb6', '3a17f01e-26ae-1f17-1022-4e4443450524');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (330, '3a17f01b-d79f-3f95-c4aa-1bd47e158fb6', '3a17f01e-26ae-58c4-45be-f459633d1b1d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (331, '3a17f01b-d79f-3f95-c4aa-1bd47e158fb6', '3a17f01e-26ae-b1ff-335a-f79c6fc05af5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (332, '3a17f01b-d79f-3f95-c4aa-1bd47e158fb6', '3a17f01e-26ae-fa35-36f2-8cd8efca437a');
COMMIT;

-- ----------------------------
-- Table structure for Staff_Position
-- ----------------------------
DROP TABLE IF EXISTS `Staff_Position`;
CREATE TABLE `Staff_Position` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Staff_Position
-- ----------------------------
BEGIN;
INSERT INTO `Staff_Position` (`ID`, `Name`) VALUES (1, '系统管理员');
INSERT INTO `Staff_Position` (`ID`, `Name`) VALUES (2, '总检医生');
INSERT INTO `Staff_Position` (`ID`, `Name`) VALUES (3, '客服经理');
COMMIT;

-- ----------------------------
-- Table structure for Summary
-- ----------------------------
DROP TABLE IF EXISTS `Summary`;
CREATE TABLE `Summary` (
  `summaryID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `diagnosisCode` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `diagnosisName` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `summaryAdvise` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `consultAdvise` text COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`summaryID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Summary
-- ----------------------------
BEGIN;
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-0cd0-5e58-9280776cb94a', '考虑两肺上叶TB？部分结节钙化。建议6月后复查。请结合临床及病史。', '考虑两肺上叶TB？部分结节钙化。建议6月后复查。请结合临床及病史。', '肺部位于胸腔内，是人体进行气体交换的重要器官。肺结核（TB）是由结核分枝杆菌引起的慢性传染病，主要通过呼吸道传播。当身体抵抗力下降时，容易感染此病。肺结核在肺部形成的结节可能会发生钙化，这是机体对病变的一种修复反应。症状可能包括咳嗽、咳痰、咯血、发热、盗汗等。', '保持良好的生活习惯，戒烟限酒，注意休息，避免过度劳累，加强营养，提高自身免疫力。如果出现持续的咳嗽、咳痰、咯血等症状加重的情况，建议到呼吸科或传染科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-1d5f-2b34-e1c0ee7ef9d8', '全血粘度5偏低', '全血粘度5偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞、白细胞、血小板和血浆成分决定。全血粘度偏低可能意味着血液过于稀释，这可能是由于水分摄入过多、贫血、营养不良或其他疾病导致。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力和免疫功能。', '建议增加蛋白质和铁质的摄入，保持适当的水分摄入，避免过量饮水。如果伴有其他不适症状，如头晕、乏力等，建议前往医院内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-25d3-8762-f239d3b27859', '全血粘度1偏低', '全血粘度1偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞、白细胞、血小板和血浆成分决定。全血粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、出血或其他原因导致的。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力，导致组织供氧不足。', '建议增加蛋白质和铁质的摄入，保持适当的水分摄入，避免过度饮水。如果伴有其他不适症状，如头晕、乏力等，建议前往医院内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-2e7d-433f-0fe2af7f62b1', '全血粘度50偏低', '全血粘度50偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞比容、血浆粘度和红细胞聚集性等因素决定。全血粘度偏低可能意味着血液过于稀释，这可能是由于水分摄入过多、贫血、营养不良等原因引起的。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力，导致组织供氧不足。', '建议增加蛋白质和铁质的摄入，多吃富含铁的食物如红肉、绿叶蔬菜等，保持适当的水分摄入，避免过量饮水。如果症状持续或伴有其他不适，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-318f-7d02-e5a9b7f9a1f4', '考虑两上肺陈旧性结核，请结合临床，必要时进一步CT检查。', '考虑两上肺陈旧性结核，请结合临床，必要时进一步CT检查。', '两上肺指的是人体胸腔内左右两侧肺的上部区域。肺是人体重要的呼吸器官，位于胸腔内，负责气体交换，吸入氧气并排出二氧化碳。陈旧性结核是指曾经感染过结核分枝杆菌，在体内留下了愈合后的痕迹或钙化点，通常不再具有传染性，也不再处于活动期。这种状况可能是由于过去的结核病史，经过治疗或者自愈后形成的。症状可能不明显，有些人可能会有轻微的咳嗽、咳痰等。', '在生活方面，建议保持良好的生活习惯，包括戒烟限酒，保证充足的休息和适量运动，增强身体免疫力。如果出现持续性的咳嗽、咳痰、发热等症状加重时，应考虑到呼吸内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-325b-e410-705b10ff70b5', '左肾小结石', '左肾小结石', '左肾小结石是指在左侧肾脏内形成的较小的结石。肾脏是人体的重要排泄器官，位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液。肾结石是由尿液中的某些物质（如钙、草酸、尿酸等）过量沉积而形成的固体结晶。小结石通常直径小于5毫米，可能不会引起明显症状，但有时会引起腰痛、腹痛或血尿等症状。', '建议多饮水，每天至少喝2000毫升水，保持尿量充足，有助于小结石排出。注意饮食均衡，减少高盐、高蛋白和高嘌呤食物的摄入。避免长时间久坐，适当增加运动量。如果出现剧烈疼痛、血尿或其他不适症状，应及时就医，建议前往泌尿外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-49f5-84d6-c8a4e6d6290d', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-6b49-2c4d-a56a77b834bd', '心电轴左偏', '心电轴左偏', '心电轴左偏是指心电图上QRS波群的主波方向向左侧偏移。心脏位于胸腔中部偏左，主要功能是泵血，通过心肌的收缩和舒张将血液输送到全身。心电轴左偏可能与多种因素有关，如心脏结构异常、心肌缺血、高血压、左室肥厚等。常见症状包括胸闷、心悸、气短等，但部分患者可能无明显症状。', '建议保持健康的生活方式，避免过度劳累，减少高盐、高脂饮食，适量运动。如果出现胸闷、心悸、气短等症状，应及时就医，建议前往心血管内科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-966e-6e7f-f2c5394b97da', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-b961-bf9a-d7fd19898c97', '肝颗粒增粗', '肝颗粒增粗', '肝颗粒增粗是指在肝脏的超声检查中，发现肝脏内部的回声变得粗糙、不均匀，呈现出颗粒状的表现。肝脏是人体最大的内脏器官，位于右上腹部，主要功能包括解毒、代谢、储存营养物质、合成蛋白质和胆汁等。肝颗粒增粗可能是由于多种原因引起的，如长期饮酒、脂肪肝、慢性肝炎、肝纤维化等。这些因素会导致肝脏细胞受损，进而影响肝脏的正常结构和功能。常见的症状可能包括乏力、食欲不振、右上腹不适等，但早期可能没有明显症状。', '建议您保持健康的生活方式，避免饮酒，减少高脂肪、高糖食物的摄入，增加蔬菜水果的摄取，适量运动，控制体重。如果伴有明显的不适症状，或有长期饮酒、肝病家族史等情况，建议您前往医院的消化内科或肝病科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-ece4-c04b-48a177ddf0b3', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-7853-faf1-801e-a877beb5dd01', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-a7ca-cba2-5ece-11ab49dfca81', '中性粒细胞数 偏低', '中性粒细胞数 偏低', '中性粒细胞是白细胞的一种，主要负责人体的免疫防御功能，尤其是对抗细菌和真菌感染。中性粒细胞在骨髓中生成，通过血液循环到达感染部位，吞噬并消灭病原体。中性粒细胞数偏低（中性粒细胞减少症）可能由多种原因引起，如病毒感染、某些药物、自身免疫性疾病、骨髓疾病等。症状可能包括反复感染、发热、口腔溃疡等。', '建议保持良好的个人卫生，避免接触感染源，均衡饮食，增强免疫力。如果出现反复感染或发热等症状，建议及时就医，咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173693-a7ca-e51f-0fe6-0c3ae79c0a68', '左肾囊肿', '左肾囊肿', '左肾囊肿是指在左侧肾脏内形成的液体充满的囊状结构。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。肾囊肿通常是良性的，多数情况下不会引起症状，但在某些情况下可能会增大或感染，导致腰痛、血尿等症状。囊肿的成因可能与遗传因素、年龄增长、慢性肾脏疾病等有关。', '建议保持健康的生活方式，多饮水，避免过度劳累和摄入高盐食物。如果囊肿较大或有不适症状，建议咨询泌尿科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c90-3533-a69b-8389925077b9', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c90-8aa4-3b40-bd0007dc3013', '全血粘度50偏低', '全血粘度50偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞比容、血浆粘度和红细胞聚集性等因素决定。全血粘度偏低可能意味着血液过于稀释，这可能是由于水分摄入过多、贫血、营养不良等原因引起的。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力，导致组织供氧不足。', '建议增加蛋白质和铁质的摄入，多吃富含铁的食物如红肉、绿叶蔬菜等，保持适当的水分摄入，避免过量饮水。如果症状持续或伴有其他不适，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-1b50-bcce-bfc0d25ea8de', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-5f4d-0cb2-c2090b97750c', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-5ffb-5602-4e4dfe8ff303', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-b0ba-4aaf-351fce366b76', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏中的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即可诊断为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高脂血症、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动量、控制体重、避免饮酒。建议减少高糖、高脂肪食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-decb-05fd-5f15009dbf50', '窦性心动过缓', '窦性心动过缓', '窦性心动过缓是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的电信号频率低于正常范围，导致心跳速率减慢。正常成年人的心率通常在60-100次/分钟，而窦性心动过缓的心率通常低于60次/分钟。窦性心动过缓可以由多种原因引起，包括生理因素（如运动员）、药物影响、甲状腺功能减退、电解质紊乱等。症状可能包括疲劳、头晕、胸闷、晕厥等，但有些人可能没有任何症状。', '建议保持健康的生活方式，避免过度劳累和精神压力。如果出现明显不适，如频繁头晕、胸闷或晕厥等症状，应及时就医，并咨询心血管内科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-e8e1-7b8c-90715d0e86ea', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-f2a8-995b-615509d46f4d', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a3-9c91-feb5-2ca9-eac1aae1412d', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-077e-c123-7d66b5681811', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-1467-b6d1-024fde3c808f', '淋巴细胞数 偏高', '淋巴细胞数 偏高', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能，参与体液免疫和细胞免疫。淋巴细胞主要在骨髓、胸腺、脾脏、淋巴结等免疫器官中生成和成熟。当身体受到病毒、细菌等病原体感染时，淋巴细胞数量会增加，以帮助抵抗感染。此外，某些自身免疫性疾病、慢性炎症、某些药物使用等也可能导致淋巴细胞数偏高。', '建议保持良好的生活习惯，注意休息，避免过度劳累，保持饮食均衡，多喝水，适量运动。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询血液科或内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-4d10-917d-06ea0b992ebc', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-5b50-96e6-15b999e58106', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-9020-04c1-c2d1f78c592b', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-92cb-734c-06bf17e8cc9f', '红细胞分布宽度(SD)偏低', '红细胞分布宽度(SD)偏低', '红细胞分布宽度（RDW）是血液检查中的一个重要指标，用于评估红细胞体积的变异程度。红细胞的主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞分布宽度偏低意味着红细胞的大小较为一致，这通常不是一种疾病的表现，但可能与某些健康状况有关，如铁缺乏性贫血、慢性疾病等。', '建议保持良好的饮食习惯，增加富含铁质的食物摄入，如红肉、绿叶蔬菜、豆类等。如果伴有其他不适症状，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-9792-8774-231cf6727382', '窦性心律不齐', '窦性心律不齐', '窦性心律不齐是指心脏的窦房结发出的冲动频率和节律出现不规则的情况。窦房结位于右心房上部，是心脏的自然起搏器，负责控制心跳的节奏。窦性心律不齐通常表现为心跳时快时慢，但大多数情况下并不严重。这种状况在年轻人和运动员中较为常见，可能与情绪波动、压力、疲劳等因素有关。', '保持良好的生活习惯，避免过度劳累和精神紧张。保证充足的睡眠，适量运动，避免摄入过多的咖啡因和酒精。如果出现胸闷、心悸、晕厥等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-afbc-7c45-2dd1673c6eaf', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞是一种白细胞，主要存在于骨髓和血液中。它们在免疫反应中起重要作用，尤其是在过敏反应和寄生虫感染中。嗜碱性粒细胞含有组胺和其他化学物质，这些物质可以引起炎症反应。嗜碱性粒细胞数偏高可能与多种因素有关，如过敏、慢性炎症、某些感染（尤其是寄生虫感染）、骨髓增生性疾病等。', '建议注意饮食健康，避免接触已知的过敏原。保持良好的生活习惯，如规律作息、适量运动。如果出现持续的不适症状，如皮肤瘙痒、呼吸困难等，建议及时就医，可前往血液科或过敏科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-e286-dbb4-092d4e556d86', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-e448-1f8e-3eb4f26b1589', '谷草转氨酶偏高', '谷草转氨酶偏高', '谷草转氨酶（AST）是一种存在于多种组织中的酶，主要分布在心脏、肝脏、骨骼肌和肾脏等器官中。在正常情况下，血液中的谷草转氨酶水平较低。当这些器官受损时，尤其是肝脏受损时，谷草转氨酶会释放到血液中，导致血清中的谷草转氨酶水平升高。常见的原因包括肝炎、肝硬化、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，避免饮酒和高脂食物，保持适量运动。如果谷草转氨酶持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询消化内科或肝胆外科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-7406-ec43-cd42-1a560d88f3b8', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-e83d-17b9-1c17-3cc6ea6b2e72', '红细胞分布宽度(SD)偏低', '红细胞分布宽度(SD)偏低', '红细胞分布宽度（RDW）是血液检查中的一个重要指标，用于评估红细胞体积的变异程度。红细胞的主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞分布宽度偏低意味着红细胞的大小较为一致，这通常不是一种疾病的表现，但可能与某些健康状况有关，如铁缺乏性贫血、慢性疾病等。', '建议保持良好的饮食习惯，增加富含铁质的食物摄入，如红肉、绿叶蔬菜、豆类等。如果伴有其他不适症状，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-e83d-a629-229b-3e5148f39fd6', '肝内钙化灶', '肝内钙化灶', '肝内钙化灶是指在肝脏内部出现的钙盐沉积，通常是在影像学检查（如B超、CT）中发现的。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质和产生胆汁等。肝内钙化灶的形成原因多种多样，常见的有慢性炎症、感染（如肝吸虫病）、肿瘤退变或血管病变等。大多数肝内钙化灶是无症状的，通常在体检时偶然发现。', '肝内钙化灶多数情况下不需要特殊处理，但建议保持健康的生活方式，避免饮酒和高脂饮食，定期进行体检。如果出现腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-e83d-bbb7-aa4c-0c0ce413bc55', '左心室高电压', '左心室高电压', '左心室高电压是指在心电图上，左心室的电压超过正常范围。心脏位于胸腔中部偏左，主要负责将血液泵送到全身。左心室是心脏四个腔室之一，负责将富含氧气的血液泵送到全身。左心室高电压可能与高血压、心脏肥大、心肌病等有关，也可能出现在运动员或身体健壮的人群中。症状可能不明显，但有时会出现胸闷、气短等症状。', '建议保持健康的生活方式，如适量运动、均衡饮食、避免吸烟和过量饮酒。如果出现胸闷、气短等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-e83d-c55b-ff3e-2d71aaa17d12', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-e83d-efac-974e-c413eaa438e9', '窦性心律不齐', '窦性心律不齐', '窦性心律不齐是指心脏的窦房结发出的冲动频率和节律出现不规则的情况。窦房结位于右心房上部，是心脏的自然起搏器，负责控制心跳的节奏。窦性心律不齐通常表现为心跳时快时慢，但大多数情况下并不严重。这种状况在年轻人和运动员中较为常见，可能与情绪波动、压力、疲劳等因素有关。', '保持良好的生活习惯，避免过度劳累和精神紧张。保证充足的睡眠，适量运动，避免摄入过多的咖啡因和酒精。如果出现胸闷、心悸、晕厥等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a7-e83d-f614-5e56-bfe5ddd2d021', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-2b2f-e149-4f1aee4a0b2f', '幼稚粒细胞百分比偏高', '幼稚粒细胞百分比偏高', '幼稚粒细胞是骨髓中的一种未完全成熟的白细胞。骨髓是人体内产生血细胞的主要器官，位于骨骼内部。幼稚粒细胞在骨髓中成熟后会进入血液循环，成为成熟的中性粒细胞，参与免疫反应，帮助抵抗感染。幼稚粒细胞百分比偏高可能提示骨髓功能亢进或某些血液系统疾病，如急性白血病、慢性髓系白血病等。此外，感染、炎症、应激状态等也可能导致幼稚粒细胞比例升高。', '建议您注意休息，避免过度劳累，保持良好的生活习惯，均衡饮食，适量运动。如果出现发热、乏力、体重下降、出血倾向等症状，应及时就医，并前往血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-55ca-a077-6c56a003431d', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞是一种白细胞，主要存在于骨髓和血液中。它们在免疫反应中起重要作用，尤其是在过敏反应和寄生虫感染中。嗜碱性粒细胞含有组胺和其他化学物质，这些物质可以引起炎症反应。嗜碱性粒细胞数偏高可能与多种因素有关，如过敏、慢性炎症、某些感染（尤其是寄生虫感染）、骨髓增生性疾病等。', '建议注意饮食健康，避免接触已知的过敏原。保持良好的生活习惯，如规律作息、适量运动。如果出现持续的不适症状，如皮肤瘙痒、呼吸困难等，建议及时就医，可前往血液科或过敏科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-7e65-bb47-7c99f2601b4d', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-82bb-7ccd-8519def3382d', '肝管结石', '肝管结石', '肝管结石是指在肝脏内的胆管中形成的固体结晶物质，通常由胆固醇、胆红素或钙盐组成。肝脏是人体最大的内脏器官，位于右上腹部，主要功能包括解毒、代谢、储存能量和产生胆汁。胆汁通过肝管输送到胆囊或直接进入小肠，帮助消化脂肪。肝管结石的形成可能与胆汁成分异常、胆道感染、胆道梗阻等因素有关。常见的症状包括右上腹疼痛、黄疸、发热等，严重时可能导致胆管炎或肝功能损害。', '建议您保持健康的饮食习惯，避免高脂、高糖食物，多吃蔬菜水果，保持适量运动，控制体重。如果出现右上腹疼痛、黄疸、发热等症状，应及时就医，建议前往肝胆外科或消化内科进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-8ba8-b398-6a0876d169a2', '全血粘度50偏低', '全血粘度50偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞比容、血浆粘度和红细胞聚集性等因素决定。全血粘度偏低可能意味着血液过于稀释，这可能是由于水分摄入过多、贫血、营养不良等原因引起的。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力，导致组织供氧不足。', '建议增加蛋白质和铁质的摄入，多吃富含铁的食物如红肉、绿叶蔬菜等，保持适当的水分摄入，避免过量饮水。如果症状持续或伴有其他不适，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-9904-e86e-898e4e05c9ac', '碳14呼气试验：117，偏高,该指标异常，参考值：0-50', '碳14呼气试验：117，偏高,该指标异常，参考值：0-50', '碳14呼气试验主要用于检测幽门螺杆菌感染。幽门螺杆菌是一种能够在胃部酸性环境中生存的细菌，它位于胃黏膜层中。这种细菌可以破坏胃和十二指肠的保护层，导致胃炎、胃溃疡甚至增加胃癌的风险。当检测值为117，远高于正常参考值0-50时，提示可能存在幽门螺杆菌感染。', '建议您调整饮食习惯，避免食用过于辛辣、油腻的食物，减少对胃部的刺激。同时保持良好的生活习惯，如规律作息，减轻压力等。如果出现胃痛、反酸、嗳气等症状，建议前往消化内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-bede-8bda-b9e1de7eab1b', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-d35e-0138-884a58649084', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a8-e2ea-d9b4-35b2-8ee00c81d31e', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51ea-8f1a-0f97-0f9bd3d3c58e', '全血低切相对指数偏高', '全血低切相对指数偏高', '全血低切相对指数是血液流变学的一个指标，主要反映血液在低剪切率下的流动特性。该指数偏高可能提示血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51ea-da07-5c1d-7095f56a80fb', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51eb-01aa-6aaf-351659a26d0b', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51eb-1620-2f48-6c4902c03509', '全血低切还原粘度偏高', '全血低切还原粘度偏高', '全血低切还原粘度是指在低剪切率下血液的黏稠度。血液黏稠度主要受红细胞比容、血浆蛋白含量等因素影响。正常情况下，血液黏稠度有助于维持正常的血液循环和氧气输送。当全血低切还原粘度偏高时，可能提示血液过于黏稠，这会影响血液循环，增加心血管系统的负担，可能导致血流缓慢、组织供氧不足等问题。常见原因包括脱水、红细胞增多、高脂血症等。', '建议多饮水，保持充足的水分摄入，避免长时间站立或久坐不动。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果伴有其他不适症状，如头晕、乏力等，建议及时就医，咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51eb-30db-7cdc-13a3ce4df937', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51eb-327d-cccc-2d267b4def79', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51eb-645f-e68f-b9fb5e8ad04c', '右肾囊肿', '右肾囊肿', '右肾囊肿是指在右侧肾脏内形成的液体充满的囊状结构。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。肾囊肿可以是单个或多个，大多数情况下是良性的，但有时也可能引起不适或其他并发症。肾囊肿的具体原因尚不完全清楚，但可能与遗传因素、年龄增长和某些疾病有关。常见的症状包括腰痛、腹部不适等，但许多小囊肿可能无明显症状。', '建议保持健康的生活方式，多喝水，避免过度劳累和剧烈运动。定期监测血压，保持正常体重。如果囊肿较大或有症状，建议咨询泌尿科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51eb-6f19-bc8a-9834c36d7dd6', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-51eb-b702-19e0-642106659297', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-8ed4-2d7c-339f-0e3d1cf306f9', '46b1c942-d000-48bf-955d-b221f002f949', '肝囊肿', '肝囊肿是一种常见的肝脏良性病变，通常在体检时通过超声波检查发现。肝脏位于人体右上腹部，是人体最大的腺体，主要负责解毒、代谢、储存营养物质等功能。肝囊肿多为先天性，也可因后天因素如炎症、创伤等引起。大多数肝囊肿患者无明显症状，少数人可能会感到右上腹不适或疼痛。', '对于小的肝囊肿（直径小于5厘米），一般不需要特殊治疗，建议定期复查。保持良好的生活习惯，避免过度劳累和饮酒，注意饮食均衡，多吃蔬菜水果，少吃油腻食物。如果出现右上腹痛、恶心呕吐等症状，应及时就医，建议前往消化内科或肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-9fe7-326a-1c67-a95a034e9b67', '血红蛋白偏高', '血红蛋白偏高', '血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏高可能与多种因素有关，包括脱水、吸烟、高原居住、慢性低氧状态（如慢性阻塞性肺疾病）、某些血液疾病（如真性红细胞增多症）等。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议多喝水，保持充足的水分摄入，避免长时间处于缺氧环境，减少或戒烟。如果血红蛋白持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-9fe7-643b-601d-ee7d9bcf1114', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-9fe7-6a27-0105-d261003f2595', '红细胞偏高', '红细胞偏高', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏高通常指的是红细胞计数（RBC）或血红蛋白浓度（Hb）高于正常范围。这种情况可能由多种原因引起，包括生理性因素（如高原居住、剧烈运动等）和病理性因素（如慢性低氧状态、真性红细胞增多症、某些肿瘤等）。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议您注意休息，避免剧烈运动和长时间处于缺氧环境。保持良好的生活习惯，多喝水，适量运动。如果红细胞持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-9fe7-7f5e-4ece-e83db64d8e23', '胆囊多发性息肉', '胆囊多发性息肉', '胆囊多发性息肉是指在胆囊内壁上出现多个息肉样病变。胆囊位于右上腹部，肝脏下方，主要功能是储存和浓缩肝脏分泌的胆汁，帮助消化脂肪。胆囊息肉的病因尚不完全清楚，可能与遗传、慢性炎症、胆固醇代谢异常等因素有关。大多数胆囊息肉是良性的，但少数有恶变的风险。常见的症状包括右上腹不适或疼痛，尤其是在进食油腻食物后。', '建议保持良好的生活习惯，避免高脂饮食，定期进行体检。如果出现右上腹疼痛或其他不适，应及时就医，建议前往消化内科或肝胆外科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-9fe7-b8e3-575b-5ad1fbd17a95', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-f60c-0aaf-e61f-9c0c6740b089', '平均血小板体积偏高', '平均血小板体积偏高', '平均血小板体积（MPV）是指血液中血小板的平均大小。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。MPV偏高可能与骨髓生成血小板的功能增强有关，也可能是某些炎症、感染或应激状态导致的。此外，一些血液疾病如骨髓增生性疾病、慢性粒细胞白血病等也可能引起MPV升高。', '建议保持良好的生活习惯，避免过度劳累和精神压力，注意饮食均衡，多吃富含维生素和矿物质的食物。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-f60c-341d-fde4-81d48c916fea', '淋巴细胞比率偏低', '淋巴细胞比率偏低', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能，参与体液免疫和细胞免疫。淋巴细胞比率偏低可能意味着免疫系统功能减弱，可能的原因包括病毒感染、某些药物的影响、自身免疫性疾病等。症状可能不明显，但长期的免疫功能低下可能会增加感染的风险。', '建议保持良好的生活习惯，如规律作息、均衡饮食、适量运动，避免过度劳累。如果出现反复感染或其他不适症状，建议及时就医，咨询血液科或免疫科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-f60c-550e-b9f0-6e41e820802d', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-f60c-9f66-70bf-87151ae50b99', '全血粘度50偏低', '全血粘度50偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞比容、血浆粘度和红细胞聚集性等因素决定。全血粘度偏低可能意味着血液过于稀释，这可能是由于水分摄入过多、贫血、营养不良等原因引起的。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力，导致组织供氧不足。', '建议增加蛋白质和铁质的摄入，多吃富含铁的食物如红肉、绿叶蔬菜等，保持适当的水分摄入，避免过量饮水。如果症状持续或伴有其他不适，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-f60c-b84c-fbe9-c44aa0894327', '血小板分布宽度 偏高', '血小板分布宽度 偏高', '血小板分布宽度（PDW）是血液检查中的一个重要指标，用于评估血小板体积的变异程度。正常情况下，血小板的体积相对均匀，但当PDW值偏高时，说明血小板的大小不一，存在较大的变异。血小板的主要功能是在止血和凝血过程中发挥作用，帮助伤口愈合。血小板分布宽度偏高可能与多种因素有关，如骨髓疾病、炎症反应、感染、某些药物的使用等。常见的症状包括出血倾向、瘀斑、鼻衄等。', '建议您注意饮食均衡，避免摄入过多的刺激性食物，保持良好的生活习惯，避免过度劳累。如果出现明显的出血倾向或其他不适症状，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736a9-f60c-f951-7222-fd7960eaa095', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-1e18-d494-0322-cb03f741e3a0', '730c0f42-773f-4db8-95df-d87ccf4ab0df', '严重快速性心律失常', '严重快速性心律失常是指心脏的节律异常加快，超出正常范围，可能由多种因素引起，包括但不限于心脏疾病、电解质紊乱、药物副作用或身体应激状态。这种状况可能导致心跳过速，患者可能会感到心悸、胸闷、头晕甚至晕厥。', '鉴于严重快速性心律失常的潜在危险性，建议立即就医，由心血管专科医生进行详细评估和治疗。在等待医疗救助时，尝试保持平静，避免剧烈运动或情绪激动。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-1e18-df2d-8c3f-423ce9587e3b', 'b851a60a-acc9-4ef6-bd82-fb03e6dd9333', '肝囊肿', '肝囊肿是一种常见的肝脏良性病变，通常在体检时通过超声波检查发现。肝脏位于人体右上腹部，是人体最大的腺体，主要负责解毒、代谢、储存营养物质等功能。肝囊肿多为先天性，也可因后天因素如炎症、创伤等引起。大多数肝囊肿患者无明显症状，少数人可能会感到右上腹不适或疼痛。', '对于小的肝囊肿（直径小于5厘米），一般不需要特殊治疗，建议定期复查。保持良好的生活习惯，避免过度劳累和饮酒，注意饮食均衡，多吃蔬菜水果，少吃油腻食物。如果出现右上腹痛、恶心呕吐等症状，应及时就医，建议前往消化内科或肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-28da-247a-ce4d30bb5a8b', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-47ba-a0a8-b4c40591af45', '血红蛋白偏高', '血红蛋白偏高', '血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏高可能与多种因素有关，包括脱水、吸烟、高原居住、慢性低氧状态（如慢性阻塞性肺疾病）、某些血液疾病（如真性红细胞增多症）等。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议多喝水，保持充足的水分摄入，避免长时间处于缺氧环境，减少或戒烟。如果血红蛋白持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-672a-4a03-717968158ffa', '红细胞偏高', '红细胞偏高', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏高通常指的是红细胞计数（RBC）或血红蛋白浓度（Hb）高于正常范围。这种情况可能由多种原因引起，包括生理性因素（如高原居住、剧烈运动等）和病理性因素（如慢性低氧状态、真性红细胞增多症、某些肿瘤等）。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议您注意休息，避免剧烈运动和长时间处于缺氧环境。保持良好的生活习惯，多喝水，适量运动。如果红细胞持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-72a6-d276-8c88610f47a9', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-aefd-d10d-11a81f66b04b', '尿素氮偏高', '尿素氮偏高', '尿素氮是血液中的代谢废物，主要由肝脏产生，通过肾脏排出体外。尿素氮偏高可能表明肾脏功能受损或蛋白质摄入过多。肾脏位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液。尿素氮偏高的常见原因包括肾功能不全、脱水、高蛋白饮食、某些药物的影响等。症状可能包括疲劳、恶心、食欲不振、水肿等。', '建议您注意饮食，减少高蛋白食物的摄入，多喝水，保持充足的水分摄入。如果尿素氮持续偏高或伴有其他不适症状，建议您咨询肾内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-d99f-9b00-20ea5e3f5255', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-e1db-d676-2ff3913bc7ee', '谷草转氨酶偏高', '谷草转氨酶偏高', '谷草转氨酶（AST）是一种存在于多种组织中的酶，主要分布在心脏、肝脏、骨骼肌和肾脏等器官中。在正常情况下，血液中的谷草转氨酶水平较低。当这些器官受损时，尤其是肝脏受损时，谷草转氨酶会释放到血液中，导致血清中的谷草转氨酶水平升高。常见的原因包括肝炎、肝硬化、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，避免饮酒和高脂食物，保持适量运动。如果谷草转氨酶持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询消化内科或肝胆外科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81d9-fedc-4a7b-e8117c402c23', '碱性磷酸酶偏高', '碱性磷酸酶偏高', '碱性磷酸酶（ALP）是一种存在于人体多个组织中的酶，主要在肝脏、骨骼、肠道和肾脏中发现。它在肝脏中参与胆汁的生成和排泄，在骨骼中参与骨质的形成和矿化。碱性磷酸酶偏高可能提示肝脏或骨骼疾病，如肝炎、肝硬化、胆道阻塞、骨肿瘤等。此外，儿童和青少年在生长发育期，碱性磷酸酶水平也会自然升高。', '建议保持良好的生活习惯，避免饮酒和吸烟，减少油腻食物的摄入。如果伴有其他不适症状，如黄疸、腹痛、骨痛等，请及时就医，建议前往消化内科或骨科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81da-0e66-9a94-bd963619f6bd', '电轴轻度右偏', '电轴轻度右偏', '电轴轻度右偏是指心电图上心脏电活动的主要方向向右侧偏移。正常情况下，心脏的电轴位于-30°到+90°之间。电轴轻度右偏通常在+90°到+120°之间。这种情况可能与多种因素有关，如体型、肺部疾病、先天性心脏病等。电轴轻度右偏本身不一定代表有严重的心脏问题，但需要进一步评估以排除潜在的健康问题。', '建议保持健康的生活方式，包括适量运动、均衡饮食、避免吸烟和过量饮酒。如果伴有胸痛、心悸、呼吸困难等症状，或有心脏病家族史，建议及时就医，咨询心血管内科医生进行进一步检查和评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81da-4b24-291c-63ff4e66818f', '肌酐偏高', '肌酐偏高', '肌酐是肌肉代谢的产物，主要通过肾脏排出体外。肌酐水平升高通常提示肾功能可能存在问题。肾脏位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液排出体外。肌酐偏高的原因可能包括肾小球滤过率下降、脱水、高蛋白饮食、剧烈运动等。症状可能不明显，但长期肾功能不全可能导致疲劳、水肿、高血压等症状。', '建议您注意饮食，减少高蛋白食物的摄入，多喝水，避免剧烈运动。如果肌酐持续偏高或伴有其他不适症状，建议您前往医院肾内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-81da-5f58-9c8e-9d288e603efd', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-2fcc-573c-cb69ade1ccd5', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-461f-7254-0b8108ecd479', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-4bb7-9533-1fa2cdd3f9be', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-5d33-4900-245320dc043e', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-89d1-8ace-aa8fd52c8ef1', '全血粘度50偏低', '全血粘度50偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞比容、血浆粘度和红细胞聚集性等因素决定。全血粘度偏低可能意味着血液过于稀释，这可能是由于水分摄入过多、贫血、营养不良等原因引起的。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力，导致组织供氧不足。', '建议增加蛋白质和铁质的摄入，多吃富含铁的食物如红肉、绿叶蔬菜等，保持适当的水分摄入，避免过量饮水。如果症状持续或伴有其他不适，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-b5d8-d19a-0731d39b5e83', '碳14呼气试验：209，偏高,该指标异常，参考值：0-50', '碳14呼气试验：209，偏高,该指标异常，参考值：0-50', '碳14呼气试验主要用于检测幽门螺杆菌感染。幽门螺杆菌是一种能够在胃部强酸环境下生存的细菌，它寄生在胃黏膜上，可引起胃炎、消化性溃疡等疾病。胃位于上腹部，是人体重要的消化器官，负责食物的储存和初步消化。当幽门螺杆菌感染时，可能会出现胃痛、腹胀、恶心、呕吐等症状。', '建议您注意饮食卫生，避免食用不洁食物和饮用未消毒的水；保持良好的生活习惯，戒烟限酒；如果症状明显或持续存在，如长期胃痛、腹胀等，建议前往消化内科进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-cfaf-08f8-8655b9c83a6b', '红细胞压积偏低', '红细胞压积偏低', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常成年男性的红细胞压积范围约为40%~50%，女性约为37%~47%。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏低可能的原因包括贫血、慢性疾病、营养不良（如铁缺乏）、失血、骨髓功能障碍等。常见的症状包括疲劳、乏力、头晕、心慌、面色苍白等。', '建议您注意饮食均衡，增加富含铁质的食物摄入，如红肉、绿叶蔬菜、豆类等。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736aa-f479-d15c-1d9d-41b835536dbb', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-621a-3720-03fbd67fd145', '全血低切相对指数偏高', '全血低切相对指数偏高', '全血低切相对指数是血液流变学的一个指标，主要反映血液在低剪切率下的流动特性。该指数偏高可能提示血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-72ea-6a6d-e2088aba9d67', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-82c6-5aa3-1964e8812f14', '碳14呼气试验：112，偏高,该指标异常，参考值：0-50', '碳14呼气试验：112，偏高,该指标异常，参考值：0-50', '碳14呼气试验主要用于检测幽门螺旋杆菌感染。幽门螺旋杆菌是一种能够在胃部生存的细菌，它能破坏胃黏膜，影响胃的功能，导致胃酸分泌异常。这种细菌位于胃和十二指肠内，其感染可能会引起胃炎、胃溃疡等疾病。当碳14呼气试验值为112，远高于正常参考值0-50时，提示可能存在幽门螺旋杆菌感染。', '建议您调整饮食习惯，避免食用过于辛辣、油腻的食物，减少对胃部的刺激。同时注意规律作息，减轻压力。如果出现胃痛、反酸、嗳气等症状，建议前往消化内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-8332-1679-26a5e5f12b61', '全血粘度150偏高', '全血粘度150偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能导致血液循环不畅，增加心脑血管疾病的风险。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-84f1-de68-6f38cd12b48e', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-8c1a-b0a0-f0176ca7d695', '前列腺增大', '前列腺增大', '前列腺是男性特有的一个腺体，位于膀胱下方，环绕着尿道。它的主要功能是分泌液体，这种液体是精液的一部分，有助于精子的存活和运动。前列腺增大的原因通常与年龄增长有关，随着男性年龄的增长，前列腺可能会逐渐增大。症状可能包括尿频、夜尿增多、排尿困难等。', '建议您保持良好的生活习惯，如避免饮酒和辛辣食物，因为这些可能会刺激前列腺，导致症状加重。同时，适量饮水，不要憋尿，保持规律的生活作息。如果出现严重的排尿困难或疼痛等症状时，建议前往泌尿外科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-8ff5-a040-e508960a1808', '平均血红蛋白量偏高', '平均血红蛋白量偏高', '平均血红蛋白量（MeanCorpuscularHemoglobin,MCH）是指每个红细胞内平均含有的血红蛋白量。血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官。MCH偏高可能意味着红细胞内的血红蛋白含量增加，这可能是由于某些疾病或生理状态引起的。常见的原因包括缺铁性贫血恢复期、慢性疾病导致的贫血、遗传性球形红细胞增多症等。症状可能包括疲劳、头晕、心悸等。', '建议您注意饮食均衡，多吃富含铁质的食物，如红肉、绿叶蔬菜等。保持良好的生活习惯，避免过度劳累。如果MCH持续偏高或伴有其他不适症状，建议您咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-9877-a348-eee151e55395', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-b9aa-3895-5b3f371627fb', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-c809-8ebe-4b38d39b0480', '左心室高电压', '左心室高电压', '左心室高电压是指在心电图上，左心室的电压超过正常范围。心脏位于胸腔中部偏左，主要负责将血液泵送到全身。左心室是心脏四个腔室之一，负责将富含氧气的血液泵送到全身。左心室高电压可能与高血压、心脏肥大、心肌病等有关，也可能出现在运动员或身体健壮的人群中。症状可能不明显，但有时会出现胸闷、气短等症状。', '建议保持健康的生活方式，如适量运动、均衡饮食、避免吸烟和过量饮酒。如果出现胸闷、气短等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-f254-ec26-e3feed4b1b01', '癌胚抗原偏高', '癌胚抗原偏高', '癌胚抗原（CEA）是一种糖蛋白，通常在胎儿发育过程中由肠道、肝脏和胰腺产生。出生后，正常情况下血液中的CEA水平很低。CEA水平升高可能与多种癌症有关，尤其是结直肠癌、肺癌、乳腺癌等。此外，某些非恶性疾病如吸烟、炎症性肠病、肝病等也可能导致CEA水平升高。CEA主要用于监测癌症治疗效果和复发，而不是作为诊断工具。', '建议您保持健康的生活方式，避免吸烟和饮酒，均衡饮食，适量运动。如果您的CEA水平持续升高或有其他不适症状，建议您咨询肿瘤科医生进行进一步评估和检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-7111-f683-625c-a8eec72ac373', '全血低切还原粘度偏高', '全血低切还原粘度偏高', '全血低切还原粘度是指在低剪切率下血液的黏稠度。血液黏稠度主要受红细胞比容、血浆蛋白含量等因素影响。正常情况下，血液黏稠度有助于维持正常的血液循环和氧气输送。当全血低切还原粘度偏高时，可能提示血液过于黏稠，这会影响血液循环，增加心血管系统的负担，可能导致血流缓慢、组织供氧不足等问题。常见原因包括脱水、红细胞增多、高脂血症等。', '建议多饮水，保持充足的水分摄入，避免长时间站立或久坐不动。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果伴有其他不适症状，如头晕、乏力等，建议及时就医，咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-bd3a-b278-23da-68b2281a58d2', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-bd3a-c072-da62-9dc7972d1654', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ab-bd3a-c6d8-2251-1c4ae0b99009', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-01a8-5c12-dac8-8dc61235225e', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-01a9-2b10-fd24-7d75d3a158bb', '窦性心律过缓伴不齐', '窦性心律过缓伴不齐', '窦性心律过缓伴不齐是指心脏的窦房结发出的电信号频率低于正常范围（通常成人静息心率在60-100次/分钟），并且心跳节律不规则。窦房结是心脏的自然起搏器，位于右心房的上部，负责控制心脏的节律和速率。窦性心律过缓可能与多种因素有关，如长期运动、甲状腺功能减退、电解质紊乱、某些药物的影响等。症状可能包括乏力、头晕、胸闷、呼吸困难等，但有些人可能没有明显症状。如果心率过低，可能会影响心脏泵血功能，导致身体各器官供血不足。', '建议保持规律的生活作息，避免过度劳累和精神紧张。适当进行有氧运动，如散步、慢跑等，但不要过度运动。注意饮食均衡，避免摄入过多咖啡因或酒精。如果有明显的不适症状，如头晕、乏力、胸闷等，建议及时就医，可前往心血管内科进一步检查和评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-01a9-788c-51ac-75afd08b7ddb', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-01a9-87b1-7efb-e05143a18ae1', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-01a9-8a09-e3f0-12132043b600', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-5032-18c8-defa-fea4e134b359', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-5032-52d6-bdbe-224c95c3d1cb', '红细胞压积偏低', '红细胞压积偏低', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常成年男性的红细胞压积范围约为40%~50%，女性约为37%~47%。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏低可能的原因包括贫血、慢性疾病、营养不良（如铁缺乏）、失血、骨髓功能障碍等。常见的症状包括疲劳、乏力、头晕、心慌、面色苍白等。', '建议您注意饮食均衡，增加富含铁质的食物摄入，如红肉、绿叶蔬菜、豆类等。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-5032-54d2-6f46-4454f7593e23', '窦性心动过速', '窦性心动过速', '窦性心动过速是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的心跳频率超过正常范围，通常成人静息状态下心率超过100次/分钟。窦房结负责调节心脏的节律和速率，当其受到某些刺激时，可能会导致心跳加速。常见原因包括运动、情绪激动、发热、贫血、甲状腺功能亢进等。症状可能包括心悸、胸闷、气短等。', '建议保持良好的生活习惯，避免过度劳累和精神紧张，适量运动，保证充足的睡眠。如果出现持续的心悸、胸闷等症状，建议及时就医，可前往心血管内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-5032-620e-e5b4-e0aa91d8a8a3', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-5032-83f8-2741-c4e793a1dc49', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-5032-aa7e-1f68-37a9c2714b5c', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-5032-fca5-279f-dece937ba932', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-b41b-0785-a13a-90a3132dee56', '左心室高电压', '左心室高电压', '左心室高电压是指在心电图上，左心室的电压超过正常范围。心脏位于胸腔中部偏左，主要负责将血液泵送到全身。左心室是心脏四个腔室之一，负责将富含氧气的血液泵送到全身。左心室高电压可能与高血压、心脏肥大、心肌病等有关，也可能出现在运动员或身体健壮的人群中。症状可能不明显，但有时会出现胸闷、气短等症状。', '建议保持健康的生活方式，如适量运动、均衡饮食、避免吸烟和过量饮酒。如果出现胸闷、气短等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-b41b-1c40-d9be-522014a3aec7', '总胆汁酸偏高', '总胆汁酸偏高', '总胆汁酸是肝脏分泌的一种重要物质，主要在肝脏中合成，通过胆管进入小肠，帮助消化和吸收脂肪。总胆汁酸偏高可能提示肝脏功能受损或胆道系统存在障碍。常见原因包括肝炎、肝硬化、胆道阻塞等。症状可能包括黄疸、腹痛、恶心、食欲不振等。', '建议保持良好的生活习惯，避免饮酒和高脂饮食，注意休息，避免过度劳累。如果出现黄疸、腹痛等症状，应及时就医，建议前往肝胆外科或消化内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-b41b-29e4-c5de-d8d1fd45f82e', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-b41b-423a-bdf3-62a703c34a07', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-b41b-6645-db3c-ff85768bf813', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-b41b-7fb4-f746-f5bbdc70d2f3', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ac-b41b-a41b-f10c-07589c5115ef', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-05aa-d250-8f2e23ebfe66', '幼稚粒细胞百分比偏高', '幼稚粒细胞百分比偏高', '幼稚粒细胞是骨髓中的一种未完全成熟的白细胞。骨髓是人体内产生血细胞的主要器官，位于骨骼内部。幼稚粒细胞在骨髓中成熟后会进入血液循环，成为成熟的中性粒细胞，参与免疫反应，帮助抵抗感染。幼稚粒细胞百分比偏高可能提示骨髓功能亢进或某些血液系统疾病，如急性白血病、慢性髓系白血病等。此外，感染、炎症、应激状态等也可能导致幼稚粒细胞比例升高。', '建议您注意休息，避免过度劳累，保持良好的生活习惯，均衡饮食，适量运动。如果出现发热、乏力、体重下降、出血倾向等症状，应及时就医，并前往血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-0faa-d449-a5d4dd9b962d', '中性粒细胞数 偏高', '中性粒细胞数 偏高', '中性粒细胞是白细胞的一种，主要负责人体的免疫防御功能，特别是对抗细菌和真菌感染。中性粒细胞在骨髓中生成，通过血液循环到达感染部位，吞噬并消灭病原体。中性粒细胞数偏高通常表明身体正在应对某种炎症或感染，也可能与某些疾病如骨髓增生性疾病、应激反应、吸烟等有关。', '建议保持良好的生活习惯，注意饮食均衡，避免过度劳累，多喝水，保持充足的睡眠。如果伴有发热、咳嗽、咽痛等症状，建议及时就医，咨询内科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-1255-56ad-b04c22099863', '红细胞压积偏高', '红细胞压积偏高', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常情况下，男性红细胞压积的参考范围为40%-50%，女性为37%-47%。红细胞压积偏高可能与多种因素有关，如脱水、高原反应、慢性低氧状态、肺部疾病、心脏疾病、某些血液疾病（如真性红细胞增多症）等。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏高可能导致血液黏稠度增加，影响血液循环，进而引起头晕、乏力、心悸等症状。', '建议您保持充足的水分摄入，避免长时间处于缺水状态。同时，注意休息，避免剧烈运动和过度劳累。如果伴有其他不适症状，如头晕、乏力、心悸等，建议及时就医，可前往内科或血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-49a7-130c-2b6092661b58', '白细胞偏高', '白细胞偏高', '白细胞是人体免疫系统的重要组成部分，主要负责抵抗感染和清除体内的病原体。白细胞偏高通常意味着身体正在对某种感染或炎症作出反应。白细胞主要在骨髓中生成，通过血液分布到全身各处。常见的引起白细胞偏高的原因包括细菌感染、病毒感染、炎症性疾病、过敏反应、应激状态、某些药物的使用等。症状可能包括发热、乏力、疼痛等，但有时也可能没有明显症状。', '建议注意个人卫生，避免接触感染源，保持良好的生活习惯，如规律作息、均衡饮食、适量运动。如果伴有发热、乏力等症状，或白细胞持续偏高，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-6685-d820-6a9f73b37833', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-6a70-241d-df2109686c3c', '红细胞偏高', '红细胞偏高', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏高通常指的是红细胞计数（RBC）或血红蛋白浓度（Hb）高于正常范围。这种情况可能由多种原因引起，包括生理性因素（如高原居住、剧烈运动等）和病理性因素（如慢性低氧状态、真性红细胞增多症、某些肿瘤等）。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议您注意休息，避免剧烈运动和长时间处于缺氧环境。保持良好的生活习惯，多喝水，适量运动。如果红细胞持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-ac3a-ccbf-a1d1b889717b', '幼稚粒细胞绝对值偏高', '幼稚粒细胞绝对值偏高', '幼稚粒细胞是骨髓中的一种未完全成熟的白细胞，主要在骨髓中生成。骨髓位于人体的长骨和扁骨内部，负责生产各种血细胞。幼稚粒细胞绝对值偏高通常意味着骨髓中的白细胞生成过程出现异常，可能是由于感染、炎症、骨髓增生性疾病（如慢性髓性白血病）或其他血液系统疾病引起的。症状可能包括发热、疲劳、体重下降、易感染等。', '建议您注意休息，保持良好的生活习惯，避免过度劳累。如果出现发热、疲劳、体重下降等症状，建议及时就医，并咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-b190-ad23-91c3182801ee', '淋巴细胞比率偏低', '淋巴细胞比率偏低', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能，参与体液免疫和细胞免疫。淋巴细胞比率偏低可能意味着免疫系统功能减弱，可能的原因包括病毒感染、某些药物的影响、自身免疫性疾病等。症状可能不明显，但长期的免疫功能低下可能会增加感染的风险。', '建议保持良好的生活习惯，如规律作息、均衡饮食、适量运动，避免过度劳累。如果出现反复感染或其他不适症状，建议及时就医，咨询血液科或免疫科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-b5ad-f13b-69dde1bff472', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞是一种白细胞，主要存在于骨髓和血液中。它们在免疫反应中起重要作用，尤其是在过敏反应和寄生虫感染中。嗜碱性粒细胞含有组胺和其他化学物质，这些物质可以引起炎症反应。嗜碱性粒细胞数偏高可能与多种因素有关，如过敏、慢性炎症、某些感染（尤其是寄生虫感染）、骨髓增生性疾病等。', '建议注意饮食健康，避免接触已知的过敏原。保持良好的生活习惯，如规律作息、适量运动。如果出现持续的不适症状，如皮肤瘙痒、呼吸困难等，建议及时就医，可前往血液科或过敏科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-bf36-27ac-54cbe767219f', '胆囊壁局限性增厚毛糙', '胆囊壁局限性增厚毛糙', '胆囊是位于右上腹部肝脏下方的小器官，主要功能是储存和浓缩由肝脏分泌的胆汁，并在进食时将胆汁释放到小肠中帮助消化脂肪。胆囊壁局限性增厚毛糙可能是由于慢性炎症、结石刺激等原因引起。常见症状可能包括右上腹不适或疼痛，尤其是在进食油腻食物后。', '建议您保持健康的饮食习惯，避免高脂、高胆固醇的食物，多吃蔬菜水果，适量运动。如果出现持续性的右上腹痛或者黄疸等症状，请及时就医肝胆外科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-1f4e-d034-ed73-3d7aaa52a109', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948c-5526-e0d6-d67db5312a53', '全血低切相对指数偏高', '全血低切相对指数偏高', '全血低切相对指数是血液流变学的一个指标，主要反映血液在低剪切率下的流动特性。该指数偏高可能提示血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948c-57ce-dad1-4936a1fe4338', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948c-6d3a-1a53-8f1bec1fc56d', '中性粒细胞数 偏低', '中性粒细胞数 偏低', '中性粒细胞是白细胞的一种，主要负责人体的免疫防御功能，尤其是对抗细菌和真菌感染。中性粒细胞在骨髓中生成，通过血液循环到达感染部位，吞噬并消灭病原体。中性粒细胞数偏低（中性粒细胞减少症）可能由多种原因引起，如病毒感染、某些药物、自身免疫性疾病、骨髓疾病等。症状可能包括反复感染、发热、口腔溃疡等。', '建议保持良好的个人卫生，避免接触感染源，均衡饮食，增强免疫力。如果出现反复感染或发热等症状，建议及时就医，咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948c-e31e-2975-6525478d5973', '白细胞偏低', '白细胞偏低', '白细胞是人体免疫系统的重要组成部分，主要负责抵抗感染和清除体内的病原体。白细胞偏低（也称为白细胞减少症）可能由多种原因引起，包括病毒感染、细菌感染、自身免疫性疾病、药物副作用、骨髓疾病等。常见的症状包括易感染、发热、疲劳等。白细胞的主要类型有中性粒细胞、淋巴细胞、单核细胞、嗜酸性粒细胞和嗜碱性粒细胞，每种类型的白细胞在免疫反应中扮演不同的角色。', '建议保持良好的生活习惯，注意个人卫生，避免接触感染源。如果出现反复感染、发热等症状，应及时就医，建议前往血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-29a3-44f4-705d2e58f01e', '全血粘度50偏高', '全血粘度50偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持血液循环的稳定。当全血粘度偏高时，可能意味着血液过于浓稠，这会增加心脏负担，导致血液循环不畅，从而可能引发心脑血管疾病。常见原因包括脱水、高脂血症、糖尿病、吸烟等。', '建议多喝水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果伴有其他症状或持续偏高，建议咨询心血管内科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-2a6e-8a0e-1a7df0d678d1', '全血低切还原粘度偏高', '全血低切还原粘度偏高', '全血低切还原粘度是指在低剪切率下血液的黏稠度。血液黏稠度主要受红细胞比容、血浆蛋白含量等因素影响。正常情况下，血液黏稠度有助于维持正常的血液循环和氧气输送。当全血低切还原粘度偏高时，可能提示血液过于黏稠，这会影响血液循环，增加心血管系统的负担，可能导致血流缓慢、组织供氧不足等问题。常见原因包括脱水、红细胞增多、高脂血症等。', '建议多饮水，保持充足的水分摄入，避免长时间站立或久坐不动。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果伴有其他不适症状，如头晕、乏力等，建议及时就医，咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-3176-903b-53c4cf510c7e', '全血粘度150偏高', '全血粘度150偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能导致血液循环不畅，增加心脑血管疾病的风险。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-340b-5582-6c37a64517e3', '全血粘度200偏高', '全血粘度200偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持血液循环的稳定。当全血粘度偏高时，可能意味着血液过于浓稠，增加了心血管系统的负担，可能导致血液循环不畅，增加心脑血管疾病的风险。常见原因包括脱水、红细胞增多、血脂异常等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂、高糖食物的摄入。如果伴有其他不适症状或有心血管疾病家族史，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-4e51-5174-ca5d203e7789', '碳14呼气试验：78，偏高,该指标异常，参考值：0-50', '碳14呼气试验：78，偏高,该指标异常，参考值：0-50', '碳14呼气试验是检测幽门螺杆菌感染的一种常用方法。幽门螺杆菌是一种能够在胃部生存的细菌，它会破坏胃黏膜的保护层，导致胃酸直接接触胃壁，从而引发胃炎、消化性溃疡等疾病。幽门螺杆菌感染还与胃癌的发生有一定关联。胃位于上腹部，主要功能是储存和初步消化食物。当碳14呼气试验结果超过50时，提示可能存在幽门螺杆菌感染。', '建议您注意饮食卫生，避免食用不洁食物和饮水，减少辛辣、油腻、刺激性食物的摄入，保持规律的作息时间。如果出现胃痛、胃胀、反酸、恶心等症状，建议及时到消化内科就诊，进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-7838-8676-01985f318b89', '左肾囊肿', '左肾囊肿', '左肾囊肿是指在左侧肾脏内形成的液体充满的囊状结构。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。肾囊肿通常是良性的，多数情况下不会引起症状，但在某些情况下可能会增大或感染，导致腰痛、血尿等症状。囊肿的成因可能与遗传因素、年龄增长、慢性肾脏疾病等有关。', '建议保持健康的生活方式，多饮水，避免过度劳累和摄入高盐食物。如果囊肿较大或有不适症状，建议咨询泌尿科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-799b-2612-75f997932062', '肝内钙化灶', '肝内钙化灶', '肝内钙化灶是指在肝脏内部出现的钙盐沉积，通常是在影像学检查（如B超、CT）中发现的。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质和产生胆汁等。肝内钙化灶的形成原因多种多样，常见的有慢性炎症、感染（如肝吸虫病）、肿瘤退变或血管病变等。大多数肝内钙化灶是无症状的，通常在体检时偶然发现。', '肝内钙化灶多数情况下不需要特殊处理，但建议保持健康的生活方式，避免饮酒和高脂饮食，定期进行体检。如果出现腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-b134-bdfb-51a08545e6c5', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-b838-3bcf-efa6698c2a47', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ad-948d-d96f-9df9-ece35146fd1b', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-2d19-19db-227d-870b3c251ce7', '自定义-1735779123041', '、收缩压：154，偏高,该指标异常，参考值：90-140', '收缩压指的是心脏收缩时血液对动脉血管壁产生的压力。正常情况下，这个数值应该在90-140mmHg之间。当收缩压达到154mmHg时，就被认为是偏高的状态。血压偏高可能与遗传、饮食习惯（如过量摄入盐分）、精神压力、缺乏运动等因素有关。长期高血压会对心脏、大脑、肾脏等重要器官造成损害。', '建议您调整生活方式，比如减少食盐的摄入量，增加蔬菜水果的摄取；保持规律的体育锻炼，如散步、慢跑等；控制体重，避免过度肥胖；保证充足的睡眠和良好的心态。如果您的收缩压持续高于140mmHg，并且伴有头痛、头晕等症状，建议您去心内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-2d1a-2a11-ffd9-51b6e15aba32', '胆囊结石', '胆囊结石', '胆囊结石是指在胆囊内形成的固体结晶，主要由胆固醇、胆色素和钙盐组成。胆囊位于肝脏下方，主要功能是储存和浓缩肝脏分泌的胆汁。当胆汁中的胆固醇或胆色素过多，或者胆囊排空不畅时，容易形成结石。胆囊结石的症状可能包括右上腹疼痛、恶心、呕吐等，严重时可能导致胆囊炎或胆管阻塞。', '建议保持规律饮食，避免高脂、高胆固醇食物，多喝水，适量运动。如果出现剧烈腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-2207-2f4b-f26c9542a408', '全血低切还原粘度偏高', '全血低切还原粘度偏高', '全血低切还原粘度是指在低剪切率下血液的黏稠度。血液黏稠度主要受红细胞比容、血浆蛋白含量等因素影响。正常情况下，血液黏稠度有助于维持正常的血液循环和氧气输送。当全血低切还原粘度偏高时，可能提示血液过于黏稠，这会影响血液循环，增加心血管系统的负担，可能导致血流缓慢、组织供氧不足等问题。常见原因包括脱水、红细胞增多、高脂血症等。', '建议多饮水，保持充足的水分摄入，避免长时间站立或久坐不动。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果伴有其他不适症状，如头晕、乏力等，建议及时就医，咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-2b26-896b-1b28a6d54efc', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏中的脂肪含量不超过5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动量、控制体重、避免饮酒和高脂食物。定期监测血糖、血脂等指标。如有必要，请咨询内分泌科或消化内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-4d00-1c7e-54e011aec5cc', '全血低切相对指数偏高', '全血低切相对指数偏高', '全血低切相对指数是血液流变学的一个指标，主要反映血液在低剪切率下的流动特性。该指数偏高可能提示血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-55e4-44df-82bbdfeadd28', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-9c51-07e8-11619c45849e', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-a099-201f-6909d862078a', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-aed6-17bd-70c74976c718', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-cdf2-444f-58dad68d9683', '胆囊壁毛糙', '胆囊壁毛糙', '胆囊壁毛糙是指胆囊内壁表面不光滑，出现粗糙或颗粒状改变。胆囊位于右上腹部，肝脏下方，主要功能是储存和浓缩肝脏分泌的胆汁。当食物进入小肠时，胆囊会收缩将胆汁排入小肠，帮助消化脂肪。胆囊壁毛糙可能是由于慢性炎症、胆囊结石、胆囊息肉等原因引起。常见症状包括右上腹不适、疼痛、消化不良等。', '建议保持良好的饮食习惯，避免高脂、高胆固醇的食物，多吃蔬菜水果，保持规律的生活作息。如果出现右上腹疼痛、消化不良等症状，建议及时就医，可前往消化内科或肝胆外科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-7c18-e755-dcc8-ff936da9d849', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-c2ea-12f4-5a64-615afb737744', '血小板偏高', '血小板偏高', '血小板是血液中的重要成分之一，主要负责止血和促进伤口愈合。血小板由骨髓中的巨核细胞产生，正常情况下，血小板的数量在100,000到300,000/μL之间。当血小板数量超过这个范围时，称为血小板增多症。血小板增多可能与多种因素有关，包括炎症、感染、缺铁性贫血、脾功能减退、某些肿瘤、骨髓增生性疾病等。血小板增多可能导致血栓形成的风险增加，表现为头痛、头晕、胸痛、肢体麻木等症状。', '建议您注意饮食均衡，避免摄入过多的高脂肪和高糖食物，多喝水，保持适当的运动。如果血小板持续偏高或伴有其他不适症状，建议您及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-c2ea-4d8e-73d0-c5f182c0cf18', '窦性心律', '窦性心律', '窦性心律是指心脏的起搏点位于窦房结，窦房结是心脏的自然起搏器，位于右心房的上部，负责产生和传导电信号，使心脏有规律地跳动。窦性心律是正常的心脏节律，表明心脏的电活动正常，心脏能够有效地泵血。窦性心律通常表现为心电图上的P波规律出现。', '窦性心律是正常的心脏节律，无需特别担心或采取额外措施。保持健康的生活方式，如适量运动、均衡饮食、充足睡眠和避免过度压力，有助于维持心脏健康。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-c2ea-5ac2-d96e-112b24b36d05', '肢体导联低电压', '肢体导联低电压', '肢体导联低电压是指在心电图检查中，肢体导联（如I、II、III、aVL、aVR、aVF）的QRS波群振幅较低，通常定义为肢导联QRS波群振幅小于0.5mV。这种情况可能与心脏本身的问题有关，也可能受到其他因素的影响。心脏是人体的重要器官，位于胸腔中部偏左，主要功能是通过收缩和舒张将血液泵送到全身各个部位，维持血液循环。肢体导联低电压的原因可能包括:心脏肥大、心包积液、肺气肿、肥胖、胸腔积液等。此外，某些药物或电解质紊乱也可能导致肢体导联低电压。症状方面，肢体导联低电压本身通常不会引起明显的症状，但如果伴随其他心脏问题，可能会出现心悸、胸闷、呼吸困难等症状。', '建议您保持健康的生活方式，避免过度劳累，保持适当的体重，戒烟限酒，保持良好的心态。如果伴有其他不适症状，如心悸、胸闷、呼吸困难等，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736ae-c2ea-e75e-d6b9-a4a3a60e839f', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-042b-aa70-05767d41bae2', '右侧锁骨下动脉粥样斑块形成', '右侧锁骨下动脉粥样斑块形成', '锁骨下动脉是人体颈部的一条重要血管，它负责向手臂供血。当这条动脉内壁出现脂质沉积、纤维组织增生等变化时，就会形成粥样斑块。这些斑块会使血管变窄，影响正常的血液流动，可能导致肢体缺血，表现为患侧手臂无力、发凉等症状。', '在日常生活中，要保持健康的饮食习惯，减少高脂肪食物的摄入，多吃蔬菜水果；适量运动，控制体重；戒烟限酒。如果出现手臂无力、发凉加重等情况，建议去心血管内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-2809-601b-71eecfb610d5', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-73ff-eb65-f2272037a790', '肌酐偏高', '肌酐偏高', '肌酐是肌肉代谢的产物，主要通过肾脏排出体外。肌酐水平升高通常提示肾功能可能存在问题。肾脏位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液排出体外。肌酐偏高的原因可能包括肾小球滤过率下降、脱水、高蛋白饮食、剧烈运动等。症状可能不明显，但长期肾功能不全可能导致疲劳、水肿、高血压等症状。', '建议您注意饮食，减少高蛋白食物的摄入，多喝水，避免剧烈运动。如果肌酐持续偏高或伴有其他不适症状，建议您前往医院肾内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-a224-5ae0-3340f4e973d3', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-a31a-3e44-57fb3acf2d54', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-c70d-f826-b32a7093035d', '双侧颈动脉粥样斑块形成并右侧颈内动脉狭窄', '双侧颈动脉粥样斑块形成并右侧颈内动脉狭窄', '颈动脉是位于颈部两侧的大血管，负责将富含氧气的血液从心脏输送到大脑。颈动脉粥样斑块形成是指在颈动脉壁上积累了脂肪、胆固醇等物质，导致血管壁变厚和硬化。当这些斑块增大时，可能会引起血管狭窄，就像您现在的情况，右侧颈内动脉已经出现狭窄。这会影响大脑的正常供血，可能导致头晕、视力模糊等症状，严重时甚至可能引发中风。', '建议您保持健康的生活方式，包括戒烟限酒、控制体重、增加体育活动、减少高脂食物摄入等。如果出现突然的头痛加剧、言语不清、肢体无力或麻木等现象，应立即前往神经内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-e1b3-8bec-f0d74da69546', '餐后一小时糖偏高', '餐后一小时糖偏高', '餐后一小时血糖是指进食后一小时测量的血糖水平。正常情况下，餐后一小时血糖应在7.8mmol/L以下。餐后一小时血糖偏高可能提示胰岛素分泌不足或胰岛素抵抗，这可能是糖尿病前期的表现。长期高血糖会增加心血管疾病、肾病、视网膜病变等并发症的风险。', '建议您注意饮食控制，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的摄入量。同时，保持适量的运动，如每天散步30分钟。如果餐后一小时血糖持续偏高，建议您咨询内分泌科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-f4f4-847a-2a7a4e43ea25', '糖化血红蛋白偏高', '糖化血红蛋白偏高', '糖化血红蛋白（HbA1c）是血液中红细胞内的葡萄糖与血红蛋白结合的产物，可以反映过去2-3个月内血糖的平均水平。正常范围一般在4%到6%之间。糖化血红蛋白偏高通常提示血糖控制不佳，可能与糖尿病或糖尿病前期有关。长期高血糖会增加心血管疾病、肾病、视网膜病变等并发症的风险。', '建议您注意饮食，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持适量的运动，每周至少150分钟的中等强度有氧运动。同时，保持良好的生活习惯，避免吸烟和过量饮酒。如果糖化血红蛋白持续偏高，建议咨询内分泌科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-7bdb-f50a-1d92-94045c874097', '双侧内中膜增厚', '双侧内中膜增厚', '双侧内中膜增厚通常指的是颈动脉内中膜的增厚。颈动脉位于颈部两侧，负责将富含氧气的血液从心脏输送到大脑。内中膜是颈动脉壁的一部分，其主要功能是维持血管的正常结构和弹性。当内中膜增厚时，可能是由于长期高血压、高血脂或吸烟等因素导致血管壁受损，进而引起脂质沉积在血管壁上形成斑块，使内中膜变厚。症状可能不明显，但在严重情况下可能会出现头晕、视力模糊等脑供血不足的表现。', '建议您改善生活方式，包括戒烟限酒、控制体重、增加体育锻炼、保持健康的饮食习惯（如减少饱和脂肪酸和胆固醇的摄入）。如果您的血压或血脂水平异常，请及时关注并调整。若发现有头晕、视力模糊等症状加重的情况，建议您去神经内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-bce5-f2ab-bd0e-b7645f2e01b2', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-bce6-384a-c76b-bcea03c9da08', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736af-bce6-99af-eee3-5cc73809c90a', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-09ce-1ffd-51ca-e1a1ef3ae864', '中性粒细胞比率 偏低', '中性粒细胞比率 偏低', '中性粒细胞是白细胞的一种，主要负责吞噬和消灭细菌、病毒等病原体，保护身体免受感染。中性粒细胞比率偏低可能意味着免疫系统功能减弱，容易发生感染。中性粒细胞比率偏低的原因可能包括病毒感染、某些药物的影响、骨髓功能障碍、自身免疫性疾病等。', '建议保持良好的生活习惯，注意个人卫生，避免接触感染源。如果出现发热、乏力、反复感染等症状，应及时就医，建议前往血液科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-09ce-73d3-e8c0-5c991a878398', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-09ce-d541-c857-0ff91ddea3c4', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-09ce-dff5-8091-e7f83416cf93', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-54b5-0f9e-13ec-0ae071a436b6', '平均血红蛋白浓度偏低', '平均血红蛋白浓度偏低', '平均血红蛋白浓度（MeanCorpuscularHemoglobinConcentration,MCHC）是指每个红细胞内血红蛋白的平均浓度。血红蛋白是红细胞中的一种蛋白质，负责携带氧气从肺部输送到全身各个组织和器官。MCHC偏低可能意味着红细胞内的血红蛋白含量不足，这可能是由于缺铁、慢性疾病、营养不良等原因引起的。常见的症状包括疲劳、乏力、面色苍白等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等。同时，保持均衡饮食，多吃新鲜蔬菜和水果，补充维生素C有助于铁的吸收。如果症状持续或加重，建议前往医院血液科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-54b5-3dff-9f0e-03906001a11b', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-54b5-5134-ec4c-aeb2ad325a67', '平均血红蛋白量偏低', '平均血红蛋白量偏低', '平均血红蛋白量（MeanCorpuscularHemoglobin,MCH）是指每个红细胞内平均含有的血红蛋白量。血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官。MCH偏低可能意味着红细胞内的血红蛋白含量不足，这可能是由于铁缺乏、慢性疾病、营养不良等原因引起的。常见的症状包括疲劳、乏力、面色苍白等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等。同时，保持均衡饮食，多吃新鲜蔬菜和水果，补充维生素C有助于铁的吸收。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-54b5-65c9-67b6-5bb4772359c7', '红细胞压积偏低', '红细胞压积偏低', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常成年男性的红细胞压积范围约为40%~50%，女性约为37%~47%。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏低可能的原因包括贫血、慢性疾病、营养不良（如铁缺乏）、失血、骨髓功能障碍等。常见的症状包括疲劳、乏力、头晕、心慌、面色苍白等。', '建议您注意饮食均衡，增加富含铁质的食物摄入，如红肉、绿叶蔬菜、豆类等。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b0-54b5-edf6-c868-a1fa3ae6e547', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-44d1-32ad-9a69-c769ace3f38f', '肝内钙化灶', '肝内钙化灶', '肝内钙化灶是指在肝脏内部出现的钙盐沉积，通常是在影像学检查（如B超、CT）中发现的。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质和产生胆汁等。肝内钙化灶的形成原因多种多样，常见的有慢性炎症、感染（如肝吸虫病）、肿瘤退变或血管病变等。大多数肝内钙化灶是无症状的，通常在体检时偶然发现。', '肝内钙化灶多数情况下不需要特殊处理，但建议保持健康的生活方式，避免饮酒和高脂饮食，定期进行体检。如果出现腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-44d1-4bd0-d778-dabacf6d28fb', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-44d1-c209-0624-ecad268ff57f', '自定义-1735779310056', '舒张压：59，偏低,该指标异常，参考值：60-90 2、收缩压：148，偏高,该指标异常，参考值：90-140', '血压是指血液在血管内流动时对血管壁产生的压力。心脏像一个泵一样，通过收缩和舒张来推动血液循环。当心脏收缩时，会产生较高的压力，这时的血压称为收缩压；当心脏舒张时，血压降至最低点，这时的压力称为舒张压。您的舒张压为59mmHg，低于正常范围，可能的原因包括血容量不足、心脏功能不全等。而收缩压148mmHg则高于正常值，可能是由于动脉硬化、情绪紧张等因素引起。', '建议您保持规律的生活作息，避免过度劳累和精神紧张。饮食上要均衡营养，减少盐分摄入，多吃蔬菜水果。如果出现头晕、心悸等症状，请及时就医，并优先考虑心血管内科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-44d1-dd44-2b72-9e3ca4f1e00c', '红细胞压积偏低', '红细胞压积偏低', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常成年男性的红细胞压积范围约为40%~50%，女性约为37%~47%。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏低可能的原因包括贫血、慢性疾病、营养不良（如铁缺乏）、失血、骨髓功能障碍等。常见的症状包括疲劳、乏力、头晕、心慌、面色苍白等。', '建议您注意饮食均衡，增加富含铁质的食物摄入，如红肉、绿叶蔬菜、豆类等。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-44d1-e041-ee9b-d90ce834bd6d', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-44d1-f706-0b87-c7a2e318487b', '前列腺钙化灶', '前列腺钙化灶', '前列腺钙化灶是指在前列腺组织中出现的钙盐沉积，通常是在前列腺的腺体或导管内形成的。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子存活和移动。前列腺钙化灶的形成可能与前列腺炎症、感染、年龄增长等因素有关。大多数前列腺钙化灶是无症状的，但在某些情况下，可能会引起尿频、尿急、排尿困难等症状。', '建议保持良好的生活习惯，多饮水，避免长时间久坐，定期进行前列腺健康检查。如果出现尿频、尿急、排尿困难等症状，应及时就医，建议前往泌尿外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56a-5f80-dfc0-8bed2f2e1494', '全血低切还原粘度偏高', '全血低切还原粘度偏高', '全血低切还原粘度是指在低剪切率下血液的黏稠度。血液黏稠度主要受红细胞比容、血浆蛋白含量等因素影响。正常情况下，血液黏稠度有助于维持正常的血液循环和氧气输送。当全血低切还原粘度偏高时，可能提示血液过于黏稠，这会影响血液循环，增加心血管系统的负担，可能导致血流缓慢、组织供氧不足等问题。常见原因包括脱水、红细胞增多、高脂血症等。', '建议多饮水，保持充足的水分摄入，避免长时间站立或久坐不动。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果伴有其他不适症状，如头晕、乏力等，建议及时就医，咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56a-6b74-d959-bb31de37073c', '全血低切相对指数偏高', '全血低切相对指数偏高', '全血低切相对指数是血液流变学的一个指标，主要反映血液在低剪切率下的流动特性。该指数偏高可能提示血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56a-8c15-63c1-c8a58c8c1fb7', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56b-18e8-f6b1-76ee80b91cd7', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56b-2448-785e-3c6f7f3f687d', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56b-6263-8750-1b0d22c91400', '肝管结石', '肝管结石', '肝管结石是指在肝脏内的胆管中形成的固体结晶物质，通常由胆固醇、胆红素或钙盐组成。肝脏是人体最大的内脏器官，位于右上腹部，主要功能包括解毒、代谢、储存能量和产生胆汁。胆汁通过肝管输送到胆囊或直接进入小肠，帮助消化脂肪。肝管结石的形成可能与胆汁成分异常、胆道感染、胆道梗阻等因素有关。常见的症状包括右上腹疼痛、黄疸、发热等，严重时可能导致胆管炎或肝功能损害。', '建议您保持健康的饮食习惯，避免高脂、高糖食物，多吃蔬菜水果，保持适量运动，控制体重。如果出现右上腹疼痛、黄疸、发热等症状，应及时就医，建议前往肝胆外科或消化内科进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56b-776e-4184-d0094655f9de', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56b-8d75-e92a-6b591012b2ed', '碳14呼气试验：60，偏高,该指标异常，参考值：0-50', '碳14呼气试验：60，偏高,该指标异常，参考值：0-50', '碳14呼气试验主要用于检测幽门螺杆菌感染。幽门螺杆菌是一种能够在胃部强酸环境下生存的细菌，它寄生于人体胃黏膜上皮细胞表面。这种细菌可以破坏胃黏膜屏障，导致胃炎、胃溃疡等疾病。当碳14呼气试验值为60，高于正常参考值0-50时，提示可能存在幽门螺杆菌感染。', '在日常生活中，要注意饮食卫生，避免食用不洁食物和饮用生水；尽量实行分餐制，减少交叉感染的机会；保持良好的生活习惯，规律作息，适当运动以增强身体免疫力。如果出现胃痛、反酸、嗳气等症状，建议到消化内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-a56b-cba9-cd6d-2eab76c236eb', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-ec10-1602-8510-333b4654072a', '2　右肺点状钙化灶', '2　右肺点状钙化灶', '右肺点状钙化灶指的是在右肺部发现的小范围的钙沉积现象。肺位于胸腔内，左右各一，是人体进行气体交换的重要器官，主要负责氧气的吸入和二氧化碳的排出。钙化灶通常是由于以前的炎症、感染或损伤后愈合过程中形成的瘢痕组织中矿物质沉积所致。大多数情况下，这种钙化灶是良性的，不会引起症状，也不需要特别治疗。', '保持健康的生活方式，包括戒烟限酒、均衡饮食、适量运动等。如果之前有肺部疾病史或者长期吸烟史，建议关注自身呼吸状况，如出现持续咳嗽、咳血、呼吸困难等症状时，应考虑到呼吸科做进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-ec10-b8c6-9745-6e66fcfb0943', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-ec10-cdcb-d775-992bac0e7ed7', '1右肺微结节，Lung-RADS　2类，建议年度复查。', '1右肺微结节，Lung-RADS　2类，建议年度复查。', '右肺微结节指的是在右肺部发现的小范围异常影像。肺是人体重要的呼吸器官，位于胸腔内，负责氧气和二氧化碳的交换，以维持身体正常的新陈代谢。Lung-RADS2类表示这个结节为良性可能性大，通常由炎症、感染或旧病灶引起。症状可能不明显，有时可能会出现轻微咳嗽。', '保持健康的生活方式，包括戒烟限酒、均衡饮食、适量运动。避免接触有害气体和粉尘。如果出现持续性咳嗽、咳血等症状，建议前往呼吸科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736b1-ec10-fbf6-d243-ccf5c5aa5f3e', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d69-397e-1eae-4281e9a8554d', '自定义-1735779943763', '舒张压：50，偏低,该指标异常，参考值：60-90', '舒张压指的是心脏在舒张期时血液对动脉血管壁的压力。正常成年人的舒张压范围是60-90毫米汞柱。舒张压偏低可能会影响全身血液循环，特别是影响到脑部、心脏等重要器官的供血。常见症状包括头晕、乏力、心悸等。低血压的原因可能是体质性低血压、营养不良、脱水、内分泌失调等。', '建议您平时多注意休息，避免长时间站立或突然站起；增加盐分和水分摄入量，但如果有其他疾病如高血压、心脏病等需遵医嘱调整饮食；适当进行体育锻炼以增强体质。如果出现严重头晕、晕厥等症状，建议前往心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-065f-e132-fa421a76695a', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-0a9b-5a49-7d98c62a3f14', '中性粒细胞数 偏低', '中性粒细胞数 偏低', '中性粒细胞是白细胞的一种，主要负责人体的免疫防御功能，尤其是对抗细菌和真菌感染。中性粒细胞在骨髓中生成，通过血液循环到达感染部位，吞噬并消灭病原体。中性粒细胞数偏低（中性粒细胞减少症）可能由多种原因引起，如病毒感染、某些药物、自身免疫性疾病、骨髓疾病等。症状可能包括反复感染、发热、口腔溃疡等。', '建议保持良好的个人卫生，避免接触感染源，均衡饮食，增强免疫力。如果出现反复感染或发热等症状，建议及时就医，咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-1421-c3f9-5a94a9c47616', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-3a8b-4cec-f487b90ae025', '血清促卵泡刺激素测定偏高', '血清促卵泡刺激素测定偏高', '血清促卵泡刺激素（FSH）是由脑垂体分泌的一种重要激素，主要作用于生殖系统。在女性中，它影响卵巢的功能，促进卵泡的发育和成熟；在男性中，则对睾丸产生精子的过程有重要作用。FSH水平升高可能与多种因素有关，如年龄增长、卵巢功能衰退、多囊卵巢综合症等。症状方面，女性可能会出现月经不调、不孕等问题，而男性则可能出现性欲减退、精子数量减少等情况。', '建议您保持良好的生活习惯，包括规律作息、均衡饮食、适量运动等。如果您的月经周期出现明显异常或者有生育需求但遇到困难时，请及时到妇科或男科进行进一步咨询。请注意，这里仅提供体检后的初步建议，具体诊断需要结合临床。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-3b9f-c7d5-0e4a196dee32', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-b5a7-4a8d-dcb374e97c23', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-b606-47f3-c1f3a789f3c8', '白细胞偏低', '白细胞偏低', '白细胞是人体免疫系统的重要组成部分，主要负责抵抗感染和清除体内的病原体。白细胞偏低（也称为白细胞减少症）可能由多种原因引起，包括病毒感染、细菌感染、自身免疫性疾病、药物副作用、骨髓疾病等。常见的症状包括易感染、发热、疲劳等。白细胞的主要类型有中性粒细胞、淋巴细胞、单核细胞、嗜酸性粒细胞和嗜碱性粒细胞，每种类型的白细胞在免疫反应中扮演不同的角色。', '建议保持良好的生活习惯，注意个人卫生，避免接触感染源。如果出现反复感染、发热等症状，应及时就医，建议前往血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bb-0d6a-c27c-e48b-566afdd56545', '血清促黄体生成素测定偏高', '血清促黄体生成素测定偏高', '血清促黄体生成素（LH）是由脑下垂体分泌的一种激素，主要作用于生殖系统。它位于大脑底部，在人体内分泌调节中起着关键作用。LH的升高可能与多种因素有关，如卵巢功能早衰、多囊卵巢综合症等。男性则可能与睾丸功能障碍相关。症状方面，女性可能会出现月经不调、不孕等问题；男性可能出现性欲减退、精子数量减少等情况。', '建议保持良好的生活习惯，包括规律作息、健康饮食和适度运动。如果存在月经不调或生育问题，可以考虑到妇科或男科进一步咨询，但前提是这些症状已经影响到您的生活质量。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bc-a1d9-b022-57b3-91ab5bbb926f', 'e5c3f670-d265-43cb-8bec-77d05a9a5b22', '胆囊息肉', '胆囊息肉是指在胆囊壁上生长的良性肿瘤。胆囊位于右上腹部，肝脏下方，主要功能是储存和浓缩由肝脏产生的胆汁，以帮助消化脂肪。胆囊息肉多数为胆固醇性息肉，少数可能是炎症性或腺瘤性息肉。大多数胆囊息肉患者没有明显症状，部分患者可能会出现右上腹不适、疼痛等症状。胆囊息肉的病因尚不完全清楚，可能与遗传因素、高脂饮食、肥胖等有关。', '建议保持健康的生活方式，避免高脂肪和高胆固醇的食物摄入，控制体重，定期进行体检。如果出现右上腹部疼痛或其他不适症状，请及时就医，并咨询消化内科或肝胆外科医生的意见。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bc-e9e4-104e-1647-a491f14c3e00', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bc-e9e4-2bd8-192c-df5f01d177ce', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bc-e9e4-41ae-9ed2-a1c13b75fd72', '卡松粘度偏低', '卡松粘度偏低', '卡松粘度是指血液在特定条件下的流动性质。血液是人体内重要的运输介质，负责输送氧气、营养物质和代谢废物。血液粘度受多种因素影响，包括红细胞数量、血浆蛋白含量等。卡松粘度偏低可能意味着血液过于稀薄，这可能是由于水分摄入过多、贫血、低蛋白血症等原因引起的。症状可能包括疲劳、头晕、心悸等。', '建议增加蛋白质的摄入，保持适当的水分摄入，避免过度饮水。如果症状持续或加重，建议前往医院内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bc-e9e4-4dfa-9d20-f56cab86ea80', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736bc-e9e4-5d2a-1bb3-ff1d45402752', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-0827-647a-163662088e26', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-0cd5-d068-6a758c607a13', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-0d6e-60bb-1b2256a112b3', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-1368-a306-932cba23a6a6', '全血粘度150偏高', '全血粘度150偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能导致血液循环不畅，增加心脑血管疾病的风险。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-275d-f191-28f1c4a34c47', '单核细胞比率偏高', '单核细胞比率偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是在免疫系统中起重要作用，可以吞噬和清除体内的病原体和异物。单核细胞比率偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。此外，长期压力、疲劳、吸烟等也可能导致单核细胞比率升高。', '建议保持良好的生活习惯，注意休息，避免过度劳累和压力。多饮水，保持饮食均衡，多吃新鲜蔬菜和水果。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询血液科或内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-3546-78e0-9ede9f02d146', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-48c8-1ab0-647c07154b72', '前列腺钙化', '前列腺钙化', '前列腺钙化是指前列腺组织内出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子在女性体内存活和移动。前列腺钙化通常与前列腺炎症、前列腺增生等疾病有关，但大多数情况下是无症状的，不需要特殊治疗。少数情况下，前列腺钙化可能会引起尿频、尿急、尿痛等症状。', '建议保持良好的生活习惯，多饮水，避免久坐，定期进行前列腺健康检查。如果有尿频、尿急、尿痛等症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-5569-fb37-d4bb9d630cc4', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-5f43-11e3-8c6dc75cef3d', '全血低切相对指数偏高', '全血低切相对指数偏高', '全血低切相对指数是血液流变学的一个指标，主要反映血液在低剪切率下的流动特性。该指数偏高可能提示血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-8cbd-531a-fe03eec580d8', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-abc7-2ab0-4f0236b2a568', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-ae2d-9b9b-a54794d7add1', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-c205-1b15-19624d3b5ade', '全血粘度200偏高', '全血粘度200偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持血液循环的稳定。当全血粘度偏高时，可能意味着血液过于浓稠，增加了心血管系统的负担，可能导致血液循环不畅，增加心脑血管疾病的风险。常见原因包括脱水、红细胞增多、血脂异常等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂、高糖食物的摄入。如果伴有其他不适症状或有心血管疾病家族史，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-c512-6e74-be66f72fad87', '全血低切还原粘度偏高', '全血低切还原粘度偏高', '全血低切还原粘度是指在低剪切率下血液的黏稠度。血液黏稠度主要受红细胞比容、血浆蛋白含量等因素影响。正常情况下，血液黏稠度有助于维持正常的血液循环和氧气输送。当全血低切还原粘度偏高时，可能提示血液过于黏稠，这会影响血液循环，增加心血管系统的负担，可能导致血流缓慢、组织供氧不足等问题。常见原因包括脱水、红细胞增多、高脂血症等。', '建议多饮水，保持充足的水分摄入，避免长时间站立或久坐不动。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果伴有其他不适症状，如头晕、乏力等，建议及时就医，咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-fabd-4403-f13ac838b3d6', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-a0ad-fb9c-5f96-f090d101752b', '红细胞聚集指数偏高', '红细胞聚集指数偏高', '红细胞聚集指数是指血液中红细胞相互聚集的程度。红细胞是人体内负责携带氧气的重要细胞，主要在骨髓中生成，通过血液循环将氧气输送到全身各个组织和器官。红细胞聚集指数偏高可能与多种因素有关，如血液黏稠度增加、血脂异常、脱水、慢性炎症等。这种状况可能导致血液循环不畅，增加心血管疾病的风险。', '建议您多喝水，保持充足的水分摄入，避免长时间久坐，适当进行有氧运动，如散步、慢跑等。同时，注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。如果红细胞聚集指数持续偏高，建议您咨询心血管科或血液科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-cf02-4686-3dcb-33011a04bf2a', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c8-cf02-74a6-e0f5-a6dff506b59d', '窦性心动过缓', '窦性心动过缓', '窦性心动过缓是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的电信号频率低于正常范围，导致心跳速率减慢。正常成年人的心率通常在60-100次/分钟，而窦性心动过缓的心率通常低于60次/分钟。窦性心动过缓可以由多种原因引起，包括生理因素（如运动员）、药物影响、甲状腺功能减退、电解质紊乱等。症状可能包括疲劳、头晕、胸闷、晕厥等，但有些人可能没有任何症状。', '建议保持健康的生活方式，避免过度劳累和精神压力。如果出现明显不适，如频繁头晕、胸闷或晕厥等症状，应及时就医，并咨询心血管内科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c9-7159-0d10-52df-c5f86875aed2', '主动脉壁钙化。', '主动脉壁钙化。', '主动脉是人体内最大的动脉，负责将心脏泵出的富含氧气的血液输送到全身各个部位。主动脉位于胸腔和腹腔内，沿着脊柱前方下行。主动脉壁钙化指的是主动脉血管壁上出现了钙沉积的现象，这通常与年龄增长、高血压、高血脂等有关。随着钙化的加重，可能会导致血管硬化，影响血液流动，增加心血管疾病的风险。症状可能不明显，但在严重情况下可能导致胸痛、呼吸困难等。', '建议保持健康的生活方式，包括均衡饮食，减少盐分和脂肪摄入，戒烟限酒，适量运动，控制体重。如果伴有高血压或高血脂，请定期监测血压和血脂水平，并在必要时咨询心内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c9-7159-8f97-90ac-d537351bf034', '2　双侧上颌窦粘膜稍肥厚。', '2　双侧上颌窦粘膜稍肥厚。', '上颌窦是位于鼻子两侧的颅骨内的空腔，属于鼻窦的一部分。它们的主要功能是减轻头部重量、增加声音共鸣以及帮助湿润吸入的空气。当上颌窦粘膜出现肥厚时，通常是因为炎症反应导致的。这种情况可能会引起鼻塞、流鼻涕、面部压痛或头痛等症状。', '建议保持良好的生活习惯，避免吸烟和二手烟环境，减少接触过敏原如花粉、尘螨等。如果症状加重，例如持续性头痛、严重鼻塞影响睡眠或工作，建议前往耳鼻喉科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c9-7159-ab8b-58e2-3a14053f6c56', '1　鼻咽部CT平扫未见明显异常，结合临床必要时MR扫描。', '1　鼻咽部CT平扫未见明显异常，结合临床必要时MR扫描。', '鼻咽部位于鼻子的后方，是连接鼻腔和口咽的一个部位。它在呼吸、发声等过程中起到重要作用。此次CT检查没有发现明显的异常情况，但是医生建议根据临床需要可能进行MR扫描以进一步评估。', '保持良好的生活习惯，注意饮食健康，避免吸烟和过量饮酒。如果出现持续性鼻塞、流鼻血、耳鸣、听力下降等症状时，应考虑到耳鼻喉科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c9-7159-b58f-c116-27a362005d2c', '双肺多发微、小结节，Lung-RADS　2类，建议年度复查。', '双肺多发微、小结节，Lung-RADS　2类，建议年度复查。', '双肺指的是人体胸腔内的左右两个肺部，它们位于心脏的两侧，主要负责氧气和二氧化碳的交换，是呼吸系统的重要组成部分。当体检发现双肺存在多个微小或小的结节时，这可能是因为炎症、感染、良性肿瘤或是其他非恶性原因导致的。根据Lung-RADS分类标准，2类表示这些结节为良性可能性大，恶性的风险极低。', '在日常生活中，建议保持良好的生活习惯，如戒烟限酒，避免吸入有害物质，加强锻炼以增强免疫力。如果出现持续性咳嗽、咳血、胸痛等症状时，应考虑到呼吸科进行进一步咨询，但目前情况并不紧急。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a1736c9-7159-f21f-b1b9-9e9c44696045', '右侧乳腺术后改变。', '右侧乳腺术后改变。', '乳腺位于胸部，是产生乳汁以供哺乳的器官。乳腺手术通常是为了移除肿瘤或病变组织。术后改变指的是由于手术对身体造成的长期影响，如瘢痕组织形成、局部血液循环变化等。这些改变可能会引起不适感或者外观上的变化。', '保持良好的生活习惯，避免过度劳累和精神压力。如果出现疼痛加剧、肿块再次出现或者其他异常情况时，建议前往乳腺外科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173734-0968-ea43-d3b3-ac02de398e51', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17ec48-055d-cb27-af2e-cb510b6f1c06', '828b2eed-289a-4172-a29d-fef2c12ae07d', '胆囊息肉', '胆囊息肉是指在胆囊壁上生长的良性肿瘤。胆囊位于右上腹部，肝脏下方，主要功能是储存和浓缩由肝脏产生的胆汁，以帮助消化脂肪。胆囊息肉多数为胆固醇性息肉，少数可能是炎症性或腺瘤性息肉。大多数胆囊息肉患者没有明显症状，部分患者可能会出现右上腹不适、疼痛等症状。胆囊息肉的病因尚不完全清楚，可能与遗传因素、高脂饮食、肥胖等有关。', '建议保持健康的生活方式，避免高脂肪和高胆固醇的食物摄入，控制体重，定期进行体检。如果出现右上腹部疼痛或其他不适症状，请及时就医，并咨询消化内科或肝胆外科医生的意见。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17ec48-5d79-c004-765c-8cfcc962cece', 'f1c47e5f-9fa6-4974-9228-0791a8d1860d', '高血糖', '高血糖是指血液中的葡萄糖含量超过正常范围。人体的胰腺会分泌胰岛素来帮助细胞吸收血糖，但当身体不能有效使用或产生足够的胰岛素时，就会导致血糖升高。长期高血糖可能损害血管和神经，引发糖尿病并发症。', '建议调整饮食结构，减少高糖食物摄入，增加运动量以促进血糖消耗。定期监测血糖水平，如果持续高于正常范围，应咨询内分泌科医生进一步评估是否患有糖尿病。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f001-fa1f-f254-1634-db7bc6caff8a', '993a6ed8-6735-4ff9-aa4c-01b9e8ce3bb5', '血压高', '高血压是一种常见的循环系统疾病，主要特征是动脉血压持续升高。正常情况下，心脏泵血进入血管时会产生一定的压力，这个压力被称为血压。当心脏收缩（收缩压）和舒张（舒张压）时的血压值超过一定范围，即被定义为高血压。长期高血压会增加心血管疾病、脑卒中等严重健康问题的风险。', '建议您调整生活方式，包括减少盐分摄入、控制体重、定期进行有氧运动、限制酒精和戒烟。同时，保持良好的心理状态也很重要。如果通过生活方式的改变无法有效控制血压，或血压值持续高于140/90mmHg，请及时就医，由心血管科医生评估是否需要药物治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f003-b36c-3c65-6cfd-1e72b97ced84', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f003-b36c-4649-2eab-cf6f4a68cf8f', '窦性心动过速', '窦性心动过速', '窦性心动过速是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的心跳频率超过正常范围，通常成人静息状态下心率超过100次/分钟。窦房结负责调节心脏的节律和速率，当其受到某些刺激时，可能会导致心跳加速。常见原因包括运动、情绪激动、发热、贫血、甲状腺功能亢进等。症状可能包括心悸、胸闷、气短等。', '建议保持良好的生活习惯，避免过度劳累和精神紧张，适量运动，保证充足的睡眠。如果出现持续的心悸、胸闷等症状，建议及时就医，可前往心血管内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f003-b36c-c925-7586-2af76e90153c', '淋巴细胞数 偏低', '淋巴细胞数 偏低', '淋巴细胞是白细胞的一种，主要在免疫系统中起重要作用。它们在骨髓中生成，通过血液和淋巴系统循环，帮助身体抵抗病毒、细菌等病原体的感染。淋巴细胞数偏低可能意味着免疫系统的功能受损，导致身体对感染的抵抗力下降。常见的原因包括病毒感染（如流感）、某些药物的使用（如皮质类固醇）、自身免疫性疾病、放射治疗或化疗等。', '建议保持良好的生活习惯，增强免疫力，如均衡饮食、适量运动、充足睡眠和减少压力。如果出现反复感染或其他不适症状，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f003-fac4-0967-83d7-22fd196b138c', '中性粒细胞数 偏低', '中性粒细胞数 偏低', '中性粒细胞是白细胞的一种，主要负责人体的免疫防御功能，尤其是对抗细菌和真菌感染。中性粒细胞在骨髓中生成，通过血液循环到达感染部位，吞噬并消灭病原体。中性粒细胞数偏低（中性粒细胞减少症）可能由多种原因引起，如病毒感染、某些药物、自身免疫性疾病、骨髓疾病等。症状可能包括反复感染、发热、口腔溃疡等。', '建议保持良好的个人卫生，避免接触感染源，均衡饮食，增强免疫力。如果出现反复感染或发热等症状，建议及时就医，咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f003-fac4-558a-82fd-421a4a243b7b', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f003-fac4-8615-580c-5eebcbe8a905', '单核细胞比率偏高', '单核细胞比率偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是在免疫系统中起重要作用，可以吞噬和清除体内的病原体和异物。单核细胞比率偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。此外，长期压力、疲劳、吸烟等也可能导致单核细胞比率升高。', '建议保持良好的生活习惯，注意休息，避免过度劳累和压力。多饮水，保持饮食均衡，多吃新鲜蔬菜和水果。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询血液科或内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f004-a495-969d-ee0e-6bbd0c536cd6', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f004-f5c7-7a8c-da1b-915dd275fc2c', '总胆汁酸偏高', '总胆汁酸偏高', '总胆汁酸是肝脏分泌的一种重要物质，主要在肝脏中合成，通过胆管进入小肠，帮助消化和吸收脂肪。总胆汁酸偏高可能提示肝脏功能受损或胆道系统存在障碍。常见原因包括肝炎、肝硬化、胆道阻塞等。症状可能包括黄疸、腹痛、恶心、食欲不振等。', '建议保持良好的生活习惯，避免饮酒和高脂饮食，注意休息，避免过度劳累。如果出现黄疸、腹痛等症状，应及时就医，建议前往肝胆外科或消化内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f004-f5c7-da58-d681-c13aab63e5f3', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-3e57-0237-6d40-19b9b9d04fbf', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-3e57-1e6a-a100-fe469d8fddb7', '双肾结石', '双肾结石', '双肾结石是指在肾脏内形成的固体结晶体。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液。结石的形成可能与饮食习惯、水分摄入不足、代谢异常等因素有关。常见的症状包括腰痛、腹痛、血尿等。', '建议多饮水，每天至少喝2000毫升水，保持尿量充足。减少高盐、高蛋白和高嘌呤食物的摄入。适当运动，避免长时间久坐。如果出现剧烈疼痛或血尿等症状，应及时就医，建议前往泌尿外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-3e57-23ff-715b-b501f914ac44', '前列腺增生并钙化', '前列腺增生并钙化', '前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道。它的主要功能是产生精液的一部分，帮助精子在射精时更好地移动。前列腺增生是指前列腺组织的非癌性增大，通常发生在50岁以上的男性。前列腺增生可能导致尿道受压，引起排尿困难、夜尿增多等症状。钙化是指前列腺内出现钙盐沉积，通常是由于前列腺炎症或损伤后愈合过程中形成的。钙化本身一般不会引起症状，但可能与前列腺增生同时存在。', '建议保持良好的生活习惯，如适量饮水、避免长时间久坐、减少辛辣刺激食物的摄入。如有排尿困难、尿频、尿急等症状加重，建议及时就医，可咨询泌尿外科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-3e57-3c93-fda3-e1368042da43', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-3e57-6b84-45ed-985362f62267', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-3e57-9b36-fde5-e00de3584374', '肝内囊肿', '肝内囊肿', '肝内囊肿是一种常见的肝脏良性病变，通常在体检时通过超声波检查发现。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质等。肝内囊肿通常是单个或多个充满液体的囊状结构，多数情况下是先天性的，也可能是后天因素如感染、创伤等引起。大多数肝内囊肿没有明显症状，少数较大的囊肿可能会引起右上腹不适或疼痛。', '肝内囊肿多数不需要特殊治疗，建议保持良好的生活习惯，避免过度劳累和饮酒。如果囊肿较大或有症状，建议咨询肝胆外科或消化内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-3e57-e816-60c9-71dbce21bccb', '肌酐偏高', '肌酐偏高', '肌酐是肌肉代谢的产物，主要通过肾脏排出体外。肌酐水平升高通常提示肾功能可能存在问题。肾脏位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液排出体外。肌酐偏高的原因可能包括肾小球滤过率下降、脱水、高蛋白饮食、剧烈运动等。症状可能不明显，但长期肾功能不全可能导致疲劳、水肿、高血压等症状。', '建议您注意饮食，减少高蛋白食物的摄入，多喝水，避免剧烈运动。如果肌酐持续偏高或伴有其他不适症状，建议您前往医院肾内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-797e-637b-508f-b140af447f72', '右肾囊肿', '右肾囊肿', '右肾囊肿是指在右侧肾脏内形成的液体充满的囊状结构。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。肾囊肿可以是单个或多个，大多数情况下是良性的，但有时可能会引起不适或其他并发症。囊肿的成因可能与遗传、年龄增长、慢性肾脏疾病等因素有关。常见的症状包括腰痛、腹部不适等，但许多小囊肿可能无明显症状。', '建议保持健康的生活方式，多喝水，避免过度劳累和剧烈运动。定期监测血压，保持正常体重。如果囊肿较大或有症状，建议咨询泌尿科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-797e-de1d-d8a3-3d8e152b24e6', '右肾结石', '右肾结石', '右肾结石是指在右侧肾脏内形成的固体结晶物质。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液。肾结石的形成可能与饮食习惯、水分摄入不足、代谢异常等因素有关。常见的症状包括腰痛、腹痛、血尿等。', '建议多饮水，每天至少喝2000毫升水，保持尿量充足。减少高盐、高蛋白和高嘌呤食物的摄入。适当运动，避免长时间久坐。如果出现剧烈疼痛或血尿等症状，应及时就医，建议前往泌尿外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-ea31-0116-b0e2-a27b1bde9f3e', '血清果糖胺测定偏高', '血清果糖胺测定偏高', '血清果糖胺是血液中蛋白质与葡萄糖结合后形成的一种物质，主要反映过去2-3周内的平均血糖水平。它主要用于评估糖尿病患者的血糖控制情况。血清果糖胺偏高通常意味着近期血糖水平较高，可能与饮食、生活方式或胰岛素抵抗等因素有关。', '建议您注意饮食，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。同时，保持适量的运动，如每天散步30分钟。如果您的体重超标，建议适当减重。如果这些措施不能有效控制血糖，建议您咨询内分泌科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-ea31-12a7-973f-ed8bbdaaabb3', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-ea31-9950-d111-8b73f6242db9', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f007-ea31-d8ef-7be8-706e104df00c', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-5773-bf56-843d-54d3586102b1', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f422-13fd-ce18-343df903628c', '平均血红蛋白量偏低', '平均血红蛋白量偏低', '平均血红蛋白量（MeanCorpuscularHemoglobin,MCH）是指每个红细胞内平均含有的血红蛋白量。血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官。MCH偏低可能意味着红细胞内的血红蛋白含量不足，这可能是由于铁缺乏、慢性疾病、营养不良等原因引起的。常见的症状包括疲劳、乏力、面色苍白等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等。同时，保持均衡饮食，多吃新鲜蔬菜和水果，补充维生素C有助于铁的吸收。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f422-b6c6-9367-891b8553d744', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f422-d96b-f9c8-ff2d80d498b0', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f423-6660-53cb-7166bb109ce0', '血小板偏高', '血小板偏高', '血小板是血液中的重要成分之一，主要负责止血和促进伤口愈合。血小板由骨髓中的巨核细胞产生，正常情况下，血小板的数量在100,000到300,000/μL之间。当血小板数量超过这个范围时，称为血小板增多症。血小板增多可能与多种因素有关，包括炎症、感染、缺铁性贫血、脾功能减退、某些肿瘤、骨髓增生性疾病等。血小板增多可能导致血栓形成的风险增加，表现为头痛、头晕、胸痛、肢体麻木等症状。', '建议您注意饮食均衡，避免摄入过多的高脂肪和高糖食物，多喝水，保持适当的运动。如果血小板持续偏高或伴有其他不适症状，建议您及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f423-6c6f-d128-31f025b051c5', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f423-d503-7017-c5ebbc37e5e4', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f423-dbce-efa5-9975cb4ed250', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f423-ebc9-d2f1-4ca20b0592b5', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f008-f423-ef66-7666-9c26c2f5beaf', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f009-4a98-3ec4-7d1e-b3d89ae70eef', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f009-4a98-9a2e-33bd-581d9ba11598', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f009-4a98-b260-fe0b-77e1dac2b024', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-1444-419b-8af2-2637373b2ede', '自定义-1738889117243', '2、收缩压：150，偏高,该指标异常，参考值：90-140', '血压是指血液在血管内流动时对血管壁产生的压力。心脏是泵血的器官，通过收缩将血液输送到全身，而血管则是输送血液的通道。收缩压代表心脏收缩时的压力值。长期收缩压偏高可能与遗传、饮食过咸、肥胖、缺乏运动、精神压力大等因素有关。高血压可能导致头痛、头晕、耳鸣等症状，严重时会增加心脑血管疾病的风险，如冠心病、脑卒中等。', '建议减少盐分摄入，每日食盐量控制在5克以内；保持健康体重，避免过度肥胖；增加有氧运动，如快走或慢跑，每周至少150分钟；戒烟限酒，保持心情舒畅。如果生活方式调整后血压仍未恢复正常，建议前往心血管内科进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-1444-74cd-86d8-cbc7fd61e41c', '肝内钙化灶', '肝内钙化灶', '肝内钙化灶是指在肝脏内部出现的钙盐沉积，通常是在影像学检查（如B超、CT）中发现的。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质和产生胆汁等。肝内钙化灶的形成原因多种多样，常见的有慢性炎症、感染（如肝吸虫病）、肿瘤退变或血管病变等。大多数肝内钙化灶是无症状的，通常在体检时偶然发现。', '肝内钙化灶多数情况下不需要特殊处理，但建议保持健康的生活方式，避免饮酒和高脂饮食，定期进行体检。如果出现腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-1444-d2b1-ae28-95ad201f6def', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-4f61-4503-5662-77dac45b3d55', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-4f61-c208-8033-d45790d2e950', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-4f61-cdc5-4f63-131bee5d04ef', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-cec8-43cd-1670-47ced4c23fb9', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-cec8-a84f-1be4-4d6aaa516256', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-cec9-1c92-9ae2-a6db8205f783', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-cec9-5e33-49b6-91f15fdcdc93', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-cec9-64fe-d8b0-80d402409f09', '肌酐偏高', '肌酐偏高', '肌酐是肌肉代谢的产物，主要通过肾脏排出体外。肌酐水平升高通常提示肾功能可能存在问题。肾脏位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液排出体外。肌酐偏高的原因可能包括肾小球滤过率下降、脱水、高蛋白饮食、剧烈运动等。症状可能不明显，但长期肾功能不全可能导致疲劳、水肿、高血压等症状。', '建议您注意饮食，减少高蛋白食物的摄入，多喝水，避免剧烈运动。如果肌酐持续偏高或伴有其他不适症状，建议您前往医院肾内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00a-cec9-961a-fb34-7321f517d7e5', '尿素氮偏高', '尿素氮偏高', '尿素氮是血液中的代谢废物，主要由肝脏产生，通过肾脏排出体外。尿素氮偏高可能表明肾脏功能受损或蛋白质摄入过多。肾脏位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液。尿素氮偏高的常见原因包括肾功能不全、脱水、高蛋白饮食、某些药物的影响等。症状可能包括疲劳、恶心、食欲不振、水肿等。', '建议您注意饮食，减少高蛋白食物的摄入，多喝水，保持充足的水分摄入。如果尿素氮持续偏高或伴有其他不适症状，建议您咨询肾内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-0737-760b-28b67f4f9d06', '室性早搏', '室性早搏', '室性早搏是指心脏的室性心肌在正常心跳周期之前发生异常电活动，导致提前收缩。心脏由左右心房和左右心室组成，心室负责将血液泵送到全身。室性早搏通常发生在心室内的异位起搏点，可能与压力、疲劳、咖啡因摄入、电解质紊乱或潜在的心脏疾病有关。症状可能包括心悸、胸闷、心跳暂停感等，但部分人可能无明显症状。', '建议减少咖啡因和酒精摄入，保持规律作息，避免过度劳累和精神紧张。如果频繁发作或伴有胸痛、头晕等症状，建议前往心血管内科进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-29c1-538d-793ec94a0d63', '肝内稍高回声，请结合临床', '肝内稍高回声，请结合临床', '肝脏是人体重要的代谢器官，位于右上腹部，主要负责解毒、合成蛋白质、储存能量等功能。肝内稍高回声通常是在超声检查中发现的一种影像学表现，可能与肝脏内的脂肪沉积、小结节、血管瘤或其他良性病变有关。具体原因需要结合个人的生活习惯、病史以及进一步的检查结果来判断。', '建议保持健康的生活方式，避免饮酒，控制体重，减少高脂、高糖饮食的摄入。如果存在慢性疾病如糖尿病或高血脂，需积极管理病情。若出现右上腹疼痛、乏力、黄疸等症状，应及时就医，推荐前往消化内科或肝胆外科咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-29eb-85fe-db24fa5d0f9e', '2、扫及肝内椭圆形高密度灶，建议完善检查。', '2、扫及肝内椭圆形高密度灶，建议完善检查。', '肝脏是人体重要的代谢和解毒器官，位于右上腹部。肝内出现椭圆形高密度灶可能由多种原因引起，包括良性病变（如血管瘤、局灶性结节增生）或恶性病变（如肝癌或转移瘤）。高密度灶通常在影像学检查中表现为比周围组织密度更高的区域，可能与钙化、出血或其他组织成分有关。具体病因需要结合病史和其他检查结果进一步明确。', '建议保持健康的生活方式，避免饮酒和摄入过多油腻食物，定期监测肝功能指标。如果存在慢性肝病史、肿瘤家族史或其他高危因素，请尽快前往医院的消化内科或肝胆外科进行详细咨询和评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-2ce1-9f79-71fe4986a6ab', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-3ae9-8b0c-2624b518de10', '双侧颈部低回声光团，提示淋巴结', '双侧颈部低回声光团，提示淋巴结', '淋巴结是人体免疫系统的重要组成部分，位于全身各处，包括颈部。它们的主要功能是过滤淋巴液中的细菌、病毒和其他有害物质，并参与免疫反应。双侧颈部低回声光团提示淋巴结肿大，可能与局部或全身性炎症、感染（如咽喉炎、扁桃体炎）、免疫反应或其他因素有关。通常情况下，淋巴结肿大会伴随轻微疼痛或压痛，但有时也可能无明显症状。', '建议注意休息，避免过度劳累，保持良好的生活习惯和饮食习惯，减少咽喉部的刺激。如果出现持续发热、体重下降、夜间盗汗或淋巴结持续增大等症状，建议前往医院的耳鼻喉科或普通外科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-4676-07a4-d8ffb2d03d55', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-7160-91ad-83f1f76ce6e0', '总胆汁酸偏高', '总胆汁酸偏高', '总胆汁酸是肝脏分泌的一种重要物质，主要在肝脏中合成，通过胆管进入小肠，帮助消化和吸收脂肪。总胆汁酸偏高可能提示肝脏功能受损或胆道系统存在障碍。常见原因包括肝炎、肝硬化、胆道阻塞等。症状可能包括黄疸、腹痛、恶心、食欲不振等。', '建议保持良好的生活习惯，避免饮酒和高脂饮食，注意休息，避免过度劳累。如果出现黄疸、腹痛等症状，应及时就医，建议前往肝胆外科或消化内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-9731-1b20-18ed2108db76', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-97f9-3a18-bf21a36f5388', '幼稚粒细胞百分比偏高', '幼稚粒细胞百分比偏高', '幼稚粒细胞是骨髓中的一种未完全成熟的白细胞。骨髓是人体内产生血细胞的主要器官，位于骨骼内部。幼稚粒细胞在骨髓中成熟后会进入血液循环，成为成熟的中性粒细胞，参与免疫反应，帮助抵抗感染。幼稚粒细胞百分比偏高可能提示骨髓功能亢进或某些血液系统疾病，如急性白血病、慢性髓系白血病等。此外，感染、炎症、应激状态等也可能导致幼稚粒细胞比例升高。', '建议您注意休息，避免过度劳累，保持良好的生活习惯，均衡饮食，适量运动。如果出现发热、乏力、体重下降、出血倾向等症状，应及时就医，并前往血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-b2fd-2501-9b7481761de5', '左肾钙化', '左肾钙化', '左肾钙化是指在肾脏的某个部位出现钙盐沉积的现象。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。钙化可能是由于慢性炎症、感染、肿瘤、代谢性疾病（如高钙血症）等原因引起。大多数情况下，肾钙化没有明显症状，但有时可能会引起腰痛或血尿等症状。', '建议保持良好的生活习惯，多饮水，避免过度劳累。如果出现腰痛、血尿等症状，应及时就医，建议前往泌尿科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-c168-c381-78ddddcb1c15', '1、左肺叶间裂旁小肺气囊。', '1、左肺叶间裂旁小肺气囊。', '左肺叶间裂旁小肺气囊是指在左肺的叶间裂附近发现的小型肺气囊。肺是人体的重要呼吸器官，位于胸腔内，主要功能是进行气体交换，将氧气输送到血液中，并排出二氧化碳。肺气囊是一种肺部异常结构，通常是由于肺泡壁的破坏导致气体聚集形成的囊状空间。这种病变可能与吸烟、慢性阻塞性肺疾病（COPD）、感染或遗传因素有关，但有时也可能为先天性或无明显原因。通常情况下，小肺气囊可能没有明显症状，但在某些情况下可能会引起轻微的胸部不适或呼吸困难。', '建议避免吸烟和接触有害气体或粉尘，保持良好的空气质量环境。注意规律作息，增强免疫力，避免肺部感染。如果出现持续性胸痛、呼吸困难或其他不适症状，请及时就医，可考虑前往呼吸科进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00b-bb8a-c3aa-fb66-3d5cf9a89f6e', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-0750-c627-e5aa9d5859c4', '肝内囊肿', '肝内囊肿', '肝内囊肿是一种常见的肝脏良性病变，通常在体检时通过超声波检查发现。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质等。肝内囊肿通常是单个或多个充满液体的囊状结构，多数情况下是先天性的，也可能是后天因素如感染、创伤等引起。大多数肝内囊肿没有明显症状，少数较大的囊肿可能会引起右上腹不适或疼痛。', '肝内囊肿多数不需要特殊治疗，建议保持良好的生活习惯，避免过度劳累和饮酒。如果囊肿较大或有症状，建议咨询肝胆外科或消化内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-206e-843b-0137edfe7d9d', '1、右肺多发结节，Lung-RADS　2类，建议6个月复查，建议结合临床，必要时进一步检查。', '1、右肺多发结节，Lung-RADS　2类，建议6个月复查，建议结合临床，必要时进一步检查。', '右肺多发结节是指在右肺部发现多个小的异常阴影或肿块。肺是人体重要的呼吸器官，位于胸腔内，主要功能是进行气体交换，将氧气输送到血液中，并排出二氧化碳。肺结节可能是良性或恶性病变的表现，其形成原因多样，包括感染（如肺炎、结核）、炎症、良性肿瘤（如错构瘤）或早期肺癌等。通常无明显症状，部分患者可能出现咳嗽、咳痰或胸闷等症状。', '建议保持健康的生活方式，避免吸烟及二手烟暴露，减少空气污染环境下的活动。注意观察身体变化，若出现持续咳嗽、咳血、胸痛或呼吸困难等症状，请及时就医，可前往呼吸科进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-2879-e11f-13c797dc22dc', '左侧甲状腺囊肿（TI-RADS　2 级）', '左侧甲状腺囊肿（TI-RADS　2 级）', '甲状腺是位于颈部前方的一个蝴蝶形腺体，主要负责分泌甲状腺激素，调节人体的新陈代谢、生长发育等功能。甲状腺囊肿是指甲状腺内出现的充满液体的囊性结构，通常为良性病变。TI-RADS2级表示该囊肿为良性可能性极大，恶性风险极低。常见病因包括甲状腺组织局部增生或退化、碘摄入不足或过多等。一般无明显症状，部分患者可能在颈部触摸到轻微隆起或有压迫感。', '建议保持健康的生活方式，避免过度疲劳和压力，合理饮食，确保碘摄入适量。如囊肿增大或出现吞咽困难、声音嘶哑等症状，请及时前往内分泌科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-2a59-5e28-7b32c393e290', '左肾囊肿', '左肾囊肿', '左肾囊肿是指在左侧肾脏内形成的液体充满的囊状结构。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。肾囊肿通常是良性的，多数情况下不会引起症状，但在某些情况下可能会增大或感染，导致腰痛、血尿等症状。囊肿的成因可能与遗传因素、年龄增长、慢性肾脏疾病等有关。', '建议保持健康的生活方式，多饮水，避免过度劳累和摄入高盐食物。如果囊肿较大或有不适症状，建议咨询泌尿科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-5d80-fc69-c18f9e366a26', '2、考虑右肺上叶支气管轻度扩张并少许感染，结合临床。', '2、考虑右肺上叶支气管轻度扩张并少许感染，结合临床。', '右肺上叶是位于人体右侧胸部的肺部的一部分，主要负责气体交换。支气管是连接气管和肺泡的管道，负责输送空气。支气管扩张是指支气管因炎症或其他原因导致管壁弹性减弱，出现异常扩张。右肺上叶支气管轻度扩张可能与慢性炎症、感染或长期吸烟等因素有关。同时伴随少许感染时，可能会出现轻微咳嗽、咳痰等症状，但通常不会引起严重不适。', '建议避免吸烟及接触有害气体或粉尘，保持室内空气清新，适当增加锻炼以增强免疫力。如果出现持续咳嗽、咳痰加重或发热等症状，请及时前往呼吸科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-8c82-38f9-fb4cfc8b7213', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-95e1-a21b-2b7bda424292', '3　支气管炎', '3　支气管炎', '支气管炎是指气管和支气管黏膜发生炎症的疾病。支气管是连接气管与肺部的重要通道，负责将空气输送到肺泡进行气体交换。当支气管受到病毒、细菌感染或长期吸入有害物质（如烟雾、粉尘）时，可能会引发炎症。常见症状包括咳嗽、咳痰、胸闷、呼吸困难等，急性支气管炎通常由感冒或其他呼吸道感染引起，而慢性支气管炎多与长期吸烟或环境污染有关。', '建议避免接触刺激性气体和烟雾，戒烟并保持室内空气清新。注意增强体质，适当锻炼，提高免疫力。如果症状持续加重或出现发热、呼吸困难等情况，建议前往呼吸科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-a0b2-0a7b-e0d3e8d78e05', '胆囊壁毛糙', '胆囊壁毛糙', '胆囊壁毛糙是指胆囊内壁表面不光滑，出现粗糙或颗粒状改变。胆囊位于右上腹部，肝脏下方，主要功能是储存和浓缩肝脏分泌的胆汁。当食物进入小肠时，胆囊会收缩将胆汁排入小肠，帮助消化脂肪。胆囊壁毛糙可能是由于慢性炎症、胆囊结石、胆囊息肉等原因引起。常见症状包括右上腹不适、疼痛、消化不良等。', '建议保持良好的饮食习惯，避免高脂、高胆固醇的食物，多吃蔬菜水果，保持规律的生活作息。如果出现右上腹疼痛、消化不良等症状，建议及时就医，可前往消化内科或肝胆外科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-c86b-18a2-9d119a55ba79', '自定义-1738889262212', '、收缩压：164，偏高,该指标异常，参考值：90-140 2、舒张压：92，偏高,该指标异常，参考值：60-90', '高血压是指动脉血压持续升高的一种状态，主要影响心脏和血管系统。血压由两个数值组成:收缩压（心脏收缩时的压力）和舒张压（心脏放松时的压力）。长期高血压会增加心脏负担，损害血管壁，可能引发心脑血管疾病、肾脏损伤等。高血压的常见原因包括遗传因素、高盐饮食、肥胖、缺乏运动、压力过大等。症状通常不明显，但部分人可能出现头痛、头晕、耳鸣等症状。', '建议减少盐分摄入，每日食盐量控制在5克以内；保持健康体重，避免肥胖；增加有氧运动，如快走或游泳，每周至少150分钟；戒烟限酒；保持规律作息，减轻精神压力。如果血压持续偏高或伴有不适症状，请前往心血管内科进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00c-c446-ee2c-7645-e2fd3963d045', '右肾小结石', '右肾小结石', '右肾小结石是指在右侧肾脏内形成的较小的结石。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液。肾结石是由尿液中的某些物质（如钙、草酸、尿酸等）过量沉积而形成的固体结晶。小结石通常直径小于5毫米，可能不会引起明显症状，但有时会引起腰痛、腹痛或血尿等症状。', '建议多喝水，每天至少喝2-3升水，保持尿液清澈。避免高盐、高蛋白和高糖饮食，多吃新鲜蔬菜和水果。定期进行适量运动，促进结石排出。如果出现剧烈疼痛、血尿或其他不适症状，请及时就医，建议前往泌尿外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00d-c8a1-3e40-d75d-5a959a2e0683', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00d-c8a2-6dfb-2325-17cbf2dedff9', '右侧乳腺稍低回声结节（BI-RADS　3 级）', '右侧乳腺稍低回声结节（BI-RADS　3 级）', '乳腺结节是指在乳腺组织中出现的局限性肿块，通常通过超声检查发现。乳腺位于胸部皮下，主要功能是分泌乳汁，哺育后代。稍低回声结节在超声图像上表现为密度略低于周围正常乳腺组织的区域。BI-RADS3级表示该结节为良性可能性较大（恶性概率小于2%），但仍需定期随访观察其变化情况。常见病因包括激素水平波动、乳腺组织增生或纤维化等，一般无明显症状，部分患者可能伴有轻微乳房胀痛或不适感。', '建议保持良好的生活习惯，避免长期压力过大和情绪波动，减少高脂肪、高热量饮食摄入，适当增加富含纤维素的食物。如果出现乳房明显疼痛、结节增大或其他异常表现，请及时前往医院乳腺外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f00d-c8a2-7d2f-c4ac-fcb6cd76ddef', '双乳腺小叶增生', '双乳腺小叶增生', '双乳腺小叶增生是一种常见的乳腺疾病，主要发生在育龄期女性。乳腺由多个小叶组成，这些小叶负责产生乳汁。在小叶增生的情况下，乳腺组织中的小叶细胞过度增生，导致乳腺结构发生变化。这种变化通常与激素水平的变化有关，尤其是雌激素和孕激素的不平衡。常见症状包括乳房胀痛、触痛、乳房肿块等。大多数情况下，小叶增生是良性的，但有时也可能引起不适。', '建议保持良好的生活习惯，避免摄入过多的咖啡因和高脂肪食物，定期进行乳房自检，观察是否有新的肿块或异常变化。如果症状持续或加重，建议咨询乳腺外科或妇科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f01e-26ae-1f17-1022-4e4443450524', '窦性心动过速', '窦性心动过速', '窦性心动过速是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的心跳频率超过正常范围，通常成人静息状态下心率超过100次/分钟。窦房结负责调节心脏的节律和速率，当其受到某些刺激时，可能会导致心跳加速。常见原因包括运动、情绪激动、发热、贫血、甲状腺功能亢进等。症状可能包括心悸、胸闷、气短等。', '建议保持良好的生活习惯，避免过度劳累和精神紧张，适量运动，保证充足的睡眠。如果出现持续的心悸、胸闷等症状，建议及时就医，可前往心血管内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f01e-26ae-58c4-45be-f459633d1b1d', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f01e-26ae-b1ff-335a-f79c6fc05af5', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f01e-26ae-fa35-36f2-8cd8efca437a', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f01e-7a31-10bc-836a-3ca28db3d400', '总胆汁酸偏高', '总胆汁酸偏高', '总胆汁酸是肝脏分泌的一种重要物质，主要在肝脏中合成，通过胆管进入小肠，帮助消化和吸收脂肪。总胆汁酸偏高可能提示肝脏功能受损或胆道系统存在障碍。常见原因包括肝炎、肝硬化、胆道阻塞等。症状可能包括黄疸、腹痛、恶心、食欲不振等。', '建议保持良好的生活习惯，避免饮酒和高脂饮食，注意休息，避免过度劳累。如果出现黄疸、腹痛等症状，应及时就医，建议前往肝胆外科或消化内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f032-5072-28f5-2d16-71923e992922', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f032-5072-3985-f78b-0c1929b263a5', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f032-5072-3ffd-b78d-87330726284d', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f032-5072-7036-350a-6ccf88772c0c', '频发室早', '频发室早', '频发室性早搏是指心脏的室性心律失常，起源于心室的异位兴奋灶。心脏位于胸腔中部偏左，主要功能是泵血以维持全身血液循环。室性早搏可能由多种因素引起，包括压力、疲劳、咖啡因或尼古丁摄入过多、电解质紊乱、心脏病（如冠心病、心肌炎）等。症状可能包括心悸、胸闷、心跳暂停感，严重时可能导致头晕或晕厥。', '建议减少咖啡因和酒精摄入，保持规律作息，避免过度劳累和精神紧张。如果症状明显或伴有其他不适（如胸痛、呼吸困难），建议前往心血管内科进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f032-5072-79b7-df82-f0cc9c6f8fb1', '乙型肝炎病毒E抗体偏高', '乙型肝炎病毒E抗体偏高', '乙型肝炎病毒E抗体（HBeAb）是乙型肝炎病毒感染过程中产生的一种抗体。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒E抗体偏高通常提示病毒复制活动减弱或停止，但并不意味着完全康复。有时也可能是慢性乙型肝炎的表现之一。常见的症状包括乏力、食欲不振、黄疸等。', '建议保持良好的生活习惯，避免饮酒和过度劳累，注意饮食健康，多吃蔬菜水果，少吃油腻食物。如果出现乏力、食欲不振、黄疸等症状，应及时就医，建议前往感染科或肝病科进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f032-5072-bdac-c70d-d83d81c064bf', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17f032-5072-cc80-150a-1486e926af4f', '窦性心律过缓', '窦性心律过缓', '窦性心律过缓是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的电信号频率低于正常范围，通常指每分钟心跳次数少于60次。窦房结负责调节心脏的节律和速率，确保心脏有效地泵血。窦性心律过缓可能由多种原因引起，如生理因素（运动员、长期锻炼者）、药物影响（β受体阻滞剂、钙通道阻滞剂等）、电解质紊乱、甲状腺功能减退、心脏病等。轻度的窦性心律过缓可能没有明显症状，但严重时可能导致头晕、乏力、胸闷、晕厥等症状。', '建议保持良好的生活习惯，避免过度劳累和精神紧张。注意饮食均衡，适量运动。如果出现头晕、乏力、胸闷、晕厥等症状，应及时就医，并咨询心血管内科医生进行进一步评估和治疗。');
COMMIT;

-- ----------------------------
-- Table structure for Summary_Exam
-- ----------------------------
DROP TABLE IF EXISTS `Summary_Exam`;
CREATE TABLE `Summary_Exam` (
  `summaryID` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `examId` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`summaryID`,`examId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Summary_Exam
-- ----------------------------
BEGIN;
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-0cd0-5e58-9280776cb94a', '3a172766-dccc-e827-ae9e-80e908a57c4d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-1d5f-2b34-e1c0ee7ef9d8', '3a172733-7f72-685a-400b-3127a9340624');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-25d3-8762-f239d3b27859', '3a172733-7f72-685a-400b-3127a9340624');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-2e7d-433f-0fe2af7f62b1', '3a172733-7f72-685a-400b-3127a9340624');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-318f-7d02-e5a9b7f9a1f4', '3a172733-7f78-6790-e18d-297dc6d54da8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-325b-e410-705b10ff70b5', '3a172733-7f75-3c1d-dc9b-b3bf24300485');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-49f5-84d6-c8a4e6d6290d', '3a172733-7f7a-fa5d-cbac-2e00adb326c8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-6b49-2c4d-a56a77b834bd', '3a172733-7f73-097d-693a-3501dbef5047');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-966e-6e7f-f2c5394b97da', '3a172733-7f74-4936-a228-c594fadcd30b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-b961-bf9a-d7fd19898c97', '3a172733-7f75-3c1d-dc9b-b3bf24300485');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-ece4-c04b-48a177ddf0b3', '3a172733-7f72-685a-400b-3127a9340624');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-7853-faf1-801e-a877beb5dd01', '3a172733-7f76-2c7f-4964-efc9dd6a479b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-a7ca-cba2-5ece-11ab49dfca81', '3a172747-fdea-6a04-b77e-b6ecc83a91b5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173693-a7ca-e51f-0fe6-0c3ae79c0a68', '3a172747-fde5-e83f-d5df-a2bdb7779b93');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c90-3533-a69b-8389925077b9', '3a172c96-b3f0-3374-3b57-73251d8496bb');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c90-8aa4-3b40-bd0007dc3013', '3a172c96-b3ef-ab7b-9d6b-2e9db17f1836');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-1b50-bcce-bfc0d25ea8de', '3a172c96-b3f6-2ffe-a26d-42bdcc78eb53');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-5f4d-0cb2-c2090b97750c', '3a172c96-b3f1-65c7-91ce-dda46d1345e6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-5ffb-5602-4e4dfe8ff303', '3a172c96-b3f3-ff19-837b-36ac39b8a7cf');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-b0ba-4aaf-351fce366b76', '3a172c96-b3f1-65c7-91ce-dda46d1345e6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-decb-05fd-5f15009dbf50', '3a172c96-b3f0-9d80-a1c6-26974ef078ff');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-e8e1-7b8c-90715d0e86ea', '3a172c96-b3f6-2ffe-a26d-42bdcc78eb53');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-f2a8-995b-615509d46f4d', '3a172c96-b3f6-2ffe-a26d-42bdcc78eb53');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a3-9c91-feb5-2ca9-eac1aae1412d', '3a172c96-b3ed-daac-3d14-ca176a0980e9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-077e-c123-7d66b5681811', '3a172c97-2f88-b976-bf43-af4cfd9cb08e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-1467-b6d1-024fde3c808f', '3a172c97-2f8b-921a-1cf8-07ea845f74a5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-4d10-917d-06ea0b992ebc', '3a172c97-2f81-ec52-85ac-974340e01dcd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-5b50-96e6-15b999e58106', '3a172c97-2f89-249a-bb0d-9beec39cb10f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-9020-04c1-c2d1f78c592b', '3a172c97-2f81-ec52-85ac-974340e01dcd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-92cb-734c-06bf17e8cc9f', '3a172c97-2f8b-921a-1cf8-07ea845f74a5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-9792-8774-231cf6727382', '3a172c97-2f82-0247-87fa-3fe2ce0600cc');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-afbc-7c45-2dd1673c6eaf', '3a172c97-2f8b-921a-1cf8-07ea845f74a5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-e286-dbb4-092d4e556d86', '3a172c97-2f8b-6a07-780b-1c76fdf96659');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-e448-1f8e-3eb4f26b1589', '3a172c97-2f81-ec52-85ac-974340e01dcd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-7406-ec43-cd42-1a560d88f3b8', '3a172c97-2f8b-921a-1cf8-07ea845f74a5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-e83d-17b9-1c17-3cc6ea6b2e72', '3a172c86-cfec-e5c6-9adf-4bb8a9b3de13');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-e83d-a629-229b-3e5148f39fd6', '3a172c86-cfe5-f842-cf77-2b21a12a179f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-e83d-bbb7-aa4c-0c0ce413bc55', '3a172c86-cfe4-9d31-72d1-6bfcbb8ab300');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-e83d-c55b-ff3e-2d71aaa17d12', '3a172c86-cfec-e5c6-9adf-4bb8a9b3de13');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-e83d-efac-974e-c413eaa438e9', '3a172c86-cfe4-9d31-72d1-6bfcbb8ab300');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a7-e83d-f614-5e56-bfe5ddd2d021', '3a172c86-cfe7-7d8b-0482-7c6bce381860');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-2b2f-e149-4f1aee4a0b2f', '3a172c86-3a41-3179-1d38-a098424cc16f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-55ca-a077-6c56a003431d', '3a172c86-3a41-3179-1d38-a098424cc16f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-7e65-bb47-7c99f2601b4d', '3a172c86-3a3c-f801-58dd-28a17862ca91');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-82bb-7ccd-8519def3382d', '3a172c86-3a3a-9612-927e-dca9bc3c3933');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-8ba8-b398-6a0876d169a2', '3a172c86-3a37-8126-e42c-e62e130d9e8f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-9904-e86e-898e4e05c9ac', '3a172c86-3a3b-de1e-18fb-922a646932b8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-bede-8bda-b9e1de7eab1b', '3a172c86-3a41-3179-1d38-a098424cc16f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-d35e-0138-884a58649084', '3a172c86-3a37-8126-e42c-e62e130d9e8f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a8-e2ea-d9b4-35b2-8ee00c81d31e', '3a172c86-3a39-35e0-81be-01675b664603');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51ea-8f1a-0f97-0f9bd3d3c58e', '3a1709aa-54a3-2109-1ed4-a9167388a75d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51ea-da07-5c1d-7095f56a80fb', '3a1709aa-54a1-9c14-e426-043873a7f8d6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51eb-01aa-6aaf-351659a26d0b', '3a1709aa-54a3-2109-1ed4-a9167388a75d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51eb-1620-2f48-6c4902c03509', '3a1709aa-54a3-2109-1ed4-a9167388a75d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51eb-30db-7cdc-13a3ce4df937', '3a1709aa-54a0-b7e5-1564-ac15e0028cba');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51eb-327d-cccc-2d267b4def79', '3a1709aa-54a3-2109-1ed4-a9167388a75d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51eb-645f-e68f-b9fb5e8ad04c', '3a1709aa-54a0-b7e5-1564-ac15e0028cba');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51eb-6f19-bc8a-9834c36d7dd6', '3a1709aa-54a3-2109-1ed4-a9167388a75d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-51eb-b702-19e0-642106659297', '3a1709aa-54a3-2109-1ed4-a9167388a75d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-8ed4-2d7c-339f-0e3d1cf306f9', '3a172c56-9bb5-1e38-0620-62562b4f38ed');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-9fe7-326a-1c67-a95a034e9b67', '3a172c95-64f3-d901-60ae-7eec3bc49c12');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-9fe7-643b-601d-ee7d9bcf1114', '3a172c95-64ef-a90e-85ad-0be73a08a022');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-9fe7-6a27-0105-d261003f2595', '3a172c95-64f3-d901-60ae-7eec3bc49c12');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-9fe7-7f5e-4ece-e83db64d8e23', '3a172c95-64e9-0cb6-1383-35d3c83d7197');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-9fe7-b8e3-575b-5ad1fbd17a95', '3a172c95-64f3-d901-60ae-7eec3bc49c12');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-f60c-0aaf-e61f-9c0c6740b089', '3a172c83-b7de-c3b5-2b0a-61c0f080d183');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-f60c-341d-fde4-81d48c916fea', '3a172c83-b7de-c3b5-2b0a-61c0f080d183');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-f60c-550e-b9f0-6e41e820802d', '3a172c83-b7de-c3b5-2b0a-61c0f080d183');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-f60c-9f66-70bf-87151ae50b99', '3a172c83-b7d5-c7f9-b391-4b7c3d714b4c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-f60c-b84c-fbe9-c44aa0894327', '3a172c83-b7de-c3b5-2b0a-61c0f080d183');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736a9-f60c-f951-7222-fd7960eaa095', '3a172c83-b7dc-cfc8-d54e-00e5013302ba');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-1e18-d494-0322-cb03f741e3a0', '3a172c59-4231-dd26-e97a-a03876a84321');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-1e18-df2d-8c3f-423ce9587e3b', '3a172c59-4230-8e13-c1e6-bdb7abfa7a73');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-28da-247a-ce4d30bb5a8b', '3a16f3ad-7111-6964-eaee-61c804f1d988');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-47ba-a0a8-b4c40591af45', '3a16f3ad-710c-e5a0-2f60-d9772698d640');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-672a-4a03-717968158ffa', '3a16f3ad-710c-e5a0-2f60-d9772698d640');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-72a6-d276-8c88610f47a9', '3a16f3ad-7113-0019-2f07-3aeafd9bda9d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-aefd-d10d-11a81f66b04b', '3a16f3ad-710e-b4d7-7df6-23f2a6511e03');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-d99f-9b00-20ea5e3f5255', '3a16f3ad-710e-b4d7-7df6-23f2a6511e03');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-e1db-d676-2ff3913bc7ee', '3a16f3ad-7111-6964-eaee-61c804f1d988');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81d9-fedc-4a7b-e8117c402c23', '3a16f3ad-7111-6964-eaee-61c804f1d988');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81da-0e66-9a94-bd963619f6bd', '3a16f3ad-710f-4f0a-e099-61c71f9f927e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81da-4b24-291c-63ff4e66818f', '3a16f3ad-710e-b4d7-7df6-23f2a6511e03');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-81da-5f58-9c8e-9d288e603efd', '3a16f3ad-7115-1c7b-0fe9-963305852429');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-2fcc-573c-cb69ade1ccd5', '3a172c80-d9e2-5400-515f-8d4449fe9067');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-461f-7254-0b8108ecd479', '3a172c80-d9e3-13ec-b752-e0cd7e364c39');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-4bb7-9533-1fa2cdd3f9be', '3a172c80-d9db-805c-b977-ae6eb141a07e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-5d33-4900-245320dc043e', '3a172c80-d9df-08a1-6920-0ad6f3bdf56c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-89d1-8ace-aa8fd52c8ef1', '3a172c80-d9db-805c-b977-ae6eb141a07e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-b5d8-d19a-0731d39b5e83', '3a172c80-d9de-185d-d1e4-36fbc5e8df2e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-cfaf-08f8-8655b9c83a6b', '3a172c80-d9e3-13ec-b752-e0cd7e364c39');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736aa-f479-d15c-1d9d-41b835536dbb', '3a172c80-d9e3-13ec-b752-e0cd7e364c39');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-621a-3720-03fbd67fd145', '3a172c5e-7519-f66a-066a-6be2abbad856');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-72ea-6a6d-e2088aba9d67', '3a172c5e-7521-dcd8-65e1-81d7461f3980');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-82c6-5aa3-1964e8812f14', '3a172c5e-751c-f3c4-27e2-e8db26c68f6f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-8332-1679-26a5e5f12b61', '3a172c5e-7519-f66a-066a-6be2abbad856');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-84f1-de68-6f38cd12b48e', '3a172c5e-7519-f66a-066a-6be2abbad856');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-8c1a-b0a0-f0176ca7d695', '3a172c5e-751b-6c2e-b662-52926222fbd9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-8ff5-a040-e508960a1808', '3a172c5e-7521-dcd8-65e1-81d7461f3980');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-9877-a348-eee151e55395', '3a172c5e-7519-f66a-066a-6be2abbad856');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-b9aa-3895-5b3f371627fb', '3a172c5e-7519-f66a-066a-6be2abbad856');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-c809-8ebe-4b38d39b0480', '3a172c5e-7519-6817-3164-8d8941508bb6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-f254-ec26-e3feed4b1b01', '3a172c5e-751e-91b6-8724-b1bf55bf86a4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-7111-f683-625c-a8eec72ac373', '3a172c5e-7519-f66a-066a-6be2abbad856');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-bd3a-b278-23da-68b2281a58d2', '3a17270b-833c-40ba-fd75-09bdae80b2c2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-bd3a-c072-da62-9dc7972d1654', '3a17270b-833e-daa3-bf1c-1a9ad36a0e67');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ab-bd3a-c6d8-2251-1c4ae0b99009', '3a17270b-833c-40ba-fd75-09bdae80b2c2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-01a8-5c12-dac8-8dc61235225e', '3a172c62-5538-3f31-0429-1c3fc58dc359');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-01a9-2b10-fd24-7d75d3a158bb', '3a172c62-5537-b85e-4bba-82ed52529b5f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-01a9-788c-51ac-75afd08b7ddb', '3a172c62-553c-cd86-9e86-f9590b9827ab');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-01a9-87b1-7efb-e05143a18ae1', '3a172c62-553d-5d51-3f09-2c2a6ed9622d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-01a9-8a09-e3f0-12132043b600', '3a172c62-553c-cd86-9e86-f9590b9827ab');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-5032-18c8-defa-fea4e134b359', '3a172c59-4236-4071-40da-95c74a4d241b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-5032-52d6-bdbe-224c95c3d1cb', '3a172c59-4236-4071-40da-95c74a4d241b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-5032-54d2-6f46-4454f7593e23', '3a172c59-4231-dd26-e97a-a03876a84321');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-5032-620e-e5b4-e0aa91d8a8a3', '3a172c59-4237-d8fa-8d0b-256fafcbf9c2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-5032-83f8-2741-c4e793a1dc49', '3a172c59-4236-4071-40da-95c74a4d241b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-5032-aa7e-1f68-37a9c2714b5c', '3a172c59-4230-8e13-c1e6-bdb7abfa7a73');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-5032-fca5-279f-dece937ba932', '3a172c59-4236-4071-40da-95c74a4d241b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-b41b-0785-a13a-90a3132dee56', '3a172c56-9bb5-4104-6355-c4d57471b242');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-b41b-1c40-d9be-522014a3aec7', '3a172c56-9bb8-7800-e6e8-3cdf45ece219');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-b41b-29e4-c5de-d8d1fd45f82e', '3a172c56-9bb6-a1bb-2115-cf92261adff7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-b41b-423a-bdf3-62a703c34a07', '3a172c56-9bb5-1e38-0620-62562b4f38ed');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-b41b-6645-db3c-ff85768bf813', '3a172c56-9bbb-4072-016e-41fd76b8c229');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-b41b-7fb4-f746-f5bbdc70d2f3', '3a172c56-9bb5-1e38-0620-62562b4f38ed');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ac-b41b-a41b-f10c-07589c5115ef', '3a172c56-9bbd-785b-536b-e87015a55a30');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-05aa-d250-8f2e23ebfe66', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-0faa-d449-a5d4dd9b962d', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-1255-56ad-b04c22099863', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-49a7-130c-2b6092661b58', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-6685-d820-6a9f73b37833', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-6a70-241d-df2109686c3c', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-ac3a-ccbf-a1d1b889717b', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-b190-ad23-91c3182801ee', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-b5ad-f13b-69dde1bff472', '3a172c5b-1011-f05a-a9c9-454f13a3f2a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-bf36-27ac-54cbe767219f', '3a172c5b-100a-dd59-ee32-da416eaa39b1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-1f4e-d034-ed73-3d7aaa52a109', '3a172c5b-100b-56c0-7160-05f1a58758c8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948c-5526-e0d6-d67db5312a53', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948c-57ce-dad1-4936a1fe4338', '3a172c4f-a0b7-907b-4774-765cced9b934');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948c-6d3a-1a53-8f1bec1fc56d', '3a172c4f-a0be-122c-d868-992b8210efba');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948c-e31e-2975-6525478d5973', '3a172c4f-a0be-122c-d868-992b8210efba');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-29a3-44f4-705d2e58f01e', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-2a6e-8a0e-1a7df0d678d1', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-3176-903b-53c4cf510c7e', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-340b-5582-6c37a64517e3', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-4e51-5174-ca5d203e7789', '3a172c4f-a0b9-02b9-7620-835ebab4d620');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-7838-8676-01985f318b89', '3a172c4f-a0b8-7a1e-3960-fc55ad50ca2b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-799b-2612-75f997932062', '3a172c4f-a0b8-7a1e-3960-fc55ad50ca2b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-b134-bdfb-51a08545e6c5', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-b838-3bcf-efa6698c2a47', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ad-948d-d96f-9df9-ece35146fd1b', '3a172c4f-a0b5-fd80-8434-a84a4b831f51');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-2d19-19db-227d-870b3c251ce7', '3a172c4d-d9ec-a146-e3cf-f347291beff9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-2d1a-2a11-ffd9-51b6e15aba32', '3a172c4d-d9ea-9ed4-45b1-3a7f5c933eae');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-2207-2f4b-f26c9542a408', '3a172c47-600e-4fb6-a14a-36f71fa56533');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-2b26-896b-1b28a6d54efc', '3a172c47-6011-5fff-724d-dcd0714539ec');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-4d00-1c7e-54e011aec5cc', '3a172c47-600e-4fb6-a14a-36f71fa56533');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-55e4-44df-82bbdfeadd28', '3a172c47-600e-4fb6-a14a-36f71fa56533');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-9c51-07e8-11619c45849e', '3a172c47-6010-efef-3e07-7ed42e602463');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-a099-201f-6909d862078a', '3a172c47-600e-4fb6-a14a-36f71fa56533');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-aed6-17bd-70c74976c718', '3a172c47-600e-4fb6-a14a-36f71fa56533');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-cdf2-444f-58dad68d9683', '3a172c47-6011-5fff-724d-dcd0714539ec');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-7c18-e755-dcc8-ff936da9d849', '3a172c47-600e-4fb6-a14a-36f71fa56533');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-c2ea-12f4-5a64-615afb737744', '3a172c4e-f4cb-7392-50df-7412103d24b8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-c2ea-4d8e-73d0-c5f182c0cf18', '3a172c4e-f4cd-dcb2-61bf-a9c01977b655');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-c2ea-5ac2-d96e-112b24b36d05', '3a172c4e-f4cd-dcb2-61bf-a9c01977b655');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736ae-c2ea-e75e-d6b9-a4a3a60e839f', '3a172c4e-f4cb-7392-50df-7412103d24b8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-042b-aa70-05767d41bae2', '3a172c4b-b4ab-f32a-ac1d-e2a4f3ed649f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-2809-601b-71eecfb610d5', '3a172c4b-b4b2-3bcc-cf5a-ebab2cc6161c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-73ff-eb65-f2272037a790', '3a172c4b-b4af-ffc8-d424-f0d94056c471');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-a224-5ae0-3340f4e973d3', '3a172c4b-b4af-ffc8-d424-f0d94056c471');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-a31a-3e44-57fb3acf2d54', '3a172c4b-b4ad-1b68-7e8f-ce8ee81dc274');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-c70d-f826-b32a7093035d', '3a172c4b-b4ab-f32a-ac1d-e2a4f3ed649f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-e1b3-8bec-f0d74da69546', '3a172c6a-81b3-bf31-f535-89e36188b5fe');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-f4f4-847a-2a7a4e43ea25', '3a172c4b-b4ae-879f-2d52-9858e9875656');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-7bdb-f50a-1d92-94045c874097', '3a172c4b-b4ab-f32a-ac1d-e2a4f3ed649f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-bce5-f2ab-bd0e-b7645f2e01b2', '3a172c58-01cd-1f67-7f29-f11e1e2dcd8a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-bce6-384a-c76b-bcea03c9da08', '3a172c58-01cb-ccbd-a1ea-e81411360070');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736af-bce6-99af-eee3-5cc73809c90a', '3a172c58-01cd-0c99-d488-54495b0600ff');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-09ce-1ffd-51ca-e1a1ef3ae864', '3a172c55-1a8e-d37d-c776-9a274cad02d4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-09ce-73d3-e8c0-5c991a878398', '3a172c55-1a8c-abe8-01cb-0041f653c11c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-09ce-d541-c857-0ff91ddea3c4', '3a172c55-1a8e-283d-36d5-edfbc5e4f245');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-09ce-dff5-8091-e7f83416cf93', '3a172c55-1a8a-b5a2-3c20-eb21eba1403a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-54b5-0f9e-13ec-0ae071a436b6', '3a172c2d-8497-da8c-030e-1cf596d7c970');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-54b5-3dff-9f0e-03906001a11b', '3a172c2d-8497-da8c-030e-1cf596d7c970');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-54b5-5134-ec4c-aeb2ad325a67', '3a172c2d-8497-da8c-030e-1cf596d7c970');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-54b5-65c9-67b6-5bb4772359c7', '3a172c2d-8497-da8c-030e-1cf596d7c970');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b0-54b5-edf6-c868-a1fa3ae6e547', '3a172c2d-8497-da8c-030e-1cf596d7c970');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-44d1-32ad-9a69-c769ace3f38f', '3a172c2d-d446-55e1-77ce-77692625c97f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-44d1-4bd0-d778-dabacf6d28fb', '3a172c2d-d447-e309-1c82-3d32940f3b7c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-44d1-c209-0624-ecad268ff57f', '3a172c2d-d44a-951b-6553-fe33c13c1eab');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-44d1-dd44-2b72-9e3ca4f1e00c', '3a172c2d-d447-e309-1c82-3d32940f3b7c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-44d1-e041-ee9b-d90ce834bd6d', '3a172c2d-d447-e309-1c82-3d32940f3b7c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-44d1-f706-0b87-c7a2e318487b', '3a172c2d-d446-55e1-77ce-77692625c97f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56a-5f80-dfc0-8bed2f2e1494', '3a172c3f-6d53-cf59-26e5-adeb415e11b9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56a-6b74-d959-bb31de37073c', '3a172c3f-6d53-cf59-26e5-adeb415e11b9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56a-8c15-63c1-c8a58c8c1fb7', '3a172c3f-6d53-cf59-26e5-adeb415e11b9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56b-18e8-f6b1-76ee80b91cd7', '3a172c3f-6d53-cf59-26e5-adeb415e11b9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56b-2448-785e-3c6f7f3f687d', '3a172c3f-6d53-cf59-26e5-adeb415e11b9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56b-6263-8750-1b0d22c91400', '3a172c3f-6d55-466e-885a-48b7956361be');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56b-776e-4184-d0094655f9de', '3a172c3f-6d53-cf59-26e5-adeb415e11b9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56b-8d75-e92a-6b591012b2ed', '3a172c3f-6d56-e695-8c6c-09951dda9c35');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-a56b-cba9-cd6d-2eab76c236eb', '3a172c3f-6d59-12bb-9470-a440b4e43b6e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-ec10-1602-8510-333b4654072a', '3a17273c-ec48-0480-1b4e-9882808c8e11');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-ec10-b8c6-9745-6e66fcfb0943', '3a17272f-e054-d066-d9f6-f48b89e63cb7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-ec10-cdcb-d775-992bac0e7ed7', '3a17273c-ec48-0480-1b4e-9882808c8e11');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736b1-ec10-fbf6-d243-ccf5c5aa5f3e', '3a17272f-e054-d066-d9f6-f48b89e63cb7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d69-397e-1eae-4281e9a8554d', '3a170d6d-3186-2943-2f06-4411a980da1a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-065f-e132-fa421a76695a', '3a170d6c-5d36-7b7f-64b6-3b3cf7296f3a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-0a9b-5a49-7d98c62a3f14', '3a170d6c-5d34-f1c1-7352-24f80d7eb8a2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-1421-c3f9-5a94a9c47616', '3a170d6c-5d36-7b7f-64b6-3b3cf7296f3a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-3a8b-4cec-f487b90ae025', '3a170d6c-5d2f-90e0-71e3-b40fa2fd99a6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-3b9f-c7d5-0e4a196dee32', '3a170d6c-5d36-7b7f-64b6-3b3cf7296f3a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-b5a7-4a8d-dcb374e97c23', '3a170d6c-5d36-7b7f-64b6-3b3cf7296f3a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-b606-47f3-c1f3a789f3c8', '3a170d6c-5d34-f1c1-7352-24f80d7eb8a2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bb-0d6a-c27c-e48b-566afdd56545', '3a170d6c-5d2f-90e0-71e3-b40fa2fd99a6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bc-a1d9-b022-57b3-91ab5bbb926f', '3a172c2b-ac59-d990-ff12-48bc3ef849de');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bc-e9e4-104e-1647-a491f14c3e00', '3a172c2b-ac57-5b08-24f4-fe6b91e1dfc2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bc-e9e4-2bd8-192c-df5f01d177ce', '3a172c2b-ac57-5b08-24f4-fe6b91e1dfc2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bc-e9e4-41ae-9ed2-a1c13b75fd72', '3a172c2b-ac57-5b08-24f4-fe6b91e1dfc2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bc-e9e4-4dfa-9d20-f56cab86ea80', '3a172c2b-ac57-5b08-24f4-fe6b91e1dfc2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736bc-e9e4-5d2a-1bb3-ff1d45402752', '3a172c2b-ac59-d990-ff12-48bc3ef849de');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-0827-647a-163662088e26', '3a172c2c-5cb5-f06e-3f82-2f57b4ead941');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-0cd5-d068-6a758c607a13', '3a172c2c-5cb9-6e48-fb48-7849e8aa4e64');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-0d6e-60bb-1b2256a112b3', '3a172c2c-5cb5-f06e-3f82-2f57b4ead941');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-1368-a306-932cba23a6a6', '3a172c2c-5cb1-234f-465a-ecac5fe65ef2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-275d-f191-28f1c4a34c47', '3a172c2c-5cb9-6e48-fb48-7849e8aa4e64');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-3546-78e0-9ede9f02d146', '3a172c2c-5cb1-234f-465a-ecac5fe65ef2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-48c8-1ab0-647c07154b72', '3a172c2c-5cb3-42d4-6f6b-79eda2149ec2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-5569-fb37-d4bb9d630cc4', '3a172c2c-5cb1-234f-465a-ecac5fe65ef2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-5f43-11e3-8c6dc75cef3d', '3a172c2c-5cb1-234f-465a-ecac5fe65ef2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-8cbd-531a-fe03eec580d8', '3a172c2c-5cb8-4936-cee0-2a1b7db984f1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-abc7-2ab0-4f0236b2a568', '3a172c2c-5cb9-6e48-fb48-7849e8aa4e64');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-ae2d-9b9b-a54794d7add1', '3a172c2c-5cb3-42d4-6f6b-79eda2149ec2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-c205-1b15-19624d3b5ade', '3a172c2c-5cb1-234f-465a-ecac5fe65ef2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-c512-6e74-be66f72fad87', '3a172c2c-5cb1-234f-465a-ecac5fe65ef2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-fabd-4403-f13ac838b3d6', '3a172c2c-5cb2-efe7-8695-4cf6f048ca03');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-a0ad-fb9c-5f96-f090d101752b', '3a172c2c-5cb1-234f-465a-ecac5fe65ef2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-cf02-4686-3dcb-33011a04bf2a', '3a172ca7-c94a-82d5-6a4d-5a79ecd645cb');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c8-cf02-74a6-e0f5-a6dff506b59d', '3a172ca7-c946-ea33-de47-68e88355cb32');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c9-7159-0d10-52df-c5f86875aed2', '3a172c99-5678-2542-0edb-d495d09e6efe');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c9-7159-8f97-90ac-d537351bf034', '3a172c78-d014-2f5f-9313-df557a0b2ec0');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c9-7159-ab8b-58e2-3a14053f6c56', '3a172c78-d014-2f5f-9313-df557a0b2ec0');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c9-7159-b58f-c116-27a362005d2c', '3a172c99-5678-2542-0edb-d495d09e6efe');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a1736c9-7159-f21f-b1b9-9e9c44696045', '3a172c99-5678-2542-0edb-d495d09e6efe');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173734-0968-ea43-d3b3-ac02de398e51', '3a1708c1-4829-3d72-2711-59e851cebb1e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17ec48-055d-cb27-af2e-cb510b6f1c06', '3a17eaeb-b44b-f2ad-ab87-ec70691ea876');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17ec48-5d79-c004-765c-8cfcc962cece', '3a17eae7-7f38-cae0-492f-93893a7bcf7e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f001-fa1f-f254-1634-db7bc6caff8a', '3a17e5b8-b071-1eaf-4890-9f96d1aac095');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f003-b36c-3c65-6cfd-1e72b97ced84', '3a17b2c1-23d8-7fa7-ceb7-ff1ae9467328');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f003-b36c-4649-2eab-cf6f4a68cf8f', '3a17b2c1-23d6-521e-f166-ee9363bea0f7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f003-b36c-c925-7586-2af76e90153c', '3a17b2c1-23d8-7fa7-ceb7-ff1ae9467328');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f003-fac4-0967-83d7-22fd196b138c', '3a17b2c0-2e7b-5a5d-8d96-7466408ea2ab');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f003-fac4-558a-82fd-421a4a243b7b', '3a17b2c0-2e73-dbb9-b1d7-6cabdfe41c70');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f003-fac4-8615-580c-5eebcbe8a905', '3a17b2c0-2e7b-5a5d-8d96-7466408ea2ab');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f004-a495-969d-ee0e-6bbd0c536cd6', '3a17eb4b-3ee7-6fcd-07ae-b07df012e1af');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f004-f5c7-7a8c-da1b-915dd275fc2c', '3a17eb24-9d2c-2a5c-0c4e-a489c3ee36b4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f004-f5c7-da58-d681-c13aab63e5f3', '3a17eb24-9d2c-2a5c-0c4e-a489c3ee36b4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-3e57-0237-6d40-19b9b9d04fbf', '3a17eaeb-b44d-8dbe-31a5-377dea77ef66');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-3e57-1e6a-a100-fe469d8fddb7', '3a17eaeb-b44b-f2ad-ab87-ec70691ea876');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-3e57-23ff-715b-b501f914ac44', '3a17eaeb-b44b-f2ad-ab87-ec70691ea876');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-3e57-3c93-fda3-e1368042da43', '3a17eaeb-b44f-e469-2422-b75e85da4eaf');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-3e57-6b84-45ed-985362f62267', '3a17eaeb-b44a-a2e7-994f-6baa58948224');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-3e57-9b36-fde5-e00de3584374', '3a17eaeb-b44b-f2ad-ab87-ec70691ea876');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-3e57-e816-60c9-71dbce21bccb', '3a17eaeb-b44d-8dbe-31a5-377dea77ef66');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-797e-637b-508f-b140af447f72', '3a17eae9-7b60-d93b-34f9-f197b6b876ce');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-797e-de1d-d8a3-3d8e152b24e6', '3a17eae9-7b60-d93b-34f9-f197b6b876ce');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-ea31-0116-b0e2-a27b1bde9f3e', '3a17eae7-7f38-cae0-492f-93893a7bcf7e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-ea31-12a7-973f-ed8bbdaaabb3', '3a17eae7-7f35-696e-99ab-3ed90a7b976f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-ea31-9950-d111-8b73f6242db9', '3a17eae7-7f36-67c4-dd5d-70255f206e3e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f007-ea31-d8ef-7be8-706e104df00c', '3a17eae7-7f39-323c-2090-ea1299727bc3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-5773-bf56-843d-54d3586102b1', '3a17eac8-f1eb-22c6-6c93-a3e3ed7a00ab');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f422-13fd-ce18-343df903628c', '3a17e5ae-45d9-cefb-ddfb-cf3d2bae6ae1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f422-b6c6-9367-891b8553d744', '3a17e5ae-45d9-cefb-ddfb-cf3d2bae6ae1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f422-d96b-f9c8-ff2d80d498b0', '3a17e5ae-45d8-572f-a001-5c5428f0df6b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f423-6660-53cb-7166bb109ce0', '3a17e5ae-45d9-cefb-ddfb-cf3d2bae6ae1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f423-6c6f-d128-31f025b051c5', '3a17e5ae-45cf-9d42-8b2e-4059656bc0e1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f423-d503-7017-c5ebbc37e5e4', '3a17e5ae-45d1-fbb7-c3fa-8c78eec78793');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f423-dbce-efa5-9975cb4ed250', '3a17e5ae-45cf-9d42-8b2e-4059656bc0e1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f423-ebc9-d2f1-4ca20b0592b5', '3a17e5ae-45d8-f6c3-b014-6ced939570a9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f008-f423-ef66-7666-9c26c2f5beaf', '3a17e5ae-45d9-cefb-ddfb-cf3d2bae6ae1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f009-4a98-3ec4-7d1e-b3d89ae70eef', '3a17eb26-f461-ed35-77a2-48bbb8a052bf');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f009-4a98-9a2e-33bd-581d9ba11598', '3a17eb26-f461-ed35-77a2-48bbb8a052bf');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f009-4a98-b260-fe0b-77e1dac2b024', '3a17eb26-f470-e4ab-019e-b9e9b3823717');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-1444-419b-8af2-2637373b2ede', '3a172c9e-1bb3-4715-85d5-b84a2bdbe84a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-1444-74cd-86d8-cbc7fd61e41c', '3a172c9e-1bad-3dd2-13c8-3867909ad351');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-1444-d2b1-ae28-95ad201f6def', '3a172c9e-1bb3-4715-85d5-b84a2bdbe84a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-4f61-4503-5662-77dac45b3d55', '3a17eaef-5a0a-b458-36c5-d6807124f55a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-4f61-c208-8033-d45790d2e950', '3a17eaef-5a0a-b458-36c5-d6807124f55a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-4f61-cdc5-4f63-131bee5d04ef', '3a17eaef-5a0c-4432-eff4-b9411324cbf6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-cec8-43cd-1670-47ced4c23fb9', '3a17eb11-445d-e06c-3ac1-22e4da4a8a99');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-cec8-a84f-1be4-4d6aaa516256', '3a17eb11-445f-14d4-fa8b-be9af815c4a2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-cec9-1c92-9ae2-a6db8205f783', '3a17eb11-4457-a7a5-efd4-a51e33b2ddec');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-cec9-5e33-49b6-91f15fdcdc93', '3a17eb11-445a-7c98-465c-9cbce993556b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-cec9-64fe-d8b0-80d402409f09', '3a17eb11-445a-7c98-465c-9cbce993556b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00a-cec9-961a-fb34-7321f517d7e5', '3a17eb11-445a-7c98-465c-9cbce993556b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-0737-760b-28b67f4f9d06', '3a17e5b8-b06d-06e7-ca97-a5ab630be218');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-29c1-538d-793ec94a0d63', '3a17e5b8-b072-cd72-72a5-dd2989c09eb6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-29eb-85fe-db24fa5d0f9e', '3a17e5b8-b074-af17-ac17-4993ff9e0442');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-2ce1-9f79-71fe4986a6ab', '3a17e5b8-b067-50f8-e623-fafbe6bc89e1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-3ae9-8b0c-2624b518de10', '3a17e5b8-b06a-fd7a-e0af-9604be937569');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-4676-07a4-d8ffb2d03d55', '3a17e5b8-b072-cd72-72a5-dd2989c09eb6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-7160-91ad-83f1f76ce6e0', '3a17e5b8-b06b-16d6-9147-2dfcafce90e0');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-9731-1b20-18ed2108db76', '3a17e5b8-b072-cd72-72a5-dd2989c09eb6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-97f9-3a18-bf21a36f5388', '3a17e5b8-b06f-3dc3-0aeb-844069b6e1e1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-b2fd-2501-9b7481761de5', '3a17e5b8-b072-cd72-72a5-dd2989c09eb6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-c168-c381-78ddddcb1c15', '3a17e5b8-b074-af17-ac17-4993ff9e0442');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00b-bb8a-c3aa-fb66-3d5cf9a89f6e', '3a17e5b8-b071-1eaf-4890-9f96d1aac095');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-0750-c627-e5aa9d5859c4', '3a17e5b7-d174-b0f2-ca96-a6c960e5211f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-206e-843b-0137edfe7d9d', '3a17e5b7-d182-fa15-5d40-8b5bf538dac9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-2879-e11f-13c797dc22dc', '3a17e5b7-d175-09c6-e751-618bb28590e9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-2a59-5e28-7b32c393e290', '3a17e5b7-d174-b0f2-ca96-a6c960e5211f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-5d80-fc69-c18f9e366a26', '3a17e5b7-d182-fa15-5d40-8b5bf538dac9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-8c82-38f9-fb4cfc8b7213', '3a17e5b7-d177-fce8-d436-3661f89620da');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-95e1-a21b-2b7bda424292', '3a17e5b7-d182-fa15-5d40-8b5bf538dac9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-a0b2-0a7b-e0d3e8d78e05', '3a17e5b7-d174-b0f2-ca96-a6c960e5211f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-c86b-18a2-9d119a55ba79', '3a17e5b7-d17f-7c1f-f96f-af4523281a5b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00c-c446-ee2c-7645-e2fd3963d045', '3a17e5b7-d174-b0f2-ca96-a6c960e5211f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00d-c8a1-3e40-d75d-5a959a2e0683', '3a17eaf5-6de5-cc9a-2f42-aa92b29b8d03');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00d-c8a2-6dfb-2325-17cbf2dedff9', '3a17eaf5-6ded-a03d-2e22-14b4fda784cc');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f00d-c8a2-7d2f-c4ac-fcb6cd76ddef', '3a17eaf5-6ded-a03d-2e22-14b4fda784cc');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f01e-26ae-1f17-1022-4e4443450524', '3a17eb4a-2a79-9186-416c-47c661d5c3ce');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f01e-26ae-58c4-45be-f459633d1b1d', '3a17eb4a-2a78-0552-be9c-8047cdac0c54');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f01e-26ae-b1ff-335a-f79c6fc05af5', '3a17eb4a-2a78-0552-be9c-8047cdac0c54');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f01e-26ae-fa35-36f2-8cd8efca437a', '3a17eb4a-2a7f-a222-c5bc-1a4e861f8e89');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f01e-7a31-10bc-836a-3ca28db3d400', '3a17ec5a-4109-a7e2-5c07-443450cb7dc4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f032-5072-28f5-2d16-71923e992922', '3a17eabd-c36d-1025-6240-007cbfd4d085');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f032-5072-3985-f78b-0c1929b263a5', '3a17eabd-c372-e36c-ff7d-0df4b71f515a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f032-5072-3ffd-b78d-87330726284d', '3a17eabd-c36d-1025-6240-007cbfd4d085');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f032-5072-7036-350a-6ccf88772c0c', '3a17eabd-c36c-f484-6f00-3703e102ec58');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f032-5072-79b7-df82-f0cc9c6f8fb1', '3a17eabd-c36d-1025-6240-007cbfd4d085');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f032-5072-bdac-c70d-d83d81c064bf', '3a17eabd-c373-32c6-1eaa-36043159aacd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17f032-5072-cc80-150a-1486e926af4f', '3a17eabd-c36c-f484-6f00-3703e102ec58');
COMMIT;

-- ----------------------------
-- Table structure for User
-- ----------------------------
DROP TABLE IF EXISTS `User`;
CREATE TABLE `User` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `Username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Password` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `GroupID` int DEFAULT NULL,
  `CampusID` int DEFAULT NULL,
  `DepartmentID` int DEFAULT NULL,
  `PositionID` int DEFAULT NULL,
  `Enable` tinyint DEFAULT '1',
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of User
-- ----------------------------
BEGIN;
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (1, 'setup', '0a82ab634121ccebfabfca0b97e4952f2045dee63b9a8121d6f170829bb739fa', '管理员', '0000', 1, 1, 1, 1, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (2, 'yang', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', '杨军', '0000', 1, 1, 1, 2, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (3, 'zhou', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', '周英', '0000', 2, 2, 2, 2, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (4, 'dahong', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', '陈大宏', '0000', 2, 2, 2, 3, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (11, '111', '556d7dc3a115356350f1f9910b1af1ab0e312d4b3e4fc788d2da63668f36d017', '222', '444', 1, 1, 1, 1, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (12, '2221', '556d7dc3a115356350f1f9910b1af1ab0e312d4b3e4fc788d2da63668f36d017', '44', '123', 2, 2, 1, 2, 1);
COMMIT;

-- ----------------------------
-- View structure for advice_prompt
-- ----------------------------
DROP VIEW IF EXISTS `advice_prompt`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `advice_prompt` AS select coalesce(`p`.`UserID`,1) AS `prompt_userID`,`a`.`Advice_Module_ID` AS `prompt_advice_module_id`,`a`.`Advice_Type_ID` AS `prompt_advice_type_id`,coalesce(`p`.`Prompt`,(select `prompt`.`Prompt` from `prompt` where ((`prompt`.`UserID` = 1) and (`prompt`.`Advice_Module_ID` = `a`.`Advice_Module_ID`) and (`prompt`.`Advice_Type_ID` = `a`.`Advice_Type_ID`)) limit 1)) AS `prompt_text`,`a`.`ID` AS `AdviceID`,`a`.`Advice_Text` AS `Advice_Text`,`a`.`datetime` AS `datetime`,`a`.`Enable` AS `Enable`,`a`.`AI_Created` AS `AI_Created`,`a`.`OrderID` AS `OrderID`,`a`.`Prompt_ID` AS `Prompt_ID`,`a`.`Assign_User_ID` AS `Assign_User_ID`,`a`.`Advice_User_ID` AS `Advice_User_ID` from (`advice` `a` left join `prompt` `p` on(((`p`.`UserID` = `a`.`Advice_User_ID`) and (`p`.`Advice_Module_ID` = `a`.`Advice_Module_ID`) and (`p`.`Advice_Type_ID` = `a`.`Advice_Type_ID`)))) where (((`p`.`UserID` is not null) or `a`.`Advice_User_ID` in (select `prompt`.`UserID` from `prompt`) is false) and (`a`.`Enable` = 0));

SET FOREIGN_KEY_CHECKS = 1;
