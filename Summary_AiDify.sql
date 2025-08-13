/*
 Navicat Premium Dump SQL

 Source Server         : mysql_dev汉吉开发环境_检后
 Source Server Type    : MySQL
 Source Server Version : 80403 (8.4.3)
 Source Host           : 152.136.43.67:58033
 Source Schema         : check_in_app_beta_b

 Target Server Type    : MySQL
 Target Server Version : 80403 (8.4.3)
 File Encoding         : 65001

 Date: 13/08/2025 10:01:21
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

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
  `Food` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '饮食建议',
  `Exercise` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '运动建议',
  PRIMARY KEY (`ID`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

SET FOREIGN_KEY_CHECKS = 1;
