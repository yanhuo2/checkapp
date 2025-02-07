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

 Date: 07/02/2025 11:15:44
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Advice
-- ----------------------------
BEGIN;
INSERT INTO `Advice` (`ID`, `OrderID`, `Advice_Module_ID`, `Advice_Type_ID`, `Prompt_ID`, `Advice_Text`, `Assign_User_ID`, `Advice_User_ID`, `datetime`, `Enable`, `AI_Created`) VALUES (1, '3a174b3c-7e80-bc28-8eb8-079e5a358503', 2, 1, NULL, '', 4, 2, '2025-02-07 10:58:33', 0, 0);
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Advice_Edit_Log
-- ----------------------------
BEGIN;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Checkin_Goal
-- ----------------------------
BEGIN;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Checkin_Record
-- ----------------------------
BEGIN;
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
) ENGINE=InnoDB AUTO_INCREMENT=319 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Customer
-- ----------------------------
BEGIN;
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (119, '362329199411050824', '赵燕芳', '15307036377', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (120, '362329199308070616', '张平平', '13335067983', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (121, '361127197312250624', '江彩虹', '18279378430', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (122, '362329198506206110', '章小虎', '13979363788', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (123, '361127200311030624', '张鑫霞', '18170383429', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (124, '361127200612191114', '叶宇华', '19979349449', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (125, '361127200601141138', '章松鹤', '18279376896', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (126, '362331200412022718', '张歆良', '15757411840', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (127, '362528200105226510', '唐志斌', '13647941417', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (128, '362202199905192050', '吴玉宣', '13879123668', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (129, '362329198909023538', '刘少庆', '15711555895', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (130, '362329198510140011', '黄天乐', '18170375195', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (131, '362329199311260015', '范启东', '18070537177', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (132, '362329199211181133', '何人彰', '15079873818', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (133, '362329196609064857', '张永长', '15870978799', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (134, '362329196610123076', '史继明', '13879397104', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (135, '362101197911121952', '郑文宾', '13879397122', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (136, '362329198107010882', '揭会青', '18379738726', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (137, '362329199110061140', '胡园园', '18279379580', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (138, '362329199309070829', '余美玲', '15270369813', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (139, '362329199407091113', '王海波', '18370334170', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (140, '362329197912121177', '万志文', '13870377826', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (141, '362329198808082512', '吴平', '18807987978', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (142, '362329197505083812', '陈永烈', '13870358350', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (143, '362329199006123014', '朱小罗', '18370396258', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (144, '362329198809062820', '王亚平', '13979314291', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (145, '361127198807160019', '涂永保', '15707084031', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (146, '362329196807121146', '盛忠兰', '19916096116', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (147, '362329196808171153', '盛四青', '19916096116', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (148, '362329195605010822', '吴荣花', '18270184044', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (149, '362329194406010833', '杨济春', '18270184044', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (150, '362329195412210051', '苏进鹏', '13907933723', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (151, '362329197210060015', '金景华', '18979372707', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (152, '362301198010102557', '史小军', '13870397686', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (153, '360102198206210510', '朱会军', '13879322129', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (154, '362329199202152517', '高样旦', '13576397131', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (155, '36232919591018532x', '许双英', '15946845325', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (156, '362329196807013874', '宋玄亚', '15270086788', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (157, '362101197504070318', '李稀昊', '13870354732', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (158, '362329198810220021', '章甜兰', '13755733389', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (159, '362301197403100531', '周敏', '13907937880', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (160, '362329200407160022', '胡艺可', '15107936420', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (161, '362329198604242211', '章伟', '13677061920', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (162, '362329199310051262', '盛晓晓', '15279359142', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (163, '361127202004240057', '李中屹', '18770818014', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (164, '362329198810200829', '万梦春', '15007038676', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (165, '362329197304290014', '卢海平', '13879367699', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (166, '361127199211292517', '何岸', '17770027477', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (167, '362329194803280028', '张仕珍', '13970361169', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (168, '232301197209015422', '赵富艳', '15344556723', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (169, '232301197505225416', '白振海', '18904850977', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (170, '361127200508170022', '舒静宇', '18270309001', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (171, '362329198705070818', '舒江春', '19880686975', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (172, '362329197710016651', '张玉明', '15946845766', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (173, '362101197811081930', '卢晓明', '15079399393', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (174, '36112720111021451X', '江顺昌', '15870908816', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (175, '361127200911304211', '段家乐', '15870908816', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (176, '361127200908312210', '张柯长', '15870908816', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (177, '36232919920924115X', '徐科科', '15083537256', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (178, '362329197310253033', '段又新', '18979306378', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (179, '362329196607150022', '田少荣', '13607935766', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (180, '362329198309292283', '朱画萍', '13417064316', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (181, '362329198107158924', '舒秋娥', '13317938533', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (182, '362329198708100082', '吴花', '15270386555', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (183, '370784198912065014', '李波', '15179036119', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (184, '362329199104085111', '周嘉伟', '15970392874', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (185, '362329198601120032', '余伟晖', '13870358055', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (186, '362330199809151786', '陈晓甜', '18170308779', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (187, '361127200307310017', '徐仂航', '18307935836', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (188, '362329196312068515', '李练帮', '15270386555', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (189, '362329196105150030', '王新胜', '13879348107', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (190, '362329196301092536', '李春站', '13979352053', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (191, '362329196510231141', '李木根', '13014434534', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (192, '36232919961119112X', '何智宇', '13870635112', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (193, '362329197512280822', '李冬花', '13576301866', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (194, '361127200509144264', '彭思瑶', '18270174212', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (195, '361127200510284512', '李高福', '19211535316', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (196, '36112720031109111X', '赵晨阳', '19525260823', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (197, '340222199501110020', '戴腊萍', '17855382678', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (198, '361127201309241195', '章成宇', '18595421026', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (199, '36112720121101252X', '朱忆萌', '18595421026', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (200, '36112720091111459X', '张洪波', '18595421026', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (201, '362329197207133041', '吴旭华', '15970339737', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (202, '361127201007064234', '施宇鹏', '18595421026', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (203, '362329199105050025', '谭莎莎', '15270386555', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (204, '361127201908280022', '李乐安', '15179333953', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (205, '362329200001210018', '谭昱', '18879310387', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (206, '362330198105260269', '张玉梅', '15270519136', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (207, '362329195704057642', '胡青莲', '15270519136', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (208, '362329197412260840', '占文英', '15270347031', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (209, '362329196512090020', '谭金凤', '18107932395', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (210, '362329196804180044', '卢青霞', '15107938659', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (211, '362329196906150014', '吴发保', '13617939999', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (212, '362329196912142846', '戴多兰', '15879355729', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (213, '361127199902124520', '程梦婷', '14796826146', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (214, '362329199712292528', '彭淑芝', '15079134227', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (215, '361127200512050648', '程烨', '17779805576', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (216, '361127200503050064', '吴若瑛', '15180366461', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (217, '361127200506040355', '周一', '15870535720', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (218, '361127200512180610', '江靓辉', '19970430669', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (219, '362329199411050824', '赵燕芳', '15307036377', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (220, '362329199308070616', '张平平', '13335067983', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (221, '361127197312250624', '江彩虹', '18279378430', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (222, '362329198506206110', '章小虎', '13979363788', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (223, '361127200311030624', '张鑫霞', '18170383429', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (224, '361127200612191114', '叶宇华', '19979349449', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (225, '361127200601141138', '章松鹤', '18279376896', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (226, '362331200412022718', '张歆良', '15757411840', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (227, '362528200105226510', '唐志斌', '13647941417', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (228, '362202199905192050', '吴玉宣', '13879123668', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (229, '362329198909023538', '刘少庆', '15711555895', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (230, '362329198510140011', '黄天乐', '18170375195', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (231, '362329199311260015', '范启东', '18070537177', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (232, '362329199211181133', '何人彰', '15079873818', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (233, '362329196609064857', '张永长', '15870978799', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (234, '362329196610123076', '史继明', '13879397104', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (235, '362101197911121952', '郑文宾', '13879397122', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (236, '362329198107010882', '揭会青', '18379738726', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (237, '362329199110061140', '胡园园', '18279379580', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (238, '362329199309070829', '余美玲', '15270369813', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (239, '362329199407091113', '王海波', '18370334170', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (240, '362329197912121177', '万志文', '13870377826', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (241, '362329198808082512', '吴平', '18807987978', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (242, '362329197505083812', '陈永烈', '13870358350', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (243, '362329199006123014', '朱小罗', '18370396258', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (244, '362329198809062820', '王亚平', '13979314291', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (245, '361127198807160019', '涂永保', '15707084031', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (246, '362329196807121146', '盛忠兰', '19916096116', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (247, '362329196808171153', '盛四青', '19916096116', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (248, '362329195605010822', '吴荣花', '18270184044', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (249, '362329194406010833', '杨济春', '18270184044', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (250, '362329195412210051', '苏进鹏', '13907933723', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (251, '362329197210060015', '金景华', '18979372707', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (252, '362301198010102557', '史小军', '13870397686', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (253, '360102198206210510', '朱会军', '13879322129', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (254, '362329199202152517', '高样旦', '13576397131', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (255, '36232919591018532x', '许双英', '15946845325', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (256, '362329196807013874', '宋玄亚', '15270086788', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (257, '362101197504070318', '李稀昊', '13870354732', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (258, '362329198810220021', '章甜兰', '13755733389', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (259, '362301197403100531', '周敏', '13907937880', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (260, '362329200407160022', '胡艺可', '15107936420', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (261, '362329198604242211', '章伟', '13677061920', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (262, '362329199310051262', '盛晓晓', '15279359142', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (263, '361127202004240057', '李中屹', '18770818014', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (264, '362329198810200829', '万梦春', '15007038676', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (265, '362329197304290014', '卢海平', '13879367699', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (266, '361127199211292517', '何岸', '17770027477', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (267, '362329194803280028', '张仕珍', '13970361169', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (268, '232301197209015422', '赵富艳', '15344556723', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (269, '232301197505225416', '白振海', '18904850977', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (270, '361127200508170022', '舒静宇', '18270309001', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (271, '362329198705070818', '舒江春', '19880686975', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (272, '362329197710016651', '张玉明', '15946845766', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (273, '362101197811081930', '卢晓明', '15079399393', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (274, '36112720111021451X', '江顺昌', '15870908816', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (275, '361127200911304211', '段家乐', '15870908816', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (276, '361127200908312210', '张柯长', '15870908816', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (277, '36232919920924115X', '徐科科', '15083537256', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (278, '362329197310253033', '段又新', '18979306378', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (279, '362329196607150022', '田少荣', '13607935766', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (280, '362329198309292283', '朱画萍', '13417064316', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (281, '362329198107158924', '舒秋娥', '13317938533', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (282, '362329198708100082', '吴花', '15270386555', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (283, '370784198912065014', '李波', '15179036119', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (284, '362329199104085111', '周嘉伟', '15970392874', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (285, '362329198601120032', '余伟晖', '13870358055', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (286, '362330199809151786', '陈晓甜', '18170308779', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (287, '361127200307310017', '徐仂航', '18307935836', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (288, '362329196312068515', '李练帮', '15270386555', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (289, '362329196105150030', '王新胜', '13879348107', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (290, '362329196301092536', '李春站', '13979352053', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (291, '362329196510231141', '李木根', '13014434534', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (292, '36232919961119112X', '何智宇', '13870635112', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (293, '362329197512280822', '李冬花', '13576301866', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (294, '361127200509144264', '彭思瑶', '18270174212', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (295, '361127200510284512', '李高福', '19211535316', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (296, '36112720031109111X', '赵晨阳', '19525260823', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (297, '340222199501110020', '戴腊萍', '17855382678', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (298, '361127201309241195', '章成宇', '18595421026', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (299, '36112720121101252X', '朱忆萌', '18595421026', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (300, '36112720091111459X', '张洪波', '18595421026', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (301, '362329197207133041', '吴旭华', '15970339737', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (302, '361127201007064234', '施宇鹏', '18595421026', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (303, '362329199105050025', '谭莎莎', '15270386555', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (304, '361127201908280022', '李乐安', '15179333953', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (305, '362329200001210018', '谭昱', '18879310387', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (306, '362330198105260269', '张玉梅', '15270519136', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (307, '362329195704057642', '胡青莲', '15270519136', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (308, '362329197412260840', '占文英', '15270347031', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (309, '362329196512090020', '谭金凤', '18107932395', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (310, '362329196804180044', '卢青霞', '15107938659', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (311, '362329196906150014', '吴发保', '13617939999', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (312, '362329196912142846', '戴多兰', '15879355729', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (313, '361127199902124520', '程梦婷', '14796826146', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (314, '362329199712292528', '彭淑芝', '15079134227', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (315, '361127200512050648', '程烨', '17779805576', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (316, '361127200503050064', '吴若瑛', '15180366461', '女');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (317, '361127200506040355', '周一', '15870535720', '男');
INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (318, '361127200512180610', '江靓辉', '19970430669', '男');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a14f64c-5f1b-fd93-a322-0a3f7dbbfaab', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15a640-d174-3c26-4fc9-ae8fbdcca537', '脑电图+脑地形图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15a643-aaae-d5be-d599-dc2a8a36721d', '脑电图+脑地形图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15a645-24a3-d29c-6c3b-cd2f14a775f6', '脑电图+脑地形图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15ab87-dd59-0ecb-45ff-b385163d1fe3', '子宫附件彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15abc8-272c-5690-281e-4f0c12326246', '头颅MRI平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15e2ab-e08d-b596-8065-94af9667d35e', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15e2ab-e099-19a8-af6d-32709185b909', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15e2ab-e09c-1072-5139-274c422dd663', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15e2ab-e0a0-c0ac-c4d3-e6ee06f8b9e4', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15e2f2-7037-3b80-66ee-4df76ce7164a', '甲状腺彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15e7cd-43bd-3e96-d201-75d7b7c8f70d', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15e7cd-43c9-9b6a-d45d-8764b023b7d6', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15ecfb-ac3d-ec63-b47e-e827fa060d13', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15ecfb-ac42-29e5-afcc-bab9d1d4cc3a', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15ecfb-ac46-298b-fabe-7b6cab2bc221', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15ecfb-ac5a-d8c1-85d5-2f66b150033f', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a15f20d-c212-d073-feb1-93ee195c8bd7', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1677e8-d25b-9fa4-4f0a-1739f421ed6a', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1677e8-d263-2095-d791-a1bb4e86fd2f', '五分类血常规+有核红细胞计数');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17271c-7bd8-f841-a901-052bf556d787', '女C12多种肿瘤相关抗原(外送艾迪康)');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17271c-7bda-c8ba-5ad5-10d378f375fc', '肝胆胰脾、泌尿系统、子宫附件彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17271c-7bdd-bc6c-99a6-59b2b0348b16', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17271c-7bde-853e-0abc-8f37afd4d8b5', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17271c-7be0-9604-bd99-4af47cc965ed', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172720-b7cb-2cbb-06de-0c422a518c55', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172720-b7cc-3873-7e65-ce4b302e48df', '男C12多种肿瘤相关抗原');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172720-b7ce-34e3-f458-ac91062dfbd6', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172720-b7d0-7620-f5b2-6ca6d4a709c8', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172720-b7d2-1a80-937d-20ab5864d306', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172720-b7d3-2775-d628-c10f212b4593', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17272f-e054-d066-d9f6-f48b89e63cb7', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f72-685a-400b-3127a9340624', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f73-097d-693a-3501dbef5047', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f74-4936-a228-c594fadcd30b', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f75-3c1d-dc9b-b3bf24300485', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f76-2c7f-4964-efc9dd6a479b', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f78-6790-e18d-297dc6d54da8', '胸部正位片');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172733-7f7a-fa5d-cbac-2e00adb326c8', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17273b-433a-1544-a21f-a84224911600', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17273b-433b-9a3c-bd64-36deb85d8d3f', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17273b-4340-b379-53ef-0b4570dbf44d', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17273b-4343-1530-df0a-30d9d7f6882e', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17273b-4345-31a3-b495-1912904601ac', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17273c-ec48-0480-1b4e-9882808c8e11', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172747-fde5-e83f-d5df-a2bdb7779b93', '肝胆胰脾、泌尿系统、子宫附件彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172747-fdea-6a04-b77e-b6ecc83a91b5', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17274a-6840-6c68-7a63-241144e77da9', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17274a-6842-3bcd-4ef9-d96a5bfecbb9', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17274a-6843-c3d9-da6b-3c0846b7f88b', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17274a-6847-a962-ce6b-f726ac99dc5e', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17274a-6849-a504-d4e0-9a6ae649813b', '男C12多种肿瘤相关抗原');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172762-67fa-1202-dd70-658e5eac0d4a', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172762-67fc-4985-6754-be745c09e9b8', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172762-67fd-1cf9-00b8-82a490be6dd2', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172762-67ff-eb5e-d40a-02a43a919078', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172762-6800-e827-c421-c8ccf9d76fcd', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172763-b00e-b032-816d-1df05424f2e9', '血脂七项');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c39-ed5f-4e59-f4c4-1ced7b1d4f16', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c39-ed63-8413-c760-c07678d1da14', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d53-cf59-26e5-adeb415e11b9', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d55-466e-885a-48b7956361be', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d56-e695-8c6c-09951dda9c35', '碳14呼气试验');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c3f-6d59-12bb-9470-a440b4e43b6e', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c46-7a9d-0924-0790-b6eb7bbc9b3f', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c46-7a9f-7901-cb8a-0709f4b10bd8', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c46-7aa1-a0f4-3189-0e04d9ce71b2', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c46-7aa3-17b7-0d49-26417042c514', '男C12多种肿瘤相关抗原');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c51-18a1-0668-acc3-5dbc22044aa4', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c51-18a6-7850-76ab-0b72f1e2d076', '五分类血常规');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c5b-24a6-bc35-432f-5929b9c18afb', '血脂七项');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c69-1fd3-978b-06ab-4b81168130d2', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c69-1fd4-9e1b-923a-1d33cfeacd6d', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c6a-81b3-bf31-f535-89e36188b5fe', '餐后1小时血糖');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c78-d014-2f5f-9313-df557a0b2ec0', '鼻咽部CT');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c7e-733e-d7a8-0c3d-b380b76278d9', '泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c7e-734c-b385-500f-843626762bad', '五分类血常规');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c92-9b79-aee5-c9bd-ec1a95c1ca10', '女C12多种肿瘤相关抗原(外送艾迪康)');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c92-9b7a-9e55-2b1e-9729eaaacf56', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172c92-9b7b-dd67-0181-12e9e7cfe1f4', '血脂七项');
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
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172ca7-c946-ea33-de47-68e88355cb32', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172ca7-c94a-82d5-6a4d-5a79ecd645cb', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172cb8-6fba-9486-065a-001f7d14d89c', '肝胆胰脾、泌尿系统彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172cb8-6fbe-e6fc-e404-7bde8974c908', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a172cbe-7fdc-98b5-d269-f65e756f9bd7', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173690-0712-9272-0311-d6cebf4d7e66', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173690-0714-8f85-8dcc-280126bf4d46', '甲状腺彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173690-0717-69c8-1aeb-8d913aaf35e7', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173690-0717-8167-613f-d62e1619ce11', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173690-071a-55fc-3744-40c7a5685875', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173696-f43f-596d-36fc-770ce62886c7', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173696-f441-ab1e-9ccc-97bb8fc99b3b', '血流变测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173696-f443-4a95-bd6e-2d6d38e990c7', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173696-f448-747a-30e5-f6159bf59c40', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173696-f44a-0ba8-f045-c19fa63aa870', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1736a8-c1db-f947-d397-76f4779a5742', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1736a8-c1dc-53dc-93b9-854d21bfb2f0', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1736a8-c1de-b1ea-9a07-0059dc021216', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a1736e4-57cb-6fd6-cc5d-f6c4006bd114', '髋关节MRI平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a17370f-5c71-d700-b7db-df7bedc2a46f', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bb8-3899-025e-b4c1-965300bc7244', '女C12多种肿瘤相关抗原(外送艾迪康)');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bb8-389c-c854-d904-68599e4b6963', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bb8-38a1-852d-8ef6-c72a1dba682e', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bb8-38a2-8597-d622-643e294f2f2b', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bb8-38a3-1214-248c-c24e0ed8f162', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6ba4-4302-455f-083cc12a1e16', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6ba5-0665-47bd-2ee200a3a9b8', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6ba6-7f17-8a09-bea05a00b5bf', '胸部正位片');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6ba7-8efd-b2b5-57b77ef2c862', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6ba9-fd8a-c253-a8ec9984ab0e', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6baa-ac2f-109b-3483234e9465', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6bab-1137-b2c6-64d2e264337c', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6bac-5ca1-904d-e031f8d553d6', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bbc-6bae-060c-4de0-19ecfdc2d652', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bc4-20d2-c239-1bf7-8d02d1ee4542', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4df0-e584-4627-ecd6172c6c9a', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4df1-e823-829e-e900f98df616', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4df3-36f3-b855-049a52b5e109', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4df5-6e16-bb81-3c7fcc6f055d', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4df6-2565-60ac-480b4dc73c94', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4df7-3c71-5857-d41924b2b973', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4dfa-5673-0298-936c747d557c', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4dfb-903e-b498-e4a96d968435', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd1-4dfc-5a0a-ecc0-dbd7fc8148cb', '男C12多种肿瘤相关抗原');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd3-2256-f37a-90df-961af76429ea', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd3-2257-8d9b-deb0-249c7f2b9f36', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd3-225e-b5b8-4d80-0e47c2537bfd', '胸部CT平扫');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd3-225f-b2be-39e5-1316edb20a58', '肝胆胰脾、泌尿系统、子宫附件彩超');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd7-db29-a396-0a79-3d0de9395439', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd7-db2c-ad80-a80a-b53cc032fa79', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd7-db2e-3903-dba5-b822a263cca8', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd7-db2f-a1cf-2bfc-47768e0a5255', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bd7-db33-9bd5-5299-da0f487466da', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173be3-fd9f-5e4d-a5e0-c1df0a825ea1', '心肌酶谱');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173be3-fda0-dfcf-f160-43d69b7db879', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173be3-fda1-77fe-20c7-924796198801', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173be3-fda3-69d9-875e-08ffaa468e57', '餐后1小时血糖');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173be3-fda4-9bf9-6288-69ccaa6ce20f', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173be5-9827-9777-c82c-6819f40ab71d', '乙肝五项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bf0-49fc-1b25-c6b0-b8eba9ffa7c0', '肝胆胰脾彩超检查');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bf0-49ff-8df6-7675-75229dfa4d45', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bf0-4a00-4a5c-2fde-fb7577148c52', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bf0-4a02-868f-86d4-fe41d469c52e', '肾功能三项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bf0-4a03-973a-e1c4-d0fc86250eb9', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bf0-4a05-cde1-4a37-b77ba4629be3', '五分类血常规');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173bf0-4a07-fbd1-b0b2-e6cca03ff98d', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173c23-143f-7512-4302-836d138d16e9', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173c23-1440-c35d-6201-a0bd3a34a0d5', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173c23-1441-18a3-da1a-9119ef35ba9e', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173c23-1443-0a66-6a2a-48bebdb02b67', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173c3b-3469-21fb-5dd5-ade02230419e', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a173c52-eeb6-224a-0bda-fe03ae5f80a2', '肝功能七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a174b2a-d8c7-008a-b90f-4ad1dfff8362', '血脂七项');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a174b2a-d8cd-0a5d-932e-67dde794858b', '五分类血常规+有核红细胞计数');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a174b2a-d8ce-e0b9-8847-8106979e3399', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a174b3c-8d58-46af-21a7-e28cdf3ac9c5', '常规心电图');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a174b3c-8d59-4241-e35e-10613e09f14b', '血糖测定');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a174b3c-8d5b-414d-9506-e6b05e950251', '身高体重血压腰围臀围');
INSERT INTO `Exam` (`examId`, `examName`) VALUES ('3a174b62-2cab-6b32-f1c9-c3781584075d', '肝功能七项');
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
) ENGINE=InnoDB AUTO_INCREMENT=201 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Orders
-- ----------------------------
BEGIN;
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (1, '3a1728dd-2d05-6389-9896-4d798c380d44', '362329199411050824', '2412300076', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (2, '3a172733-7183-1396-345d-f8dd75cb61f4', '362329199308070616', '2412300031', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (3, '3a172747-f152-8647-81ed-8ae8911ddae0', '361127197312250624', '2412300040', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (4, '3a172c96-a4f8-8eff-ab83-7916b508c787', '362329198506206110', '2412310040', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (5, '3a172cdf-6f47-5224-8afe-45250d7f7495', '361127200311030624', '2412310051', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (6, '3a172dcf-cf29-684f-9bad-8451c570797e', '361127200612191114', '2412310053', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (7, '3a172df3-67ee-991f-b3e3-23d258dab659', '361127200601141138', '2412310056', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (8, '3a172c97-2162-74bd-9803-bb307bb2e8a1', '362331200412022718', '2412310041', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (9, '3a172c86-c13b-f651-be8d-9ac5616fa17e', '362528200105226510', '2412310036', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (10, '3a172c86-2be5-a2e3-07e5-0a1b27d756ae', '362202199905192050', '2412310035', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (11, '3a1709aa-4244-2345-79ef-83be414f61a6', '362329198909023538', '2412240049', '2024-12-24 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (12, '3a172c83-aa93-65e8-7225-5e7153bcaf9c', '362329198510140011', '2412310034', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (13, '3a172c80-ccdd-cc18-68e4-ea58fd12ffd1', '362329199311260015', '2412310033', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (14, '3a172c5e-663a-4ca2-1b80-271f617ba929', '362329199211181133', '2412310025', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (15, '3a172c4f-9281-ac90-02eb-2977ecdf26ca', '362329196609064857', '2412310016', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (16, '3a172c47-4f8e-0610-8dd7-0f03ae40f4d4', '362329196610123076', '2412310010', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (17, '3a172c3f-5eed-9b2b-3ed1-dd92baced76b', '362101197911121952', '2412310008', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (18, '3a17272f-c097-ce48-fcba-c97c7f03af0f', '362329198107010882', '2412300027', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (19, '3a172c95-5792-05e3-ff8e-58acb4a00a21', '362329199110061140', '2412310039', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (20, '3a16f3ad-640c-c436-fd3c-64a527dcf01a', '362329199309070829', '2412200011', '2024-12-20 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (21, '3a17270b-6ed9-d858-679a-41c041fa3283', '362329199407091113', '2412300001', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (22, '3a172c62-4841-4f59-62a6-bcfbcbf72d23', '362329197912121177', '2412310026', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (23, '3a172c59-3547-1960-c156-2afea4b4c24e', '362329198808082512', '2412310022', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (24, '3a172c56-8e76-0f5d-0689-8dc175c66ba6', '362329197505083812', '2412310020', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (25, '3a172c5b-030c-13fe-8b0a-a50395d69b2a', '362329199006123014', '2412310023', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (26, '3a172c57-f31c-782f-d82d-1f16812eacb4', '362329198809062820', '2412310021', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (27, '3a172c55-0dc9-fc46-af3f-2f8176ea7d14', '361127198807160019', '2412310019', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (28, '3a172c4d-cf96-a1c2-9d48-e0d890b14b1e', '362329196807121146', '2412310014', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (29, '3a172c4e-ea23-69c0-153c-61ffa9573422', '362329196808171153', '2412310015', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (30, '3a172c2d-79df-fbc0-45d8-7c61158d6e0a', '362329195605010822', '2412310003', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (31, '3a172c2d-ca34-c6ee-7cf7-ba1fab060751', '362329194406010833', '2412310004', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (32, '3a172c4b-a82e-4790-84d8-ffece64fba1f', '362329195412210051', '2412310012', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (33, '3a170d6c-4f4e-baed-caa8-73d33627b3c5', '362329197210060015', '2412250013', '2024-12-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (34, '3a172c2b-9bb7-0b1e-d329-7dee1838923a', '362301198010102557', '2412310001', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (35, '3a172c2c-4ea5-4473-ccad-a71b0caf19ab', '360102198206210510', '2412310002', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (36, '3a172ca7-bc7b-af41-e030-b262fbff9d90', '362329199202152517', '2412310046', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (37, '3a172c78-c46a-e9db-761d-77a34b045ef2', '36232919591018532x', '2412310031', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (38, '3a1708c1-3929-7af0-40c5-f5ac4957904f', '362329196807013874', '2412240046', '2024-12-24 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (39, '3a1736a8-b382-3df2-d0cb-5daad0cbe508', '362101197504070318', '2501020008', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (40, '3a172c7e-65e1-4ebe-0aa4-bc373b493180', '362329198810220021', '2412310032', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (41, '3a173696-e3e3-d2f8-d19b-9f0747419706', '362301197403100531', '2501020004', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (42, '3a1736ba-fd7c-8ac1-dcfa-060aacab4720', '362329200407160022', '2501020009', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (43, '3a172762-5b09-88a8-3051-ef28d397cf1c', '362329198604242211', '2412300056', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (44, '3a172c51-09f5-0518-e60f-c15de4eec139', '362329199310051262', '2412310018', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (45, '3a17370f-52fc-7989-d053-5cb8f6c8423e', '361127202004240057', '2501020015', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (46, '3a1736e4-45f8-f34c-bcd5-e2aa8e554724', '362329198810200829', '2501020012', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (47, '3a172c5b-1968-c167-6eaf-be133fdb06d2', '362329197304290014', '2412310024', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (48, '3a172c39-e11e-a813-5ffb-1de6a558ff11', '361127199211292517', '2412310006', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (49, '3a17271c-6f69-05de-9776-4619488b6a62', '362329194803280028', '2412300011', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (50, '3a173814-1e8f-18c7-3e63-8dfa027ba2bf', '232301197209015422', '2501020017', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (51, '3a173814-c823-1b1c-747b-c1fbf794e46b', '232301197505225416', '2501020018', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (52, '3a17381a-fc26-33ff-bdfb-8780b04dfd5a', '361127200508170022', '2501020019', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (53, '3a172732-4f60-d02e-6fdf-5bc5afb9950e', '362329198705070818', '2412300029', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (54, '3a17273b-38c0-06b6-0648-4b735a70cef1', '362329197710016651', '2412300035', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (55, '3a172cb8-652f-63f9-3185-45299ba8aeaa', '362101197811081930', '2412310048', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (56, '3a15a640-c3a7-9385-2284-ef22c9295f7c', '36112720111021451X', '2410160024', '2024-10-16 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (57, '3a15a645-17fe-6d47-0c36-6d31bbc640a9', '361127200911304211', '2410160029', '2024-10-16 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (58, '3a15a643-9d8c-a0d9-15ff-42cb5e9e9086', '361127200908312210', '2410160027', '2024-10-16 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (59, '3a162b02-da60-fdf8-58e4-e3e3e7f7ae42', '36232919920924115X', '2411110022', '2024-11-11 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (60, '3a15f20d-b8bb-765d-6132-9e30313e3a7d', '362329197310253033', '2410310005', '2024-10-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (61, '3a15ecfb-9ee2-7301-3f6e-87a23a207c2c', '362329196607150022', '2410300013', '2024-10-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (62, '3a15e7cd-3548-b7bd-f250-f7a13f72715e', '362329198309292283', '2410290002', '2024-10-29 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (63, '3a15e2ab-d277-efbc-ec8c-a0b58e8c3563', '362329198107158924', '2410280006', '2024-10-28 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (64, '3a172c92-8eed-1768-045f-581c637277b1', '362329198708100082', '2412310038', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (65, '3a172c46-6bcd-08c1-49ae-6f0179f717e1', '370784198912065014', '2412310009', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (66, '3a17274a-59bb-6423-e8d5-3008d40562df', '362329199104085111', '2412300041', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (67, '3a172720-a9f0-2377-8cf5-1400f99d002a', '362329198601120032', '2412300012', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (68, '3a17368f-f490-8538-f7d8-555e0510dff0', '362330199809151786', '2501020001', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (69, '3a172cbe-70ee-d3fe-e4b4-9135ad8daa2d', '361127200307310017', '2412310049', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (70, '3a172c69-1349-1fe9-5b8b-3866950a2341', '362329196312068515', '2412310028', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (71, '3a173bbc-5efd-546b-4792-ab64784bed10', '362329196105150030', '2501030003', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (72, '3a173bc4-14b9-167e-b9ff-357ace7e5f2c', '362329196301092536', '2501030005', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (73, '3a173c23-04c7-7be6-099c-1d7f871e46b3', '362329196510231141', '2501030013', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (74, '3a173bf0-37c2-73a4-acd8-07fe7eeb6f70', '36232919961119112X', '2501030011', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (75, '3a173bd7-cddb-79bc-043c-a047bf2fd06a', '362329197512280822', '2501030008', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (76, '3a173c1d-434f-e731-1bff-8b897a0340b9', '361127200509144264', '2501030012', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (77, '3a173c23-fb10-2207-b57b-b271a465f975', '361127200510284512', '2501030014', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (78, '3a173c52-e155-733b-7b0d-9c08fbfe9a96', '36112720031109111X', '2501030017', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (79, '3a1677e8-c206-55c2-7331-de659cf61db7', '340222199501110020', '2411260002', '2024-11-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (80, '3a15d4a2-b64d-fc75-2abe-2c5206ccd3cb', '361127201309241195', '2410250014', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (81, '3a15d4a4-1743-7fd8-8221-55d61b4bcc82', '36112720121101252X', '2410250015', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (82, '3a15d4a6-2d19-f2ed-de76-73a612cd3029', '36112720091111459X', '2410250017', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (83, '3a15ab87-cd6c-f7a1-cc4e-f622f2e471c0', '362329197207133041', '2410170009', '2024-10-17 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (84, '3a15d4a7-d7a5-4cb6-45dd-0e66de2f40fc', '361127201007064234', '2410250018', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (85, '3a173c2b-c9b8-997b-2deb-c219f1318e63', '362329199105050025', '2501030015', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (86, '3a173c3a-9526-3989-137e-8a1eba6687f6', '361127201908280022', '2501030016', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (87, '3a14f64c-4fd1-f307-a5f7-55542d327075', '362329200001210018', '2409120010', '2024-09-12 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (88, '3a173be5-8aea-6725-40fe-4d5813e0378a', '362330198105260269', '2501030010', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (89, '3a173be3-ef76-6783-3b80-642e37b517e3', '362329195704057642', '2501030009', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (90, '3a173bb7-0ecc-7de0-14d2-7b84bf9de4f1', '362329197412260840', '2501030001', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (91, '3a173bb8-2bdf-ea33-5279-2ca03b905120', '362329196512090020', '2501030002', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (92, '3a173bd3-1455-4bb4-b8c8-9204953031fd', '362329196804180044', '2501030007', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (93, '3a173bd1-3e25-cc65-ea52-ff9b2d2cb7e3', '362329196906150014', '2501030006', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (94, '3a174b2a-cb37-00cd-6a7c-994ad575cd9a', '362329196912142846', '2501060003', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (95, '3a172763-a5ea-caf6-201b-619f79d17827', '361127199902124520', '2412300057', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (96, '3a174b3c-7e80-bc28-8eb8-079e5a358503', '362329199712292528', '2501060008', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (97, '3a174baf-6a73-3deb-1c47-b12acfedecd4', '361127200512050648', '2501060021', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (98, '3a174b2b-9bc2-e164-9839-db120fb7f5f6', '361127200503050064', '2501060004', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (99, '3a174b56-e78e-c5d3-8464-d7fce2e100e6', '361127200506040355', '2501060010', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (100, '3a174b62-1a1a-064a-0a7f-e27b1c5b179c', '361127200512180610', '2501060011', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (101, '3a1728dd-2d05-6389-9896-4d798c380d44', '362329199411050824', '2412300076', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (102, '3a172733-7183-1396-345d-f8dd75cb61f4', '362329199308070616', '2412300031', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (103, '3a172747-f152-8647-81ed-8ae8911ddae0', '361127197312250624', '2412300040', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (104, '3a172c96-a4f8-8eff-ab83-7916b508c787', '362329198506206110', '2412310040', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (105, '3a172cdf-6f47-5224-8afe-45250d7f7495', '361127200311030624', '2412310051', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (106, '3a172dcf-cf29-684f-9bad-8451c570797e', '361127200612191114', '2412310053', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (107, '3a172df3-67ee-991f-b3e3-23d258dab659', '361127200601141138', '2412310056', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (108, '3a172c97-2162-74bd-9803-bb307bb2e8a1', '362331200412022718', '2412310041', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (109, '3a172c86-c13b-f651-be8d-9ac5616fa17e', '362528200105226510', '2412310036', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (110, '3a172c86-2be5-a2e3-07e5-0a1b27d756ae', '362202199905192050', '2412310035', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (111, '3a1709aa-4244-2345-79ef-83be414f61a6', '362329198909023538', '2412240049', '2024-12-24 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (112, '3a172c83-aa93-65e8-7225-5e7153bcaf9c', '362329198510140011', '2412310034', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (113, '3a172c80-ccdd-cc18-68e4-ea58fd12ffd1', '362329199311260015', '2412310033', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (114, '3a172c5e-663a-4ca2-1b80-271f617ba929', '362329199211181133', '2412310025', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (115, '3a172c4f-9281-ac90-02eb-2977ecdf26ca', '362329196609064857', '2412310016', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (116, '3a172c47-4f8e-0610-8dd7-0f03ae40f4d4', '362329196610123076', '2412310010', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (117, '3a172c3f-5eed-9b2b-3ed1-dd92baced76b', '362101197911121952', '2412310008', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (118, '3a17272f-c097-ce48-fcba-c97c7f03af0f', '362329198107010882', '2412300027', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (119, '3a172c95-5792-05e3-ff8e-58acb4a00a21', '362329199110061140', '2412310039', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (120, '3a16f3ad-640c-c436-fd3c-64a527dcf01a', '362329199309070829', '2412200011', '2024-12-20 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (121, '3a17270b-6ed9-d858-679a-41c041fa3283', '362329199407091113', '2412300001', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (122, '3a172c62-4841-4f59-62a6-bcfbcbf72d23', '362329197912121177', '2412310026', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (123, '3a172c59-3547-1960-c156-2afea4b4c24e', '362329198808082512', '2412310022', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (124, '3a172c56-8e76-0f5d-0689-8dc175c66ba6', '362329197505083812', '2412310020', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (125, '3a172c5b-030c-13fe-8b0a-a50395d69b2a', '362329199006123014', '2412310023', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (126, '3a172c57-f31c-782f-d82d-1f16812eacb4', '362329198809062820', '2412310021', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (127, '3a172c55-0dc9-fc46-af3f-2f8176ea7d14', '361127198807160019', '2412310019', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (128, '3a172c4d-cf96-a1c2-9d48-e0d890b14b1e', '362329196807121146', '2412310014', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (129, '3a172c4e-ea23-69c0-153c-61ffa9573422', '362329196808171153', '2412310015', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (130, '3a172c2d-79df-fbc0-45d8-7c61158d6e0a', '362329195605010822', '2412310003', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (131, '3a172c2d-ca34-c6ee-7cf7-ba1fab060751', '362329194406010833', '2412310004', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (132, '3a172c4b-a82e-4790-84d8-ffece64fba1f', '362329195412210051', '2412310012', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (133, '3a170d6c-4f4e-baed-caa8-73d33627b3c5', '362329197210060015', '2412250013', '2024-12-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (134, '3a172c2b-9bb7-0b1e-d329-7dee1838923a', '362301198010102557', '2412310001', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (135, '3a172c2c-4ea5-4473-ccad-a71b0caf19ab', '360102198206210510', '2412310002', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (136, '3a172ca7-bc7b-af41-e030-b262fbff9d90', '362329199202152517', '2412310046', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (137, '3a172c78-c46a-e9db-761d-77a34b045ef2', '36232919591018532x', '2412310031', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (138, '3a1708c1-3929-7af0-40c5-f5ac4957904f', '362329196807013874', '2412240046', '2024-12-24 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (139, '3a1736a8-b382-3df2-d0cb-5daad0cbe508', '362101197504070318', '2501020008', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (140, '3a172c7e-65e1-4ebe-0aa4-bc373b493180', '362329198810220021', '2412310032', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (141, '3a173696-e3e3-d2f8-d19b-9f0747419706', '362301197403100531', '2501020004', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (142, '3a1736ba-fd7c-8ac1-dcfa-060aacab4720', '362329200407160022', '2501020009', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (143, '3a172762-5b09-88a8-3051-ef28d397cf1c', '362329198604242211', '2412300056', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (144, '3a172c51-09f5-0518-e60f-c15de4eec139', '362329199310051262', '2412310018', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (145, '3a17370f-52fc-7989-d053-5cb8f6c8423e', '361127202004240057', '2501020015', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (146, '3a1736e4-45f8-f34c-bcd5-e2aa8e554724', '362329198810200829', '2501020012', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (147, '3a172c5b-1968-c167-6eaf-be133fdb06d2', '362329197304290014', '2412310024', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (148, '3a172c39-e11e-a813-5ffb-1de6a558ff11', '361127199211292517', '2412310006', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (149, '3a17271c-6f69-05de-9776-4619488b6a62', '362329194803280028', '2412300011', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (150, '3a173814-1e8f-18c7-3e63-8dfa027ba2bf', '232301197209015422', '2501020017', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (151, '3a173814-c823-1b1c-747b-c1fbf794e46b', '232301197505225416', '2501020018', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (152, '3a17381a-fc26-33ff-bdfb-8780b04dfd5a', '361127200508170022', '2501020019', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (153, '3a172732-4f60-d02e-6fdf-5bc5afb9950e', '362329198705070818', '2412300029', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (154, '3a17273b-38c0-06b6-0648-4b735a70cef1', '362329197710016651', '2412300035', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (155, '3a172cb8-652f-63f9-3185-45299ba8aeaa', '362101197811081930', '2412310048', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (156, '3a15a640-c3a7-9385-2284-ef22c9295f7c', '36112720111021451X', '2410160024', '2024-10-16 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (157, '3a15a645-17fe-6d47-0c36-6d31bbc640a9', '361127200911304211', '2410160029', '2024-10-16 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (158, '3a15a643-9d8c-a0d9-15ff-42cb5e9e9086', '361127200908312210', '2410160027', '2024-10-16 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (159, '3a162b02-da60-fdf8-58e4-e3e3e7f7ae42', '36232919920924115X', '2411110022', '2024-11-11 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (160, '3a15f20d-b8bb-765d-6132-9e30313e3a7d', '362329197310253033', '2410310005', '2024-10-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (161, '3a15ecfb-9ee2-7301-3f6e-87a23a207c2c', '362329196607150022', '2410300013', '2024-10-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (162, '3a15e7cd-3548-b7bd-f250-f7a13f72715e', '362329198309292283', '2410290002', '2024-10-29 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (163, '3a15e2ab-d277-efbc-ec8c-a0b58e8c3563', '362329198107158924', '2410280006', '2024-10-28 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (164, '3a172c92-8eed-1768-045f-581c637277b1', '362329198708100082', '2412310038', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (165, '3a172c46-6bcd-08c1-49ae-6f0179f717e1', '370784198912065014', '2412310009', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (166, '3a17274a-59bb-6423-e8d5-3008d40562df', '362329199104085111', '2412300041', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (167, '3a172720-a9f0-2377-8cf5-1400f99d002a', '362329198601120032', '2412300012', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (168, '3a17368f-f490-8538-f7d8-555e0510dff0', '362330199809151786', '2501020001', '2025-01-02 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (169, '3a172cbe-70ee-d3fe-e4b4-9135ad8daa2d', '361127200307310017', '2412310049', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (170, '3a172c69-1349-1fe9-5b8b-3866950a2341', '362329196312068515', '2412310028', '2024-12-31 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (171, '3a173bbc-5efd-546b-4792-ab64784bed10', '362329196105150030', '2501030003', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (172, '3a173bc4-14b9-167e-b9ff-357ace7e5f2c', '362329196301092536', '2501030005', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (173, '3a173c23-04c7-7be6-099c-1d7f871e46b3', '362329196510231141', '2501030013', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (174, '3a173bf0-37c2-73a4-acd8-07fe7eeb6f70', '36232919961119112X', '2501030011', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (175, '3a173bd7-cddb-79bc-043c-a047bf2fd06a', '362329197512280822', '2501030008', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (176, '3a173c1d-434f-e731-1bff-8b897a0340b9', '361127200509144264', '2501030012', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (177, '3a173c23-fb10-2207-b57b-b271a465f975', '361127200510284512', '2501030014', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (178, '3a173c52-e155-733b-7b0d-9c08fbfe9a96', '36112720031109111X', '2501030017', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (179, '3a1677e8-c206-55c2-7331-de659cf61db7', '340222199501110020', '2411260002', '2024-11-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (180, '3a15d4a2-b64d-fc75-2abe-2c5206ccd3cb', '361127201309241195', '2410250014', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (181, '3a15d4a4-1743-7fd8-8221-55d61b4bcc82', '36112720121101252X', '2410250015', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (182, '3a15d4a6-2d19-f2ed-de76-73a612cd3029', '36112720091111459X', '2410250017', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (183, '3a15ab87-cd6c-f7a1-cc4e-f622f2e471c0', '362329197207133041', '2410170009', '2024-10-17 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (184, '3a15d4a7-d7a5-4cb6-45dd-0e66de2f40fc', '361127201007064234', '2410250018', '2024-10-25 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (185, '3a173c2b-c9b8-997b-2deb-c219f1318e63', '362329199105050025', '2501030015', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (186, '3a173c3a-9526-3989-137e-8a1eba6687f6', '361127201908280022', '2501030016', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (187, '3a14f64c-4fd1-f307-a5f7-55542d327075', '362329200001210018', '2409120010', '2024-09-12 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (188, '3a173be5-8aea-6725-40fe-4d5813e0378a', '362330198105260269', '2501030010', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (189, '3a173be3-ef76-6783-3b80-642e37b517e3', '362329195704057642', '2501030009', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (190, '3a173bb7-0ecc-7de0-14d2-7b84bf9de4f1', '362329197412260840', '2501030001', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (191, '3a173bb8-2bdf-ea33-5279-2ca03b905120', '362329196512090020', '2501030002', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (192, '3a173bd3-1455-4bb4-b8c8-9204953031fd', '362329196804180044', '2501030007', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (193, '3a173bd1-3e25-cc65-ea52-ff9b2d2cb7e3', '362329196906150014', '2501030006', '2025-01-03 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (194, '3a174b2a-cb37-00cd-6a7c-994ad575cd9a', '362329196912142846', '2501060003', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (195, '3a172763-a5ea-caf6-201b-619f79d17827', '361127199902124520', '2412300057', '2024-12-30 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (196, '3a174b3c-7e80-bc28-8eb8-079e5a358503', '362329199712292528', '2501060008', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (197, '3a174baf-6a73-3deb-1c47-b12acfedecd4', '361127200512050648', '2501060021', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (198, '3a174b2b-9bc2-e164-9839-db120fb7f5f6', '361127200503050064', '2501060004', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (199, '3a174b56-e78e-c5d3-8464-d7fce2e100e6', '361127200506040355', '2501060010', '2025-01-06 00:00:00');
INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (200, '3a174b62-1a1a-064a-0a7f-e27b1c5b179c', '361127200512180610', '2501060011', '2025-01-06 00:00:00');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Prompt
-- ----------------------------
BEGIN;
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
) ENGINE=InnoDB AUTO_INCREMENT=201 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (39, '3a1736a8-b382-3df2-d0cb-5daad0cbe508', '3a173baf-efd7-4d21-ff49-0636669c2be1', 'UploadFiles/2025-01-03_review-rpt/00-30-33_1f46a5d53f79456488261d15d9e33882.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (40, '3a172c7e-65e1-4ebe-0aa4-bc373b493180', '3a173ba8-cafc-cd73-e995-1badf4edef4b', 'UploadFiles/2025-01-03_review-rpt/00-30-36_11f38c64df9d4e83a8bf092a42a10db0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (41, '3a173696-e3e3-d2f8-d19b-9f0747419706', '3a173baa-f1df-cbdc-f82b-df9d226dbff4', 'UploadFiles/2025-01-03_review-rpt/00-30-42_43016292f1a94165a0657e568105e560.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (42, '3a1736ba-fd7c-8ac1-dcfa-060aacab4720', '3a173ba8-7252-2b1c-b129-8da5a9080780', 'UploadFiles/2025-01-03_review-rpt/00-31-37_35689fb6f13748dbbf6fed9c0edf71e8.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (43, '3a172762-5b09-88a8-3051-ef28d397cf1c', '3a1736cf-5920-17df-faa5-eca8b603c309', 'UploadFiles/2025-01-03_review-rpt/01-07-53_d0931db7bc8549158fc17f75918e85b4.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (44, '3a172c51-09f5-0518-e60f-c15de4eec139', '3a1736db-ea4e-0ad5-cbc4-dd335f0ea7bc', 'UploadFiles/2025-01-03_review-rpt/01-07-54_2bc877441ed9421193330b669655eb2c.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (45, '3a17370f-52fc-7989-d053-5cb8f6c8423e', '3a173bb0-5c58-577d-68c6-8a99172331a0', 'UploadFiles/2025-01-03_review-rpt/01-07-56_bbbde2b98bf04a8cb52fe4d625bf76a9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (46, '3a1736e4-45f8-f34c-bcd5-e2aa8e554724', '3a173bb0-85df-19c7-8504-e2decb6d6603', 'UploadFiles/2025-01-03_review-rpt/01-08-00_4dcd0bef5e7f4b44b6faf689289a6330.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (47, '3a172c5b-1968-c167-6eaf-be133fdb06d2', '3a1736d3-dd59-36bc-1fdb-ff3b79f61d77', 'UploadFiles/2025-01-03_review-rpt/01-08-09_ee3c8053b53547b49720cec4f8388171.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (48, '3a172c39-e11e-a813-5ffb-1de6a558ff11', '3a173bd3-ba37-02ae-2f52-a4cac91e4a20', 'UploadFiles/2025-01-03_review-rpt/01-08-11_2beaa1681bdd4f16a51dc43630ab4f92.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (49, '3a17271c-6f69-05de-9776-4619488b6a62', '3a173be5-484e-c493-8fce-7ae6cf561a90', 'UploadFiles/2025-01-03_review-rpt/01-13-33_72ce44d570be4f37ac8793bc24eaa429.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (50, '3a173814-1e8f-18c7-3e63-8dfa027ba2bf', '3a173c05-0ca8-2536-166f-5026a8488389', 'UploadFiles/2025-01-03_review-rpt/01-49-10_d539a0749b6949aebbfae5716bd52354.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (51, '3a173814-c823-1b1c-747b-c1fbf794e46b', '3a173c05-3ecf-7078-f992-4fefd1e88044', 'UploadFiles/2025-01-03_review-rpt/01-49-14_b89562a9483f4888a80f2a6c9fa2f137.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (52, '3a17381a-fc26-33ff-bdfb-8780b04dfd5a', '3a173c05-68de-462d-f0af-730f64b9c04d', 'UploadFiles/2025-01-03_review-rpt/01-49-19_954f16d72a494a6bb9b88c5ce846aa2a.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (53, '3a172732-4f60-d02e-6fdf-5bc5afb9950e', '3a173c15-b6df-88eb-1f31-2cf3d00f8097', 'UploadFiles/2025-01-03_review-rpt/02-06-13_9331760e8d134a4b8a49bd609f1c0b1b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (54, '3a17273b-38c0-06b6-0648-4b735a70cef1', '3a173c34-1584-c766-2e80-670feed14ec3', 'UploadFiles/2025-01-03_review-rpt/02-40-20_52f570dc372b4422869241b162875233.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (55, '3a172cb8-652f-63f9-3185-45299ba8aeaa', '3a173c34-5c5d-d808-c952-6138e861445c', 'UploadFiles/2025-01-03_review-rpt/02-41-41_48b9b5e0f21e43849fd7c66f28dd9b00.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (56, '3a15a640-c3a7-9385-2284-ef22c9295f7c', '3a173c31-cdef-4dbb-2fd5-522c3f72a7f5', 'UploadFiles/2025-01-03_review-rpt/02-45-31_2b05107a8d734469a2784a3c4f6dd0d7.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (57, '3a15a645-17fe-6d47-0c36-6d31bbc640a9', '3a173c32-132f-b05a-caa9-f5ed3ac4a4f6', 'UploadFiles/2025-01-03_review-rpt/02-45-33_ccad917d571f41279d156576e7d6b2cf.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (58, '3a15a643-9d8c-a0d9-15ff-42cb5e9e9086', '3a173c32-5e01-6bd0-7ab4-8403047d3d7e', 'UploadFiles/2025-01-03_review-rpt/02-45-34_c927b18375704a7aba573b631595a07b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (59, '3a162b02-da60-fdf8-58e4-e3e3e7f7ae42', '3a173c34-6139-55c8-7f7f-5cf04933134d', 'UploadFiles/2025-01-03_review-rpt/02-45-36_009587fc4af5413889e7938ecc88eb76.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (60, '3a15f20d-b8bb-765d-6132-9e30313e3a7d', '3a173c37-5de2-7d59-ee9e-cf2591dddad8', 'UploadFiles/2025-01-03_review-rpt/02-45-39_60bace986c60462a8cedd8ddea2eb413.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (61, '3a15ecfb-9ee2-7301-3f6e-87a23a207c2c', '3a173c38-0573-fe38-e069-12eb53c6c3fd', 'UploadFiles/2025-01-03_review-rpt/02-45-49_bd339c590d684bf0939d8796d545ab03.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (62, '3a15e7cd-3548-b7bd-f250-f7a13f72715e', '3a173c38-76fc-f0e1-e9a1-53a4874c5842', 'UploadFiles/2025-01-03_review-rpt/02-45-53_c37424ec10c240c8889ef2e9098b329b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (63, '3a15e2ab-d277-efbc-ec8c-a0b58e8c3563', '3a173c38-e82b-5d59-a1e3-735dfc555fb0', 'UploadFiles/2025-01-03_review-rpt/02-45-57_c59210e9e38949d184d2845194198e32.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (64, '3a172c92-8eed-1768-045f-581c637277b1', '3a173c3d-2df3-33e3-d054-b964598ce3b1', 'UploadFiles/2025-01-03_review-rpt/02-55-34_1c860af078894da58aa278e5d199b7c1.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (65, '3a172c46-6bcd-08c1-49ae-6f0179f717e1', '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', 'UploadFiles/2025-01-03_review-rpt/02-55-42_7b2391d635634669945e1f1aa6d48dad.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (66, '3a17274a-59bb-6423-e8d5-3008d40562df', '3a173c3c-d109-c1d7-3987-4164651e6307', 'UploadFiles/2025-01-03_review-rpt/02-55-48_73b32dee96e1492e9d3d2845fb1eda05.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (67, '3a172720-a9f0-2377-8cf5-1400f99d002a', '3a173c3d-5c39-98e3-36c0-0a928d7bd562', 'UploadFiles/2025-01-03_review-rpt/02-55-52_149eeee8c5d443acad15072fa4fe85c1.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (68, '3a17368f-f490-8538-f7d8-555e0510dff0', '3a173c3c-ae93-47ab-6126-e35c084fa72c', 'UploadFiles/2025-01-03_review-rpt/07-42-38_8fb2fed1ffc34b76a6a2830b79ba5d1f.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (69, '3a172cbe-70ee-d3fe-e4b4-9135ad8daa2d', '3a173bce-1686-a6fa-44ec-92efd0964506', 'UploadFiles/2025-01-03_review-rpt/11-00-05_ce61719300584b8f9e74d271d8310cf5.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (70, '3a172c69-1349-1fe9-5b8b-3866950a2341', '3a173c3d-0750-fde8-fc82-f36172c4a514', 'UploadFiles/2025-01-06_review-rpt/00-35-06_11c426c3c8934fe1a2acd1e4484f00bd.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (71, '3a173bbc-5efd-546b-4792-ab64784bed10', '3a174b23-d3b7-4540-088c-321dbb84107d', 'UploadFiles/2025-01-06_review-rpt/00-40-25_fd99ac29581a45d1b0c1e0c3c3b1a633.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (72, '3a173bc4-14b9-167e-b9ff-357ace7e5f2c', '3a174b23-b28a-f890-7f90-b4cb213571c9', 'UploadFiles/2025-01-06_review-rpt/00-40-29_531f348736ef4088b520fe2a099de5eb.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (73, '3a173c23-04c7-7be6-099c-1d7f871e46b3', '3a174b27-008c-24c1-935e-a70396fc0dee', 'UploadFiles/2025-01-06_review-rpt/00-40-41_3132ff441e3c4c638f666c36a75abcf6.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (74, '3a173bf0-37c2-73a4-acd8-07fe7eeb6f70', '3a174b21-fdef-8c11-83a3-575b2b36ca73', 'UploadFiles/2025-01-06_review-rpt/00-40-44_68fc7a027158443aa0a1381565ae42c3.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (75, '3a173bd7-cddb-79bc-043c-a047bf2fd06a', '3a174b21-7bc9-4d41-110a-221ae3f54433', 'UploadFiles/2025-01-06_review-rpt/00-40-47_ca0e8a19efaf429db7296a2e6cdad516.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (76, '3a173c1d-434f-e731-1bff-8b897a0340b9', '3a174b21-b4a5-bab0-76dc-bc1370fee3b8', 'UploadFiles/2025-01-06_review-rpt/00-40-54_66599aea5a7f4ef88aa4b43472fa1478.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (77, '3a173c23-fb10-2207-b57b-b271a465f975', '3a174b21-9764-fce6-2f5f-c402c6f82d0b', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (78, '3a173c52-e155-733b-7b0d-9c08fbfe9a96', '3a174b1f-5192-e7cb-7c6e-835fb707c82d', 'UploadFiles/2025-01-06_review-rpt/00-41-01_e79c89acee8c4febaa2bdf0be6e8a573.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (79, '3a1677e8-c206-55c2-7331-de659cf61db7', '3a168250-8200-58b5-8ceb-d47544e1c9f6', 'UploadFiles/2025-01-06_review-rpt/00-52-11_10168b6fe98244f5a3ad78f79a492cf9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (80, '3a15d4a2-b64d-fc75-2abe-2c5206ccd3cb', '3a173c3e-d990-1921-a7d0-0e9652cab827', 'UploadFiles/2025-01-06_review-rpt/00-52-15_0d777b98988f441f9acdbc4734814fa0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (81, '3a15d4a4-1743-7fd8-8221-55d61b4bcc82', '3a173c3f-45e3-e2ab-2823-71f4f03d543c', 'UploadFiles/2025-01-06_review-rpt/00-52-17_35e0467ac50e401bb9a32c4fb4447c45.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (82, '3a15d4a6-2d19-f2ed-de76-73a612cd3029', '3a173c3f-8c0d-9e87-d7ed-1cc4dde66326', 'UploadFiles/2025-01-06_review-rpt/00-52-23_800aa6bb7bad43609afc889d16457166.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (83, '3a15ab87-cd6c-f7a1-cc4e-f622f2e471c0', '3a173c44-d7b7-a91f-381c-5b9dd7584156', 'UploadFiles/2025-01-06_review-rpt/00-52-30_4d06ad0d3e9a48298bea234f256a365d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (84, '3a15d4a7-d7a5-4cb6-45dd-0e66de2f40fc', '3a173c46-a559-8af9-236a-87df8c71eb49', 'UploadFiles/2025-01-06_review-rpt/00-52-33_4ea03b94236c49d9a9654d5a6091e93a.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (85, '3a173c2b-c9b8-997b-2deb-c219f1318e63', '3a174b25-2626-34bd-c1d8-be6baab28b15', 'UploadFiles/2025-01-06_review-rpt/00-52-40_1a6d0a5d4a2a413b82461f1ebcaa0347.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (86, '3a173c3a-9526-3989-137e-8a1eba6687f6', '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', 'UploadFiles/2025-01-06_review-rpt/00-52-43_4103c01fa5824075b579a9b4ebd49d75.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (87, '3a14f64c-4fd1-f307-a5f7-55542d327075', '3a173d2f-0e79-3e8a-6ec8-ec9c62e62613', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (88, '3a173be5-8aea-6725-40fe-4d5813e0378a', '3a174b25-3f17-965d-c181-8c6f774ced1e', 'UploadFiles/2025-01-06_review-rpt/00-52-59_b69ff8ccdd0b4c999c28d5e13a300ae0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (89, '3a173be3-ef76-6783-3b80-642e37b517e3', '3a174b25-5396-5bb4-dbc0-a4642638c5c1', 'UploadFiles/2025-01-06_review-rpt/00-53-06_46202a40d147458f9622a9952be5805d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (90, '3a173bb7-0ecc-7de0-14d2-7b84bf9de4f1', '3a174b28-92f3-5319-2874-3efcaec2e47f', 'UploadFiles/2025-01-06_review-rpt/00-53-16_cf86af1d4b6d43e898f6cce9ebbad776.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (91, '3a173bb8-2bdf-ea33-5279-2ca03b905120', '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', 'UploadFiles/2025-01-07_review-rpt/00-46-24_8a1a2cf7997944718497057aa1393343.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (92, '3a173bd3-1455-4bb4-b8c8-9204953031fd', '3a17504f-597a-548d-e920-d490fd053d09', 'UploadFiles/2025-01-07_review-rpt/00-46-30_af36b1c99de0444f9aebb513dd5755d5.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (93, '3a173bd1-3e25-cc65-ea52-ff9b2d2cb7e3', '3a17504f-316a-a84f-3680-8da01fb20448', 'UploadFiles/2025-01-07_review-rpt/00-46-32_bfec04614d204928a143c2d412ca0d9f.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (94, '3a174b2a-cb37-00cd-6a7c-994ad575cd9a', '3a17503f-5b13-9d86-0928-69c9682eec39', 'UploadFiles/2025-01-07_review-rpt/00-46-33_21fb43d6b04745f08b90f0cb854ced2d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (95, '3a172763-a5ea-caf6-201b-619f79d17827', '3a174b2c-b8f0-aacc-8426-4a24825fe7d4', 'UploadFiles/2025-01-07_review-rpt/00-46-37_4436b8b7f5a64099aca372d6bd894544.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (96, '3a174b3c-7e80-bc28-8eb8-079e5a358503', '3a17503c-44f4-bc91-0035-ce02b4dade19', 'UploadFiles/2025-01-07_review-rpt/00-46-45_41efc86f65bf41c9ad784300176c17ae.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (97, '3a174baf-6a73-3deb-1c47-b12acfedecd4', '3a17503e-3e03-7eaa-a4c7-b951ee8f55f8', 'UploadFiles/2025-01-07_review-rpt/00-46-54_11ceaa7564f840ce81846119f0fda2ed.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (98, '3a174b2b-9bc2-e164-9839-db120fb7f5f6', '3a17503f-fbf5-aaff-fb12-d25707bb6804', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (99, '3a174b56-e78e-c5d3-8464-d7fce2e100e6', '3a17503f-c7a5-cadc-9b66-c31fed7975c3', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (100, '3a174b62-1a1a-064a-0a7f-e27b1c5b179c', '3a17503f-3a01-479f-3d28-e6c9f3925b83', 'UploadFiles/2025-01-07_review-rpt/00-47-10_fb35949061a548c887fa9c2cd393293b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (101, '3a1728dd-2d05-6389-9896-4d798c380d44', '3a172c97-8ebc-dfbd-35a5-b57bf021c2ce', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (102, '3a172733-7183-1396-345d-f8dd75cb61f4', '3a172c98-6211-4f2c-811d-902b23478b0e', 'UploadFiles/2025-01-02_review-rpt/00-25-40_7bd50b4e3cb448c997f628bf2b4aba56.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (103, '3a172747-f152-8647-81ed-8ae8911ddae0', '3a172c98-fbaf-728a-e574-2c1919a5bfe6', 'UploadFiles/2025-01-02_review-rpt/00-25-46_5522589b1fba45fab11c04a269ae4cc7.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (104, '3a172c96-a4f8-8eff-ab83-7916b508c787', '3a1736a1-f60f-b49f-3ae8-10bb30272159', 'UploadFiles/2025-01-02_review-rpt/00-44-04_03250835471f4a5db09cfc66670db2dc.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (105, '3a172cdf-6f47-5224-8afe-45250d7f7495', '3a1736a1-3858-a47e-ff56-638ee8ada50c', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (106, '3a172dcf-cf29-684f-9bad-8451c570797e', '3a1736a0-f50e-395b-e576-0976647be9be', 'UploadFiles/2025-01-02_review-rpt/00-44-34_43bcb63ec21144e4a36eee8885ba46f4.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (107, '3a172df3-67ee-991f-b3e3-23d258dab659', '3a1736a0-9720-5de5-86a5-67cec3ab45a9', 'UploadFiles/2025-01-02_review-rpt/00-44-38_5bedb3b1c36342eaa78feca066a96c63.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (108, '3a172c97-2162-74bd-9803-bb307bb2e8a1', '3a1736a6-8952-5b8b-8ccc-626513334d59', 'UploadFiles/2025-01-02_review-rpt/00-58-41_21f05b4f3ca747eebeb531e1b9b460a2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (109, '3a172c86-c13b-f651-be8d-9ac5616fa17e', '3a1736a7-7972-98f9-7d5b-3a855b093983', 'UploadFiles/2025-01-02_review-rpt/00-58-54_1b4a5cdb976948a09af503eff6cf91e9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (110, '3a172c86-2be5-a2e3-07e5-0a1b27d756ae', '3a1736a8-241a-fdea-738c-2d09b83e681f', 'UploadFiles/2025-01-02_review-rpt/00-58-58_8b5dacc089604c11ace87e203a0f074c.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (111, '3a1709aa-4244-2345-79ef-83be414f61a6', '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', 'UploadFiles/2025-01-02_review-rpt/00-59-00_9721c9f01b4a4db89e656d9f467e1f2a.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (112, '3a172c83-aa93-65e8-7225-5e7153bcaf9c', '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', 'UploadFiles/2025-01-02_review-rpt/00-59-04_d56150d8c18044d39a6c5e9719c23123.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (113, '3a172c80-ccdd-cc18-68e4-ea58fd12ffd1', '3a1736a8-0641-bd82-7db3-25f716f4dd64', 'UploadFiles/2025-01-02_review-rpt/00-59-06_6d1c444d7d98470c81f13bdc1efdbef0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (114, '3a172c5e-663a-4ca2-1b80-271f617ba929', '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', 'UploadFiles/2025-01-02_review-rpt/00-59-09_30be1588c36d4136b579612fe219c8f6.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (115, '3a172c4f-9281-ac90-02eb-2977ecdf26ca', '3a1736aa-78f3-cb2d-dad0-7cfbea194613', 'UploadFiles/2025-01-02_review-rpt/00-59-12_702958b8544e4dd1ad5da0e0d3496096.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (116, '3a172c47-4f8e-0610-8dd7-0f03ae40f4d4', '3a1736aa-a578-00ce-8378-594c4dabb90c', 'UploadFiles/2025-01-02_review-rpt/00-59-16_f2dd4511d78b4a30af3ba4966c1169f4.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (117, '3a172c3f-5eed-9b2b-3ed1-dd92baced76b', '3a1736ab-ac39-4ede-6334-c5a28665c49c', 'UploadFiles/2025-01-02_review-rpt/00-59-18_eae50ea75f7245e691b3e5f26c7313fe.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (118, '3a17272f-c097-ce48-fcba-c97c7f03af0f', '3a1736ad-7e4d-984c-a10b-8616ab5eb658', 'UploadFiles/2025-01-02_review-rpt/00-59-19_fad4660c4e1e4de89622040e202dac3e.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (119, '3a172c95-5792-05e3-ff8e-58acb4a00a21', '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', 'UploadFiles/2025-01-02_review-rpt/00-59-24_002f0291562a4a8b8172fd1a8a9d6903.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (120, '3a16f3ad-640c-c436-fd3c-64a527dcf01a', '3a1736a8-9c14-588c-eadc-57680d4097e6', 'UploadFiles/2025-01-02_review-rpt/00-59-28_a78d1f290e994beeb8354e5098cbd41d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (121, '3a17270b-6ed9-d858-679a-41c041fa3283', '3a1736a9-121f-8292-001a-41690c638108', 'UploadFiles/2025-01-02_review-rpt/00-59-34_f15de2aab46647379ad1534e0b2e0d07.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (122, '3a172c62-4841-4f59-62a6-bcfbcbf72d23', '3a1736a9-52b8-167b-1009-049f07b462ff', 'UploadFiles/2025-01-02_review-rpt/00-59-36_7e962d73bbd74033bf0c67cda84ef592.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (123, '3a172c59-3547-1960-c156-2afea4b4c24e', '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', 'UploadFiles/2025-01-02_review-rpt/00-59-40_f6c367632831477e8665bd3c99d6147f.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (124, '3a172c56-8e76-0f5d-0689-8dc175c66ba6', '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', 'UploadFiles/2025-01-02_review-rpt/00-59-42_7792b605893c4e1697ae530e6762de7d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (125, '3a172c5b-030c-13fe-8b0a-a50395d69b2a', '3a1736a9-e0db-d7c6-c671-579d4ccbae18', 'UploadFiles/2025-01-02_review-rpt/00-59-45_8f99bd8a97e74f45bc7dc718f15fed9b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (126, '3a172c57-f31c-782f-d82d-1f16812eacb4', '3a1736ac-1084-afa6-c3f3-ab4510970250', 'UploadFiles/2025-01-02_review-rpt/00-59-48_3f71540154184b718f062bc056b41271.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (127, '3a172c55-0dc9-fc46-af3f-2f8176ea7d14', '3a1736ac-8145-83da-1ca0-eda777c783c8', 'UploadFiles/2025-01-02_review-rpt/00-59-50_e0c3a6e0bc564c0f8e924ed0738daf81.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (128, '3a172c4d-cf96-a1c2-9d48-e0d890b14b1e', '3a1736aa-ee0a-a59f-188f-3162645e8ba6', 'UploadFiles/2025-01-02_review-rpt/00-59-57_65586c585e734143bff85dd9851db5f2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (129, '3a172c4e-ea23-69c0-153c-61ffa9573422', '3a1736ab-2970-3466-02e7-a69121dcda32', 'UploadFiles/2025-01-02_review-rpt/01-00-02_40226e37abf449e89eee3ab4acc22d68.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (130, '3a172c2d-79df-fbc0-45d8-7c61158d6e0a', '3a1736ac-dfb1-0eb2-184a-d924806e9b54', 'UploadFiles/2025-01-02_review-rpt/01-00-06_faa2c7f874af4ab2b078029329110005.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (131, '3a172c2d-ca34-c6ee-7cf7-ba1fab060751', '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', 'UploadFiles/2025-01-02_review-rpt/01-00-07_184ac61d00124207842043b61e6d3937.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (132, '3a172c4b-a82e-4790-84d8-ffece64fba1f', '3a1736ab-8c85-e49c-ea67-c2fa36791aab', 'UploadFiles/2025-01-02_review-rpt/01-00-13_d168301cad674c37959ab8755857c3c1.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (133, '3a170d6c-4f4e-baed-caa8-73d33627b3c5', '3a1736ba-0701-bfc3-278d-fbb10835a6a9', 'UploadFiles/2025-01-02_review-rpt/01-08-25_2efa02e0952044b082f4deabc8b79361.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (134, '3a172c2b-9bb7-0b1e-d329-7dee1838923a', '3a1736bc-a1d0-3fda-170c-978515e0f757', 'UploadFiles/2025-01-02_review-rpt/01-10-24_58ad7e9243f04f73bf2dd7423242f247.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (135, '3a172c2c-4ea5-4473-ccad-a71b0caf19ab', '3a1736ba-79f5-336b-c044-9deae0a7865a', 'UploadFiles/2025-01-02_review-rpt/01-23-26_33010a0f4d684d8d99886aae7b030024.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (136, '3a172ca7-bc7b-af41-e030-b262fbff9d90', '3a1736c7-92e4-6be8-7146-c147f492a625', 'UploadFiles/2025-01-02_review-rpt/01-23-30_b9bc545cfee344cc943852d5fe4173db.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (137, '3a172c78-c46a-e9db-761d-77a34b045ef2', '3a1736c8-aee5-0c3f-e46c-e64d79eda224', 'UploadFiles/2025-01-02_review-rpt/01-24-05_dc8e5ffc0fcb4de3a12bb292dd51efa2.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (138, '3a1708c1-3929-7af0-40c5-f5ac4957904f', '3a173733-12a4-3b9d-7ad2-34d20aa2f4ba', 'UploadFiles/2025-01-02_review-rpt/03-20-35_1d80b48ca4a3421eb2922de7959905aa.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (139, '3a1736a8-b382-3df2-d0cb-5daad0cbe508', '3a173baf-efd7-4d21-ff49-0636669c2be1', 'UploadFiles/2025-01-03_review-rpt/00-30-33_1f46a5d53f79456488261d15d9e33882.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (140, '3a172c7e-65e1-4ebe-0aa4-bc373b493180', '3a173ba8-cafc-cd73-e995-1badf4edef4b', 'UploadFiles/2025-01-03_review-rpt/00-30-36_11f38c64df9d4e83a8bf092a42a10db0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (141, '3a173696-e3e3-d2f8-d19b-9f0747419706', '3a173baa-f1df-cbdc-f82b-df9d226dbff4', 'UploadFiles/2025-01-03_review-rpt/00-30-42_43016292f1a94165a0657e568105e560.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (142, '3a1736ba-fd7c-8ac1-dcfa-060aacab4720', '3a173ba8-7252-2b1c-b129-8da5a9080780', 'UploadFiles/2025-01-03_review-rpt/00-31-37_35689fb6f13748dbbf6fed9c0edf71e8.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (143, '3a172762-5b09-88a8-3051-ef28d397cf1c', '3a1736cf-5920-17df-faa5-eca8b603c309', 'UploadFiles/2025-01-03_review-rpt/01-07-53_d0931db7bc8549158fc17f75918e85b4.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (144, '3a172c51-09f5-0518-e60f-c15de4eec139', '3a1736db-ea4e-0ad5-cbc4-dd335f0ea7bc', 'UploadFiles/2025-01-03_review-rpt/01-07-54_2bc877441ed9421193330b669655eb2c.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (145, '3a17370f-52fc-7989-d053-5cb8f6c8423e', '3a173bb0-5c58-577d-68c6-8a99172331a0', 'UploadFiles/2025-01-03_review-rpt/01-07-56_bbbde2b98bf04a8cb52fe4d625bf76a9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (146, '3a1736e4-45f8-f34c-bcd5-e2aa8e554724', '3a173bb0-85df-19c7-8504-e2decb6d6603', 'UploadFiles/2025-01-03_review-rpt/01-08-00_4dcd0bef5e7f4b44b6faf689289a6330.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (147, '3a172c5b-1968-c167-6eaf-be133fdb06d2', '3a1736d3-dd59-36bc-1fdb-ff3b79f61d77', 'UploadFiles/2025-01-03_review-rpt/01-08-09_ee3c8053b53547b49720cec4f8388171.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (148, '3a172c39-e11e-a813-5ffb-1de6a558ff11', '3a173bd3-ba37-02ae-2f52-a4cac91e4a20', 'UploadFiles/2025-01-03_review-rpt/01-08-11_2beaa1681bdd4f16a51dc43630ab4f92.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (149, '3a17271c-6f69-05de-9776-4619488b6a62', '3a173be5-484e-c493-8fce-7ae6cf561a90', 'UploadFiles/2025-01-03_review-rpt/01-13-33_72ce44d570be4f37ac8793bc24eaa429.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (150, '3a173814-1e8f-18c7-3e63-8dfa027ba2bf', '3a173c05-0ca8-2536-166f-5026a8488389', 'UploadFiles/2025-01-03_review-rpt/01-49-10_d539a0749b6949aebbfae5716bd52354.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (151, '3a173814-c823-1b1c-747b-c1fbf794e46b', '3a173c05-3ecf-7078-f992-4fefd1e88044', 'UploadFiles/2025-01-03_review-rpt/01-49-14_b89562a9483f4888a80f2a6c9fa2f137.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (152, '3a17381a-fc26-33ff-bdfb-8780b04dfd5a', '3a173c05-68de-462d-f0af-730f64b9c04d', 'UploadFiles/2025-01-03_review-rpt/01-49-19_954f16d72a494a6bb9b88c5ce846aa2a.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (153, '3a172732-4f60-d02e-6fdf-5bc5afb9950e', '3a173c15-b6df-88eb-1f31-2cf3d00f8097', 'UploadFiles/2025-01-03_review-rpt/02-06-13_9331760e8d134a4b8a49bd609f1c0b1b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (154, '3a17273b-38c0-06b6-0648-4b735a70cef1', '3a173c34-1584-c766-2e80-670feed14ec3', 'UploadFiles/2025-01-03_review-rpt/02-40-20_52f570dc372b4422869241b162875233.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (155, '3a172cb8-652f-63f9-3185-45299ba8aeaa', '3a173c34-5c5d-d808-c952-6138e861445c', 'UploadFiles/2025-01-03_review-rpt/02-41-41_48b9b5e0f21e43849fd7c66f28dd9b00.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (156, '3a15a640-c3a7-9385-2284-ef22c9295f7c', '3a173c31-cdef-4dbb-2fd5-522c3f72a7f5', 'UploadFiles/2025-01-03_review-rpt/02-45-31_2b05107a8d734469a2784a3c4f6dd0d7.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (157, '3a15a645-17fe-6d47-0c36-6d31bbc640a9', '3a173c32-132f-b05a-caa9-f5ed3ac4a4f6', 'UploadFiles/2025-01-03_review-rpt/02-45-33_ccad917d571f41279d156576e7d6b2cf.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (158, '3a15a643-9d8c-a0d9-15ff-42cb5e9e9086', '3a173c32-5e01-6bd0-7ab4-8403047d3d7e', 'UploadFiles/2025-01-03_review-rpt/02-45-34_c927b18375704a7aba573b631595a07b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (159, '3a162b02-da60-fdf8-58e4-e3e3e7f7ae42', '3a173c34-6139-55c8-7f7f-5cf04933134d', 'UploadFiles/2025-01-03_review-rpt/02-45-36_009587fc4af5413889e7938ecc88eb76.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (160, '3a15f20d-b8bb-765d-6132-9e30313e3a7d', '3a173c37-5de2-7d59-ee9e-cf2591dddad8', 'UploadFiles/2025-01-03_review-rpt/02-45-39_60bace986c60462a8cedd8ddea2eb413.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (161, '3a15ecfb-9ee2-7301-3f6e-87a23a207c2c', '3a173c38-0573-fe38-e069-12eb53c6c3fd', 'UploadFiles/2025-01-03_review-rpt/02-45-49_bd339c590d684bf0939d8796d545ab03.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (162, '3a15e7cd-3548-b7bd-f250-f7a13f72715e', '3a173c38-76fc-f0e1-e9a1-53a4874c5842', 'UploadFiles/2025-01-03_review-rpt/02-45-53_c37424ec10c240c8889ef2e9098b329b.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (163, '3a15e2ab-d277-efbc-ec8c-a0b58e8c3563', '3a173c38-e82b-5d59-a1e3-735dfc555fb0', 'UploadFiles/2025-01-03_review-rpt/02-45-57_c59210e9e38949d184d2845194198e32.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (164, '3a172c92-8eed-1768-045f-581c637277b1', '3a173c3d-2df3-33e3-d054-b964598ce3b1', 'UploadFiles/2025-01-03_review-rpt/02-55-34_1c860af078894da58aa278e5d199b7c1.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (165, '3a172c46-6bcd-08c1-49ae-6f0179f717e1', '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', 'UploadFiles/2025-01-03_review-rpt/02-55-42_7b2391d635634669945e1f1aa6d48dad.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (166, '3a17274a-59bb-6423-e8d5-3008d40562df', '3a173c3c-d109-c1d7-3987-4164651e6307', 'UploadFiles/2025-01-03_review-rpt/02-55-48_73b32dee96e1492e9d3d2845fb1eda05.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (167, '3a172720-a9f0-2377-8cf5-1400f99d002a', '3a173c3d-5c39-98e3-36c0-0a928d7bd562', 'UploadFiles/2025-01-03_review-rpt/02-55-52_149eeee8c5d443acad15072fa4fe85c1.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (168, '3a17368f-f490-8538-f7d8-555e0510dff0', '3a173c3c-ae93-47ab-6126-e35c084fa72c', 'UploadFiles/2025-01-03_review-rpt/07-42-38_8fb2fed1ffc34b76a6a2830b79ba5d1f.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (169, '3a172cbe-70ee-d3fe-e4b4-9135ad8daa2d', '3a173bce-1686-a6fa-44ec-92efd0964506', 'UploadFiles/2025-01-03_review-rpt/11-00-05_ce61719300584b8f9e74d271d8310cf5.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (170, '3a172c69-1349-1fe9-5b8b-3866950a2341', '3a173c3d-0750-fde8-fc82-f36172c4a514', 'UploadFiles/2025-01-06_review-rpt/00-35-06_11c426c3c8934fe1a2acd1e4484f00bd.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (171, '3a173bbc-5efd-546b-4792-ab64784bed10', '3a174b23-d3b7-4540-088c-321dbb84107d', 'UploadFiles/2025-01-06_review-rpt/00-40-25_fd99ac29581a45d1b0c1e0c3c3b1a633.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (172, '3a173bc4-14b9-167e-b9ff-357ace7e5f2c', '3a174b23-b28a-f890-7f90-b4cb213571c9', 'UploadFiles/2025-01-06_review-rpt/00-40-29_531f348736ef4088b520fe2a099de5eb.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (173, '3a173c23-04c7-7be6-099c-1d7f871e46b3', '3a174b27-008c-24c1-935e-a70396fc0dee', 'UploadFiles/2025-01-06_review-rpt/00-40-41_3132ff441e3c4c638f666c36a75abcf6.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (174, '3a173bf0-37c2-73a4-acd8-07fe7eeb6f70', '3a174b21-fdef-8c11-83a3-575b2b36ca73', 'UploadFiles/2025-01-06_review-rpt/00-40-44_68fc7a027158443aa0a1381565ae42c3.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (175, '3a173bd7-cddb-79bc-043c-a047bf2fd06a', '3a174b21-7bc9-4d41-110a-221ae3f54433', 'UploadFiles/2025-01-06_review-rpt/00-40-47_ca0e8a19efaf429db7296a2e6cdad516.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (176, '3a173c1d-434f-e731-1bff-8b897a0340b9', '3a174b21-b4a5-bab0-76dc-bc1370fee3b8', 'UploadFiles/2025-01-06_review-rpt/00-40-54_66599aea5a7f4ef88aa4b43472fa1478.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (177, '3a173c23-fb10-2207-b57b-b271a465f975', '3a174b21-9764-fce6-2f5f-c402c6f82d0b', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (178, '3a173c52-e155-733b-7b0d-9c08fbfe9a96', '3a174b1f-5192-e7cb-7c6e-835fb707c82d', 'UploadFiles/2025-01-06_review-rpt/00-41-01_e79c89acee8c4febaa2bdf0be6e8a573.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (179, '3a1677e8-c206-55c2-7331-de659cf61db7', '3a168250-8200-58b5-8ceb-d47544e1c9f6', 'UploadFiles/2025-01-06_review-rpt/00-52-11_10168b6fe98244f5a3ad78f79a492cf9.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (180, '3a15d4a2-b64d-fc75-2abe-2c5206ccd3cb', '3a173c3e-d990-1921-a7d0-0e9652cab827', 'UploadFiles/2025-01-06_review-rpt/00-52-15_0d777b98988f441f9acdbc4734814fa0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (181, '3a15d4a4-1743-7fd8-8221-55d61b4bcc82', '3a173c3f-45e3-e2ab-2823-71f4f03d543c', 'UploadFiles/2025-01-06_review-rpt/00-52-17_35e0467ac50e401bb9a32c4fb4447c45.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (182, '3a15d4a6-2d19-f2ed-de76-73a612cd3029', '3a173c3f-8c0d-9e87-d7ed-1cc4dde66326', 'UploadFiles/2025-01-06_review-rpt/00-52-23_800aa6bb7bad43609afc889d16457166.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (183, '3a15ab87-cd6c-f7a1-cc4e-f622f2e471c0', '3a173c44-d7b7-a91f-381c-5b9dd7584156', 'UploadFiles/2025-01-06_review-rpt/00-52-30_4d06ad0d3e9a48298bea234f256a365d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (184, '3a15d4a7-d7a5-4cb6-45dd-0e66de2f40fc', '3a173c46-a559-8af9-236a-87df8c71eb49', 'UploadFiles/2025-01-06_review-rpt/00-52-33_4ea03b94236c49d9a9654d5a6091e93a.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (185, '3a173c2b-c9b8-997b-2deb-c219f1318e63', '3a174b25-2626-34bd-c1d8-be6baab28b15', 'UploadFiles/2025-01-06_review-rpt/00-52-40_1a6d0a5d4a2a413b82461f1ebcaa0347.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (186, '3a173c3a-9526-3989-137e-8a1eba6687f6', '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', 'UploadFiles/2025-01-06_review-rpt/00-52-43_4103c01fa5824075b579a9b4ebd49d75.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (187, '3a14f64c-4fd1-f307-a5f7-55542d327075', '3a173d2f-0e79-3e8a-6ec8-ec9c62e62613', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (188, '3a173be5-8aea-6725-40fe-4d5813e0378a', '3a174b25-3f17-965d-c181-8c6f774ced1e', 'UploadFiles/2025-01-06_review-rpt/00-52-59_b69ff8ccdd0b4c999c28d5e13a300ae0.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (189, '3a173be3-ef76-6783-3b80-642e37b517e3', '3a174b25-5396-5bb4-dbc0-a4642638c5c1', 'UploadFiles/2025-01-06_review-rpt/00-53-06_46202a40d147458f9622a9952be5805d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (190, '3a173bb7-0ecc-7de0-14d2-7b84bf9de4f1', '3a174b28-92f3-5319-2874-3efcaec2e47f', 'UploadFiles/2025-01-06_review-rpt/00-53-16_cf86af1d4b6d43e898f6cce9ebbad776.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (191, '3a173bb8-2bdf-ea33-5279-2ca03b905120', '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', 'UploadFiles/2025-01-07_review-rpt/00-46-24_8a1a2cf7997944718497057aa1393343.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (192, '3a173bd3-1455-4bb4-b8c8-9204953031fd', '3a17504f-597a-548d-e920-d490fd053d09', 'UploadFiles/2025-01-07_review-rpt/00-46-30_af36b1c99de0444f9aebb513dd5755d5.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (193, '3a173bd1-3e25-cc65-ea52-ff9b2d2cb7e3', '3a17504f-316a-a84f-3680-8da01fb20448', 'UploadFiles/2025-01-07_review-rpt/00-46-32_bfec04614d204928a143c2d412ca0d9f.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (194, '3a174b2a-cb37-00cd-6a7c-994ad575cd9a', '3a17503f-5b13-9d86-0928-69c9682eec39', 'UploadFiles/2025-01-07_review-rpt/00-46-33_21fb43d6b04745f08b90f0cb854ced2d.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (195, '3a172763-a5ea-caf6-201b-619f79d17827', '3a174b2c-b8f0-aacc-8426-4a24825fe7d4', 'UploadFiles/2025-01-07_review-rpt/00-46-37_4436b8b7f5a64099aca372d6bd894544.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (196, '3a174b3c-7e80-bc28-8eb8-079e5a358503', '3a17503c-44f4-bc91-0035-ce02b4dade19', 'UploadFiles/2025-01-07_review-rpt/00-46-45_41efc86f65bf41c9ad784300176c17ae.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (197, '3a174baf-6a73-3deb-1c47-b12acfedecd4', '3a17503e-3e03-7eaa-a4c7-b951ee8f55f8', 'UploadFiles/2025-01-07_review-rpt/00-46-54_11ceaa7564f840ce81846119f0fda2ed.pdf');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (198, '3a174b2b-9bc2-e164-9839-db120fb7f5f6', '3a17503f-fbf5-aaff-fb12-d25707bb6804', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (199, '3a174b56-e78e-c5d3-8464-d7fce2e100e6', '3a17503f-c7a5-cadc-9b66-c31fed7975c3', '');
INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (200, '3a174b62-1a1a-064a-0a7f-e27b1c5b179c', '3a17503f-3a01-479f-3d28-e6c9f3925b83', 'UploadFiles/2025-01-07_review-rpt/00-47-10_fb35949061a548c887fa9c2cd393293b.pdf');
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
) ENGINE=InnoDB AUTO_INCREMENT=576 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of Review_Summary
-- ----------------------------
BEGIN;
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (1, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-0cd0-5e58-9280776cb94a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (2, '3a172c98-fbaf-728a-e574-2c1919a5bfe6', '3a173693-a7ca-cba2-5ece-11ab49dfca81');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (3, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c90-3533-a69b-8389925077b9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (4, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-077e-c123-7d66b5681811');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (5, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-17b9-1c17-3cc6ea6b2e72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (6, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-2b2f-e149-4f1aee4a0b2f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (7, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51ea-8f1a-0f97-0f9bd3d3c58e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (8, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-0aaf-e61f-9c0c6740b089');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (9, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-2fcc-573c-cb69ade1ccd5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (10, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-621a-3720-03fbd67fd145');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (11, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-5526-e0d6-d67db5312a53');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (12, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-2207-2f4b-f26c9542a408');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (13, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56a-5f80-dfc0-8bed2f2e1494');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (14, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-1602-8510-333b4654072a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (15, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-326a-1c67-a95a034e9b67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (16, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-28da-247a-ce4d30bb5a8b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (17, '3a1736a9-121f-8292-001a-41690c638108', '3a1736ab-bd3a-b278-23da-68b2281a58d2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (18, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a8-5c12-dac8-8dc61235225e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (19, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736aa-1e18-d494-0322-cb03f741e3a0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (20, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736a9-8ed4-2d7c-339f-0e3d1cf306f9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (21, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-05aa-d250-8f2e23ebfe66');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (22, '3a1736ac-1084-afa6-c3f3-ab4510970250', '3a1736af-bce5-f2ab-bd0e-b7645f2e01b2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (23, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-1ffd-51ca-e1a1ef3ae864');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (24, '3a1736aa-ee0a-a59f-188f-3162645e8ba6', '3a1736ae-2d19-19db-227d-870b3c251ce7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (25, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-12f4-5a64-615afb737744');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (26, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-0f9e-13ec-0ae071a436b6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (27, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-32ad-9a69-c769ace3f38f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (28, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-042b-aa70-05767d41bae2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (29, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d69-397e-1eae-4281e9a8554d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (30, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-a1d9-b022-57b3-91ab5bbb926f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (31, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-0827-647a-163662088e26');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (32, '3a1736c7-92e4-6be8-7146-c147f492a625', '3a1736c8-cf02-4686-3dcb-33011a04bf2a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (33, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-0d10-52df-c5f86875aed2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (34, '3a173733-12a4-3b9d-7ad2-34d20aa2f4ba', '3a173734-0968-ea43-d3b3-ac02de398e51');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (35, '3a173baf-efd7-4d21-ff49-0636669c2be1', '3a173bbd-7628-0198-7dd9-1680db973c43');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (36, '3a173ba8-cafc-cd73-e995-1badf4edef4b', '3a173bbe-2df1-2f7c-2815-9b4dfae9c0a5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (37, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-1b15-c749-f340871c428f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (38, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a191-0646-d1be-a14464a0d6c0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (39, '3a1736db-ea4e-0ad5-cbc4-dd335f0ea7bc', '3a173bdf-ddbe-1610-53c0-d650a03dd735');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (40, '3a173bb0-5c58-577d-68c6-8a99172331a0', '3a173be0-04da-375d-4056-026be9a1dc85');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (41, '3a173bb0-85df-19c7-8504-e2decb6d6603', '3a173be0-3fed-3342-13b3-23c2b1bc3279');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (42, '3a1736d3-dd59-36bc-1fdb-ff3b79f61d77', '3a173be0-76e1-086c-fbde-1275273aad33');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (43, '3a173bd3-ba37-02ae-2f52-a4cac91e4a20', '3a173be0-d5fd-11fe-9ef3-2ed718861c6e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (44, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be5-4857-3407-be5a-753f90902693');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (45, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-24d0-47a5-da6d570bff09');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (46, '3a173c34-5c5d-d808-c952-6138e861445c', '3a173c36-70f0-7b59-177e-3321515dd673');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (47, '3a173c31-cdef-4dbb-2fd5-522c3f72a7f5', '3a173c37-9e27-ca18-3738-6252d180db1b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (48, '3a173c32-132f-b05a-caa9-f5ed3ac4a4f6', '3a173c37-b84b-53fd-acb8-80caf5d4eaa7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (49, '3a173c32-5e01-6bd0-7ab4-8403047d3d7e', '3a173c37-cbf2-a270-206f-998711d2299e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (50, '3a173c37-5de2-7d59-ee9e-cf2591dddad8', '3a173c39-2f9d-8dad-0c77-1e516c44c743');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (51, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c38-057d-212e-decc-b7b5ce17c874');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (52, '3a173c38-76fc-f0e1-e9a1-53a4874c5842', '3a173c39-c117-585d-3c7f-6bca2f13e0f4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (53, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-349c-3d64-ac399fd3a16a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (54, '3a173c3d-2df3-33e3-d054-b964598ce3b1', '3a173c3d-fb7c-7c05-fe5f-b034884dfd77');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (55, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-4596-24c8-89dd280caceb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (56, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-0b01-eb08-968d8d977a30');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (57, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3d-5c42-5068-4b59-e5f10644f52d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (58, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-09b7-c98b-db8bf471438e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (59, '3a173bce-1686-a6fa-44ec-92efd0964506', '3a173bce-1699-ede1-86ae-27600cab2ecb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (60, '3a173c3d-0750-fde8-fc82-f36172c4a514', '3a174b35-f1fb-5f73-58e4-32115fe51e07');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (61, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f42-2e50-cd33-85087ecb7045');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (62, '3a174b23-b28a-f890-7f90-b4cb213571c9', '3a174b38-7425-a941-0741-e4c3093cb147');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (63, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-0bef-a13f-84fb3070116a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (64, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-1e79-a83d-42976ea06de5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (65, '3a174b21-7bc9-4d41-110a-221ae3f54433', '3a174b3a-6638-06bc-9b68-ff8b60bc4eea');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (66, '3a174b1f-5192-e7cb-7c6e-835fb707c82d', '3a174b3a-cfe3-8cd3-2318-e2e6f49ec96f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (67, '3a168250-8200-58b5-8ceb-d47544e1c9f6', '3a168268-fcd6-b0a2-dfea-cda78e1a32a9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (68, '3a173c44-d7b7-a91f-381c-5b9dd7584156', '3a174b42-2825-a28a-e8cb-99ae72d2aa4d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (69, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-1487-4042-6664c657d340');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (70, '3a173d2f-0e79-3e8a-6ec8-ec9c62e62613', '3a174b42-f0f0-e154-33dd-a5fdce737fc8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (71, '3a174b25-3f17-965d-c181-8c6f774ced1e', '3a174b43-da2d-1204-8f09-d5dcca96db5f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (72, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-052f-a36f-57c6ca500939');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (73, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a17504f-8abd-a5fc-9b8e-23ab40725d19');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (74, '3a17504f-597a-548d-e920-d490fd053d09', '3a17504f-5982-8c8e-80de-774a93c47b93');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (75, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-1168-ff19-97d5b0323ea1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (76, '3a17503f-5b13-9d86-0928-69c9682eec39', '3a17505a-8b19-0a68-1685-194d0e485deb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (77, '3a174b2c-b8f0-aacc-8426-4a24825fe7d4', '3a174b45-2c6c-d05c-5118-d267fa15fccf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (78, '3a17503c-44f4-bc91-0035-ce02b4dade19', '3a175063-d3f3-01c4-4fe5-43572334be7d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (79, '3a17503f-3a01-479f-3d28-e6c9f3925b83', '3a175062-3e7b-2c7e-fc0f-85aabd5afd0f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (80, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-0cd0-5e58-9280776cb94a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (81, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-1d5f-2b34-e1c0ee7ef9d8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (82, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-25d3-8762-f239d3b27859');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (83, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-2e7d-433f-0fe2af7f62b1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (84, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-318f-7d02-e5a9b7f9a1f4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (85, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-325b-e410-705b10ff70b5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (86, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-49f5-84d6-c8a4e6d6290d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (87, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-6b49-2c4d-a56a77b834bd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (88, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-966e-6e7f-f2c5394b97da');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (89, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-b961-bf9a-d7fd19898c97');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (90, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-ece4-c04b-48a177ddf0b3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (91, '3a172c98-6211-4f2c-811d-902b23478b0e', '3a173693-7853-faf1-801e-a877beb5dd01');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (92, '3a172c98-fbaf-728a-e574-2c1919a5bfe6', '3a173693-a7ca-cba2-5ece-11ab49dfca81');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (93, '3a172c98-fbaf-728a-e574-2c1919a5bfe6', '3a173693-a7ca-e51f-0fe6-0c3ae79c0a68');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (94, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c90-3533-a69b-8389925077b9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (95, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c90-8aa4-3b40-bd0007dc3013');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (96, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-1b50-bcce-bfc0d25ea8de');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (97, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-5f4d-0cb2-c2090b97750c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (98, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-5ffb-5602-4e4dfe8ff303');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (99, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-b0ba-4aaf-351fce366b76');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (100, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-decb-05fd-5f15009dbf50');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (101, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-e8e1-7b8c-90715d0e86ea');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (102, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-f2a8-995b-615509d46f4d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (103, '3a1736a1-f60f-b49f-3ae8-10bb30272159', '3a1736a3-9c91-feb5-2ca9-eac1aae1412d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (104, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-077e-c123-7d66b5681811');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (105, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-1467-b6d1-024fde3c808f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (106, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-4d10-917d-06ea0b992ebc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (107, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-5b50-96e6-15b999e58106');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (108, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-9020-04c1-c2d1f78c592b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (109, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-92cb-734c-06bf17e8cc9f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (110, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-9792-8774-231cf6727382');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (111, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-afbc-7c45-2dd1673c6eaf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (112, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-e286-dbb4-092d4e556d86');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (113, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-e448-1f8e-3eb4f26b1589');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (114, '3a1736a6-8952-5b8b-8ccc-626513334d59', '3a1736a7-7406-ec43-cd42-1a560d88f3b8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (115, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-17b9-1c17-3cc6ea6b2e72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (116, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-a629-229b-3e5148f39fd6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (117, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-bbb7-aa4c-0c0ce413bc55');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (118, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-c55b-ff3e-2d71aaa17d12');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (119, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-efac-974e-c413eaa438e9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (120, '3a1736a7-7972-98f9-7d5b-3a855b093983', '3a1736a7-e83d-f614-5e56-bfe5ddd2d021');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (121, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-2b2f-e149-4f1aee4a0b2f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (122, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-55ca-a077-6c56a003431d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (123, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-7e65-bb47-7c99f2601b4d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (124, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-82bb-7ccd-8519def3382d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (125, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-8ba8-b398-6a0876d169a2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (126, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-9904-e86e-898e4e05c9ac');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (127, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-bede-8bda-b9e1de7eab1b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (128, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-d35e-0138-884a58649084');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (129, '3a1736a8-241a-fdea-738c-2d09b83e681f', '3a1736a8-e2ea-d9b4-35b2-8ee00c81d31e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (130, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51ea-8f1a-0f97-0f9bd3d3c58e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (131, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51ea-da07-5c1d-7095f56a80fb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (132, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-01aa-6aaf-351659a26d0b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (133, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-1620-2f48-6c4902c03509');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (134, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-30db-7cdc-13a3ce4df937');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (135, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-327d-cccc-2d267b4def79');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (136, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-645f-e68f-b9fb5e8ad04c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (137, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-6f19-bc8a-9834c36d7dd6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (138, '3a1736a8-b8e1-d889-ad1c-ac180a46e4cd', '3a1736a9-51eb-b702-19e0-642106659297');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (139, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-0aaf-e61f-9c0c6740b089');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (140, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-341d-fde4-81d48c916fea');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (141, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-550e-b9f0-6e41e820802d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (142, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-9f66-70bf-87151ae50b99');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (143, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-b84c-fbe9-c44aa0894327');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (144, '3a1736a7-db71-daf7-b5c1-256bd3cc92a3', '3a1736a9-f60c-f951-7222-fd7960eaa095');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (145, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-2fcc-573c-cb69ade1ccd5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (146, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-461f-7254-0b8108ecd479');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (147, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-4bb7-9533-1fa2cdd3f9be');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (148, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-5d33-4900-245320dc043e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (149, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-89d1-8ace-aa8fd52c8ef1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (150, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-b5d8-d19a-0731d39b5e83');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (151, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-cfaf-08f8-8655b9c83a6b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (152, '3a1736a8-0641-bd82-7db3-25f716f4dd64', '3a1736aa-f479-d15c-1d9d-41b835536dbb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (153, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-621a-3720-03fbd67fd145');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (154, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-72ea-6a6d-e2088aba9d67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (155, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-82c6-5aa3-1964e8812f14');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (156, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-8332-1679-26a5e5f12b61');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (157, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-84f1-de68-6f38cd12b48e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (158, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-8c1a-b0a0-f0176ca7d695');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (159, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-8ff5-a040-e508960a1808');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (160, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-9877-a348-eee151e55395');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (161, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-b9aa-3895-5b3f371627fb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (162, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-c809-8ebe-4b38d39b0480');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (163, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-f254-ec26-e3feed4b1b01');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (164, '3a1736a8-d5d3-c0a6-2507-0c4c3e4d5199', '3a1736ab-7111-f683-625c-a8eec72ac373');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (165, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-5526-e0d6-d67db5312a53');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (166, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-57ce-dad1-4936a1fe4338');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (167, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-6d3a-1a53-8f1bec1fc56d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (168, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948c-e31e-2975-6525478d5973');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (169, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-29a3-44f4-705d2e58f01e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (170, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-2a6e-8a0e-1a7df0d678d1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (171, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-3176-903b-53c4cf510c7e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (172, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-340b-5582-6c37a64517e3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (173, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-4e51-5174-ca5d203e7789');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (174, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-7838-8676-01985f318b89');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (175, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-799b-2612-75f997932062');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (176, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-b134-bdfb-51a08545e6c5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (177, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-b838-3bcf-efa6698c2a47');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (178, '3a1736aa-78f3-cb2d-dad0-7cfbea194613', '3a1736ad-948d-d96f-9df9-ece35146fd1b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (179, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-2207-2f4b-f26c9542a408');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (180, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-2b26-896b-1b28a6d54efc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (181, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-4d00-1c7e-54e011aec5cc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (182, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-55e4-44df-82bbdfeadd28');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (183, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-9c51-07e8-11619c45849e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (184, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-a099-201f-6909d862078a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (185, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-aed6-17bd-70c74976c718');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (186, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-cdf2-444f-58dad68d9683');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (187, '3a1736aa-a578-00ce-8378-594c4dabb90c', '3a1736ae-7c18-e755-dcc8-ff936da9d849');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (188, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56a-5f80-dfc0-8bed2f2e1494');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (189, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56a-6b74-d959-bb31de37073c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (190, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56a-8c15-63c1-c8a58c8c1fb7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (191, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-18e8-f6b1-76ee80b91cd7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (192, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-2448-785e-3c6f7f3f687d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (193, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-6263-8750-1b0d22c91400');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (194, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-776e-4184-d0094655f9de');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (195, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-8d75-e92a-6b591012b2ed');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (196, '3a1736ab-ac39-4ede-6334-c5a28665c49c', '3a1736b1-a56b-cba9-cd6d-2eab76c236eb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (197, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-1602-8510-333b4654072a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (198, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-b8c6-9745-6e66fcfb0943');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (199, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-cdcb-d775-992bac0e7ed7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (200, '3a1736ad-7e4d-984c-a10b-8616ab5eb658', '3a1736b1-ec10-fbf6-d243-ccf5c5aa5f3e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (201, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-326a-1c67-a95a034e9b67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (202, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-643b-601d-ee7d9bcf1114');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (203, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-6a27-0105-d261003f2595');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (204, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-7f5e-4ece-e83db64d8e23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (205, '3a1736a7-4b4f-1afa-7ea5-715c9dacbf97', '3a1736a9-9fe7-b8e3-575b-5ad1fbd17a95');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (206, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-28da-247a-ce4d30bb5a8b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (207, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-47ba-a0a8-b4c40591af45');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (208, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-672a-4a03-717968158ffa');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (209, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-72a6-d276-8c88610f47a9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (210, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-aefd-d10d-11a81f66b04b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (211, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-d99f-9b00-20ea5e3f5255');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (212, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-e1db-d676-2ff3913bc7ee');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (213, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81d9-fedc-4a7b-e8117c402c23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (214, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81da-0e66-9a94-bd963619f6bd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (215, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81da-4b24-291c-63ff4e66818f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (216, '3a1736a8-9c14-588c-eadc-57680d4097e6', '3a1736aa-81da-5f58-9c8e-9d288e603efd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (217, '3a1736a9-121f-8292-001a-41690c638108', '3a1736ab-bd3a-b278-23da-68b2281a58d2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (218, '3a1736a9-121f-8292-001a-41690c638108', '3a1736ab-bd3a-c072-da62-9dc7972d1654');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (219, '3a1736a9-121f-8292-001a-41690c638108', '3a1736ab-bd3a-c6d8-2251-1c4ae0b99009');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (220, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a8-5c12-dac8-8dc61235225e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (221, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-2b10-fd24-7d75d3a158bb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (222, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-788c-51ac-75afd08b7ddb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (223, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-87b1-7efb-e05143a18ae1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (224, '3a1736a9-52b8-167b-1009-049f07b462ff', '3a1736ac-01a9-8a09-e3f0-12132043b600');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (225, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736aa-1e18-d494-0322-cb03f741e3a0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (226, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736aa-1e18-df2d-8c3f-423ce9587e3b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (227, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-18c8-defa-fea4e134b359');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (228, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-52d6-bdbe-224c95c3d1cb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (229, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-54d2-6f46-4454f7593e23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (230, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-620e-e5b4-e0aa91d8a8a3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (231, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-83f8-2741-c4e793a1dc49');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (232, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-aa7e-1f68-37a9c2714b5c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (233, '3a1736aa-1e0f-5e2c-1170-c7bd5a039234', '3a1736ac-5032-fca5-279f-dece937ba932');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (234, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736a9-8ed4-2d7c-339f-0e3d1cf306f9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (235, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-0785-a13a-90a3132dee56');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (236, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-1c40-d9be-522014a3aec7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (237, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-29e4-c5de-d8d1fd45f82e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (238, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-423a-bdf3-62a703c34a07');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (239, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-6645-db3c-ff85768bf813');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (240, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-7fb4-f746-f5bbdc70d2f3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (241, '3a1736a9-8ecb-d8f7-3a0d-14a1c3c5c718', '3a1736ac-b41b-a41b-f10c-07589c5115ef');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (242, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-05aa-d250-8f2e23ebfe66');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (243, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-0faa-d449-a5d4dd9b962d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (244, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-1255-56ad-b04c22099863');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (245, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-49a7-130c-2b6092661b58');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (246, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-6685-d820-6a9f73b37833');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (247, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-6a70-241d-df2109686c3c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (248, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-ac3a-ccbf-a1d1b889717b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (249, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-b190-ad23-91c3182801ee');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (250, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-b5ad-f13b-69dde1bff472');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (251, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-bf36-27ac-54cbe767219f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (252, '3a1736a9-e0db-d7c6-c671-579d4ccbae18', '3a1736ad-1f4e-d034-ed73-3d7aaa52a109');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (253, '3a1736ac-1084-afa6-c3f3-ab4510970250', '3a1736af-bce5-f2ab-bd0e-b7645f2e01b2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (254, '3a1736ac-1084-afa6-c3f3-ab4510970250', '3a1736af-bce6-384a-c76b-bcea03c9da08');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (255, '3a1736ac-1084-afa6-c3f3-ab4510970250', '3a1736af-bce6-99af-eee3-5cc73809c90a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (256, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-1ffd-51ca-e1a1ef3ae864');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (257, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-73d3-e8c0-5c991a878398');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (258, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-d541-c857-0ff91ddea3c4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (259, '3a1736ac-8145-83da-1ca0-eda777c783c8', '3a1736b0-09ce-dff5-8091-e7f83416cf93');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (260, '3a1736aa-ee0a-a59f-188f-3162645e8ba6', '3a1736ae-2d19-19db-227d-870b3c251ce7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (261, '3a1736aa-ee0a-a59f-188f-3162645e8ba6', '3a1736ae-2d1a-2a11-ffd9-51b6e15aba32');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (262, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-12f4-5a64-615afb737744');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (263, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-4d8e-73d0-c5f182c0cf18');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (264, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-5ac2-d96e-112b24b36d05');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (265, '3a1736ab-2970-3466-02e7-a69121dcda32', '3a1736ae-c2ea-e75e-d6b9-a4a3a60e839f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (266, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-0f9e-13ec-0ae071a436b6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (267, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-3dff-9f0e-03906001a11b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (268, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-5134-ec4c-aeb2ad325a67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (269, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-65c9-67b6-5bb4772359c7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (270, '3a1736ac-dfb1-0eb2-184a-d924806e9b54', '3a1736b0-54b5-edf6-c868-a1fa3ae6e547');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (271, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-32ad-9a69-c769ace3f38f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (272, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-4bd0-d778-dabacf6d28fb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (273, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-c209-0624-ecad268ff57f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (274, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-dd44-2b72-9e3ca4f1e00c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (275, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-e041-ee9b-d90ce834bd6d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (276, '3a1736ad-2164-5d99-45f1-5bc07cc8bfb0', '3a1736b1-44d1-f706-0b87-c7a2e318487b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (277, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-042b-aa70-05767d41bae2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (278, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-2809-601b-71eecfb610d5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (279, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-73ff-eb65-f2272037a790');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (280, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-a224-5ae0-3340f4e973d3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (281, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-a31a-3e44-57fb3acf2d54');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (282, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-c70d-f826-b32a7093035d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (283, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-e1b3-8bec-f0d74da69546');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (284, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-f4f4-847a-2a7a4e43ea25');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (285, '3a1736ab-8c85-e49c-ea67-c2fa36791aab', '3a1736af-7bdb-f50a-1d92-94045c874097');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (286, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d69-397e-1eae-4281e9a8554d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (287, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-065f-e132-fa421a76695a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (288, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-0a9b-5a49-7d98c62a3f14');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (289, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-1421-c3f9-5a94a9c47616');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (290, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-3a8b-4cec-f487b90ae025');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (291, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-3b9f-c7d5-0e4a196dee32');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (292, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-b5a7-4a8d-dcb374e97c23');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (293, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-b606-47f3-c1f3a789f3c8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (294, '3a1736ba-0701-bfc3-278d-fbb10835a6a9', '3a1736bb-0d6a-c27c-e48b-566afdd56545');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (295, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-a1d9-b022-57b3-91ab5bbb926f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (296, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-104e-1647-a491f14c3e00');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (297, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-2bd8-192c-df5f01d177ce');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (298, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-41ae-9ed2-a1c13b75fd72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (299, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-4dfa-9d20-f56cab86ea80');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (300, '3a1736bc-a1d0-3fda-170c-978515e0f757', '3a1736bc-e9e4-5d2a-1bb3-ff1d45402752');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (301, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-0827-647a-163662088e26');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (302, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-0cd5-d068-6a758c607a13');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (303, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-0d6e-60bb-1b2256a112b3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (304, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-1368-a306-932cba23a6a6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (305, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-275d-f191-28f1c4a34c47');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (306, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-3546-78e0-9ede9f02d146');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (307, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-48c8-1ab0-647c07154b72');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (308, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-5569-fb37-d4bb9d630cc4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (309, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-5f43-11e3-8c6dc75cef3d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (310, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-8cbd-531a-fe03eec580d8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (311, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-abc7-2ab0-4f0236b2a568');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (312, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-ae2d-9b9b-a54794d7add1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (313, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-c205-1b15-19624d3b5ade');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (314, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-c512-6e74-be66f72fad87');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (315, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-fabd-4403-f13ac838b3d6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (316, '3a1736ba-79f5-336b-c044-9deae0a7865a', '3a1736c8-a0ad-fb9c-5f96-f090d101752b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (317, '3a1736c7-92e4-6be8-7146-c147f492a625', '3a1736c8-cf02-4686-3dcb-33011a04bf2a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (318, '3a1736c7-92e4-6be8-7146-c147f492a625', '3a1736c8-cf02-74a6-e0f5-a6dff506b59d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (319, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-0d10-52df-c5f86875aed2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (320, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-8f97-90ac-d537351bf034');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (321, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-ab8b-58e2-3a14053f6c56');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (322, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-b58f-c116-27a362005d2c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (323, '3a1736c8-aee5-0c3f-e46c-e64d79eda224', '3a1736c9-7159-f21f-b1b9-9e9c44696045');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (324, '3a173733-12a4-3b9d-7ad2-34d20aa2f4ba', '3a173734-0968-ea43-d3b3-ac02de398e51');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (325, '3a173baf-efd7-4d21-ff49-0636669c2be1', '3a173bbd-7628-0198-7dd9-1680db973c43');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (326, '3a173baf-efd7-4d21-ff49-0636669c2be1', '3a173bbd-7628-4375-8aeb-ed3d0b10ee29');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (327, '3a173baf-efd7-4d21-ff49-0636669c2be1', '3a173bbd-7629-2647-149d-5ee32923c834');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (328, '3a173baf-efd7-4d21-ff49-0636669c2be1', '3a173bbd-7629-faca-835f-0480ecb65e99');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (329, '3a173ba8-cafc-cd73-e995-1badf4edef4b', '3a173bbe-2df1-2f7c-2815-9b4dfae9c0a5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (330, '3a173ba8-cafc-cd73-e995-1badf4edef4b', '3a173bbe-2df1-bee3-0104-3264609e498e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (331, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-1b15-c749-f340871c428f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (332, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-2c46-fcfb-6316c6e54a63');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (333, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-4c01-fa77-7911ac02534c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (334, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-5f4e-839f-ea3e779b8e42');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (335, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-7639-de6d-6bf50e6a86b6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (336, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-7f0e-d796-22a3e62c693b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (337, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-d243-ce8c-a67fdb61c28e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (338, '3a173baa-f1df-cbdc-f82b-df9d226dbff4', '3a173bbd-ef61-ed51-250d-2f5235382e4a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (339, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a191-0646-d1be-a14464a0d6c0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (340, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a191-7f3b-61ea-f68f77dc627b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (341, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a191-b13d-8149-27127dfd1e0c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (342, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a191-cbc4-82c0-5c46464a56c3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (343, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a192-79a8-eeec-5f476117528f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (344, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a192-94e3-0b60-2c20f7c61b68');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (345, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a192-d6f0-e2d2-930863d347a7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (346, '3a1736cf-5920-17df-faa5-eca8b603c309', '3a173bdf-a192-eed3-60f3-4fccf23a1f1a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (347, '3a1736db-ea4e-0ad5-cbc4-dd335f0ea7bc', '3a173bdf-ddbe-1610-53c0-d650a03dd735');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (348, '3a1736db-ea4e-0ad5-cbc4-dd335f0ea7bc', '3a173bdf-ddbe-1da6-56de-46b331e54e56');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (349, '3a1736db-ea4e-0ad5-cbc4-dd335f0ea7bc', '3a173bdf-ddbe-65b4-01c9-6a148150d411');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (350, '3a1736db-ea4e-0ad5-cbc4-dd335f0ea7bc', '3a173bdf-ddbe-8f33-14b2-b1d13725af8f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (351, '3a173bb0-5c58-577d-68c6-8a99172331a0', '3a173be0-04da-375d-4056-026be9a1dc85');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (352, '3a173bb0-5c58-577d-68c6-8a99172331a0', '3a173be0-04da-6949-77c6-434e90c664f0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (353, '3a173bb0-5c58-577d-68c6-8a99172331a0', '3a173be0-04da-aaeb-b7cf-b30de4bc2563');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (354, '3a173bb0-5c58-577d-68c6-8a99172331a0', '3a173be0-04da-f452-02cd-3e7b46a3f8c9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (355, '3a173bb0-85df-19c7-8504-e2decb6d6603', '3a173be0-3fed-3342-13b3-23c2b1bc3279');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (356, '3a173bb0-85df-19c7-8504-e2decb6d6603', '3a173be0-3fed-f50e-bf43-dedc3d7db300');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (357, '3a1736d3-dd59-36bc-1fdb-ff3b79f61d77', '3a173be0-76e1-086c-fbde-1275273aad33');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (358, '3a1736d3-dd59-36bc-1fdb-ff3b79f61d77', '3a173be0-76e1-70f8-d6cf-4a3f539736c5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (359, '3a173bd3-ba37-02ae-2f52-a4cac91e4a20', '3a173be0-d5fd-11fe-9ef3-2ed718861c6e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (360, '3a173bd3-ba37-02ae-2f52-a4cac91e4a20', '3a173be0-d5fe-128f-6cfc-0e3b221d045c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (361, '3a173bd3-ba37-02ae-2f52-a4cac91e4a20', '3a173be0-d5fe-b47e-b8ae-3ef7a540d0d8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (362, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be5-4857-3407-be5a-753f90902693');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (363, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be6-225a-0cf7-ca4a-9aa4a34ae782');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (364, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be6-225a-2029-ccd0-e719be7c516d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (365, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be6-225a-2f68-6fc7-7dab92889e41');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (366, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be6-225a-4e02-ad6f-0054e687d8a6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (367, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be6-225a-5d8c-516d-0693ae40e391');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (368, '3a173be5-484e-c493-8fce-7ae6cf561a90', '3a173be6-225a-b659-d918-c4a80e56a607');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (369, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-24d0-47a5-da6d570bff09');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (370, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-29f7-7216-229651d11d29');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (371, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-2bcd-b63e-e69e3fc25a76');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (372, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-7afe-2d20-0e9e6eebd0c5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (373, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-7e93-ab0d-16e790ea7904');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (374, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-897f-131b-124e2924e12c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (375, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-b496-2975-be547a539ee1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (376, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-c892-9fa1-ef951e0f6eb4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (377, '3a173c34-1584-c766-2e80-670feed14ec3', '3a173c35-6c40-e011-d464-5fed76ad3d86');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (378, '3a173c34-5c5d-d808-c952-6138e861445c', '3a173c36-70f0-7b59-177e-3321515dd673');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (379, '3a173c34-5c5d-d808-c952-6138e861445c', '3a173c36-70f1-050a-f8f4-80aa8a7c2b3d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (380, '3a173c34-5c5d-d808-c952-6138e861445c', '3a173c36-70f1-4568-bfe5-acad34753bb2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (381, '3a173c34-5c5d-d808-c952-6138e861445c', '3a173c36-70f1-554d-18b3-9beb6afbdc47');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (382, '3a173c34-5c5d-d808-c952-6138e861445c', '3a173c36-70f1-7f9a-1ea9-a3347e24dde7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (383, '3a173c31-cdef-4dbb-2fd5-522c3f72a7f5', '3a173c37-9e27-ca18-3738-6252d180db1b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (384, '3a173c32-132f-b05a-caa9-f5ed3ac4a4f6', '3a173c37-b84b-53fd-acb8-80caf5d4eaa7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (385, '3a173c32-5e01-6bd0-7ab4-8403047d3d7e', '3a173c37-cbf2-a270-206f-998711d2299e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (386, '3a173c37-5de2-7d59-ee9e-cf2591dddad8', '3a173c39-2f9d-8dad-0c77-1e516c44c743');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (387, '3a173c37-5de2-7d59-ee9e-cf2591dddad8', '3a173c39-2f9d-dd08-d2df-d698d56bd772');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (388, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c38-057d-212e-decc-b7b5ce17c874');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (389, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c39-8f53-2f5c-7f1f-e85fab3c2877');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (390, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c39-8f53-3caa-794b-c886b906e02d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (391, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c39-8f53-488f-4904-e61d45865103');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (392, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c39-8f53-8079-1969-92a64c9f87f7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (393, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c39-8f53-b6dd-0691-5c6ad6c44a5f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (394, '3a173c38-0573-fe38-e069-12eb53c6c3fd', '3a173c39-8f53-c6cb-dd62-8eb6e1000433');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (395, '3a173c38-76fc-f0e1-e9a1-53a4874c5842', '3a173c39-c117-585d-3c7f-6bca2f13e0f4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (396, '3a173c38-76fc-f0e1-e9a1-53a4874c5842', '3a173c39-c117-7d0a-6c73-04ab443f6d80');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (397, '3a173c38-76fc-f0e1-e9a1-53a4874c5842', '3a173c39-c117-9f51-ab39-1c22a7c5c927');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (398, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-349c-3d64-ac399fd3a16a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (399, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-34b5-7b47-d32051a8d951');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (400, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-52b5-04a1-db1dc8894bad');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (401, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-69a4-63db-75ab30cf2f74');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (402, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-8598-01d8-d3612bab3ab7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (403, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-b2cb-a8a2-e43905787ef4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (404, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-e28b-d1af-57e5ef6dfc2f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (405, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-eb37-ea46-f51514de9ecb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (406, '3a173c38-e82b-5d59-a1e3-735dfc555fb0', '3a173c3a-2b54-ecd0-f59c-b10d9a68a39d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (407, '3a173c3d-2df3-33e3-d054-b964598ce3b1', '3a173c3d-fb7c-7c05-fe5f-b034884dfd77');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (408, '3a173c3d-2df3-33e3-d054-b964598ce3b1', '3a173c3d-fb7d-2eef-e9b0-e5034bf233b7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (409, '3a173c3d-2df3-33e3-d054-b964598ce3b1', '3a173c3d-fb7d-5dce-2702-3289e1719c0b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (410, '3a173c3d-2df3-33e3-d054-b964598ce3b1', '3a173c3d-fb7d-b5d6-8ec3-aa1770ca3402');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (411, '3a173c3d-2df3-33e3-d054-b964598ce3b1', '3a173c3d-fb7d-c529-5d05-7057f098d300');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (412, '3a173c3d-2df3-33e3-d054-b964598ce3b1', '3a173c3d-fb7d-fe23-6555-18c2e1bff7d7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (413, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-4596-24c8-89dd280caceb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (414, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-8e54-3c3f-41c2a4544786');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (415, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-94fa-f96e-3d78c5c0204f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (416, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-a6c9-faad-24905fbde115');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (417, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-b3c4-d4d1-558240c74e0d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (418, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-b6c2-ad71-fc85c7b8bd81');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (419, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-c404-cefd-a9d0bbbe781e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (420, '3a173c3d-7e37-0414-d1a4-d8bd3a1734c0', '3a173c3e-5b1e-fad6-0041-b9fe77827b3e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (421, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-0b01-eb08-968d8d977a30');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (422, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-0bab-d65c-a9c8c027117c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (423, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-12fb-c96e-9fc80d4cb18a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (424, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-3e59-a332-946d871bda58');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (425, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-3ee4-fab6-a15ce59d4f5b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (426, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-4faa-21e1-efcc779da981');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (427, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-9f3e-f934-86f114481657');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (428, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-c648-0d79-e9008a88f0d5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (429, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-ca9f-5cef-5ff8c0b5ad85');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (430, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-d001-68d7-6e3e703078c3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (431, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a406-e880-8cd4-93846726dac5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (432, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a407-1dce-5d62-98fc488fde69');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (433, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a407-3864-1e27-d615c7755c8b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (434, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a407-3d0a-44ca-b9352a182273');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (435, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a407-5b8e-01fa-c3aef8dac549');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (436, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a407-b4e2-a3cd-e55ec1eacf6e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (437, '3a173c3c-d109-c1d7-3987-4164651e6307', '3a173c3f-a407-c800-9602-26e1ace3e508');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (438, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3d-5c42-5068-4b59-e5f10644f52d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (439, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-1256-ed68-91db3c81ed50');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (440, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-4d3c-74e4-df5f5b633389');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (441, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-8684-6dbd-c3f9a5b9cd67');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (442, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-aeaf-2fcd-6394af3ba344');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (443, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-aeb2-b4b8-cb38c5a93f9e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (444, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-b23d-bbe1-8881aade01ad');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (445, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-c0b2-6d00-2e69abc5604c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (446, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-f5e5-168e-342eab38daa9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (447, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8a-fb5c-d7f6-6c95becce9ad');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (448, '3a173c3d-5c39-98e3-36c0-0a928d7bd562', '3a173c3e-fa8b-ac9f-d992-a2bc06aeea6c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (449, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-09b7-c98b-db8bf471438e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (450, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-19bc-3a36-8d97d4975563');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (451, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-2330-13c8-b2292ad7e791');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (452, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-4f9e-35bf-f87607dde7da');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (453, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-554d-69ac-d3492e91df8f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (454, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-558e-765c-50cab80446aa');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (455, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-8d70-867d-51d6d7a46c38');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (456, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-ab38-e6cc-43ec467a60fe');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (457, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-c7a7-8b4e-e55b69b697f9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (458, '3a173c3c-ae93-47ab-6126-e35c084fa72c', '3a173c40-068c-e900-dc57-244439999b5d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (459, '3a173bce-1686-a6fa-44ec-92efd0964506', '3a173bce-1699-ede1-86ae-27600cab2ecb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (460, '3a173c3d-0750-fde8-fc82-f36172c4a514', '3a174b35-f1fb-5f73-58e4-32115fe51e07');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (461, '3a173c3d-0750-fde8-fc82-f36172c4a514', '3a174b35-f1fb-73cc-1e6f-3f75b373dd80');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (462, '3a173c3d-0750-fde8-fc82-f36172c4a514', '3a174b35-f1fb-b09d-47ab-5290b83b32dd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (463, '3a173c3d-0750-fde8-fc82-f36172c4a514', '3a174b35-f1fb-fb90-de63-7e517b43486d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (464, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f42-2e50-cd33-85087ecb7045');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (465, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f42-47b4-378b-726f823e068d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (466, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f42-4ef5-1b0c-5716a3a5a837');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (467, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f42-c678-9fcc-b7ca750dccb3');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (468, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-0844-fc39-376a1cb77443');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (469, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-1a26-a2f6-977be5dc8265');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (470, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-26e2-d490-a6da5ff9eae0');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (471, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-2f4c-aa2b-5091d52c4574');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (472, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-5525-a365-2c5a3305cbd6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (473, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-6cc0-371d-f66c87f910ce');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (474, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-6da6-a679-479ba43dc3d4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (475, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-7458-44ed-22e66752b8db');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (476, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-c82d-3807-c46bbbcbba69');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (477, '3a174b23-d3b7-4540-088c-321dbb84107d', '3a174b38-0f43-c936-584d-2df4dcb8d68b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (478, '3a174b23-b28a-f890-7f90-b4cb213571c9', '3a174b38-7425-a941-0741-e4c3093cb147');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (479, '3a174b23-b28a-f890-7f90-b4cb213571c9', '3a174b38-7426-037e-5dbe-96f3be7c8139');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (480, '3a174b23-b28a-f890-7f90-b4cb213571c9', '3a174b38-7426-0d9d-eed7-0ab017191d9a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (481, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-0bef-a13f-84fb3070116a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (482, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-41eb-4dd8-cc083e9127dc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (483, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-5da3-467f-6fff85c2a6bc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (484, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-9402-7b8a-1988019387d4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (485, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-c933-b6ca-19e564bd29cf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (486, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-d690-409d-2d35dce21da7');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (487, '3a174b27-008c-24c1-935e-a70396fc0dee', '3a174b38-e0f8-de9f-f036-416873668553');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (488, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-1e79-a83d-42976ea06de5');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (489, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-20db-9f5f-8959ee61d02f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (490, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-3c4d-2d26-aae4e2d6e412');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (491, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-404b-bce2-ce828139b20a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (492, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-5644-08fa-92806e7d3cdd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (493, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-58e3-4a19-ab19edd346b2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (494, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-6409-f1b0-7283c77f1493');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (495, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-943d-90c6-0f937eb932b4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (496, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-958b-0e0a-8a69638c04b8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (497, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-9a61-6dd6-e9c3124dc993');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (498, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-d5f7-6773-62cb6fd94adc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (499, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-d67c-ddd6-c6f1f40cd8b8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (500, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-dfc4-a788-24bbdd795521');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (501, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-f06e-13c5-0b621c6df85b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (502, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-f910-f7f3-b2b32924197c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (503, '3a174b21-fdef-8c11-83a3-575b2b36ca73', '3a174b39-63d7-fd5e-4042-740f82bf1808');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (504, '3a174b21-7bc9-4d41-110a-221ae3f54433', '3a174b3a-6638-06bc-9b68-ff8b60bc4eea');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (505, '3a174b21-7bc9-4d41-110a-221ae3f54433', '3a174b3a-6638-860c-ecb3-98b103104d4f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (506, '3a174b21-7bc9-4d41-110a-221ae3f54433', '3a174b3a-6638-a377-c433-b068f878155a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (507, '3a174b21-7bc9-4d41-110a-221ae3f54433', '3a174b3a-6638-c217-e7e9-4a00918156ac');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (508, '3a174b21-7bc9-4d41-110a-221ae3f54433', '3a174b3a-6638-e4b4-4477-d2eee0d22a0c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (509, '3a174b21-7bc9-4d41-110a-221ae3f54433', '3a174b3a-6638-f61a-9438-02d27cfdee10');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (510, '3a174b1f-5192-e7cb-7c6e-835fb707c82d', '3a174b3a-cfe3-8cd3-2318-e2e6f49ec96f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (511, '3a168250-8200-58b5-8ceb-d47544e1c9f6', '3a168268-fcd6-b0a2-dfea-cda78e1a32a9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (512, '3a168250-8200-58b5-8ceb-d47544e1c9f6', '3a168268-fcd6-c641-e81a-4240c3fb284d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (513, '3a168250-8200-58b5-8ceb-d47544e1c9f6', '3a168268-fcd6-f9c4-fd98-e0e68ee0d0d6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (514, '3a173c44-d7b7-a91f-381c-5b9dd7584156', '3a174b42-2825-a28a-e8cb-99ae72d2aa4d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (515, '3a173c44-d7b7-a91f-381c-5b9dd7584156', '3a174b42-2825-f569-9165-41788391b3af');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (516, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-1487-4042-6664c657d340');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (517, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-3bbc-d549-18e73418ab02');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (518, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-5229-05c2-2811ec250674');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (519, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-8a24-eda0-174ad4df6dfc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (520, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-9d65-9cd0-b947bfd8266f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (521, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-c04c-5e9c-75942dfa69d2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (522, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-d3eb-f6f6-74b7d7f97431');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (523, '3a174b25-a599-2c2e-8cb2-ef6e271e3af3', '3a174b43-935a-da3a-c14f-21ce1d745a4c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (524, '3a173d2f-0e79-3e8a-6ec8-ec9c62e62613', '3a174b42-f0f0-e154-33dd-a5fdce737fc8');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (525, '3a174b25-3f17-965d-c181-8c6f774ced1e', '3a174b43-da2d-1204-8f09-d5dcca96db5f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (526, '3a174b25-3f17-965d-c181-8c6f774ced1e', '3a174b43-da2d-ffca-a407-42950cbcc0f4');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (527, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-052f-a36f-57c6ca500939');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (528, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-1f0b-a8dc-497110704018');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (529, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-43a6-5537-f659162de372');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (530, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-5992-66c5-0592347bb906');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (531, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-70ce-2145-66658161e59f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (532, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-959f-c191-6045fab04b64');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (533, '3a174b25-5396-5bb4-dbc0-a4642638c5c1', '3a174b44-f867-e887-602a-dee48ed2bacd');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (534, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a17504f-8abd-a5fc-9b8e-23ab40725d19');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (535, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-1c56-fae7-a7d7b535760c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (536, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-1ce8-4bba-7c05e7a3cced');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (537, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-28db-ef0e-54623ac20dfa');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (538, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-2f79-9b12-60f9c0668242');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (539, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-5fbd-b022-fc964b5fa865');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (540, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-657a-16a5-bff37e9351a2');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (541, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-6a23-b9a5-fcc177f3e9ba');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (542, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-b89d-b771-2e189caccc0c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (543, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-c12c-0d60-71fce8c5aa0a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (544, '3a17504f-8ab5-00c3-02a8-e0149f4af4eb', '3a175051-d3e8-d8e2-aa2e-a417af23f62f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (545, '3a17504f-597a-548d-e920-d490fd053d09', '3a17504f-5982-8c8e-80de-774a93c47b93');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (546, '3a17504f-597a-548d-e920-d490fd053d09', '3a175053-7b39-1b95-0f8a-85e14694193d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (547, '3a17504f-597a-548d-e920-d490fd053d09', '3a175053-7b39-5ffa-ee6a-ad977429073d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (548, '3a17504f-597a-548d-e920-d490fd053d09', '3a175053-7b39-aff8-85aa-2371a870b27b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (549, '3a17504f-597a-548d-e920-d490fd053d09', '3a175053-7b39-b08c-ec94-4a947a66aa9d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (550, '3a17504f-597a-548d-e920-d490fd053d09', '3a175053-7b39-da03-5a1a-edd8e235f00a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (551, '3a17504f-597a-548d-e920-d490fd053d09', '3a175053-7b39-e507-e1af-62e9411ac10d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (552, '3a17504f-597a-548d-e920-d490fd053d09', '3a175053-7b39-f584-539d-511e96997c2e');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (553, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-1168-ff19-97d5b0323ea1');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (554, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-618b-0c07-800510b26ac6');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (555, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-6e34-33bc-4a668816c59b');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (556, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-7b15-bacb-182f4e82078a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (557, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-84e0-013c-0bf60126e31a');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (558, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-8f1b-3578-540ef8d4fa57');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (559, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-bc92-1876-fd27df790a8c');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (560, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-d4c4-62bb-110ee73ffecf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (561, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-dc43-68bf-e57cd703babf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (562, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-dce6-8c93-416b229dc224');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (563, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1596-e08a-c8f3-5fdf66d2d622');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (564, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1597-6cf1-b074-7282182bd8ec');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (565, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1597-8442-471e-b153af5b9faa');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (566, '3a17504f-316a-a84f-3680-8da01fb20448', '3a175055-1597-dfc0-37e1-ec61b402f22d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (567, '3a17503f-5b13-9d86-0928-69c9682eec39', '3a17505a-8b19-0a68-1685-194d0e485deb');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (568, '3a17503f-5b13-9d86-0928-69c9682eec39', '3a17505a-8b19-9ef3-e147-640d291ce8b9');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (569, '3a17503f-5b13-9d86-0928-69c9682eec39', '3a17505a-8b1a-b681-96b2-2b7fe94db073');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (570, '3a174b2c-b8f0-aacc-8426-4a24825fe7d4', '3a174b45-2c6c-d05c-5118-d267fa15fccf');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (571, '3a17503c-44f4-bc91-0035-ce02b4dade19', '3a175063-d3f3-01c4-4fe5-43572334be7d');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (572, '3a17503c-44f4-bc91-0035-ce02b4dade19', '3a175063-d3f3-4f6b-640e-d6c6adc5c0cc');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (573, '3a17503c-44f4-bc91-0035-ce02b4dade19', '3a175063-d3f3-b189-acec-21c9a1b9b227');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (574, '3a17503f-3a01-479f-3d28-e6c9f3925b83', '3a175062-3e7b-2c7e-fc0f-85aabd5afd0f');
INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (575, '3a17503f-3a01-479f-3d28-e6c9f3925b83', '3a175062-3e7b-8f9c-a171-edfa81a8e95f');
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
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a168268-fcd6-b0a2-dfea-cda78e1a32a9', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞数偏高', '嗜碱性粒细胞是一种白细胞，主要存在于骨髓和血液中。它们在免疫反应中起重要作用，尤其是在过敏反应和寄生虫感染中。嗜碱性粒细胞含有组胺和其他化学物质，这些物质可以引起炎症反应。嗜碱性粒细胞数偏高可能与多种因素有关，如过敏、慢性炎症、某些感染（尤其是寄生虫感染）、骨髓增生性疾病等。', '建议注意饮食健康，避免接触已知的过敏原。保持良好的生活习惯，如规律作息、适量运动。如果出现持续的不适症状，如皮肤瘙痒、呼吸困难等，建议及时就医，可前往血液科或过敏科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a168268-fcd6-c641-e81a-4240c3fb284d', '总胆汁酸偏高', '总胆汁酸偏高', '总胆汁酸是肝脏分泌的一种重要物质，主要在肝脏中合成，通过胆管进入小肠，帮助消化和吸收脂肪。总胆汁酸偏高可能提示肝脏功能受损或胆道系统存在障碍。常见原因包括肝炎、肝硬化、胆道阻塞等。症状可能包括黄疸、腹痛、恶心、食欲不振等。', '建议保持良好的生活习惯，避免饮酒和高脂饮食，注意休息，避免过度劳累。如果出现黄疸、腹痛等症状，应及时就医，建议前往肝胆外科或消化内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a168268-fcd6-f9c4-fd98-e0e68ee0d0d6', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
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
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-7628-0198-7dd9-1680db973c43', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-7628-4375-8aeb-ed3d0b10ee29', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-7629-2647-149d-5ee32923c834', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-7629-faca-835f-0480ecb65e99', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-1b15-c749-f340871c428f', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-2c46-fcfb-6316c6e54a63', '低密度脂蛋白 偏高', '低密度脂蛋白 偏高', '低密度脂蛋白（LDL）是一种血液中的脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。当低密度脂蛋白水平过高时，多余的胆固醇容易在血管壁上沉积，形成斑块，导致动脉硬化，增加心血管疾病的风险。低密度脂蛋白偏高的常见原因包括不良的饮食习惯、缺乏运动、遗传因素、肥胖和某些疾病如糖尿病等。', '建议改善生活方式，包括减少饱和脂肪和反式脂肪的摄入，多吃富含纤维的食物如水果、蔬菜和全谷物，保持适量的体育锻炼，控制体重，戒烟限酒。如果经过3-6个月的生活方式调整后，低密度脂蛋白仍然偏高，建议咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-4c01-fa77-7911ac02534c', '全血粘度50偏低', '全血粘度50偏低', '全血粘度是指血液在血管中的流动阻力，主要由红细胞比容、血浆粘度和红细胞聚集性等因素决定。全血粘度偏低可能意味着血液过于稀释，这可能是由于水分摄入过多、贫血、营养不良等原因引起的。全血粘度偏低可能会导致血液循环加速，但同时也可能影响血液的携氧能力，导致组织供氧不足。', '建议增加蛋白质和铁质的摄入，多吃富含铁的食物如红肉、绿叶蔬菜等，保持适当的水分摄入，避免过量饮水。如果症状持续或伴有其他不适，建议咨询内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-5f4e-839f-ea3e779b8e42', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-7639-de6d-6bf50e6a86b6', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-7f0e-d796-22a3e62c693b', '平均血红蛋白浓度偏高', '平均血红蛋白浓度偏高', '平均血红蛋白浓度（MeanCorpuscularHemoglobinConcentration,MCHC）是指每个红细胞内血红蛋白的平均浓度。血红蛋白是红细胞中的一种蛋白质，负责携带氧气从肺部输送到全身各个组织和器官。MCHC偏高可能意味着红细胞内的血红蛋白含量过高，这可能是由于脱水、慢性低氧状态、某些血液疾病（如真性红细胞增多症）等原因引起的。症状可能包括皮肤苍白、疲劳、呼吸困难等。', '建议您多喝水，保持充足的水分摄入，避免长时间处于缺氧环境。如果伴有其他不适症状，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-d243-ce8c-a67fdb61c28e', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbd-ef61-ed51-250d-2f5235382e4a', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbe-2df1-2f7c-2815-9b4dfae9c0a5', '肠系膜淋巴结显露', '肠系膜淋巴结显露', '肠系膜是连接小肠和大肠到腹后壁的双层腹膜结构，它不仅固定了肠道的位置，还含有丰富的血管、神经以及淋巴结。淋巴结作为人体免疫系统的一部分，负责过滤体内的细菌、病毒等有害物质。当体检报告中提到肠系膜淋巴结显露时，通常指的是在影像学检查（如B超）中观察到肠系膜区域的淋巴结体积增大或数量增多，这可能是身体对感染、炎症或其他病理状态的一种反应。', '如果没有任何症状，比如腹痛、发热、恶心呕吐等，可以先从生活方式上进行调整，注意饮食卫生，避免食用不洁食物，减少腹部受凉的机会。如果有上述症状出现，则建议前往消化内科进一步咨询医生的意见。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bbe-2df1-bee3-0104-3264609e498e', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bce-1699-ede1-86ae-27600cab2ecb', 'ebc110da-fd45-453b-b782-eab5ebecc97c', '严重快速性心律失常', '严重快速性心律失常是指心脏的节律异常加快，超出正常范围，可能由多种因素引起，包括但不限于心脏疾病、电解质紊乱、药物副作用或身体应激状态。这种状况可能导致心跳过速，患者可能会感到心悸、胸闷、头晕甚至晕厥。', '鉴于严重快速性心律失常的潜在危险性，建议立即就医，由心血管专科医生进行详细评估和治疗。在等待医疗救助时，尝试保持平静，避免剧烈运动或情绪激动。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a191-0646-d1be-a14464a0d6c0', '左前分支阻滞', '左前分支阻滞', '左前分支阻滞是一种心电图表现，通常发生在心脏的传导系统中。心脏的传导系统负责将电信号从窦房结传递到心室，使心肌有序收缩。左前分支是左束支的一部分，负责将电信号传递到左心室的前部。当左前分支发生阻滞时，电信号在左前分支的传导受阻，导致心电图上出现特定的变化，如QRS波群的形态和方向改变。左前分支阻滞可能与冠状动脉疾病、高血压、心肌病等心血管疾病有关，但有时也可能无明显临床意义。', '建议您保持健康的生活方式，包括适量运动、均衡饮食、避免吸烟和过量饮酒。如果伴有胸痛、呼吸困难、晕厥等症状，或有心血管疾病的高危因素（如高血压、糖尿病、高血脂等），建议及时就医，咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a191-7f3b-61ea-f68f77dc627b', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a191-b13d-8149-27127dfd1e0c', '1.双肺多发微、小结节，Lung-RADS　2类，建议年度复查。', '1.双肺多发微、小结节，Lung-RADS　2类，建议年度复查。', '双肺指的是人体胸腔内的左右两个肺部，它们位于心脏的两侧，主要负责气体交换，将氧气输送到血液中，并排出二氧化碳。当体检发现双肺存在多个微小或小的结节时，这可能是因为炎症、感染（如肺炎）、良性肿瘤或是其他非特异性原因引起的。Lung-RADS2类表示这些结节是良性的可能性较大，风险较低。', '在日常生活中，建议保持良好的生活习惯，包括戒烟限酒，避免吸入有害物质，如二手烟、化学气体等。如果出现持续咳嗽、咳血、呼吸困难等症状时，应考虑到呼吸科进行进一步咨询，但目前根据检查结果，无需立即采取临床措施。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a191-cbc4-82c0-5c46464a56c3', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a192-79a8-eeec-5f476117528f', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a192-94e3-0b60-2c20f7c61b68', '前列腺增大并钙化', '前列腺增大并钙化', '前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道。它的主要功能是产生精液的一部分，帮助精子在射精时更好地移动。前列腺增大多见于中老年男性，随着年龄的增长，前列腺组织可能会逐渐增大，导致尿道受压，出现尿频、尿急、夜尿增多等症状。前列腺钙化是指前列腺内出现钙盐沉积，通常与前列腺炎症或损伤有关。前列腺增大和钙化可能是良性前列腺增生的表现，但也可能与其他疾病相关。', '建议保持良好的生活习惯，避免长时间久坐，多饮水，适量运动，减少辛辣刺激食物的摄入。如有尿频、尿急、排尿困难等症状，建议及时就医，咨询泌尿外科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a192-d6f0-e2d2-930863d347a7', '2.两肺下叶条索状影', '2.两肺下叶条索状影', '两肺下叶条索状影指的是在胸部X光或CT检查中，发现肺部下叶区域存在类似条索的影像。肺部位于胸腔内，是人体进行气体交换的重要器官，主要负责氧气的吸入和二氧化碳的排出。条索状影可能由多种原因引起，如既往感染（肺炎、结核等）留下的痕迹、炎症反应、纤维化等。症状方面，如果是由旧疾引起的，通常没有明显症状；如果是新近发生的，则可能会伴有咳嗽、咳痰等症状。', '建议保持良好的生活习惯，避免吸烟及二手烟环境，注意保暖预防感冒。如果有持续性咳嗽、咳痰或者呼吸困难等症状加重的情况，需要到呼吸内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-a192-eed3-60f3-4fccf23a1f1a', '左肾囊肿', '左肾囊肿', '左肾囊肿是指在左侧肾脏内形成的液体充满的囊状结构。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。肾囊肿通常是良性的，多数情况下不会引起症状，但在某些情况下可能会增大或感染，导致腰痛、血尿等症状。囊肿的成因可能与遗传因素、年龄增长、慢性肾脏疾病等有关。', '建议保持健康的生活方式，多饮水，避免过度劳累和摄入高盐食物。如果囊肿较大或有不适症状，建议咨询泌尿科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-ddbe-1610-53c0-d650a03dd735', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-ddbe-1da6-56de-46b331e54e56', '淋巴细胞数 偏高', '淋巴细胞数 偏高', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能，参与体液免疫和细胞免疫。淋巴细胞主要在骨髓、胸腺、脾脏、淋巴结等免疫器官中生成和成熟。当身体受到病毒、细菌等病原体感染时，淋巴细胞数量会增加，以帮助抵抗感染。此外，某些自身免疫性疾病、慢性炎症、某些药物使用等也可能导致淋巴细胞数偏高。', '建议保持良好的生活习惯，注意休息，避免过度劳累，保持饮食均衡，多喝水，适量运动。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询血液科或内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-ddbe-65b4-01c9-6a148150d411', '血红蛋白偏高', '血红蛋白偏高', '血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏高可能与多种因素有关，包括脱水、吸烟、高原居住、慢性低氧状态（如慢性阻塞性肺疾病）、某些血液疾病（如真性红细胞增多症）等。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议多喝水，保持充足的水分摄入，避免长时间处于缺氧环境，减少或戒烟。如果血红蛋白持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173bdf-ddbe-8f33-14b2-b1d13725af8f', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-04da-375d-4056-026be9a1dc85', '平均血红蛋白浓度偏低', '平均血红蛋白浓度偏低', '平均血红蛋白浓度（MeanCorpuscularHemoglobinConcentration,MCHC）是指每个红细胞内血红蛋白的平均浓度。血红蛋白是红细胞中的一种蛋白质，负责携带氧气从肺部输送到全身各个组织和器官。MCHC偏低可能意味着红细胞内的血红蛋白含量不足，这可能是由于缺铁、慢性疾病、营养不良等原因引起的。常见的症状包括疲劳、乏力、面色苍白等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等。同时，保持均衡饮食，多吃新鲜蔬菜和水果，补充维生素C有助于铁的吸收。如果症状持续或加重，建议前往医院血液科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-04da-6949-77c6-434e90c664f0', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-04da-aaeb-b7cf-b30de4bc2563', '单核细胞比率偏高', '单核细胞比率偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是在免疫系统中起重要作用，可以吞噬和清除体内的病原体和异物。单核细胞比率偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。此外，长期压力、疲劳、吸烟等也可能导致单核细胞比率升高。', '建议保持良好的生活习惯，注意休息，避免过度劳累和压力。多饮水，保持饮食均衡，多吃新鲜蔬菜和水果。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询血液科或内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-04da-f452-02cd-3e7b46a3f8c9', '平均血红蛋白量偏低', '平均血红蛋白量偏低', '平均血红蛋白量（MeanCorpuscularHemoglobin,MCH）是指每个红细胞内平均含有的血红蛋白量。血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官。MCH偏低可能意味着红细胞内的血红蛋白含量不足，这可能是由于铁缺乏、慢性疾病、营养不良等原因引起的。常见的症状包括疲劳、乏力、面色苍白等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等。同时，保持均衡饮食，多吃新鲜蔬菜和水果，补充维生素C有助于铁的吸收。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-3fed-3342-13b3-23c2b1bc3279', '左侧髋关节积液，邻近闭孔外肌、下孖肌局部信号增高（慢性损伤可能）、肌间积液。请结合临床、随诊复查！', '左侧髋关节积液，邻近闭孔外肌、下孖肌局部信号增高（慢性损伤可能）、肌间积液。请结合临床、随诊复查！', '髋关节是人体中连接大腿骨和骨盆的重要关节，它位于身体的两侧，靠近臀部。髋关节的主要功能是支撑体重，并允许腿部进行广泛的运动。当髋关节出现积液时，通常是因为关节内部或周围的炎症、感染、创伤或其他疾病导致液体异常增加。闭孔外肌和下孖肌是位于髋关节附近的肌肉，它们帮助控制腿部的旋转和移动。如果这些肌肉显示出信号增强，可能是由于慢性损伤引起的炎症反应。', '在日常生活中，建议减少对髋关节的压力，避免长时间站立或行走，适当休息。可以使用冰敷来减轻疼痛和肿胀。如果疼痛加剧或者影响到日常生活，应该考虑到骨科就诊。同时，保持健康的体重也有助于减轻髋关节的负担。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-3fed-f50e-bf43-dedc3d7db300', '所示盆腔右侧椭圆形异常信号影，建议进一步检查。', '所示盆腔右侧椭圆形异常信号影，建议进一步检查。', '盆腔是人体腹部下方的一个区域，包含了生殖器官、膀胱等重要器官。在体检中发现的盆腔右侧椭圆形异常信号影可能指的是通过影像学检查（如超声波或CT）观察到的一种不寻常的现象。这种现象可能是由于多种原因引起的，比如囊肿、肿瘤或其他类型的肿块。具体位置是在盆腔的右侧部分。症状取决于具体的病因，但可能包括下腹部不适或疼痛。', '鉴于此结果，建议您首先保持良好的生活习惯，包括均衡饮食和适量运动。如果出现持续性的下腹痛、排尿困难等症状，则需要考虑前往妇科或泌尿科进行进一步的专业咨询。请注意，这里仅提供基于体检场景下的建议。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-76e1-086c-fbde-1275273aad33', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-76e1-70f8-d6cf-4a3f539736c5', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-d5fd-11fe-9ef3-2ed718861c6e', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-d5fe-128f-6cfc-0e3b221d045c', '右肺上叶后段胸膜下实性微小结节，建议年度复查。', '右肺上叶后段胸膜下实性微小结节，建议年度复查。', '肺部位于胸腔内，是人体进行气体交换的重要器官。右肺上叶后段指的是右肺的上部分靠近背部的位置，而胸膜则是覆盖在肺表面和胸腔内壁的一层薄膜。实性微小结节是指在这个位置发现了一个较小的、密度较高的异常区域。其病因可能是炎症、良性肿瘤或恶性肿瘤等。症状通常不明显，多数是在体检时偶然发现。', '在生活中，您需要保持良好的生活习惯，如戒烟限酒、避免吸入有害物质、适当运动以增强身体免疫力。如果出现持续咳嗽、咳血、胸痛等症状，则需要到呼吸科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be0-d5fe-b47e-b8ae-3ef7a540d0d8', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be5-4857-3407-be5a-753f90902693', '4e6ad488-c591-42ad-8790-d00999cb1a4b', '肝囊肿', '肝囊肿是一种常见的肝脏良性病变，通常在体检时通过超声波检查发现。肝脏位于人体右上腹部，是人体最大的腺体，主要负责解毒、代谢、储存营养物质等功能。肝囊肿多为先天性，也可因后天因素如炎症、创伤等引起。大多数肝囊肿患者无明显症状，少数人可能会感到右上腹不适或疼痛。', '对于小的肝囊肿（直径小于5厘米），一般不需要特殊治疗，建议定期复查。保持良好的生活习惯，避免过度劳累和饮酒，注意饮食均衡，多吃蔬菜水果，少吃油腻食物。如果出现右上腹痛、恶心呕吐等症状，应及时就医，建议前往消化内科或肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be6-225a-0cf7-ca4a-9aa4a34ae782', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be6-225a-2029-ccd0-e719be7c516d', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be6-225a-2f68-6fc7-7dab92889e41', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be6-225a-4e02-ad6f-0054e687d8a6', '胃蛋白酶原Ⅰ偏高', '胃蛋白酶原Ⅰ偏高', '胃蛋白酶原Ⅰ是由胃黏膜主细胞分泌的一种未激活的酶原，主要功能是在胃酸的作用下转化为胃蛋白酶，帮助消化蛋白质。胃蛋白酶原Ⅰ的水平可以反映胃黏膜的状态。胃蛋白酶原Ⅰ偏高可能与胃黏膜的炎症、增生或某些胃部疾病有关，如慢性萎缩性胃炎、胃溃疡、胃癌等。此外，长期使用某些药物（如质子泵抑制剂）也可能导致胃蛋白酶原I升高。症状可能包括上腹部不适、疼痛、恶心、呕吐、食欲不振等，但并非所有患者都会有明显症状。', '建议您注意饮食习惯，避免过度饮酒和吸烟，减少辛辣、油腻食物的摄入，保持规律的作息时间。如果伴有明显的胃部不适或其他症状，建议您前往消化内科进行进一步检查，以明确病因。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be6-225a-5d8c-516d-0693ae40e391', '胆囊结石', '胆囊结石', '胆囊结石是指在胆囊内形成的固体结晶，主要由胆固醇、胆色素和钙盐组成。胆囊位于肝脏下方，主要功能是储存和浓缩肝脏分泌的胆汁。当胆汁中的胆固醇或胆色素过多，或者胆囊排空不畅时，容易形成结石。胆囊结石的症状可能包括右上腹疼痛、恶心、呕吐等，严重时可能导致胆囊炎或胆管阻塞。', '建议保持规律饮食，避免高脂、高胆固醇食物，多喝水，适量运动。如果出现剧烈腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173be6-225a-b659-d918-c4a80e56a607', '自定义-1735866668592', '、收缩压：197，偏高,该指标异常，参考值：90-140', '收缩压指的是心脏收缩时血液对血管壁的压力。正常情况下，这个数值应该在90-140毫米汞柱之间。当收缩压达到197毫米汞柱时，说明血压处于较高的水平。长期高血压会对心脏、大脑、肾脏等重要器官造成损害，增加心脏病、中风和肾病的风险。高血压通常没有明显症状，但有时可能会出现头痛、头晕等症状。', '建议您改善生活方式，包括减少盐分摄入，多吃蔬菜水果，控制体重，戒烟限酒，保持适量运动，并且尽量避免精神紧张和压力过大。如果您的收缩压持续高于180毫米汞柱或者伴有严重的头痛、胸痛、呼吸困难等症状，请及时到心内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-24d0-47a5-da6d570bff09', '平均血红蛋白浓度偏高', '平均血红蛋白浓度偏高', '平均血红蛋白浓度（MeanCorpuscularHemoglobinConcentration,MCHC）是指每个红细胞内血红蛋白的平均浓度。血红蛋白是红细胞中的一种蛋白质，负责携带氧气从肺部输送到全身各个组织和器官。MCHC偏高可能意味着红细胞内的血红蛋白含量过高，这可能是由于脱水、慢性低氧状态、某些血液疾病（如真性红细胞增多症）等原因引起的。症状可能包括皮肤苍白、疲劳、呼吸困难等。', '建议您多喝水，保持充足的水分摄入，避免长时间处于缺氧环境。如果伴有其他不适症状，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-29f7-7216-229651d11d29', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-2bcd-b63e-e69e3fc25a76', '窦性心律不齐', '窦性心律不齐', '窦性心律不齐是指心脏的窦房结发出的冲动频率和节律出现不规则的情况。窦房结位于右心房上部，是心脏的自然起搏器，负责控制心跳的节奏。窦性心律不齐通常表现为心跳时快时慢，但大多数情况下并不严重。这种状况在年轻人和运动员中较为常见，可能与情绪波动、压力、疲劳等因素有关。', '保持良好的生活习惯，避免过度劳累和精神紧张。保证充足的睡眠，适量运动，避免摄入过多的咖啡因和酒精。如果出现胸闷、心悸、晕厥等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-7afe-2d20-0e9e6eebd0c5', '红细胞偏低', '红细胞偏低', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、出血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-7e93-ab0d-16e790ea7904', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-897f-131b-124e2924e12c', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-b496-2975-be547a539ee1', '直接胆红素偏高', '直接胆红素偏高', '直接胆红素（也称为结合胆红素）是血液中的一种代谢产物，主要由肝脏处理后通过胆汁排出体外。正常情况下，直接胆红素的水平较低。当直接胆红素水平升高时，可能表明肝脏功能受损或胆道阻塞。肝脏位于右上腹部，主要功能包括解毒、合成蛋白质、储存糖原和脂肪等。直接胆红素偏高的常见原因包括肝炎、肝硬化、胆管结石、胆管肿瘤等。', '建议您注意饮食健康，避免高脂、高糖食物，减少酒精摄入，保持适量运动。如果直接胆红素持续偏高或伴有其他不适症状（如黄疸、腹痛、乏力等），建议及时就医，咨询肝胆外科或消化内科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-c892-9fa1-ef951e0f6eb4', '平均血红蛋白量偏高', '平均血红蛋白量偏高', '平均血红蛋白量（MeanCorpuscularHemoglobin,MCH）是指每个红细胞内平均含有的血红蛋白量。血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官。MCH偏高可能意味着红细胞内的血红蛋白含量增加，这可能是由于某些疾病或生理状态引起的。常见的原因包括缺铁性贫血恢复期、慢性疾病导致的贫血、遗传性球形红细胞增多症等。症状可能包括疲劳、头晕、心悸等。', '建议您注意饮食均衡，多吃富含铁质的食物，如红肉、绿叶蔬菜等。保持良好的生活习惯，避免过度劳累。如果MCH持续偏高或伴有其他不适症状，建议您咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c35-6c40-e011-d464-5fed76ad3d86', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c36-70f0-7b59-177e-3321515dd673', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c36-70f1-050a-f8f4-80aa8a7c2b3d', '双肾结石前', '双肾结石前', '双肾结石指的是在肾脏内形成的固体结构，通常由矿物质和酸性物质组成。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液排出体外。肾结石的形成原因可能与饮食习惯、饮水量不足、某些疾病或药物有关。症状包括腰部剧烈疼痛、血尿、恶心呕吐等。', '建议您增加日常饮水量，保持每天至少2升水的摄入，有助于小结石自行排出。避免高盐、高蛋白饮食，减少草酸含量高的食物如菠菜、甜菜等的摄入。如果出现剧烈腰痛、血尿等症状加重时，请及时就医泌尿外科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c36-70f1-4568-bfe5-acad34753bb2', '胆囊结石', '胆囊结石', '胆囊结石是指在胆囊内形成的固体结晶，主要由胆固醇、胆色素和钙盐组成。胆囊位于肝脏下方，主要功能是储存和浓缩肝脏分泌的胆汁。当胆汁中的胆固醇或胆色素过多，或者胆囊排空不畅时，容易形成结石。胆囊结石的症状可能包括右上腹疼痛、恶心、呕吐等，严重时可能导致胆囊炎或胆管阻塞。', '建议保持规律饮食，避免高脂、高胆固醇食物，多喝水，适量运动。如果出现剧烈腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c36-70f1-554d-18b3-9beb6afbdc47', '列腺稍大并钙化灶', '列腺稍大并钙化灶', '前列腺是男性特有的一个腺体，位于膀胱下方，环绕着尿道。它的主要功能是分泌前列腺液，这种液体是精液的重要组成部分，有助于精子的存活和运动。前列腺稍大通常指的是前列腺体积增大，这在中老年男性中较为常见。钙化灶则是指前列腺内部出现了一些钙盐沉积的现象。这种情况可能与前列腺炎症、增生等有关。症状方面，可能会有尿频、尿急、夜尿增多等情况。', '在生活中要注意保持规律的生活作息，避免久坐，适当进行一些体育锻炼如散步等。饮食上要减少辛辣刺激性食物的摄入，多吃蔬菜水果等富含维生素的食物。如果出现排尿困难等症状加重的情况，建议去泌尿外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c36-70f1-7f9a-1ea9-a3347e24dde7', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c37-9e27-ca18-3738-6252d180db1b', '窦性心律不齐', '窦性心律不齐', '窦性心律不齐是指心脏的窦房结发出的冲动频率和节律出现不规则的情况。窦房结位于右心房上部，是心脏的自然起搏器，负责控制心跳的节奏。窦性心律不齐通常表现为心跳时快时慢，但大多数情况下并不严重。这种状况在年轻人和运动员中较为常见，可能与情绪波动、压力、疲劳等因素有关。', '保持良好的生活习惯，避免过度劳累和精神紧张。保证充足的睡眠，适量运动，避免摄入过多的咖啡因和酒精。如果出现胸闷、心悸、晕厥等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c37-b84b-53fd-acb8-80caf5d4eaa7', '窦性心动过缓伴不齐', '窦性心动过缓伴不齐', '窦性心动过缓伴不齐是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的冲动频率低于正常范围，并且心跳节律不规则。窦房结负责控制心脏的正常节律和速率。窦性心动过缓通常指心率低于60次/分钟，而伴不齐则意味着心跳节律不规则。这种情况可能与多种因素有关，如生理状态、药物影响、代谢紊乱或心脏疾病等。常见症状包括疲劳、头晕、胸闷等，但有些人可能无明显症状。', '建议保持良好的生活习惯，避免过度劳累和精神紧张。适量运动，保持健康饮食，避免摄入过多咖啡因和酒精。如果出现明显不适，如持续性头晕、胸闷等症状，建议及时就医，可前往心血管内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c37-cbf2-a270-206f-998711d2299e', '窦性心律不齐', '窦性心律不齐', '窦性心律不齐是指心脏的窦房结发出的冲动频率和节律出现不规则的情况。窦房结位于右心房上部，是心脏的自然起搏器，负责控制心跳的节奏。窦性心律不齐通常表现为心跳时快时慢，但大多数情况下并不严重。这种状况在年轻人和运动员中较为常见，可能与情绪波动、压力、疲劳等因素有关。', '保持良好的生活习惯，避免过度劳累和精神紧张。保证充足的睡眠，适量运动，避免摄入过多的咖啡因和酒精。如果出现胸闷、心悸、晕厥等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c38-057d-212e-decc-b7b5ce17c874', '18ea7d84-9326-4a5d-a38e-f56ea0c3a6cf', '胆囊息肉', '胆囊息肉是指在胆囊壁上生长的良性肿瘤。胆囊位于右上腹部，肝脏下方，主要功能是储存和浓缩由肝脏产生的胆汁，以帮助消化脂肪。胆囊息肉多数为胆固醇性息肉，少数可能是炎症性或腺瘤性息肉。大多数胆囊息肉患者没有明显症状，部分患者可能会出现右上腹不适、疼痛等症状。胆囊息肉的病因尚不完全清楚，可能与遗传因素、高脂饮食、肥胖等有关。', '建议保持健康的生活方式，避免高脂肪和高胆固醇的食物摄入，控制体重，定期进行体检。如果出现右上腹部疼痛或其他不适症状，请及时就医，并咨询消化内科或肝胆外科医生的意见。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-2f9d-8dad-0c77-1e516c44c743', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-2f9d-dd08-d2df-d698d56bd772', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-8f53-2f5c-7f1f-e85fab3c2877', 'ST段轻度压低', 'ST段轻度压低', 'ST段轻度压低是指心电图上ST段出现轻微下降的现象。心脏位于胸腔中部偏左，主要功能是泵血，通过收缩和舒张将血液输送到全身各个部位。ST段是心电图的一个波段，反映了心室复极化的过程。ST段轻度压低可能与多种因素有关，如冠状动脉供血不足、心肌缺血、电解质紊乱、药物影响等。常见症状包括胸闷、胸痛、心悸等，但部分患者可能无明显症状。', '建议您注意休息，避免剧烈运动和过度劳累，保持良好的生活习惯，如戒烟限酒、均衡饮食、适量运动。如果出现胸闷、胸痛等症状，应及时就医，建议前往心血管内科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-8f53-3caa-794b-c886b906e02d', '肝内囊肿', '肝内囊肿', '肝内囊肿是一种常见的肝脏良性病变，通常在体检时通过超声波检查发现。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质等。肝内囊肿通常是单个或多个充满液体的囊状结构，多数情况下是先天性的，也可能是后天因素如感染、创伤等引起。大多数肝内囊肿没有明显症状，少数较大的囊肿可能会引起右上腹不适或疼痛。', '肝内囊肿多数不需要特殊治疗，建议保持良好的生活习惯，避免过度劳累和饮酒。如果囊肿较大或有症状，建议咨询肝胆外科或消化内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-8f53-488f-4904-e61d45865103', '左心室高电压', '左心室高电压', '左心室高电压是指在心电图上，左心室的电压超过正常范围。心脏位于胸腔中部偏左，主要负责将血液泵送到全身。左心室是心脏四个腔室之一，负责将富含氧气的血液泵送到全身。左心室高电压可能与高血压、心脏肥大、心肌病等有关，也可能出现在运动员或身体健壮的人群中。症状可能不明显，但有时会出现胸闷、气短等症状。', '建议保持健康的生活方式，如适量运动、均衡饮食、避免吸烟和过量饮酒。如果出现胸闷、气短等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-8f53-8079-1969-92a64c9f87f7', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-8f53-b6dd-0691-5c6ad6c44a5f', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-8f53-c6cb-dd62-8eb6e1000433', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-c117-585d-3c7f-6bca2f13e0f4', '幼稚粒细胞百分比偏高', '幼稚粒细胞百分比偏高', '幼稚粒细胞是骨髓中的一种未完全成熟的白细胞。骨髓是人体内产生血细胞的主要器官，位于骨骼内部。幼稚粒细胞在骨髓中成熟后会进入血液循环，成为成熟的中性粒细胞，参与免疫反应，帮助抵抗感染。幼稚粒细胞百分比偏高可能提示骨髓功能亢进或某些血液系统疾病，如急性白血病、慢性髓系白血病等。此外，感染、炎症、应激状态等也可能导致幼稚粒细胞比例升高。', '建议您注意休息，避免过度劳累，保持良好的生活习惯，均衡饮食，适量运动。如果出现发热、乏力、体重下降、出血倾向等症状，应及时就医，并前往血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-c117-7d0a-6c73-04ab443f6d80', '子宫肌瘤', '子宫肌瘤', '子宫肌瘤是一种常见的妇科良性肿瘤，主要由子宫平滑肌细胞增生形成。子宫位于盆腔中央，是女性生殖系统的重要器官，主要功能是孕育胎儿。子宫肌瘤的确切病因尚不完全清楚，但与雌激素水平有关。大多数子宫肌瘤患者无明显症状，部分患者可能出现月经量增多、经期延长、下腹部疼痛或压迫感等症状。', '建议保持良好的生活习惯，避免过度劳累和精神压力。注意饮食均衡，多吃蔬菜水果，减少高脂肪食物的摄入。定期进行妇科检查，监测肌瘤的变化。如果出现明显的症状或肌瘤迅速增大，建议及时就医，咨询妇科医生的意见。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c39-c117-9f51-ab39-1c22a7c5c927', '胆囊多发性结石', '胆囊多发性结石', '胆囊多发性结石是指在胆囊内形成多个结石。胆囊位于肝脏下方，主要功能是储存和浓缩肝脏分泌的胆汁，当食物进入小肠时，胆囊会收缩将胆汁排入小肠帮助消化脂肪。胆囊结石的形成与多种因素有关，如胆固醇代谢异常、胆汁中的钙盐沉积、胆囊排空障碍等。胆囊结石可能导致右上腹疼痛、恶心、呕吐等症状，严重时可引起胆囊炎或胆管阻塞。', '建议您注意饮食，避免高脂、高胆固醇的食物，多吃蔬菜水果，保持规律的饮食习惯。如果出现右上腹疼痛、恶心、呕吐等症状，应及时就医，建议前往肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-349c-3d64-ac399fd3a16a', '红细胞压积偏低', '红细胞压积偏低', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常成年男性的红细胞压积范围约为40%~50%，女性约为37%~47%。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏低可能的原因包括贫血、慢性疾病、营养不良（如铁缺乏）、失血、骨髓功能障碍等。常见的症状包括疲劳、乏力、头晕、心慌、面色苍白等。', '建议您注意饮食均衡，增加富含铁质的食物摄入，如红肉、绿叶蔬菜、豆类等。保持良好的生活习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-34b5-7b47-d32051a8d951', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-52b5-04a1-db1dc8894bad', '双侧甲状腺回声不均匀，请结合临床', '双侧甲状腺回声不均匀，请结合临床', '甲状腺是位于颈部前方的一个蝴蝶形腺体，主要负责产生甲状腺激素，调节人体的新陈代谢、生长发育等重要功能。甲状腺回声不均匀通常是指在超声检查中发现甲状腺内部的组织结构不均匀，可能表现为部分区域的回声增强或减弱。这种情况可能是由于多种原因引起的，如甲状腺炎、结节、囊肿或其他病变。甲状腺回声不均匀本身并不一定意味着有严重的疾病，但需要进一步评估以确定具体原因。', '建议您保持良好的生活习惯，避免过度劳累和精神压力，注意饮食均衡，减少摄入高碘食物。如果出现甲状腺肿大、吞咽困难、声音嘶哑等症状，应及时就医，并建议前往内分泌科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-69a4-63db-75ab30cf2f74', '宫颈处囊肿', '宫颈处囊肿', '宫颈囊肿是指在女性宫颈部位形成的囊状结构，通常由宫颈腺体阻塞引起。宫颈位于子宫下部，连接阴道和子宫腔，主要功能是保护子宫免受外界感染。宫颈囊肿多数为良性，常见于育龄妇女，可能与慢性炎症、激素水平变化等因素有关。大多数宫颈囊肿无明显症状，部分患者可能会出现白带增多、性交疼痛等症状。', '建议保持良好的个人卫生习惯，避免过度劳累和精神压力。如果囊肿较大或有不适症状，建议咨询妇科医生进行进一步评估。一般情况下，定期复查即可。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-8598-01d8-d3612bab3ab7', '血红蛋白偏低', '血红蛋白偏低', '血红蛋白是红细胞中的一种蛋白质，主要功能是携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏低通常称为贫血，可能的原因包括铁缺乏、维生素B12或叶酸缺乏、慢性疾病、遗传性疾病（如地中海贫血）、失血等。常见的症状包括疲劳、乏力、面色苍白、心慌、气短等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等，同时多吃富含维生素C的食物，帮助铁的吸收。保持良好的饮食习惯，避免过度劳累。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-b2cb-a8a2-e43905787ef4', '双侧乳腺结节（BI-RADS　3 级）', '双侧乳腺结节（BI-RADS　3 级）', '乳腺结节是指在乳房内出现的一个或多个肿块，通常可以通过触诊或影像学检查发现。BI-RADS3级表示结节的恶性可能性小于2%，但仍需定期随访观察。乳腺位于胸壁前部，主要功能是产生和分泌乳汁，哺育婴儿。乳腺结节的常见原因包括良性肿瘤、囊肿、纤维腺瘤等。大多数乳腺结节不会引起明显症状，但部分患者可能会感到乳房胀痛或不适。', '建议保持良好的生活习惯，避免过度紧张和压力，减少咖啡因摄入。定期自我检查乳房，注意是否有新的肿块或变化。如果出现明显的疼痛、红肿或其他异常症状，应及时就医。建议每6个月进行一次乳腺超声检查，必要时可咨询乳腺外科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-e28b-d1af-57e5ef6dfc2f', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-eb37-ea46-f51514de9ecb', '右侧附件区囊状结构', '右侧附件区囊状结构', '右侧附件区囊状结构通常指的是在女性盆腔内，右侧卵巢或输卵管区域发现的一个囊性结构。卵巢是女性生殖系统的一部分，位于子宫两侧，主要功能是产生卵子和分泌雌激素、孕激素等激素。输卵管则连接卵巢和子宫，负责输送卵子。囊状结构可能是卵巢囊肿、输卵管积水或其他类型的囊性病变。常见的原因包括排卵障碍、内分泌失调、感染等。大多数囊肿是良性的，但有时也可能引起疼痛、月经不规律等症状。', '建议保持良好的生活习惯，避免过度劳累，注意个人卫生。如果出现下腹部疼痛、月经不规律等症状，应及时就医，建议前往妇科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3a-2b54-ecd0-f59c-b10d9a68a39d', '双乳腺小叶增生', '双乳腺小叶增生', '双乳腺小叶增生是一种常见的乳腺疾病，主要发生在育龄期女性。乳腺由多个小叶组成，这些小叶负责产生乳汁。在小叶增生的情况下，乳腺组织中的小叶细胞过度增生，导致乳腺结构发生变化。这种变化通常与激素水平的变化有关，尤其是雌激素和孕激素的不平衡。常见症状包括乳房胀痛、触痛、乳房肿块等。大多数情况下，小叶增生是良性的，但有时也可能引起不适。', '建议保持良好的生活习惯，避免摄入过多的咖啡因和高脂肪食物，定期进行乳房自检，观察是否有新的肿块或异常变化。如果症状持续或加重，建议咨询乳腺外科或妇科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3d-5c42-5068-4b59-e5f10644f52d', 'd158e486-517b-4dcb-b86a-875b4cd2f2cc', '肝囊肿', '肝囊肿是一种常见的肝脏良性病变，通常在体检时通过超声波检查发现。肝脏位于人体右上腹部，是人体最大的腺体，主要负责解毒、代谢、储存营养物质等功能。肝囊肿多为先天性，也可因后天因素如炎症、创伤等引起。大多数肝囊肿患者无明显症状，少数人可能会感到右上腹不适或疼痛。', '对于小的肝囊肿（直径小于5厘米），一般不需要特殊治疗，建议定期复查。保持良好的生活习惯，避免过度劳累和饮酒，注意饮食均衡，多吃蔬菜水果，少吃油腻食物。如果出现右上腹痛、恶心呕吐等症状，应及时就医，建议前往消化内科或肝胆外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3d-fb7c-7c05-fe5f-b034884dfd77', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3d-fb7d-2eef-e9b0-e5034bf233b7', '糖链抗原72-4偏高', '糖链抗原72-4偏高', '糖链抗原72-4（CA72-4）是一种肿瘤标志物，主要存在于胃肠道、卵巢和乳腺等部位的细胞表面。正常情况下，血液中的CA72-4水平较低。当某些恶性肿瘤如胃癌、卵巢癌、乳腺癌等发生时，CA72-4水平可能会升高。此外，一些良性疾病如炎症、自身免疫性疾病等也可能导致CA72-4轻度升高。因此，CA72-4偏高并不一定意味着患有癌症，但需要进一步检查以排除潜在的健康问题。', '建议您保持良好的生活习惯，避免吸烟和饮酒，注意饮食均衡，多吃蔬菜水果，减少高脂肪和高糖食物的摄入。同时，建议您在3个月内到医院进行进一步检查，尤其是胃镜、腹部超声等检查，以排除潜在的恶性肿瘤。如有不适，请及时就医，建议就诊于消化内科或肿瘤科。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3d-fb7d-5dce-2702-3289e1719c0b', '胃蛋白酶原Ⅰ偏高', '胃蛋白酶原Ⅰ偏高', '胃蛋白酶原Ⅰ是由胃黏膜主细胞分泌的一种未激活的酶原，主要功能是在胃酸的作用下转化为胃蛋白酶，帮助消化蛋白质。胃蛋白酶原Ⅰ的水平可以反映胃黏膜的状态。胃蛋白酶原Ⅰ偏高可能与胃黏膜的炎症、增生或某些胃部疾病有关，如慢性萎缩性胃炎、胃溃疡、胃癌等。此外，长期使用某些药物（如质子泵抑制剂）也可能导致胃蛋白酶原I升高。症状可能包括上腹部不适、疼痛、恶心、呕吐、食欲不振等，但并非所有患者都会有明显症状。', '建议您注意饮食习惯，避免过度饮酒和吸烟，减少辛辣、油腻食物的摄入，保持规律的作息时间。如果伴有明显的胃部不适或其他症状，建议您前往消化内科进行进一步检查，以明确病因。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3d-fb7d-b5d6-8ec3-aa1770ca3402', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3d-fb7d-c529-5d05-7057f098d300', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3d-fb7d-fe23-6555-18c2e1bff7d7', '胃泌素释放肽前体偏高', '胃泌素释放肽前体偏高', '胃泌素释放肽前体是一种与胃肠道功能相关的物质。它主要由胃肠道中的特定细胞分泌，参与调节胃酸分泌、胃肠蠕动等功能。当其水平升高时，可能提示存在某些疾病状态，如胃肠道炎症或肿瘤等。不过，单凭这一项指标无法确定具体的病因，需要结合其他检查结果和临床症状来综合判断。', '建议您保持良好的饮食习惯，避免辛辣刺激性食物，减少油腻食物的摄入，多吃蔬菜水果，保持规律作息。如果同时伴有胃痛、反酸、恶心呕吐等症状，或者体重明显下降，建议到消化内科进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-4596-24c8-89dd280caceb', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-8e54-3c3f-41c2a4544786', '胃蛋白酶原比值偏高', '胃蛋白酶原比值偏高', '胃蛋白酶原是胃黏膜分泌的一种重要物质，主要由胃底腺的主细胞合成并释放。它在酸性环境下转化为具有活性的胃蛋白酶，帮助分解食物中的蛋白质。胃蛋白酶原比值指的是PGI与PGII的比值。当这个比值偏高时，可能提示存在某些胃部问题，如胃窦萎缩性胃炎等。胃位于上腹部，是一个重要的消化器官，负责储存和初步消化食物。', '建议您调整饮食习惯，避免过度食用辛辣、油腻、刺激性食物，减少饮酒和吸烟。如果出现明显的上腹部不适、疼痛、反酸等症状，可以考虑到消化内科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-94fa-f96e-3d78c5c0204f', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-a6c9-faad-24905fbde115', '糖链抗原72-4偏高', '糖链抗原72-4偏高', '糖链抗原72-4（CA72-4）是一种肿瘤标志物，主要存在于胃肠道、卵巢和乳腺等部位的细胞表面。正常情况下，血液中的CA72-4水平较低。当某些恶性肿瘤如胃癌、卵巢癌、乳腺癌等发生时，CA72-4水平可能会升高。此外，一些良性疾病如炎症、自身免疫性疾病等也可能导致CA72-4轻度升高。因此，CA72-4偏高并不一定意味着患有癌症，但需要进一步检查以排除潜在的健康问题。', '建议您保持良好的生活习惯，避免吸烟和饮酒，注意饮食均衡，多吃蔬菜水果，减少高脂肪和高糖食物的摄入。同时，建议您在3个月内到医院进行进一步检查，尤其是胃镜、腹部超声等检查，以排除潜在的恶性肿瘤。如有不适，请及时就医，建议就诊于消化内科或肿瘤科。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-b3c4-d4d1-558240c74e0d', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-b6c2-ad71-fc85c7b8bd81', '淋巴细胞比率偏低', '淋巴细胞比率偏低', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能，参与体液免疫和细胞免疫。淋巴细胞比率偏低可能意味着免疫系统功能减弱，可能的原因包括病毒感染、某些药物的影响、自身免疫性疾病等。症状可能不明显，但长期的免疫功能低下可能会增加感染的风险。', '建议保持良好的生活习惯，如规律作息、均衡饮食、适量运动，避免过度劳累。如果出现反复感染或其他不适症状，建议及时就医，咨询血液科或免疫科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-c404-cefd-a9d0bbbe781e', '胃泌素释放肽前体偏高', '胃泌素释放肽前体偏高', '胃泌素释放肽前体是一种与胃肠道功能相关的物质。它主要由胃肠道中的特定细胞分泌，参与调节胃酸分泌、胃肠蠕动等功能。当其水平升高时，可能提示存在某些疾病状态，如胃肠道炎症或肿瘤等。不过，单凭这一项指标无法确定具体的病因，需要结合其他检查结果和临床症状来综合判断。', '建议您保持良好的饮食习惯，避免辛辣刺激性食物，减少油腻食物的摄入，多吃蔬菜水果，保持规律作息。如果同时伴有胃痛、反酸、恶心呕吐等症状，或者体重明显下降，建议到消化内科进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-5b1e-fad6-0041-b9fe77827b3e', '中性粒细胞数 偏高', '中性粒细胞数 偏高', '中性粒细胞是白细胞的一种，主要负责人体的免疫防御功能，特别是对抗细菌和真菌感染。中性粒细胞在骨髓中生成，通过血液循环到达感染部位，吞噬并消灭病原体。中性粒细胞数偏高通常表明身体正在应对某种炎症或感染，也可能与某些疾病如骨髓增生性疾病、应激反应、吸烟等有关。', '建议保持良好的生活习惯，注意饮食均衡，避免过度劳累，多喝水，保持充足的睡眠。如果伴有发热、咳嗽、咽痛等症状，建议及时就医，咨询内科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-1256-ed68-91db3c81ed50', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-4d3c-74e4-df5f5b633389', '糖链抗原72-4偏高', '糖链抗原72-4偏高', '糖链抗原72-4（CA72-4）是一种肿瘤标志物，主要存在于胃肠道、卵巢和乳腺等部位的细胞表面。正常情况下，血液中的CA72-4水平较低。当某些恶性肿瘤如胃癌、卵巢癌、乳腺癌等发生时，CA72-4水平可能会升高。此外，一些良性疾病如炎症、自身免疫性疾病等也可能导致CA72-4轻度升高。因此，CA72-4偏高并不一定意味着患有癌症，但需要进一步检查以排除潜在的健康问题。', '建议您保持良好的生活习惯，避免吸烟和饮酒，注意饮食均衡，多吃蔬菜水果，减少高脂肪和高糖食物的摄入。同时，建议您在3个月内到医院进行进一步检查，尤其是胃镜、腹部超声等检查，以排除潜在的恶性肿瘤。如有不适，请及时就医，建议就诊于消化内科或肿瘤科。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-8684-6dbd-c3f9a5b9cd67', '肝内钙化灶', '肝内钙化灶', '肝内钙化灶是指在肝脏内部出现的钙盐沉积，通常是在影像学检查（如B超、CT）中发现的。肝脏位于人体右上腹部，主要功能包括解毒、代谢、储存营养物质和产生胆汁等。肝内钙化灶的形成原因多种多样，常见的有慢性炎症、感染（如肝吸虫病）、肿瘤退变或血管病变等。大多数肝内钙化灶是无症状的，通常在体检时偶然发现。', '肝内钙化灶多数情况下不需要特殊处理，但建议保持健康的生活方式，避免饮酒和高脂饮食，定期进行体检。如果出现腹痛、黄疸等症状，应及时就医，建议前往消化内科或肝胆外科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-aeaf-2fcd-6394af3ba344', '淋巴细胞比率偏高', '淋巴细胞比率偏高', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能。它们在骨髓中生成，通过血液和淋巴系统循环，帮助身体抵抗病毒、细菌等病原体。淋巴细胞比率偏高通常意味着体内存在某种炎症或感染，尤其是病毒感染，如流感、单核细胞增多症等。此外，某些自身免疫性疾病、慢性感染、淋巴瘤等也可能导致淋巴细胞比率升高。', '建议保持良好的生活习惯，注意休息，避免过度劳累。多饮水，保持饮食均衡，增强免疫力。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-aeb2-b4b8-cb38c5a93f9e', '前列腺钙化', '前列腺钙化', '前列腺钙化是指在前列腺组织中出现钙盐沉积的现象。前列腺是男性生殖系统的一部分，位于膀胱下方，环绕尿道起始部，主要功能是产生精液的一部分，帮助精子的存活和运动。前列腺钙化通常是由于前列腺炎症、感染或年龄增长导致的。大多数情况下，前列腺钙化没有明显的症状，但在某些情况下可能会引起尿频、尿急、尿痛等症状。', '前列腺钙化通常不需要特殊治疗，但建议保持良好的生活习惯，如适量饮水、避免长时间久坐、定期进行适量运动等。如果有不适症状，建议及时就医，咨询泌尿科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-b23d-bbe1-8881aade01ad', '右肺下叶实性微结节，Lung-RADS　2类，建议年度复查。', '右肺下叶实性微结节，Lung-RADS　2类，建议年度复查。', '右肺下叶是人体肺部的一部分，位于胸腔内，主要负责氧气和二氧化碳的交换。实性微结节是指在肺组织中发现的小于5毫米的固体密度增高影。Lung-RADS2类表示这个结节为良性可能性大，通常与炎症、感染或陈旧性病变有关。症状可能不明显，有时可能会有轻微的咳嗽或者胸部不适。', '保持健康的生活方式，包括戒烟限酒、均衡饮食、适量运动以及充足的休息。如果出现持续性的咳嗽、咳血、体重减轻等症状时，建议前往呼吸科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-c0b2-6d00-2e69abc5604c', '双肾结石', '双肾结石', '双肾结石是指在肾脏内形成的固体结晶体。肾脏位于腰部脊柱两侧，主要功能是过滤血液中的废物和多余水分，形成尿液。结石的形成可能与饮食习惯、水分摄入不足、代谢异常等因素有关。常见的症状包括腰痛、腹痛、血尿等。', '建议多饮水，每天至少喝2000毫升水，保持尿量充足。减少高盐、高蛋白和高嘌呤食物的摄入。适当运动，避免长时间久坐。如果出现剧烈疼痛或血尿等症状，应及时就医，建议前往泌尿外科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-f5e5-168e-342eab38daa9', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8a-fb5c-d7f6-6c95becce9ad', '中性粒细胞比率 偏低', '中性粒细胞比率 偏低', '中性粒细胞是白细胞的一种，主要负责吞噬和消灭细菌、病毒等病原体，保护身体免受感染。中性粒细胞比率偏低可能意味着免疫系统功能减弱，容易发生感染。中性粒细胞比率偏低的原因可能包括病毒感染、某些药物的影响、骨髓功能障碍、自身免疫性疾病等。', '建议保持良好的生活习惯，注意个人卫生，避免接触感染源。如果出现发热、乏力、反复感染等症状，应及时就医，建议前往血液科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3e-fa8b-ac9f-d992-a2bc06aeea6c', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-0b01-eb08-968d8d977a30', '全血粘度50偏高', '全血粘度50偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持血液循环的稳定。当全血粘度偏高时，可能意味着血液过于浓稠，这会增加心脏负担，导致血液循环不畅，从而可能引发心脑血管疾病。常见原因包括脱水、高脂血症、糖尿病、吸烟等。', '建议多喝水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果伴有其他症状或持续偏高，建议咨询心血管内科医生进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-0bab-d65c-a9c8c027117c', '全血粘度1偏高', '全血粘度1偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能会增加心血管疾病的风险，如心肌梗死、脑卒中等。', '建议多饮水，保持充足的水分摄入，避免长时间脱水。注意饮食均衡，减少高脂肪、高糖食物的摄入，多吃蔬菜水果。适量运动，保持健康的生活方式。如果全血粘度持续偏高，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-12fb-c96e-9fc80d4cb18a', '低密度脂蛋白 偏高', '低密度脂蛋白 偏高', '低密度脂蛋白（LDL）是一种血液中的脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。当低密度脂蛋白水平过高时，多余的胆固醇容易在血管壁上沉积，形成斑块，导致动脉硬化，增加心血管疾病的风险。低密度脂蛋白偏高的常见原因包括不良的饮食习惯、缺乏运动、遗传因素、肥胖和某些疾病如糖尿病等。', '建议改善生活方式，包括减少饱和脂肪和反式脂肪的摄入，多吃富含纤维的食物如水果、蔬菜和全谷物，保持适量的体育锻炼，控制体重，戒烟限酒。如果经过3-6个月的生活方式调整后，低密度脂蛋白仍然偏高，建议咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-3e59-a332-946d871bda58', '全血低切相对指数偏高', '全血低切相对指数偏高', '全血低切相对指数是血液流变学的一个指标，主要反映血液在低剪切率下的流动特性。该指数偏高可能提示血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-3ee4-fab6-a15ce59d4f5b', '全血粘度200偏高', '全血粘度200偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持血液循环的稳定。当全血粘度偏高时，可能意味着血液过于浓稠，增加了心血管系统的负担，可能导致血液循环不畅，增加心脑血管疾病的风险。常见原因包括脱水、红细胞增多、血脂异常等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂、高糖食物的摄入。如果伴有其他不适症状或有心血管疾病家族史，建议咨询心血管内科医生进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-4faa-21e1-efcc779da981', '全血粘度150偏高', '全血粘度150偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。全血粘度偏高可能与多种因素有关，如脱水、高脂血症、红细胞增多症等。长期全血粘度偏高可能导致血液循环不畅，增加心脑血管疾病的风险。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-9f3e-f934-86f114481657', '红细胞压积偏高', '红细胞压积偏高', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常情况下，男性红细胞压积的参考范围为40%-50%，女性为37%-47%。红细胞压积偏高可能与多种因素有关，如脱水、高原反应、慢性低氧状态、肺部疾病、心脏疾病、某些血液疾病（如真性红细胞增多症）等。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏高可能导致血液黏稠度增加，影响血液循环，进而引起头晕、乏力、心悸等症状。', '建议您保持充足的水分摄入，避免长时间处于缺水状态。同时，注意休息，避免剧烈运动和过度劳累。如果伴有其他不适症状，如头晕、乏力、心悸等，建议及时就医，可前往内科或血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-c648-0d79-e9008a88f0d5', '全血高切相对指数偏高', '全血高切相对指数偏高', '全血高切相对指数是血液流变学检查中的一个重要指标，主要反映血液在高剪切率下的流动特性。该指数偏高可能意味着血液黏稠度增加，这可能与多种因素有关，如脱水、红细胞增多、血脂异常等。血液黏稠度增加会影响血液循环，可能导致心脑血管疾病的风险增加。', '建议您多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量。如果伴有其他不适症状，如头晕、乏力等，建议前往医院心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-ca9f-5cef-5ff8c0b5ad85', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-d001-68d7-6e3e703078c3', '全血粘度5偏高', '全血粘度5偏高', '全血粘度是指血液在血管中的流动阻力，主要受红细胞比容、血浆粘度和红细胞聚集性等因素影响。正常情况下，全血粘度有助于维持正常的血液循环。当全血粘度偏高时，可能会增加心血管系统的负担，导致血液流动不畅，增加心脑血管疾病的风险。常见原因包括脱水、高脂血症、红细胞增多等。', '建议多饮水，保持充足的水分摄入，避免长时间久坐，适当增加运动量，改善饮食结构，减少高脂肪、高糖食物的摄入。如果全血粘度持续偏高或伴有其他不适症状，建议前往心血管内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a406-e880-8cd4-93846726dac5', '血沉方程K值偏高', '血沉方程K值偏高', '血沉方程K值是用于评估红细胞沉降率（ESR）的一个参数。红细胞沉降率是指在一定时间内红细胞在血浆中下沉的速度，通常用来评估炎症、感染、肿瘤等疾病的活动性。血沉方程K值偏高可能提示体内存在慢性炎症、感染或某些自身免疫性疾病。但需要注意的是，血沉方程K值受多种因素影响，如年龄、性别、贫血等，因此需要结合其他检查结果综合判断。', '建议您注意休息，保持良好的生活习惯，避免过度劳累和压力。如果伴有发热、关节疼痛、体重下降等症状，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a407-1dce-5d62-98fc488fde69', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a407-3864-1e27-d615c7755c8b', '游离/总前列腺特异性抗原比值偏低', '游离/总前列腺特异性抗原比值偏低', '前列腺特异性抗原（PSA）是一种由前列腺细胞产生的蛋白质。游离PSA是指血液中未与蛋白质结合的PSA，而总PSA则是血液中所有形式的PSA。游离/总PSA比值偏低可能提示前列腺癌的风险增加。前列腺位于膀胱下方，环绕尿道，主要功能是产生精液的一部分。前列腺问题可能导致尿频、尿急、尿痛等症状。', '建议保持健康的生活方式，避免久坐，多饮水，适量运动。如果出现尿频、尿急、尿痛等症状，建议及时就医，可前往泌尿外科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a407-3d0a-44ca-b9352a182273', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a407-5b8e-01fa-c3aef8dac549', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a407-b4e2-a3cd-e55ec1eacf6e', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏内的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即称为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高血脂、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力、食欲不振等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动、控制体重、避免饮酒。建议减少高糖、高脂食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c3f-a407-c800-9602-26e1ace3e508', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-09b7-c98b-db8bf471438e', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-19bc-3a36-8d97d4975563', '淋巴细胞比率偏高', '淋巴细胞比率偏高', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能。它们在骨髓中生成，通过血液和淋巴系统循环，帮助身体抵抗病毒、细菌等病原体。淋巴细胞比率偏高通常意味着体内存在某种炎症或感染，尤其是病毒感染，如流感、单核细胞增多症等。此外，某些自身免疫性疾病、慢性感染、淋巴瘤等也可能导致淋巴细胞比率升高。', '建议保持良好的生活习惯，注意休息，避免过度劳累。多饮水，保持饮食均衡，增强免疫力。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-2330-13c8-b2292ad7e791', '右肺中叶实性微结节，Lung-RADS　2类，建议年度复查。', '右肺中叶实性微结节，Lung-RADS　2类，建议年度复查。', '右肺中叶是位于人体胸腔内的一个部分，属于呼吸系统的重要组成部分。肺的主要功能是进行气体交换，吸入氧气并排出二氧化碳。实性微结节是指在肺组织中发现的小的、密度较高的异常区域。Lung-RADS2类表示这个结节的恶性可能性非常低，通常与良性病变相关联。症状方面，这种小结节一般不会引起明显的症状。', '保持健康的生活方式，包括戒烟限酒、均衡饮食和适量运动。如果从未吸烟，继续保持；如果有吸烟史，建议减少或停止吸烟。注意观察身体变化，如出现持续咳嗽、咳血等症状时，应考虑到呼吸科进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-4f9e-35bf-f87607dde7da', '中性粒细胞比率 偏低', '中性粒细胞比率 偏低', '中性粒细胞是白细胞的一种，主要负责吞噬和消灭细菌、病毒等病原体，保护身体免受感染。中性粒细胞比率偏低可能意味着免疫系统功能减弱，容易发生感染。中性粒细胞比率偏低的原因可能包括病毒感染、某些药物的影响、骨髓功能障碍、自身免疫性疾病等。', '建议保持良好的生活习惯，注意个人卫生，避免接触感染源。如果出现发热、乏力、反复感染等症状，应及时就医，建议前往血液科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-554d-69ac-d3492e91df8f', '双侧乳腺结节（BI-RADS 3 级）', '双侧乳腺结节（BI-RADS 3 级）', '乳腺位于胸部，是产生乳汁的器官。乳腺结节是指在乳房内部形成的肿块，可能是良性的也可能是恶性的。BI-RADS3级表示该结节有很高的可能性为良性病变，但仍然需要定期随访观察。通常情况下，这种等级的结节边界清晰，形状规则。', '保持良好的生活习惯，避免摄入过多的咖啡因和脂肪，减少对乳房的刺激。穿着合适的内衣，减轻乳房的压力。如果发现乳房有任何异常变化，如疼痛、硬块增大等，请及时就医，并建议前往乳腺外科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-558e-765c-50cab80446aa', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-8d70-867d-51d6d7a46c38', '碱性磷酸酶偏低', '碱性磷酸酶偏低', '碱性磷酸酶（ALP）是一种存在于人体多个组织中的酶，主要在肝脏、骨骼、肠道和肾脏中发现。它在肝脏中参与胆汁的生成和排泄，在骨骼中参与骨质的形成和矿化。正常情况下，血液中的碱性磷酸酶水平相对稳定。碱性磷酸酶偏低可能与多种因素有关，如营养不良、维生素D缺乏、甲状腺功能减退、肝功能受损等。症状通常不明显，但长期偏低可能影响身体健康。', '建议您注意饮食均衡，增加富含维生素D和钙的食物摄入，如牛奶、鱼类和绿叶蔬菜。保持适量的户外活动，促进维生素D的合成。如果碱性磷酸酶持续偏低或伴有其他不适症状，建议咨询内分泌科或消化内科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-ab38-e6cc-43ec467a60fe', '淋巴细胞数 偏高', '淋巴细胞数 偏高', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能，参与体液免疫和细胞免疫。淋巴细胞主要在骨髓、胸腺、脾脏、淋巴结等免疫器官中生成和成熟。当身体受到病毒、细菌等病原体感染时，淋巴细胞数量会增加，以帮助抵抗感染。此外，某些自身免疫性疾病、慢性炎症、某些药物使用等也可能导致淋巴细胞数偏高。', '建议保持良好的生活习惯，注意休息，避免过度劳累，保持饮食均衡，多喝水，适量运动。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询血液科或内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-c7a7-8b4e-e55b69b697f9', '双乳腺小叶增生', '双乳腺小叶增生', '双乳腺小叶增生是指乳房内的小叶组织出现异常增生的现象。乳房位于胸壁的前部，主要由腺体、导管和脂肪组织构成，其主要功能是分泌乳汁。小叶增生通常与女性激素水平的变化有关，尤其是雌激素和孕激素的波动。这种变化在月经周期中尤为明显，因此多见于育龄期女性。小叶增生本身是一种良性的病变，但可能会引起乳房胀痛、触痛或不适感，尤其是在月经前后。部分患者可能在乳房内摸到结节或肿块，但这些通常是良性的。虽然小叶增生不会直接导致乳腺癌，但它可能是乳腺健康的一个信号，提示需要关注乳腺的健康状况。', '建议保持良好的生活习惯，避免过度紧张和压力，保持规律的作息和健康的饮食，减少高脂肪、高糖食物的摄入，适量摄入富含纤维的食物。建议穿着合适的内衣，避免过紧或不合适的胸罩。如果症状较为明显，如乳房疼痛或不适感较重，建议在月经结束后观察一段时间，若症状持续或加重，建议前往乳腺外科或妇科进行进一步咨询和检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a173c40-068c-e900-dc57-244439999b5d', '双侧甲状腺未见明显异常', '双侧甲状腺未见明显异常', '甲状腺是位于颈部前方的一个蝴蝶形腺体，主要负责分泌甲状腺激素，调节人体的新陈代谢、生长发育等重要功能。甲状腺位于气管两侧，紧贴在喉部下方。根据您的检查结果，双侧甲状腺未见明显异常，说明甲状腺的形态、大小、结构和功能均在正常范围内，没有发现肿大、结节或其他异常情况。', '您的甲状腺检查结果正常，建议继续保持健康的生活方式，注意饮食均衡，避免过度摄入碘（如海产品）或缺碘，保持良好的作息习惯，避免过度疲劳和精神压力。如果未来出现颈部肿胀、声音嘶哑、体重突然变化等症状，建议及时就医，咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b35-f1fb-5f73-58e4-32115fe51e07', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b35-f1fb-73cc-1e6f-3f75b373dd80', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b35-f1fb-b09d-47ab-5290b83b32dd', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b35-f1fb-fb90-de63-7e517b43486d', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f42-2e50-cd33-85087ecb7045', '嗜酸性粒细胞数偏低', '嗜酸性粒细胞数偏低', '嗜酸性粒细胞是一种白细胞，主要在骨髓中生成，然后进入血液循环。它们的主要功能是参与免疫反应，特别是对抗寄生虫感染和调节过敏反应。嗜酸性粒细胞还参与炎症过程，帮助清除体内的异物。嗜酸性粒细胞数偏低可能与某些病毒感染、自身免疫性疾病、某些药物的使用或骨髓功能障碍有关。通常情况下，嗜酸性粒细胞数偏低本身不会引起明显的症状，但可能提示潜在的健康问题。', '建议保持良好的生活习惯，注意饮食均衡，避免接触已知的过敏原。如果近期有服用药物，请咨询医生是否需要调整用药。如果出现其他不适症状，如持续发热、疲劳等，建议及时就医，可前往血液科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f42-47b4-378b-726f823e068d', '自定义-1736123674146', '、收缩压：163，偏高,该指标异常，参考值：90-140', '收缩压指的是心脏收缩时血液对动脉血管壁产生的压力。正常情况下，这个数值应该在90-140mmHg之间。当收缩压达到163mmHg时，说明血压偏高。高血压长期存在可能会损害心脏、大脑、肾脏等重要器官的功能，增加心脏病、脑卒中和肾病的风险。高血压通常没有明显症状，但有时可能会出现头痛、头晕等症状。', '建议您调整生活方式来控制血压。首先，减少盐的摄入量，每天不超过6克；其次，保持健康的体重，如果超重的话减轻体重会有助于降低血压；再者，增加身体活动，每周至少进行150分钟的中等强度有氧运动，如快走、慢跑等；另外，限制饮酒，避免过度饮酒；最后，戒烟并减少生活中的压力。如果您在遵循这些建议后血压仍然持续升高（例如多次测量收缩压≥180mmHg），则需要去心内科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f42-4ef5-1b0c-5716a3a5a837', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f42-c678-9fcc-b7ca750dccb3', '嗜酸性粒细胞比率偏低', '嗜酸性粒细胞比率偏低', '嗜酸性粒细胞是一种白细胞，主要在骨髓中生成，然后进入血液循环。它们的主要功能是参与免疫反应，特别是对抗寄生虫感染和调节过敏反应。嗜酸性粒细胞还参与炎症过程，帮助清除体内的异物。嗜酸性粒细胞比率偏低可能与某些疾病或状况有关，如长期使用皮质类固醇药物、某些自身免疫性疾病、严重感染等。症状通常不明显，但可能表现为疲劳、免疫力下降等。', '建议保持良好的生活习惯，注意饮食均衡，避免过度劳累。如果近期有使用皮质类固醇药物或其他药物，请咨询医生是否需要调整剂量。如果出现持续的疲劳、免疫力下降等症状，建议前往医院就诊，咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-0844-fc39-376a1cb77443', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-1a26-a2f6-977be5dc8265', 'ST-T改变', 'ST-T改变', 'ST-T改变是指心电图上ST段和T波的异常变化。心脏位于胸腔中部偏左，主要功能是泵血，通过心肌的收缩和舒张将血液输送到全身各个部位。ST-T改变可能由多种原因引起，包括冠状动脉供血不足、心肌缺血、心肌炎、电解质紊乱、药物影响等。常见的症状包括胸闷、胸痛、心悸、气短等。', '建议保持良好的生活习惯，避免过度劳累和精神压力，戒烟限酒，保持健康的饮食习惯，适量运动。如果出现胸闷、胸痛等症状，应及时就医，建议前往心血管内科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-26e2-d490-a6da5ff9eae0', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-2f4c-aa2b-5091d52c4574', '两肺纹理增多。', '两肺纹理增多。', '两肺纹理增多是指在胸部X光或CT检查中，肺部血管和支气管的影像显得比正常情况下更加密集和明显。肺纹理主要由肺动脉、肺静脉和支气管组成，这些结构在肺部形成网状纹理。肺纹理增多可能与多种因素有关，如慢性支气管炎、肺部感染、心脏疾病（如心力衰竭）、吸烟、长期吸入有害物质等。症状可能包括咳嗽、咳痰、呼吸困难等，但有时也可能无明显症状。', '建议您注意日常生活中的呼吸健康，避免吸烟和接触有害气体及粉尘。保持室内空气流通，适当进行有氧运动，增强体质。如果出现持续的咳嗽、咳痰、呼吸困难等症状，建议及时就医，可前往呼吸科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-5525-a365-2c5a3305cbd6', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-6cc0-371d-f66c87f910ce', '乙型肝炎病毒E抗体偏高', '乙型肝炎病毒E抗体偏高', '乙型肝炎病毒E抗体（HBeAb）是乙型肝炎病毒感染过程中产生的一种抗体。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒E抗体偏高通常提示病毒复制活动减弱或停止，但并不意味着完全康复。有时也可能是慢性乙型肝炎的表现之一。常见的症状包括乏力、食欲不振、黄疸等。', '建议保持良好的生活习惯，避免饮酒和过度劳累，注意饮食健康，多吃蔬菜水果，少吃油腻食物。如果出现乏力、食欲不振、黄疸等症状，应及时就医，建议前往感染科或肝病科进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-6da6-a679-479ba43dc3d4', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-7458-44ed-22e66752b8db', '总胆汁酸偏高', '总胆汁酸偏高', '总胆汁酸是肝脏分泌的一种重要物质，主要在肝脏中合成，通过胆管进入小肠，帮助消化和吸收脂肪。总胆汁酸偏高可能提示肝脏功能受损或胆道系统存在障碍。常见原因包括肝炎、肝硬化、胆道阻塞等。症状可能包括黄疸、腹痛、恶心、食欲不振等。', '建议保持良好的生活习惯，避免饮酒和高脂饮食，注意休息，避免过度劳累。如果出现黄疸、腹痛等症状，应及时就医，建议前往肝胆外科或消化内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-c82d-3807-c46bbbcbba69', '窦性心律不齐', '窦性心律不齐', '窦性心律不齐是指心脏的窦房结发出的冲动频率和节律出现不规则的情况。窦房结位于右心房上部，是心脏的自然起搏器，负责控制心跳的节奏。窦性心律不齐通常表现为心跳时快时慢，但大多数情况下并不严重。这种状况在年轻人和运动员中较为常见，可能与情绪波动、压力、疲劳等因素有关。', '保持良好的生活习惯，避免过度劳累和精神紧张。保证充足的睡眠，适量运动，避免摄入过多的咖啡因和酒精。如果出现胸闷、心悸、晕厥等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-0f43-c936-584d-2df4dcb8d68b', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-7425-a941-0741-e4c3093cb147', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-7426-037e-5dbe-96f3be7c8139', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-7426-0d9d-eed7-0ab017191d9a', '平均血小板体积偏高', '平均血小板体积偏高', '平均血小板体积（MPV）是指血液中血小板的平均大小。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。MPV偏高可能与骨髓生成血小板的功能增强有关，也可能是某些炎症、感染或应激状态导致的。此外，一些血液疾病如骨髓增生性疾病、慢性粒细胞白血病等也可能引起MPV升高。', '建议保持良好的生活习惯，避免过度劳累和精神压力，注意饮食均衡，多吃富含维生素和矿物质的食物。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-e0f8-0bef-a13f-84fb3070116a', '谷草转氨酶偏高', '谷草转氨酶偏高', '谷草转氨酶（AST）是一种存在于多种组织中的酶，主要分布在心脏、肝脏、骨骼肌和肾脏等器官中。在正常情况下，血液中的谷草转氨酶水平较低。当这些器官受损时，尤其是肝脏受损时，谷草转氨酶会释放到血液中，导致血清中的谷草转氨酶水平升高。常见的原因包括肝炎、肝硬化、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，避免饮酒和高脂食物，保持适量运动。如果谷草转氨酶持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询消化内科或肝胆外科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-e0f8-41eb-4dd8-cc083e9127dc', '单核细胞比率偏高', '单核细胞比率偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是在免疫系统中起重要作用，可以吞噬和清除体内的病原体和异物。单核细胞比率偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。此外，长期压力、疲劳、吸烟等也可能导致单核细胞比率升高。', '建议保持良好的生活习惯，注意休息，避免过度劳累和压力。多饮水，保持饮食均衡，多吃新鲜蔬菜和水果。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询血液科或内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-e0f8-5da3-467f-6fff85c2a6bc', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-e0f8-9402-7b8a-1988019387d4', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-e0f8-c933-b6ca-19e564bd29cf', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-e0f8-d690-409d-2d35dce21da7', '窦性心动过缓', '窦性心动过缓', '窦性心动过缓是指心脏的窦房结发放冲动的频率低于正常范围，通常成年人的心率在60次/分钟以下。窦房结是心脏的自然起搏器，位于右心房的上部，负责控制心脏的节律和速率。窦性心动过缓可能由多种原因引起，包括生理因素（如运动员、长期锻炼者）、药物影响（如β受体阻滞剂、洋地黄类药物）、甲状腺功能减退、电解质紊乱（如高钾血症）、自主神经功能失调等。症状可能不明显，部分人可能会感到乏力、头晕、胸闷、心悸，严重时可能出现晕厥或黑矇。如果心率过低，心脏泵血功能可能受到影响，导致器官供血不足。', '建议保持规律的生活作息，避免过度疲劳和精神紧张。适当进行有氧运动，但不要过度剧烈。注意饮食均衡，避免摄入过多咖啡因或酒精。如果近期有服用新药或调整药物剂量，建议咨询医生是否与心率变化有关。如果有明显的不适症状，如频繁头晕、乏力、胸闷等，建议及时就医，心血管内科是合适的科室。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b38-e0f8-de9f-f036-416873668553', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-1e79-a83d-42976ea06de5', '谷丙转氨酶偏高', '谷丙转氨酶偏高', '谷丙转氨酶（ALT）是一种主要存在于肝脏中的酶，当肝细胞受损时，这种酶会释放到血液中，导致血清中的ALT水平升高。谷丙转氨酶的主要功能是参与氨基酸的代谢。肝脏位于右上腹部，是人体最大的内脏器官，负责解毒、合成蛋白质、储存糖原等多种重要功能。谷丙转氨酶偏高的常见原因包括肝炎、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，减少油腻和高热量食物的摄入，避免饮酒和吸烟。保持适量的运动，控制体重。如果谷丙转氨酶持续偏高或伴有其他不适症状，建议您前往医院的消化内科或肝病科进一步检查和诊治。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-20db-9f5f-8959ee61d02f', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-3c4d-2d26-aae4e2d6e412', '窦性心动过缓伴不齐', '窦性心动过缓伴不齐', '窦性心动过缓伴不齐是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的冲动频率低于正常范围，并且心跳节律不规则。窦房结负责控制心脏的正常节律和速率。窦性心动过缓通常指心率低于60次/分钟，而伴不齐则意味着心跳节律不规则。这种情况可能与多种因素有关，如生理状态、药物影响、代谢紊乱或心脏疾病等。常见症状包括疲劳、头晕、胸闷等，但有些人可能无明显症状。', '建议保持良好的生活习惯，避免过度劳累和精神紧张。适量运动，保持健康饮食，避免摄入过多咖啡因和酒精。如果出现明显不适，如持续性头晕、胸闷等症状，建议及时就医，可前往心血管内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-404b-bce2-ce828139b20a', '低密度脂蛋白 偏高', '低密度脂蛋白 偏高', '低密度脂蛋白（LDL）是一种血液中的脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。当低密度脂蛋白水平过高时，多余的胆固醇容易在血管壁上沉积，形成斑块，导致动脉硬化，增加心血管疾病的风险。低密度脂蛋白偏高的常见原因包括不良的饮食习惯、缺乏运动、遗传因素、肥胖和某些疾病如糖尿病等。', '建议改善生活方式，包括减少饱和脂肪和反式脂肪的摄入，多吃富含纤维的食物如水果、蔬菜和全谷物，保持适量的体育锻炼，控制体重，戒烟限酒。如果经过3-6个月的生活方式调整后，低密度脂蛋白仍然偏高，建议咨询心血管内科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-5644-08fa-92806e7d3cdd', '单核细胞数偏高', '单核细胞数偏高', '单核细胞是白细胞的一种，主要在骨髓中生成，然后进入血液循环。单核细胞的主要功能是吞噬和清除体内的病原微生物、细胞碎片和异物，参与免疫反应。单核细胞数偏高可能与多种因素有关，如感染（尤其是病毒感染）、炎症、自身免疫性疾病、某些血液病等。症状通常不明显，但可能伴有发热、乏力、淋巴结肿大等非特异性表现。', '建议保持良好的生活习惯，注意休息，避免过度劳累。如果出现发热、乏力、淋巴结肿大等症状，建议及时就医，可前往内科或血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-58e3-4a19-ab19edd346b2', '谷氨酰转肽酶偏高', '谷氨酰转肽酶偏高', '谷氨酰转肽酶（GGT）是一种存在于肝细胞膜上的酶，主要分布在肝脏、胆道、胰腺和肾脏等部位。它的主要功能是参与氨基酸的转运和代谢。当肝脏或胆道系统出现病变时，如肝炎、肝硬化、胆管阻塞等，谷氨酰转肽酶的水平会升高。此外，长期饮酒、服用某些药物（如抗癫痫药、镇静剂等）也可能导致该酶水平升高。谷氨酰转肽酶偏高的常见症状包括黄疸、腹痛、恶心、呕吐等。', '建议您注意饮食健康，避免饮酒和摄入高脂肪食物，保持良好的生活习惯。如果谷氨酰转肽酶持续偏高，建议您咨询消化内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-6409-f1b0-7283c77f1493', '平均血小板体积偏高', '平均血小板体积偏高', '平均血小板体积（MPV）是指血液中血小板的平均大小。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。MPV偏高可能与骨髓生成血小板的功能增强有关，也可能是某些炎症、感染或应激状态导致的。此外，一些血液疾病如骨髓增生性疾病、慢性粒细胞白血病等也可能引起MPV升高。', '建议保持良好的生活习惯，避免过度劳累和精神压力，注意饮食均衡，多吃富含维生素和矿物质的食物。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-943d-90c6-0f937eb932b4', '血小板分布宽度 偏高', '血小板分布宽度 偏高', '血小板分布宽度（PDW）是血液检查中的一个重要指标，用于评估血小板体积的变异程度。正常情况下，血小板的体积相对均匀，但当PDW值偏高时，说明血小板的大小不一，存在较大的变异。血小板的主要功能是在止血和凝血过程中发挥作用，帮助伤口愈合。血小板分布宽度偏高可能与多种因素有关，如骨髓疾病、炎症反应、感染、某些药物的使用等。常见的症状包括出血倾向、瘀斑、鼻衄等。', '建议您注意饮食均衡，避免摄入过多的刺激性食物，保持良好的生活习惯，避免过度劳累。如果出现明显的出血倾向或其他不适症状，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-958b-0e0a-8a69638c04b8', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-9a61-6dd6-e9c3124dc993', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-d5f7-6773-62cb6fd94adc', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-d67c-ddd6-c6f1f40cd8b8', '谷草转氨酶偏高', '谷草转氨酶偏高', '谷草转氨酶（AST）是一种存在于多种组织中的酶，主要分布在心脏、肝脏、骨骼肌和肾脏等器官中。在正常情况下，血液中的谷草转氨酶水平较低。当这些器官受损时，尤其是肝脏受损时，谷草转氨酶会释放到血液中，导致血清中的谷草转氨酶水平升高。常见的原因包括肝炎、肝硬化、脂肪肝、酒精性肝病、药物或毒物损伤等。症状可能包括乏力、食欲不振、黄疸等。', '建议您注意饮食健康，避免饮酒和高脂食物，保持适量运动。如果谷草转氨酶持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询消化内科或肝胆外科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-dfc4-a788-24bbdd795521', '血红蛋白偏高', '血红蛋白偏高', '血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。血红蛋白偏高可能与多种因素有关，包括脱水、吸烟、高原居住、慢性低氧状态（如慢性阻塞性肺疾病）、某些血液疾病（如真性红细胞增多症）等。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议多喝水，保持充足的水分摄入，避免长时间处于缺氧环境，减少或戒烟。如果血红蛋白持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-f06e-13c5-0b621c6df85b', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏中的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即可诊断为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高脂血症、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动量、控制体重、避免饮酒。建议减少高糖、高脂肪食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-f910-f7f3-b2b32924197c', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b39-63d7-fd5e-4042-740f82bf1808', '红细胞偏高', '红细胞偏高', '红细胞是血液中的一种重要成分，主要负责携带氧气从肺部输送到全身各个组织和器官，并将二氧化碳带回肺部排出体外。红细胞偏高通常指的是红细胞计数（RBC）或血红蛋白浓度（Hb）高于正常范围。这种情况可能由多种原因引起，包括生理性因素（如高原居住、剧烈运动等）和病理性因素（如慢性低氧状态、真性红细胞增多症、某些肿瘤等）。症状可能包括头痛、头晕、皮肤发绀、呼吸困难等。', '建议您注意休息，避免剧烈运动和长时间处于缺氧环境。保持良好的生活习惯，多喝水，适量运动。如果红细胞持续偏高或伴有其他不适症状，建议您前往医院进一步检查，可以咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b3a-6638-06bc-9b68-ff8b60bc4eea', '右肝小囊肿', '右肝小囊肿', '肝囊肿是肝脏内的一种良性病变，通常为单个或多个充满液体的囊性结构。肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质和产生胆汁等。肝囊肿的确切病因尚不明确，可能与先天性因素、遗传性疾病或后天性的炎症、创伤等因素有关。大多数肝囊肿患者没有明显症状，尤其是小囊肿，通常是在体检时偶然发现的。少数较大的囊肿可能会引起右上腹不适或胀痛。', '右肝小囊肿通常是良性的，且不会对健康造成严重影响。建议保持良好的生活习惯，避免过度劳累和饮酒，定期进行体检。如果囊肿增大或出现明显症状（如右上腹疼痛、胀痛等），建议及时就医，可咨询肝胆外科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b3a-6638-860c-ecb3-98b103104d4f', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b3a-6638-a377-c433-b068f878155a', '淋巴细胞比率偏高', '淋巴细胞比率偏高', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能。它们在骨髓中生成，通过血液和淋巴系统循环，帮助身体抵抗病毒、细菌等病原体。淋巴细胞比率偏高通常意味着体内存在某种炎症或感染，尤其是病毒感染，如流感、单核细胞增多症等。此外，某些自身免疫性疾病、慢性感染、淋巴瘤等也可能导致淋巴细胞比率升高。', '建议保持良好的生活习惯，注意休息，避免过度劳累。多饮水，保持饮食均衡，增强免疫力。如果伴有发热、乏力、体重下降等症状，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b3a-6638-c217-e7e9-4a00918156ac', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b3a-6638-e4b4-4477-d2eee0d22a0c', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b3a-6638-f61a-9438-02d27cfdee10', '中性粒细胞比率 偏低', '中性粒细胞比率 偏低', '中性粒细胞是白细胞的一种，主要负责吞噬和消灭细菌、病毒等病原体，保护身体免受感染。中性粒细胞比率偏低可能意味着免疫系统功能减弱，容易发生感染。中性粒细胞比率偏低的原因可能包括病毒感染、某些药物的影响、骨髓功能障碍、自身免疫性疾病等。', '建议保持良好的生活习惯，注意个人卫生，避免接触感染源。如果出现发热、乏力、反复感染等症状，应及时就医，建议前往血液科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b3a-cfe3-8cd3-2318-e2e6f49ec96f', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b42-2825-a28a-e8cb-99ae72d2aa4d', '自定义-1736124333730', '脑白质高信号影，Fazekas一级。', '脑白质高信号影通常指的是大脑内部的白质区域在影像学检查中显示出比正常情况下更高的信号强度。大脑白质主要由神经纤维组成，负责不同脑区之间的信息传递。这种现象可能与多种因素有关，如年龄增长、高血压、糖尿病等慢性疾病的影响。Fazekas分级是一种用于评估脑白质病变严重程度的方法，其中一级表示病变较轻，主要表现为点状或小斑片状的异常信号。', '建议保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒以及控制血压和血糖水平。如果存在高血压或糖尿病等基础疾病，应积极治疗并定期监测相关指标。如果有持续性头痛、记忆力减退或其他神经系统症状加重的情况，建议前往神经内科进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b42-2825-f569-9165-41788391b3af', '双乳腺小叶增生', '双乳腺小叶增生', '双乳腺小叶增生是一种常见的乳腺疾病，主要表现为乳腺组织中的小叶和导管出现不同程度的增生。乳腺位于胸部，主要功能是分泌乳汁，哺育婴儿。乳腺小叶增生的原因可能与内分泌失调、情绪压力、生活习惯等因素有关。常见症状包括乳房胀痛、触痛、乳房内可触及结节等。', '建议保持良好的生活习惯，避免过度劳累和精神压力，保持心情舒畅。饮食上注意均衡营养，减少高脂肪、高糖食物的摄入。如果症状持续或加重，建议及时就医，咨询乳腺外科或妇科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b42-f0f0-e154-33dd-a5fdce737fc8', '窦性心律不齐', '窦性心律不齐', '窦性心律不齐是指心脏的窦房结发出的冲动频率和节律出现不规则的情况。窦房结位于右心房上部，是心脏的自然起搏器，负责控制心跳的节奏。窦性心律不齐通常表现为心跳时快时慢，但大多数情况下并不严重。这种状况在年轻人和运动员中较为常见，可能与情绪波动、压力、疲劳等因素有关。', '保持良好的生活习惯，避免过度劳累和精神紧张。保证充足的睡眠，适量运动，避免摄入过多的咖啡因和酒精。如果出现胸闷、心悸、晕厥等症状，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-1487-4042-6664c657d340', '白细胞偏高', '白细胞偏高', '白细胞是人体免疫系统的重要组成部分，主要负责抵抗感染和清除体内的病原体。白细胞偏高通常意味着身体正在对某种感染或炎症作出反应。白细胞主要在骨髓中生成，通过血液分布到全身各处。常见的引起白细胞偏高的原因包括细菌感染、病毒感染、炎症性疾病、过敏反应、应激状态、某些药物的使用等。症状可能包括发热、乏力、疼痛等，但有时也可能没有明显症状。', '建议注意个人卫生，避免接触感染源，保持良好的生活习惯，如规律作息、均衡饮食、适量运动。如果伴有发热、乏力等症状，或白细胞持续偏高，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-3bbc-d549-18e73418ab02', '平均血红蛋白量偏低', '平均血红蛋白量偏低', '平均血红蛋白量（MeanCorpuscularHemoglobin,MCH）是指每个红细胞内平均含有的血红蛋白量。血红蛋白是红细胞中的一种蛋白质，主要负责携带氧气从肺部输送到全身各个组织和器官。MCH偏低可能意味着红细胞内的血红蛋白含量不足，这可能是由于铁缺乏、慢性疾病、营养不良等原因引起的。常见的症状包括疲劳、乏力、面色苍白等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等。同时，保持均衡饮食，多吃新鲜蔬菜和水果，补充维生素C有助于铁的吸收。如果症状持续或加重，建议前往医院血液科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-5229-05c2-2811ec250674', '单核细胞比率偏低', '单核细胞比率偏低', '单核细胞是白细胞的一种，它在人体的免疫系统中扮演着重要的角色。单核细胞主要存在于血液和淋巴系统中，它们可以迁移到全身各个组织中，进一步发育为巨噬细胞或树突状细胞，参与机体的免疫反应、吞噬病原体以及处理抗原等重要功能。单核细胞比率偏低可能与某些病毒感染、药物影响或者骨髓造血功能异常有关，但有时候也可能没有明显的临床意义。', '保持良好的生活习惯，如规律作息、均衡饮食、适量运动等有助于提高身体免疫力。如果同时伴有发热、乏力、体重减轻等症状时，建议到医院的内科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-8a24-eda0-174ad4df6dfc', '红细胞分布宽度(CV)偏高', '红细胞分布宽度(CV)偏高', '红细胞分布宽度（RDW-CV）是血液检查中的一个重要指标，用于评估红细胞体积的变异程度。正常情况下，红细胞的大小相对均匀，但当RDW-CV偏高时，说明红细胞的大小不一致，存在较大的差异。这种情况可能与多种因素有关，如缺铁性贫血、维生素B12缺乏性贫血、慢性疾病引起的贫血等。红细胞的主要功能是携带氧气到全身各个组织和器官，因此红细胞分布宽度的异常可能会影响身体的氧气供应。', '建议您注意饮食均衡，增加富含铁质和维生素的食物摄入，如红肉、绿叶蔬菜、豆类等。同时，保持良好的生活习惯，避免过度劳累。如果RDW-CV持续偏高或伴有其他不适症状，建议您咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-9d65-9cd0-b947bfd8266f', '平均血红蛋白浓度偏低', '平均血红蛋白浓度偏低', '平均血红蛋白浓度（MeanCorpuscularHemoglobinConcentration,MCHC）是指每个红细胞内血红蛋白的平均浓度。血红蛋白是红细胞中的一种蛋白质，负责携带氧气从肺部输送到全身各个组织和器官。MCHC偏低可能意味着红细胞内的血红蛋白含量不足，这可能是由于缺铁、慢性疾病、营养不良等原因引起的。常见的症状包括疲劳、乏力、面色苍白等。', '建议增加富含铁质的食物摄入，如红肉、猪肝、菠菜等。同时，保持均衡饮食，多吃新鲜蔬菜和水果，补充维生素C有助于铁的吸收。如果症状持续或加重，建议前往医院血液科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-c04c-5e9c-75942dfa69d2', '中性细胞数 偏高', '中性细胞数 偏高', '中性粒细胞是白细胞的一种，主要负责吞噬和消灭细菌、病毒等病原体。中性粒细胞数偏高通常表明体内存在炎症或感染，也可能与某些疾病如骨髓增生性疾病、应激反应、吸烟等有关。中性粒细胞数偏高的具体原因需要结合其他检查结果和临床表现来综合判断。', '建议保持良好的生活习惯，注意饮食均衡，避免过度劳累。如果伴有发热、咳嗽、咽痛等症状，建议及时就医，咨询内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-d3eb-f6f6-74b7d7f97431', '淋巴细胞比率偏低', '淋巴细胞比率偏低', '淋巴细胞是白细胞的一种，主要负责人体的免疫功能，参与体液免疫和细胞免疫。淋巴细胞比率偏低可能意味着免疫系统功能减弱，可能的原因包括病毒感染、某些药物的影响、自身免疫性疾病等。症状可能不明显，但长期的免疫功能低下可能会增加感染的风险。', '建议保持良好的生活习惯，如规律作息、均衡饮食、适量运动，避免过度劳累。如果出现反复感染或其他不适症状，建议及时就医，咨询血液科或免疫科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-935a-da3a-c14f-21ce1d745a4c', '中性粒细胞比率 偏高', '中性粒细胞比率 偏高', '中性粒细胞是一种白细胞，主要负责抵抗细菌和病毒感染。它们在骨髓中生成，通过血液循环到达感染部位，吞噬并消灭病原体。中性粒细胞比率偏高通常意味着身体正在应对某种炎症或感染，如细菌感染、病毒性感冒等。此外，某些应激状态、药物使用、自身免疫性疾病或血液系统疾病也可能导致中性粒细胞比率升高。', '建议保持良好的生活习惯，注意个人卫生，避免接触感染源。如果伴有发热、咳嗽、乏力等症状，建议及时就医，咨询内科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-da2d-1204-8f09-d5dcca96db5f', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b43-da2d-ffca-a407-42950cbcc0f4', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b44-f867-052f-a36f-57c6ca500939', '自定义-1736124518425', '1、收缩压：152，偏高,该指标异常，参考值：90-140', '收缩压指的是心脏收缩时血液对动脉血管壁产生的压力。正常情况下，这个数值应该在90-140mmHg之间。当收缩压达到152mmHg时，就被认为是偏高的状态。血压偏高可能与遗传、饮食习惯（如过量摄入盐分）、精神压力、缺乏运动等因素有关。长期的高血压会对心脏、大脑、肾脏等重要器官造成损害。', '建议您调整生活方式，减少食盐摄入量，增加蔬菜水果的摄入；保持规律的体育锻炼，比如每天至少进行30分钟的中等强度运动，像快步走、慢跑等；控制体重，避免过度肥胖；戒烟限酒；减轻生活和工作的压力。如果您的收缩压持续高于160mmHg或者出现头痛、头晕等症状，则需要到心内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b44-f867-1f0b-a8dc-497110704018', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b44-f867-43a6-5537-f659162de372', '脂蛋白a偏高', '脂蛋白a偏高', '脂蛋白a（Lp(a)）是一种血液中的脂蛋白，主要由肝脏合成。它与低密度脂蛋白（LDL）类似，但多了一个apo(a)蛋白。Lp(a)水平升高与心血管疾病的风险增加有关，包括冠状动脉疾病、心肌梗死和脑卒中。Lp(a)水平受遗传因素影响较大，通常在家族中有高Lp(a)水平的人更容易出现这种情况。Lp(a)水平升高可能没有明显的症状，但长期高水平会增加心血管疾病的风险。', '建议您保持健康的生活方式，包括均衡饮食、适量运动、戒烟限酒。同时，定期监测血压、血糖和血脂水平。如果您的Lp(a)水平持续偏高，并且有其他心血管疾病的风险因素，建议咨询心血管内科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b44-f867-5992-66c5-0592347bb906', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b44-f867-70ce-2145-66658161e59f', '餐后一小时糖偏高', '餐后一小时糖偏高', '餐后一小时血糖是指进食后一小时测量的血糖水平。正常情况下，餐后一小时血糖应在7.8mmol/L以下。餐后一小时血糖偏高可能提示胰岛素分泌不足或胰岛素抵抗，这可能是糖尿病前期的表现。长期高血糖会增加心血管疾病、肾病、视网膜病变等并发症的风险。', '建议您注意饮食控制，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的摄入量。同时，保持适量的运动，如每天散步30分钟。如果餐后一小时血糖持续偏高，建议您咨询内分泌科医生进行进一步评估。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b44-f867-959f-c191-6045fab04b64', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b44-f867-e887-602a-dee48ed2bacd', '乳酸脱氢酶偏高', '乳酸脱氢酶偏高', '乳酸脱氢酶（LDH）是一种存在于人体多种组织和细胞中的酶，主要分布在心肌、肝脏、肾脏、肺、红细胞等部位。它在能量代谢过程中起着重要作用，特别是在无氧条件下将乳酸转化为丙酮酸。当这些组织或细胞受损时，乳酸脱氢酶会释放到血液中，导致血清中的乳酸脱氢酶水平升高。乳酸脱氢酶偏高可能与多种疾病有关，如心肌梗死、肝炎、溶血性贫血、恶性肿瘤等。', '建议您注意休息，避免剧烈运动和过度劳累。保持良好的生活习惯，均衡饮食，多摄入新鲜蔬菜和水果。如果乳酸脱氢酶持续偏高或伴有其他不适症状，建议您及时就医，咨询心血管科或内科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a174b45-2c6c-d05c-5118-d267fa15fccf', '低密度脂蛋白 偏低', '低密度脂蛋白 偏低', '低密度脂蛋白（LDL）是血液中的一种脂蛋白，主要负责将胆固醇从肝脏运输到身体其他部位。正常情况下，适量的低密度脂蛋白对维持细胞膜结构和激素合成等生理功能非常重要。低密度脂蛋白偏低可能与营养不良、甲状腺功能亢进、肝功能异常等因素有关。症状通常不明显，但长期偏低可能影响身体健康。', '建议保持均衡饮食，增加富含健康脂肪的食物，如坚果、鱼类和橄榄油。避免过度节食或营养不均衡。如果伴有其他不适症状，建议咨询内分泌科医生进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17504f-5982-8c8e-80de-774a93c47b93', 'd216e8e7-f358-4b85-a30c-6054343b161e', '胆囊息肉', '胆囊息肉是指在胆囊壁上生长的良性肿瘤。胆囊位于右上腹部，肝脏下方，主要功能是储存和浓缩由肝脏产生的胆汁，以帮助消化脂肪。胆囊息肉多数为胆固醇性息肉，少数可能是炎症性或腺瘤性息肉。大多数胆囊息肉患者没有明显症状，部分患者可能会出现右上腹不适、疼痛等症状。胆囊息肉的病因尚不完全清楚，可能与遗传因素、高脂饮食、肥胖等有关。', '建议保持健康的生活方式，避免高脂肪和高胆固醇的食物摄入，控制体重，定期进行体检。如果出现右上腹部疼痛或其他不适症状，请及时就医，并咨询消化内科或肝胆外科医生的意见。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17504f-8abd-a5fc-9b8e-23ab40725d19', 'adbd2115-8084-4e66-8e79-9ac10a1b0785', '严重快速性心律失常', '严重快速性心律失常是指心脏的节律异常加快，超出正常范围，可能由多种因素引起，包括但不限于心脏疾病、电解质紊乱、药物副作用或身体应激状态。这种状况可能导致心跳过速，患者可能会感到心悸、胸闷、头晕甚至晕厥。', '鉴于严重快速性心律失常的潜在危险性，建议立即就医，由心血管专科医生进行详细评估和治疗。在等待医疗救助时，尝试保持平静，避免剧烈运动或情绪激动。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-1c56-fae7-a7d7b535760c', '血小板偏低', '血小板偏低', '血小板是血液中的重要成分之一，主要负责止血和促进伤口愈合。血小板由骨髓中的巨核细胞产生，正常情况下，血小板的数量在100-300×10^9/L之间。血小板偏低（血小板减少症）可能由多种原因引起，如骨髓功能障碍、自身免疫性疾病、药物反应、感染、营养不良等。常见的症状包括皮肤出现瘀点或瘀斑、鼻衄、牙龈出血、月经过多等。', '建议您注意饮食均衡，增加富含铁、维生素B12和叶酸的食物摄入，避免剧烈运动和外伤。如果血小板持续偏低或有明显出血症状，建议及时就医，咨询血液科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-1ce8-4bba-7c05e7a3cced', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-28db-ef0e-54623ac20dfa', '血小板分布宽度 偏高', '血小板分布宽度 偏高', '血小板分布宽度（PDW）是血液检查中的一个重要指标，用于评估血小板体积的变异程度。正常情况下，血小板的体积相对均匀，但当PDW值偏高时，说明血小板的大小不一，存在较大的变异。血小板的主要功能是在止血和凝血过程中发挥作用，帮助伤口愈合。血小板分布宽度偏高可能与多种因素有关，如骨髓疾病、炎症反应、感染、某些药物的使用等。常见的症状包括出血倾向、瘀斑、鼻衄等。', '建议您注意饮食均衡，避免摄入过多的刺激性食物，保持良好的生活习惯，避免过度劳累。如果出现明显的出血倾向或其他不适症状，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-2f79-9b12-60f9c0668242', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-5fbd-b022-fc964b5fa865', '嗜酸性粒细胞数偏低', '嗜酸性粒细胞数偏低', '嗜酸性粒细胞是一种白细胞，主要在骨髓中生成，然后进入血液循环。它们的主要功能是参与免疫反应，特别是对抗寄生虫感染和调节过敏反应。嗜酸性粒细胞还参与炎症过程，帮助清除体内的异物。嗜酸性粒细胞数偏低可能与某些病毒感染、自身免疫性疾病、某些药物的使用或骨髓功能障碍有关。通常情况下，嗜酸性粒细胞数偏低本身不会引起明显的症状，但可能提示潜在的健康问题。', '建议保持良好的生活习惯，注意饮食均衡，避免接触已知的过敏原。如果近期有服用药物，请咨询医生是否需要调整用药。如果出现其他不适症状，如持续发热、疲劳等，建议及时就医，可前往血液科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-657a-16a5-bff37e9351a2', '窦性心动过速', '窦性心动过速', '窦性心动过速是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的心跳频率超过正常范围，通常成人静息状态下心率超过100次/分钟。窦房结负责调节心脏的节律和速率，当其受到某些刺激时，可能会导致心跳加速。常见原因包括运动、情绪激动、发热、贫血、甲状腺功能亢进等。症状可能包括心悸、胸闷、气短等。', '建议保持良好的生活习惯，避免过度劳累和精神紧张，适量运动，保证充足的睡眠。如果出现持续的心悸、胸闷等症状，建议及时就医，可前往心血管内科进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-6a23-b9a5-fcc177f3e9ba', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-b89d-b771-2e189caccc0c', '大型血小板比率偏高', '大型血小板比率偏高', '大型血小板比率（P-LCR）是指血液中大型血小板占总血小板的比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。当血管受损时，血小板会迅速聚集在损伤部位，形成血栓，防止出血。大型血小板通常比正常血小板具有更强的止血能力。大型血小板比率偏高可能与骨髓生成血小板的功能增强有关，也可能是某些疾病或状况的表现，如炎症、感染、贫血、脾功能减退等。', '建议保持良好的生活习惯，避免过度劳累和压力，保持充足的睡眠。如果伴有其他不适症状，如出血倾向、皮肤瘀斑等，建议及时就医，咨询血液科医生进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-c12c-0d60-71fce8c5aa0a', '糖链抗原72-4偏高', '糖链抗原72-4偏高', '糖链抗原72-4（CA72-4）是一种肿瘤标志物，主要存在于胃肠道、卵巢和乳腺等部位的细胞表面。正常情况下，血液中的CA72-4水平较低。当某些恶性肿瘤如胃癌、卵巢癌、乳腺癌等发生时，CA72-4水平可能会升高。此外，一些良性疾病如炎症、自身免疫性疾病等也可能导致CA72-4轻度升高。因此，CA72-4偏高并不一定意味着患有癌症，但需要进一步检查以排除潜在的健康问题。', '建议您保持良好的生活习惯，避免吸烟和饮酒，注意饮食均衡，多吃蔬菜水果，减少高脂肪和高糖食物的摄入。同时，建议您在3个月内到医院进行进一步检查，尤其是胃镜、腹部超声等检查，以排除潜在的恶性肿瘤。如有不适，请及时就医，建议就诊于消化内科或肿瘤科。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175051-d3e8-d8e2-aa2e-a417af23f62f', '嗜酸性粒细胞比率偏低', '嗜酸性粒细胞比率偏低', '嗜酸性粒细胞是一种白细胞，主要在骨髓中生成，然后进入血液循环。它们的主要功能是参与免疫反应，特别是对抗寄生虫感染和调节过敏反应。嗜酸性粒细胞还参与炎症过程，帮助清除体内的异物。嗜酸性粒细胞比率偏低可能与某些疾病或状况有关，如长期使用皮质类固醇药物、某些自身免疫性疾病、严重感染等。症状通常不明显，但可能表现为疲劳、免疫力下降等。', '建议保持良好的生活习惯，注意饮食均衡，避免过度劳累。如果近期有使用皮质类固醇药物或其他药物，请咨询医生是否需要调整剂量。如果出现持续的疲劳、免疫力下降等症状，建议前往医院就诊，咨询血液科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175053-7b39-1b95-0f8a-85e14694193d', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175053-7b39-5ffa-ee6a-ad977429073d', '1.两肺小结节，建议定期复查。', '1.两肺小结节，建议定期复查。', '两肺小结节指的是在胸部X光或CT扫描中发现的直径小于3厘米的圆形或椭圆形阴影。肺部是人体进行气体交换的重要器官，位于胸腔内，左右各一。它负责将氧气输送到血液中，并排出二氧化碳。肺小结节的病因可能包括感染、良性肿瘤或恶性肿瘤等。症状通常不明显，多数是在体检时偶然发现。', '保持健康的生活方式，如戒烟限酒，避免吸入有害物质。如果出现持续咳嗽、咳血、胸痛等症状，建议到呼吸科进一步检查。但请注意，这里仅提供体检场景下的建议，具体诊疗请遵循临床医生指导。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175053-7b39-aff8-85aa-2371a870b27b', '3.右侧第7肋骨陈旧性骨折。', '3.右侧第7肋骨陈旧性骨折。', '肋骨是胸部的重要组成部分，位于胸廓的侧面。它们的主要功能是保护心脏和肺部等重要器官，并参与呼吸运动。当发生骨折时，通常是因为受到了直接的外力冲击。陈旧性骨折指的是骨折已经愈合或者正在愈合过程中，此时疼痛感可能减轻或消失，但可能会留下局部的畸形或者活动受限。对于右侧第7肋骨陈旧性骨折，它位于右侧胸廓的中下部。', '在生活中要注意避免再次受到撞击或伤害到该部位。如果出现持续性的疼痛、呼吸困难或者其他不适症状加重的情况，需要考虑到骨科进行进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175053-7b39-b08c-ec94-4a947a66aa9d', '胆囊结石及胆囊息肉', '胆囊结石及胆囊息肉', '胆囊是位于右上腹部肝脏下方的小器官，主要功能是储存和浓缩由肝脏分泌的胆汁，并在进食时将胆汁释放到小肠中帮助消化脂肪。胆囊结石是在胆囊内形成的固体结构，通常由胆固醇、胆色素等组成。胆囊息肉则是胆囊壁向腔内突出的肿物，多数为良性。胆囊结石可能没有明显症状，但有时会引起右上腹疼痛、恶心、呕吐等症状；胆囊息肉一般无症状，但如果息肉较大或伴有炎症时可能出现类似症状。', '建议保持健康的饮食习惯，避免高脂、高胆固醇食物，多吃蔬菜水果，适量运动。如果出现剧烈腹痛、黄疸等症状应立即就医，推荐去肝胆外科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175053-7b39-da03-5a1a-edd8e235f00a', '2.主动脉钙化。', '2.主动脉钙化。', '主动脉是人体内最大的动脉，负责将心脏泵出的富含氧气的血液输送到全身各个部位。它位于胸腔和腹腔内，沿着脊柱前方延伸。主动脉钙化是指主动脉壁上出现钙盐沉积的现象，这通常与年龄增长、高血压、高血脂等因素有关。随着钙化的加重，可能会导致血管硬化，影响血流，严重时甚至可能引发心血管疾病。', '在日常生活中，建议您保持健康的饮食习惯，减少高脂肪、高胆固醇食物的摄入，多吃蔬菜水果，适量运动，控制体重，戒烟限酒。如果您的血压或血脂偏高，应积极控制，必要时前往心内科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175053-7b39-e507-e1af-62e9411ac10d', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175053-7b39-f584-539d-511e96997c2e', '总胆固醇偏高', '总胆固醇偏高', '总胆固醇是指血液中所有脂蛋白所含胆固醇的总和。胆固醇是人体必需的一种脂质，主要由肝脏合成，也来源于食物。它在体内参与细胞膜的构成、激素的合成以及胆汁酸的生成。总胆固醇偏高可能与饮食不当、缺乏运动、遗传因素、肥胖、糖尿病、高血压等有关。长期总胆固醇偏高会增加心血管疾病的风险，如冠心病、脑卒中等。', '建议调整饮食结构，减少饱和脂肪和胆固醇的摄入，多吃蔬菜、水果和全谷物。保持适量的体育锻炼，每周至少150分钟的中等强度有氧运动。控制体重，避免过度饮酒。如果生活方式调整后仍无法降低总胆固醇水平，建议咨询内分泌科或心血管科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-1168-ff19-97d5b0323ea1', '尿酸偏高', '尿酸偏高', '尿酸是人体嘌呤代谢的最终产物，主要通过肾脏排出体外。当体内尿酸生成过多或排泄减少时，会导致血液中的尿酸水平升高，称为高尿酸血症。长期高尿酸血症可引起痛风、尿酸性肾石症等疾病。常见原因包括饮食中嘌呤含量过高、肾脏功能不全、遗传因素等。症状可能包括关节疼痛、红肿、发热等。', '建议调整饮食，减少高嘌呤食物的摄入，如动物内脏、海鲜、肉类等。多喝水，保持每日尿量在2000毫升以上。避免饮酒和高糖饮料。适当运动，控制体重。如果症状持续或加重，建议前往内分泌科进一步检查。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-618b-0c07-800510b26ac6', '红细胞压积偏高', '红细胞压积偏高', '红细胞压积（Hematocrit,HCT）是指一定体积全血中红细胞所占的百分比。正常情况下，男性红细胞压积的参考范围为40%-50%，女性为37%-47%。红细胞压积偏高可能与多种因素有关，如脱水、高原反应、慢性低氧状态、肺部疾病、心脏疾病、某些血液疾病（如真性红细胞增多症）等。红细胞的主要功能是携带氧气和二氧化碳，通过血液循环输送到全身各个组织和器官。红细胞压积偏高可能导致血液黏稠度增加，影响血液循环，进而引起头晕、乏力、心悸等症状。', '建议您保持充足的水分摄入，避免长时间处于缺水状态。同时，注意休息，避免剧烈运动和过度劳累。如果伴有其他不适症状，如头晕、乏力、心悸等，建议及时就医，可前往内科或血液科进行进一步检查和诊断。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-6e34-33bc-4a668816c59b', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-7b15-bacb-182f4e82078a', '肌酐偏高', '肌酐偏高', '肌酐是肌肉代谢的产物，主要通过肾脏排出体外。肌酐水平升高通常提示肾功能可能存在问题。肾脏位于腰部脊柱两侧，主要负责过滤血液中的废物和多余水分，形成尿液排出体外。肌酐偏高的原因可能包括肾小球滤过率下降、脱水、高蛋白饮食、剧烈运动等。症状可能不明显，但长期肾功能不全可能导致疲劳、水肿、高血压等症状。', '建议您注意饮食，减少高蛋白食物的摄入，多喝水，避免剧烈运动。如果肌酐持续偏高或伴有其他不适症状，建议您前往医院肾内科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-84e0-013c-0bf60126e31a', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-8f1b-3578-540ef8d4fa57', '窦性心动过缓', '窦性心动过缓', '窦性心动过缓是指心脏的窦房结（位于右心房上部，是心脏的自然起搏器）发出的电信号频率低于正常范围，导致心跳速率减慢。正常成年人的心率通常在60-100次/分钟，而窦性心动过缓的心率通常低于60次/分钟。窦性心动过缓可以由多种原因引起，包括生理因素（如运动员）、药物影响、甲状腺功能减退、电解质紊乱等。症状可能包括疲劳、头晕、胸闷、晕厥等，但有些人可能没有任何症状。', '建议保持健康的生活方式，避免过度劳累和精神压力。如果出现明显不适，如频繁头晕、胸闷或晕厥等症状，应及时就医，并咨询心血管内科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-bc92-1876-fd27df790a8c', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体偏高', '乙型肝炎病毒核心抗体（HBcAb）是乙型肝炎病毒感染的一个重要标志物。乙型肝炎病毒主要感染肝脏，肝脏位于右上腹部，主要功能包括解毒、代谢、储存营养物质等。乙型肝炎病毒核心抗体偏高可能表明您曾经或正在感染乙型肝炎病毒。这种抗体通常在急性感染后出现，并可持续存在多年。如果核心抗体呈阳性，但表面抗原（HBsAg）阴性，可能表示既往感染已恢复；如果核心抗体和表面抗原均为阳性，则可能表示现症感染。', '建议您注意个人卫生，避免饮酒和过度劳累，保持良好的生活习惯。如果您的核心抗体持续偏高，建议您咨询肝病专科医生进行进一步评估和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-d4c4-62bb-110ee73ffecf', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体偏高', '乙型肝炎病毒表面抗体（HBsAb）是人体对乙型肝炎病毒（HBV）表面抗原（HBsAg）产生的免疫反应产物。这种抗体的存在通常表明人体已经对乙型肝炎病毒产生了免疫力，可能是由于接种过乙型肝炎疫苗或曾经感染过乙型肝炎病毒但已康复。乙型肝炎病毒主要通过血液、性接触和母婴传播。肝脏是人体重要的代谢和解毒器官，位于右上腹部，主要功能包括合成蛋白质、储存糖原、分解毒素等。乙型肝炎病毒感染可能导致肝炎、肝硬化甚至肝癌。', '乙型肝炎病毒表面抗体偏高通常是好的迹象，表明您对乙型肝炎具有免疫力。建议继续保持健康的生活方式，避免饮酒和吸烟，定期进行肝功能检查。如果您不确定自己是否接种过乙型肝炎疫苗或有其他相关疑问，建议咨询专业医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-dc43-68bf-e57cd703babf', '胃蛋白酶原Ⅰ偏高', '胃蛋白酶原Ⅰ偏高', '胃蛋白酶原Ⅰ是由胃黏膜主细胞分泌的一种未激活的酶原，主要功能是在胃酸的作用下转化为胃蛋白酶，帮助消化蛋白质。胃蛋白酶原Ⅰ的水平可以反映胃黏膜的状态。胃蛋白酶原Ⅰ偏高可能与胃黏膜的炎症、增生或某些胃部疾病有关，如慢性萎缩性胃炎、胃溃疡、胃癌等。此外，长期使用某些药物（如质子泵抑制剂）也可能导致胃蛋白酶原I升高。症状可能包括上腹部不适、疼痛、恶心、呕吐、食欲不振等，但并非所有患者都会有明显症状。', '建议您注意饮食习惯，避免过度饮酒和吸烟，减少辛辣、油腻食物的摄入，保持规律的作息时间。如果伴有明显的胃部不适或其他症状，建议您前往消化内科进行进一步检查，以明确病因。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-dce6-8c93-416b229dc224', '自定义-1736209440355', '、舒张压：95，偏高,该指标异常，参考值：60-90 2、BMI：27.4，偏高,该指标异常，参考值：18-24 3、收缩压：162，偏高,该指标异常，参考值：90-140', '高血压指的是血液在血管中流动时对血管壁造成的压力持续高于正常值。这里提到的收缩压和舒张压分别代表心脏收缩和舒张时的压力。正常情况下，收缩压应在90-140mmHg之间，而舒张压应在60-90mmHg之间。BMI（身体质量指数）是衡量人体肥胖程度的重要指标，计算方式为体重（千克）除以身高（米）的平方。通常认为BMI在18-24之间为正常范围。当BMI超过24时，则被认为是超重或肥胖。', '建议您调整生活方式，包括增加体育活动、减少盐分摄入、控制体重等。如果您的血压持续升高至收缩压≥180mmHg或者舒张压≥110mmHg，或者出现头痛、视力模糊等症状，请及时前往心血管内科就诊。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1596-e08a-c8f3-5fdf66d2d622', '1.右肺上叶尖段陈旧性病灶。', '1.右肺上叶尖段陈旧性病灶。', '右肺上叶尖段指的是右肺的上部区域，是人体呼吸系统的一部分。肺的主要功能是进行气体交换，吸入氧气并排出二氧化碳。陈旧性病灶通常是指曾经发生过炎症、感染或损伤后留下的痕迹，这些痕迹在影像学检查中表现为密度增高的阴影。这种病灶一般不会引起症状，也不具有传染性。', '保持良好的生活习惯，如戒烟限酒，避免接触有害气体和粉尘。如果出现咳嗽、咳痰、胸痛等症状时，建议到呼吸内科就诊。但根据目前的情况，无需特别担心，主要是注意观察身体变化。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1597-6cf1-b074-7282182bd8ec', '2.左肺上叶下舌段少许炎症。', '2.左肺上叶下舌段少许炎症。', '左肺上叶下舌段是位于人体胸腔左侧的一个区域，属于呼吸系统的一部分。肺的主要功能是进行气体交换，将氧气输送到血液中，并排出二氧化碳。炎症通常是由细菌、病毒或其他微生物感染引起的。症状可能包括咳嗽、咳痰、发热、胸痛等。', '建议保持良好的生活习惯，如戒烟限酒，避免吸入有害物质。如果出现持续的咳嗽、发热等症状，应考虑前往呼吸科进一步检查。同时注意休息和营养均衡，增强身体免疫力。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1597-8442-471e-b153af5b9faa', '左肾囊肿并囊壁钙化', '左肾囊肿并囊壁钙化', '左肾指的是位于人体左侧腰部的肾脏，是人体重要的排泄器官之一，主要负责过滤血液中的废物和多余水分，形成尿液。肾囊肿是一种在肾脏内部或表面形成的充满液体的囊袋。当囊肿壁出现钙化时，意味着囊肿壁上沉积了钙盐，这可能是由于长期存在的囊肿导致的局部组织变化。通常情况下，小的囊肿可能不会引起任何症状，但如果囊肿较大或者数量较多，则可能会对肾脏功能产生影响，并引发腰痛、血尿等症状。', '在生活中应注意保持良好的生活习惯，避免剧烈运动以防囊肿破裂出血。如果出现持续性腰痛、血尿等不适症状，建议前往泌尿外科进行进一步咨询。但请注意，这里仅提供体检场景下的建议，不涉及临床诊断与治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175055-1597-dfc0-37e1-ec61b402f22d', '脂肪肝', '脂肪肝', '脂肪肝是指肝脏内脂肪含量过多的一种病理状态。正常情况下，肝脏中的脂肪含量不超过肝脏重量的5%。当脂肪含量超过5%时，即可诊断为脂肪肝。脂肪肝可分为酒精性和非酒精性两大类。非酒精性脂肪肝主要与肥胖、高脂血症、糖尿病等代谢综合征有关。脂肪肝早期通常没有明显症状，但随着病情进展，可能会出现右上腹不适、乏力等症状。如果不加以控制，脂肪肝可能进一步发展为肝炎、肝硬化甚至肝癌。', '建议改善生活方式，包括合理饮食、增加运动量、控制体重、避免饮酒。建议减少高糖、高脂肪食物的摄入，多吃蔬菜和水果。如果存在肥胖或代谢综合征，建议咨询内分泌科医生进行进一步评估和管理。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17505a-8b19-0a68-1685-194d0e485deb', '血小板压积偏高', '血小板压积偏高', '血小板压积（PCT）是指血液中血小板所占的体积比例。血小板是血液中的无核细胞碎片，主要功能是在止血和凝血过程中发挥作用。血小板压积偏高可能与多种因素有关，如骨髓增生性疾病、炎症反应、感染、缺铁性贫血等。症状通常不明显，但长期血小板压积偏高可能会增加血栓形成的风险。', '建议保持良好的生活习惯，避免过度劳累，多饮水，保持饮食均衡，减少高脂肪和高糖食物的摄入。如果血小板压积持续偏高或伴有其他不适症状，建议前往医院血液科进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17505a-8b19-9ef3-e147-640d291ce8b9', '自定义-1736209841969', '3、舒张压：53，偏低,该指标异常，参考值：60-90', '舒张压指的是心脏在舒张期时血液对动脉血管壁的压力。它是衡量心血管系统健康的一个重要指标。正常成年人的舒张压范围是60-90毫米汞柱。当舒张压低于60毫米汞柱时，就被认为是偏低了。这可能会影响身体各器官的供血情况，特别是大脑、肾脏等重要器官，因为这些器官需要持续稳定的血液供应来维持其功能。', '建议您首先调整生活方式，比如适当增加盐分摄入（但不要过量），多喝水，保持规律作息，避免长时间站立或突然站起。如果经常感到头晕、乏力等症状，并且血压持续偏低，建议到心内科进行进一步咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a17505a-8b1a-b681-96b2-2b7fe94db073', '甘油三脂偏高', '甘油三脂偏高', '甘油三酯是血液中的一种脂肪物质，主要由肝脏合成或从食物中摄取。正常情况下，甘油三酯在血液中的浓度较低，但当其水平升高时，称为高甘油三酯血症。高甘油三酯血症可能与不良的生活习惯、肥胖、糖尿病、高血压、饮酒过量、某些药物的使用以及遗传因素有关。长期高甘油三酯水平会增加心血管疾病的风险，如冠心病、心肌梗死和脑卒中等。', '建议改善生活方式，包括均衡饮食、减少高糖和高脂肪食物的摄入、增加蔬菜和水果的摄入量、适量运动、控制体重、戒烟限酒。如果通过生活方式调整后甘油三酯水平仍无法降至正常范围，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175062-3e7b-2c7e-fc0f-85aabd5afd0f', '总胆红素 偏高', '总胆红素 偏高', '总胆红素是血液中的一种黄色物质，主要由衰老的红细胞分解产生。正常情况下，肝脏会将这些胆红素转化为可溶于水的形式，并通过胆汁排出体外。总胆红素偏高可能表明肝脏功能受损或胆道阻塞，导致胆红素无法正常代谢和排出。常见原因包括肝炎、肝硬化、胆管结石等。症状可能包括黄疸（皮肤和眼睛发黄）、尿色深、大便颜色变浅等。', '建议您注意饮食健康，避免摄入过多油腻食物和酒精，保持良好的生活习惯。如果总胆红素持续偏高或伴有其他不适症状，建议及时就医，咨询肝胆科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175062-3e7b-8f9c-a171-edfa81a8e95f', '直接胆红素偏高', '直接胆红素偏高', '直接胆红素（也称为结合胆红素）是血液中的一种代谢产物，主要由肝脏处理后通过胆汁排出体外。正常情况下，直接胆红素的水平较低。当直接胆红素水平升高时，可能表明肝脏功能受损或胆道阻塞。肝脏位于右上腹部，主要功能包括解毒、合成蛋白质、储存糖原和脂肪等。直接胆红素偏高的常见原因包括肝炎、肝硬化、胆管结石、胆管肿瘤等。', '建议您注意饮食健康，避免高脂、高糖食物，减少酒精摄入，保持适量运动。如果直接胆红素持续偏高或伴有其他不适症状（如黄疸、腹痛、乏力等），建议及时就医，咨询肝胆外科或消化内科医生进行进一步检查和治疗。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175063-d3f3-01c4-4fe5-43572334be7d', '肢体导联低电压', '肢体导联低电压', '肢体导联低电压是指在心电图检查中，肢体导联（如I、II、III、aVL、aVR、aVF）的QRS波群振幅较低，通常定义为肢导联QRS波群振幅小于0.5mV。这种情况可能与心脏本身的问题有关，也可能受到其他因素的影响。心脏是人体的重要器官，位于胸腔中部偏左，主要功能是通过收缩和舒张将血液泵送到全身各个部位，维持血液循环。肢体导联低电压的原因可能包括:心脏肥大、心包积液、肺气肿、肥胖、胸腔积液等。此外，某些药物或电解质紊乱也可能导致肢体导联低电压。症状方面，肢体导联低电压本身通常不会引起明显的症状，但如果伴随其他心脏问题，可能会出现心悸、胸闷、呼吸困难等症状。', '建议您保持健康的生活方式，避免过度劳累，保持适当的体重，戒烟限酒，保持良好的心态。如果伴有其他不适症状，如心悸、胸闷、呼吸困难等，建议及时就医，可前往心血管内科进行进一步检查和咨询。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175063-d3f3-4f6b-640e-d6c6adc5c0cc', '葡萄糖偏高', '葡萄糖偏高', '葡萄糖是人体主要的能量来源，主要通过食物中的碳水化合物分解而来。正常情况下，胰岛素帮助葡萄糖进入细胞内被利用。当血液中的葡萄糖水平超过正常范围时，称为血糖偏高或高血糖。常见原因包括饮食不当、缺乏运动、胰岛素分泌不足或胰岛素抵抗等。长期高血糖可能导致糖尿病及其并发症，如心血管疾病、肾病、视网膜病变等。', '建议调整饮食结构，减少高糖、高脂肪食物的摄入，增加蔬菜和全谷物的比例。保持规律的运动，每周至少150分钟的中等强度有氧运动。避免长时间久坐，保持健康的生活方式。如果持续偏高，建议咨询内分泌科医生。');
INSERT INTO `Summary` (`summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES ('3a175063-d3f3-b189-acec-21c9a1b9b227', 'BMI偏高', 'BMI偏高', 'BMI（身体质量指数）是通过体重（千克）除以身高（米）的平方得出的一个数值，用于评估一个人的体重是否在健康范围内。BMI偏高意味着体重超过了与身高相匹配的健康范围。长期BMI偏高会增加心血管疾病、糖尿病、高血压、脂肪肝等慢性疾病的风险。BMI偏高的原因可能包括饮食不均衡、缺乏运动、遗传因素、压力过大等。', '建议您调整生活方式，保持健康的饮食习惯，减少高热量、高脂肪、高糖的食物摄入，增加蔬菜、水果和全谷物的比例。同时，建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。保持规律的作息，避免熬夜和过度压力。如果通过生活方式调整后，BMI仍然偏高，建议咨询营养师或内分泌科医生。');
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
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a168268-fcd6-b0a2-dfea-cda78e1a32a9', '3a1677e8-d263-2095-d791-a1bb4e86fd2f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a168268-fcd6-c641-e81a-4240c3fb284d', '3a1677e8-d25b-9fa4-4f0a-1739f421ed6a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a168268-fcd6-f9c4-fd98-e0e68ee0d0d6', '3a1677e8-d263-2095-d791-a1bb4e86fd2f');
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
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-7628-0198-7dd9-1680db973c43', '3a1736a8-c1db-f947-d397-76f4779a5742');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-7628-4375-8aeb-ed3d0b10ee29', '3a1736a8-c1db-f947-d397-76f4779a5742');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-7629-2647-149d-5ee32923c834', '3a1736a8-c1dc-53dc-93b9-854d21bfb2f0');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-7629-faca-835f-0480ecb65e99', '3a1736a8-c1de-b1ea-9a07-0059dc021216');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-1b15-c749-f340871c428f', '3a173696-f448-747a-30e5-f6159bf59c40');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-2c46-fcfb-6316c6e54a63', '3a173696-f448-747a-30e5-f6159bf59c40');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-4c01-fa77-7911ac02534c', '3a173696-f441-ab1e-9ccc-97bb8fc99b3b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-5f4e-839f-ea3e779b8e42', '3a173696-f443-4a95-bd6e-2d6d38e990c7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-7639-de6d-6bf50e6a86b6', '3a173696-f448-747a-30e5-f6159bf59c40');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-7f0e-d796-22a3e62c693b', '3a173696-f44a-0ba8-f045-c19fa63aa870');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-d243-ce8c-a67fdb61c28e', '3a173696-f43f-596d-36fc-770ce62886c7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbd-ef61-ed51-250d-2f5235382e4a', '3a173696-f448-747a-30e5-f6159bf59c40');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbe-2df1-2f7c-2815-9b4dfae9c0a5', '3a172c7e-733e-d7a8-0c3d-b380b76278d9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bbe-2df1-bee3-0104-3264609e498e', '3a172c7e-734c-b385-500f-843626762bad');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bce-1699-ede1-86ae-27600cab2ecb', '3a172cbe-7fdc-98b5-d269-f65e756f9bd7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a191-0646-d1be-a14464a0d6c0', '3a172762-67fd-1cf9-00b8-82a490be6dd2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a191-7f3b-61ea-f68f77dc627b', '3a172762-67fc-4985-6754-be745c09e9b8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a191-b13d-8149-27127dfd1e0c', '3a172762-6800-e827-c421-c8ccf9d76fcd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a191-cbc4-82c0-5c46464a56c3', '3a172762-67ff-eb5e-d40a-02a43a919078');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a192-79a8-eeec-5f476117528f', '3a172762-67fa-1202-dd70-658e5eac0d4a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a192-94e3-0b60-2c20f7c61b68', '3a172762-67fa-1202-dd70-658e5eac0d4a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a192-d6f0-e2d2-930863d347a7', '3a172762-6800-e827-c421-c8ccf9d76fcd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-a192-eed3-60f3-4fccf23a1f1a', '3a172762-67fa-1202-dd70-658e5eac0d4a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-ddbe-1610-53c0-d650a03dd735', '3a172c51-18a1-0668-acc3-5dbc22044aa4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-ddbe-1da6-56de-46b331e54e56', '3a172c51-18a6-7850-76ab-0b72f1e2d076');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-ddbe-65b4-01c9-6a148150d411', '3a172c51-18a6-7850-76ab-0b72f1e2d076');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173bdf-ddbe-8f33-14b2-b1d13725af8f', '3a172c51-18a1-0668-acc3-5dbc22044aa4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-04da-375d-4056-026be9a1dc85', '3a17370f-5c71-d700-b7db-df7bedc2a46f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-04da-6949-77c6-434e90c664f0', '3a17370f-5c71-d700-b7db-df7bedc2a46f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-04da-aaeb-b7cf-b30de4bc2563', '3a17370f-5c71-d700-b7db-df7bedc2a46f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-04da-f452-02cd-3e7b46a3f8c9', '3a17370f-5c71-d700-b7db-df7bedc2a46f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-3fed-3342-13b3-23c2b1bc3279', '3a1736e4-57cb-6fd6-cc5d-f6c4006bd114');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-3fed-f50e-bf43-dedc3d7db300', '3a1736e4-57cb-6fd6-cc5d-f6c4006bd114');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-76e1-086c-fbde-1275273aad33', '3a172c5b-24a6-bc35-432f-5929b9c18afb');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-76e1-70f8-d6cf-4a3f539736c5', '3a172c5b-24a6-bc35-432f-5929b9c18afb');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-d5fd-11fe-9ef3-2ed718861c6e', '3a172c39-ed63-8413-c760-c07678d1da14');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-d5fe-128f-6cfc-0e3b221d045c', '3a172c39-ed5f-4e59-f4c4-1ced7b1d4f16');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be0-d5fe-b47e-b8ae-3ef7a540d0d8', '3a172c39-ed63-8413-c760-c07678d1da14');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be5-4857-3407-be5a-753f90902693', '3a17271c-7bda-c8ba-5ad5-10d378f375fc');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be6-225a-0cf7-ca4a-9aa4a34ae782', '3a17271c-7bde-853e-0abc-8f37afd4d8b5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be6-225a-2029-ccd0-e719be7c516d', '3a17271c-7bdd-bc6c-99a6-59b2b0348b16');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be6-225a-2f68-6fc7-7dab92889e41', '3a17271c-7bdd-bc6c-99a6-59b2b0348b16');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be6-225a-4e02-ad6f-0054e687d8a6', '3a17271c-7bd8-f841-a901-052bf556d787');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be6-225a-5d8c-516d-0693ae40e391', '3a17271c-7bda-c8ba-5ad5-10d378f375fc');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173be6-225a-b659-d918-c4a80e56a607', '3a17271c-7be0-9604-bd99-4af47cc965ed');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-24d0-47a5-da6d570bff09', '3a17273b-4345-31a3-b495-1912904601ac');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-29f7-7216-229651d11d29', '3a17273b-4340-b379-53ef-0b4570dbf44d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-2bcd-b63e-e69e3fc25a76', '3a17273b-433b-9a3c-bd64-36deb85d8d3f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-7afe-2d20-0e9e6eebd0c5', '3a17273b-4345-31a3-b495-1912904601ac');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-7e93-ab0d-16e790ea7904', '3a17273b-433a-1544-a21f-a84224911600');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-897f-131b-124e2924e12c', '3a17273b-4343-1530-df0a-30d9d7f6882e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-b496-2975-be547a539ee1', '3a17273b-433a-1544-a21f-a84224911600');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-c892-9fa1-ef951e0f6eb4', '3a17273b-4345-31a3-b495-1912904601ac');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c35-6c40-e011-d464-5fed76ad3d86', '3a17273b-4345-31a3-b495-1912904601ac');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c36-70f0-7b59-177e-3321515dd673', '3a172cb8-6fbe-e6fc-e404-7bde8974c908');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c36-70f1-050a-f8f4-80aa8a7c2b3d', '3a172cb8-6fba-9486-065a-001f7d14d89c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c36-70f1-4568-bfe5-acad34753bb2', '3a172cb8-6fba-9486-065a-001f7d14d89c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c36-70f1-554d-18b3-9beb6afbdc47', '3a172cb8-6fba-9486-065a-001f7d14d89c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c36-70f1-7f9a-1ea9-a3347e24dde7', '3a172cb8-6fba-9486-065a-001f7d14d89c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c37-9e27-ca18-3738-6252d180db1b', '3a15a640-d174-3c26-4fc9-ae8fbdcca537');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c37-b84b-53fd-acb8-80caf5d4eaa7', '3a15a645-24a3-d29c-6c3b-cd2f14a775f6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c37-cbf2-a270-206f-998711d2299e', '3a15a643-aaae-d5be-d599-dc2a8a36721d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c38-057d-212e-decc-b7b5ce17c874', '3a15ecfb-ac42-29e5-afcc-bab9d1d4cc3a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-2f9d-8dad-0c77-1e516c44c743', '3a15f20d-c212-d073-feb1-93ee195c8bd7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-2f9d-dd08-d2df-d698d56bd772', '3a15f20d-c212-d073-feb1-93ee195c8bd7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-8f53-2f5c-7f1f-e85fab3c2877', '3a15ecfb-ac46-298b-fabe-7b6cab2bc221');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-8f53-3caa-794b-c886b906e02d', '3a15ecfb-ac42-29e5-afcc-bab9d1d4cc3a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-8f53-488f-4904-e61d45865103', '3a15ecfb-ac46-298b-fabe-7b6cab2bc221');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-8f53-8079-1969-92a64c9f87f7', '3a15ecfb-ac3d-ec63-b47e-e827fa060d13');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-8f53-b6dd-0691-5c6ad6c44a5f', '3a15ecfb-ac5a-d8c1-85d5-2f66b150033f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-8f53-c6cb-dd62-8eb6e1000433', '3a15ecfb-ac3d-ec63-b47e-e827fa060d13');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-c117-585d-3c7f-6bca2f13e0f4', '3a15e7cd-43c9-9b6a-d45d-8764b023b7d6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-c117-7d0a-6c73-04ab443f6d80', '3a15e7cd-43bd-3e96-d201-75d7b7c8f70d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c39-c117-9f51-ab39-1c22a7c5c927', '3a15e7cd-43bd-3e96-d201-75d7b7c8f70d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-349c-3d64-ac399fd3a16a', '3a15e2ab-e0a0-c0ac-c4d3-e6ee06f8b9e4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-34b5-7b47-d32051a8d951', '3a15e2ab-e09c-1072-5139-274c422dd663');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-52b5-04a1-db1dc8894bad', '3a15e2f2-7037-3b80-66ee-4df76ce7164a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-69a4-63db-75ab30cf2f74', '3a15e2ab-e08d-b596-8065-94af9667d35e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-8598-01d8-d3612bab3ab7', '3a15e2ab-e0a0-c0ac-c4d3-e6ee06f8b9e4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-b2cb-a8a2-e43905787ef4', '3a15e2f2-7037-3b80-66ee-4df76ce7164a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-e28b-d1af-57e5ef6dfc2f', '3a15e2ab-e099-19a8-af6d-32709185b909');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-eb37-ea46-f51514de9ecb', '3a15e2ab-e08d-b596-8065-94af9667d35e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3a-2b54-ecd0-f59c-b10d9a68a39d', '3a15e2f2-7037-3b80-66ee-4df76ce7164a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3d-5c42-5068-4b59-e5f10644f52d', '3a172720-b7ce-34e3-f458-ac91062dfbd6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3d-fb7c-7c05-fe5f-b034884dfd77', '3a172c92-9b7b-dd67-0181-12e9e7cfe1f4');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3d-fb7d-2eef-e9b0-e5034bf233b7', '3a172c92-9b79-aee5-c9bd-ec1a95c1ca10');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3d-fb7d-5dce-2702-3289e1719c0b', '3a172c92-9b79-aee5-c9bd-ec1a95c1ca10');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3d-fb7d-b5d6-8ec3-aa1770ca3402', '3a172c92-9b7a-9e55-2b1e-9729eaaacf56');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3d-fb7d-c529-5d05-7057f098d300', '3a172c92-9b7a-9e55-2b1e-9729eaaacf56');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3d-fb7d-fe23-6555-18c2e1bff7d7', '3a172c92-9b79-aee5-c9bd-ec1a95c1ca10');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-4596-24c8-89dd280caceb', '3a172c46-7aa1-a0f4-3189-0e04d9ce71b2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-8e54-3c3f-41c2a4544786', '3a172c46-7aa3-17b7-0d49-26417042c514');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-94fa-f96e-3d78c5c0204f', '3a172c46-7a9f-7901-cb8a-0709f4b10bd8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-a6c9-faad-24905fbde115', '3a172c46-7aa3-17b7-0d49-26417042c514');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-b3c4-d4d1-558240c74e0d', '3a172c46-7a9d-0924-0790-b6eb7bbc9b3f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-b6c2-ad71-fc85c7b8bd81', '3a172c46-7aa1-a0f4-3189-0e04d9ce71b2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-c404-cefd-a9d0bbbe781e', '3a172c46-7aa3-17b7-0d49-26417042c514');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-5b1e-fad6-0041-b9fe77827b3e', '3a172c46-7aa1-a0f4-3189-0e04d9ce71b2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-1256-ed68-91db3c81ed50', '3a172720-b7d3-2775-d628-c10f212b4593');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-4d3c-74e4-df5f5b633389', '3a172720-b7cc-3873-7e65-ce4b302e48df');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-8684-6dbd-c3f9a5b9cd67', '3a172720-b7ce-34e3-f458-ac91062dfbd6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-aeaf-2fcd-6394af3ba344', '3a172720-b7d2-1a80-937d-20ab5864d306');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-aeb2-b4b8-cb38c5a93f9e', '3a172720-b7ce-34e3-f458-ac91062dfbd6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-b23d-bbe1-8881aade01ad', '3a172720-b7cb-2cbb-06de-0c422a518c55');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-c0b2-6d00-2e69abc5604c', '3a172720-b7ce-34e3-f458-ac91062dfbd6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-f5e5-168e-342eab38daa9', '3a172720-b7d0-7620-f5b2-6ca6d4a709c8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8a-fb5c-d7f6-6c95becce9ad', '3a172720-b7d2-1a80-937d-20ab5864d306');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3e-fa8b-ac9f-d992-a2bc06aeea6c', '3a172720-b7ce-34e3-f458-ac91062dfbd6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-0b01-eb08-968d8d977a30', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-0bab-d65c-a9c8c027117c', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-12fb-c96e-9fc80d4cb18a', '3a17274a-6842-3bcd-4ef9-d96a5bfecbb9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-3e59-a332-946d871bda58', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-3ee4-fab6-a15ce59d4f5b', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-4faa-21e1-efcc779da981', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-9f3e-f934-86f114481657', '3a17274a-6847-a962-ce6b-f726ac99dc5e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-c648-0d79-e9008a88f0d5', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-ca9f-5cef-5ff8c0b5ad85', '3a17274a-6847-a962-ce6b-f726ac99dc5e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-d001-68d7-6e3e703078c3', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a406-e880-8cd4-93846726dac5', '3a17274a-6841-ee6b-e9ea-4a6e2dd46bc7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a407-1dce-5d62-98fc488fde69', '3a17274a-6843-c3d9-da6b-3c0846b7f88b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a407-3864-1e27-d615c7755c8b', '3a17274a-6849-a504-d4e0-9a6ae649813b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a407-3d0a-44ca-b9352a182273', '3a17274a-6842-3bcd-4ef9-d96a5bfecbb9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a407-5b8e-01fa-c3aef8dac549', '3a17274a-6842-3bcd-4ef9-d96a5bfecbb9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a407-b4e2-a3cd-e55ec1eacf6e', '3a17274a-6840-6c68-7a63-241144e77da9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c3f-a407-c800-9602-26e1ace3e508', '3a17274a-6842-3bcd-4ef9-d96a5bfecbb9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-09b7-c98b-db8bf471438e', '3a173690-0717-69c8-1aeb-8d913aaf35e7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-19bc-3a36-8d97d4975563', '3a173690-071a-55fc-3744-40c7a5685875');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-2330-13c8-b2292ad7e791', '3a173690-0712-9272-0311-d6cebf4d7e66');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-4f9e-35bf-f87607dde7da', '3a173690-071a-55fc-3744-40c7a5685875');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-554d-69ac-d3492e91df8f', '3a173690-0714-8f85-8dcc-280126bf4d46');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-558e-765c-50cab80446aa', '3a173690-0717-69c8-1aeb-8d913aaf35e7');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-8d70-867d-51d6d7a46c38', '3a173690-0717-8167-613f-d62e1619ce11');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-ab38-e6cc-43ec467a60fe', '3a173690-071a-55fc-3744-40c7a5685875');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-c7a7-8b4e-e55b69b697f9', '3a173690-0714-8f85-8dcc-280126bf4d46');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a173c40-068c-e900-dc57-244439999b5d', '3a173690-0714-8f85-8dcc-280126bf4d46');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b35-f1fb-5f73-58e4-32115fe51e07', '3a172c69-1fd3-978b-06ab-4b81168130d2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b35-f1fb-73cc-1e6f-3f75b373dd80', '3a172c69-1fd4-9e1b-923a-1d33cfeacd6d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b35-f1fb-b09d-47ab-5290b83b32dd', '3a172c69-1fd4-9e1b-923a-1d33cfeacd6d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b35-f1fb-fb90-de63-7e517b43486d', '3a172c69-1fd3-978b-06ab-4b81168130d2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f42-2e50-cd33-85087ecb7045', '3a173bbc-6bac-5ca1-904d-e031f8d553d6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f42-47b4-378b-726f823e068d', '3a173bbc-6bae-060c-4de0-19ecfdc2d652');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f42-4ef5-1b0c-5716a3a5a837', '3a173bbc-6ba5-0665-47bd-2ee200a3a9b8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f42-c678-9fcc-b7ca750dccb3', '3a173bbc-6bac-5ca1-904d-e031f8d553d6');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-0844-fc39-376a1cb77443', '3a173bbc-6bab-1137-b2c6-64d2e264337c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-1a26-a2f6-977be5dc8265', '3a173bbc-6baa-ac2f-109b-3483234e9465');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-26e2-d490-a6da5ff9eae0', '3a173bbc-6ba5-0665-47bd-2ee200a3a9b8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-2f4c-aa2b-5091d52c4574', '3a173bbc-6ba6-7f17-8a09-bea05a00b5bf');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-5525-a365-2c5a3305cbd6', '3a173bbc-6ba7-8efd-b2b5-57b77ef2c862');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-6cc0-371d-f66c87f910ce', '3a173bbc-6ba4-4302-455f-083cc12a1e16');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-6da6-a679-479ba43dc3d4', '3a173bbc-6ba9-fd8a-c253-a8ec9984ab0e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-7458-44ed-22e66752b8db', '3a173bbc-6ba7-8efd-b2b5-57b77ef2c862');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-c82d-3807-c46bbbcbba69', '3a173bbc-6baa-ac2f-109b-3483234e9465');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-0f43-c936-584d-2df4dcb8d68b', '3a173bbc-6ba4-4302-455f-083cc12a1e16');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-7425-a941-0741-e4c3093cb147', '3a173bc4-20d2-c239-1bf7-8d02d1ee4542');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-7426-037e-5dbe-96f3be7c8139', '3a173bc4-20d2-c239-1bf7-8d02d1ee4542');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-7426-0d9d-eed7-0ab017191d9a', '3a173bc4-20d2-c239-1bf7-8d02d1ee4542');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-e0f8-0bef-a13f-84fb3070116a', '3a173c23-1440-c35d-6201-a0bd3a34a0d5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-e0f8-41eb-4dd8-cc083e9127dc', '3a173c23-1441-18a3-da1a-9119ef35ba9e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-e0f8-5da3-467f-6fff85c2a6bc', '3a173c23-1440-c35d-6201-a0bd3a34a0d5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-e0f8-9402-7b8a-1988019387d4', '3a173c23-143f-7512-4302-836d138d16e9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-e0f8-c933-b6ca-19e564bd29cf', '3a173c23-1441-18a3-da1a-9119ef35ba9e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-e0f8-d690-409d-2d35dce21da7', '3a173c23-1443-0a66-6a2a-48bebdb02b67');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b38-e0f8-de9f-f036-416873668553', '3a173c23-143f-7512-4302-836d138d16e9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-1e79-a83d-42976ea06de5', '3a173bf0-4a00-4a5c-2fde-fb7577148c52');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-20db-9f5f-8959ee61d02f', '3a173bf0-49ff-8df6-7675-75229dfa4d45');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-3c4d-2d26-aae4e2d6e412', '3a173bf0-4a03-973a-e1c4-d0fc86250eb9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-404b-bce2-ce828139b20a', '3a173bf0-49ff-8df6-7675-75229dfa4d45');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-5644-08fa-92806e7d3cdd', '3a173bf0-4a05-cde1-4a37-b77ba4629be3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-58e3-4a19-ab19edd346b2', '3a173bf0-4a00-4a5c-2fde-fb7577148c52');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-6409-f1b0-7283c77f1493', '3a173bf0-4a05-cde1-4a37-b77ba4629be3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-943d-90c6-0f937eb932b4', '3a173bf0-4a05-cde1-4a37-b77ba4629be3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-958b-0e0a-8a69638c04b8', '3a173bf0-49ff-8df6-7675-75229dfa4d45');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-9a61-6dd6-e9c3124dc993', '3a173bf0-4a02-868f-86d4-fe41d469c52e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-d5f7-6773-62cb6fd94adc', '3a173bf0-4a07-fbd1-b0b2-e6cca03ff98d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-d67c-ddd6-c6f1f40cd8b8', '3a173bf0-4a00-4a5c-2fde-fb7577148c52');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-dfc4-a788-24bbdd795521', '3a173bf0-4a05-cde1-4a37-b77ba4629be3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-f06e-13c5-0b621c6df85b', '3a173bf0-49fc-1b25-c6b0-b8eba9ffa7c0');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-f910-f7f3-b2b32924197c', '3a173bf0-4a05-cde1-4a37-b77ba4629be3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b39-63d7-fd5e-4042-740f82bf1808', '3a173bf0-4a05-cde1-4a37-b77ba4629be3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b3a-6638-06bc-9b68-ff8b60bc4eea', '3a173bd7-db29-a396-0a79-3d0de9395439');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b3a-6638-860c-ecb3-98b103104d4f', '3a173bd7-db2f-a1cf-2bfc-47768e0a5255');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b3a-6638-a377-c433-b068f878155a', '3a173bd7-db33-9bd5-5299-da0f487466da');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b3a-6638-c217-e7e9-4a00918156ac', '3a173bd7-db2c-ad80-a80a-b53cc032fa79');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b3a-6638-e4b4-4477-d2eee0d22a0c', '3a173bd7-db2e-3903-dba5-b822a263cca8');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b3a-6638-f61a-9438-02d27cfdee10', '3a173bd7-db33-9bd5-5299-da0f487466da');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b3a-cfe3-8cd3-2318-e2e6f49ec96f', '3a173c52-eeb6-224a-0bda-fe03ae5f80a2');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b42-2825-a28a-e8cb-99ae72d2aa4d', '3a15abc8-272c-5690-281e-4f0c12326246');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b42-2825-f569-9165-41788391b3af', '3a15ab87-dd59-0ecb-45ff-b385163d1fe3');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b42-f0f0-e154-33dd-a5fdce737fc8', '3a14f64c-5f1b-fd93-a322-0a3f7dbbfaab');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-1487-4042-6664c657d340', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-3bbc-d549-18e73418ab02', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-5229-05c2-2811ec250674', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-8a24-eda0-174ad4df6dfc', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-9d65-9cd0-b947bfd8266f', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-c04c-5e9c-75942dfa69d2', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-d3eb-f6f6-74b7d7f97431', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-935a-da3a-c14f-21ce1d745a4c', '3a173c3b-3469-21fb-5dd5-ade02230419e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-da2d-1204-8f09-d5dcca96db5f', '3a173be5-9827-9777-c82c-6819f40ab71d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b43-da2d-ffca-a407-42950cbcc0f4', '3a173be5-9827-9777-c82c-6819f40ab71d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b44-f867-052f-a36f-57c6ca500939', '3a173be3-fda4-9bf9-6288-69ccaa6ce20f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b44-f867-1f0b-a8dc-497110704018', '3a173be3-fda4-9bf9-6288-69ccaa6ce20f');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b44-f867-43a6-5537-f659162de372', '3a173be3-fda0-dfcf-f160-43d69b7db879');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b44-f867-5992-66c5-0592347bb906', '3a173be3-fda1-77fe-20c7-924796198801');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b44-f867-70ce-2145-66658161e59f', '3a173be3-fda3-69d9-875e-08ffaa468e57');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b44-f867-959f-c191-6045fab04b64', '3a173be3-fda0-dfcf-f160-43d69b7db879');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b44-f867-e887-602a-dee48ed2bacd', '3a173be3-fd9f-5e4d-a5e0-c1df0a825ea1');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a174b45-2c6c-d05c-5118-d267fa15fccf', '3a172763-b00e-b032-816d-1df05424f2e9');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17504f-5982-8c8e-80de-774a93c47b93', '3a173bd3-225f-b2be-39e5-1316edb20a58');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17504f-8abd-a5fc-9b8e-23ab40725d19', '3a173bb8-38a1-852d-8ef6-c72a1dba682e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-1c56-fae7-a7d7b535760c', '3a173bb8-38a3-1214-248c-c24e0ed8f162');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-1ce8-4bba-7c05e7a3cced', '3a173bb8-38a2-8597-d622-643e294f2f2b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-28db-ef0e-54623ac20dfa', '3a173bb8-38a3-1214-248c-c24e0ed8f162');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-2f79-9b12-60f9c0668242', '3a173bb8-389c-c854-d904-68599e4b6963');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-5fbd-b022-fc964b5fa865', '3a173bb8-38a3-1214-248c-c24e0ed8f162');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-657a-16a5-bff37e9351a2', '3a173bb8-38a1-852d-8ef6-c72a1dba682e');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-6a23-b9a5-fcc177f3e9ba', '3a173bb8-389c-c854-d904-68599e4b6963');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-b89d-b771-2e189caccc0c', '3a173bb8-38a3-1214-248c-c24e0ed8f162');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-c12c-0d60-71fce8c5aa0a', '3a173bb8-3899-025e-b4c1-965300bc7244');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175051-d3e8-d8e2-aa2e-a417af23f62f', '3a173bb8-38a3-1214-248c-c24e0ed8f162');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175053-7b39-1b95-0f8a-85e14694193d', '3a173bd3-2256-f37a-90df-961af76429ea');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175053-7b39-5ffa-ee6a-ad977429073d', '3a173bd3-225e-b5b8-4d80-0e47c2537bfd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175053-7b39-aff8-85aa-2371a870b27b', '3a173bd3-225e-b5b8-4d80-0e47c2537bfd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175053-7b39-b08c-ec94-4a947a66aa9d', '3a173bd3-225f-b2be-39e5-1316edb20a58');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175053-7b39-da03-5a1a-edd8e235f00a', '3a173bd3-225e-b5b8-4d80-0e47c2537bfd');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175053-7b39-e507-e1af-62e9411ac10d', '3a173bd3-2257-8d9b-deb0-249c7f2b9f36');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175053-7b39-f584-539d-511e96997c2e', '3a173bd3-2256-f37a-90df-961af76429ea');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-1168-ff19-97d5b0323ea1', '3a173bd1-4df6-2565-60ac-480b4dc73c94');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-618b-0c07-800510b26ac6', '3a173bd1-4df5-6e16-bb81-3c7fcc6f055d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-6e34-33bc-4a668816c59b', '3a173bd1-4df3-36f3-b855-049a52b5e109');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-7b15-bacb-182f4e82078a', '3a173bd1-4df6-2565-60ac-480b4dc73c94');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-84e0-013c-0bf60126e31a', '3a173bd1-4dfa-5673-0298-936c747d557c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-8f1b-3578-540ef8d4fa57', '3a173bd1-4df7-3c71-5857-d41924b2b973');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-bc92-1876-fd27df790a8c', '3a173bd1-4df1-e823-829e-e900f98df616');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-d4c4-62bb-110ee73ffecf', '3a173bd1-4df1-e823-829e-e900f98df616');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-dc43-68bf-e57cd703babf', '3a173bd1-4dfc-5a0a-ecc0-dbd7fc8148cb');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-dce6-8c93-416b229dc224', '3a173bd1-4dfa-5673-0298-936c747d557c');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1596-e08a-c8f3-5fdf66d2d622', '3a173bd1-4dfb-903e-b498-e4a96d968435');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1597-6cf1-b074-7282182bd8ec', '3a173bd1-4dfb-903e-b498-e4a96d968435');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1597-8442-471e-b153af5b9faa', '3a173bd1-4df0-e584-4627-ecd6172c6c9a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175055-1597-dfc0-37e1-ec61b402f22d', '3a173bd1-4df0-e584-4627-ecd6172c6c9a');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17505a-8b19-0a68-1685-194d0e485deb', '3a174b2a-d8cd-0a5d-932e-67dde794858b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17505a-8b19-9ef3-e147-640d291ce8b9', '3a174b2a-d8ce-e0b9-8847-8106979e3399');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a17505a-8b1a-b681-96b2-2b7fe94db073', '3a174b2a-d8c7-008a-b90f-4ad1dfff8362');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175062-3e7b-2c7e-fc0f-85aabd5afd0f', '3a174b62-2cab-6b32-f1c9-c3781584075d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175062-3e7b-8f9c-a171-edfa81a8e95f', '3a174b62-2cab-6b32-f1c9-c3781584075d');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175063-d3f3-01c4-4fe5-43572334be7d', '3a174b3c-8d58-46af-21a7-e28cdf3ac9c5');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175063-d3f3-4f6b-640e-d6c6adc5c0cc', '3a174b3c-8d59-4241-e35e-10613e09f14b');
INSERT INTO `Summary_Exam` (`summaryID`, `examId`) VALUES ('3a175063-d3f3-b189-acec-21c9a1b9b227', '3a174b3c-8d5b-414d-9506-e6b05e950251');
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of User
-- ----------------------------
BEGIN;
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (1, 'setup', 'g3nt00567', '管理员', '0000', 1, 1, 1, 1, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (2, 'yang', '123', '杨军', '0000', 1, 1, 1, 2, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (3, 'zhou', '123', '周英', '0000', 2, 2, 2, 2, 1);
INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (4, 'dahong', '123', '陈大宏', '0000', 2, 2, 2, 3, 1);
COMMIT;

-- ----------------------------
-- View structure for advice_prompt
-- ----------------------------
DROP VIEW IF EXISTS `advice_prompt`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `advice_prompt` AS select coalesce(`p`.`UserID`,1) AS `prompt_userID`,`a`.`Advice_Module_ID` AS `prompt_advice_module_id`,`a`.`Advice_Type_ID` AS `prompt_advice_type_id`,coalesce(`p`.`Prompt`,(select `prompt`.`Prompt` from `prompt` where ((`prompt`.`UserID` = 1) and (`prompt`.`Advice_Module_ID` = `a`.`Advice_Module_ID`) and (`prompt`.`Advice_Type_ID` = `a`.`Advice_Type_ID`)) limit 1)) AS `prompt_text`,`a`.`ID` AS `AdviceID`,`a`.`Advice_Text` AS `Advice_Text`,`a`.`datetime` AS `datetime`,`a`.`Enable` AS `Enable`,`a`.`AI_Created` AS `AI_Created`,`a`.`OrderID` AS `OrderID`,`a`.`Prompt_ID` AS `Prompt_ID`,`a`.`Assign_User_ID` AS `Assign_User_ID`,`a`.`Advice_User_ID` AS `Advice_User_ID` from (`advice` `a` left join `prompt` `p` on(((`p`.`UserID` = `a`.`Advice_User_ID`) and (`p`.`Advice_Module_ID` = `a`.`Advice_Module_ID`) and (`p`.`Advice_Type_ID` = `a`.`Advice_Type_ID`)))) where (((`p`.`UserID` is not null) or `a`.`Advice_User_ID` in (select `prompt`.`UserID` from `prompt`) is false) and (`a`.`Enable` = 0));

SET FOREIGN_KEY_CHECKS = 1;
