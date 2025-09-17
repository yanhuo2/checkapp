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

 Date: 17/09/2025 15:15:13
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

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
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `code`(`code` ASC) USING BTREE,
  INDEX `idx_code`(`code` ASC) USING BTREE,
  INDEX `idx_category`(`category` ASC) USING BTREE,
  INDEX `idx_parent_id`(`parent_id` ASC) USING BTREE,
  INDEX `idx_sort_order`(`sort_order` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 14 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '随访任务字典表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of Followup_Task_Dict
-- ----------------------------
INSERT INTO `Followup_Task_Dict` VALUES (1, '检后随访', 'after_check_critical', '重大阳性检后随访任务', 1, 100.00, 10, 1, NULL, 'fas fa-exclamation-triangle', '#dc3545', NULL, '2025-08-12 06:38:17', '2025-08-12 06:38:17');
INSERT INTO `Followup_Task_Dict` VALUES (2, '检后随访', 'after_check_normal', '普通检后随访任务', 1, 60.00, 20, 1, NULL, 'fas fa-stethoscope', '#007bff', NULL, '2025-08-12 06:38:17', '2025-09-17 15:06:31');
INSERT INTO `Followup_Task_Dict` VALUES (3, '检后随访', 'after_check_vip', 'VIP检后随访任务', 1, 80.00, 15, 1, NULL, 'fas fa-crown', '#ffc107', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (4, '检后随访', 'after_check_company', '重点公司检后随访任务', 1, 70.00, 25, 1, NULL, 'fas fa-building', '#28a745', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (5, '检前提醒', 'before_check_reminder', '检前提醒任务', 1, 40.00, 30, 1, NULL, 'fas fa-bell', '#17a2b8', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (6, '预约管理', 'appointment_confirm', '预约确认任务', 1, 30.00, 35, 1, NULL, 'fas fa-calendar-check', '#6f42c1', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (7, '健康教育', 'health_education', '健康教育随访任务', 1, 50.00, 40, 1, NULL, 'fas fa-graduation-cap', '#fd7e14', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (8, '营养指导', 'nutrition_guide', '营养指导随访任务', 1, 45.00, 45, 1, NULL, 'fas fa-apple-alt', '#20c997', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (9, '用药指导', 'medication_guide', '用药指导随访任务', 1, 55.00, 50, 1, NULL, 'fas fa-pills', '#e83e8c', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (10, '复查提醒', 'recheck_reminder', '年度复查提醒任务', 1, 35.00, 55, 1, NULL, 'fas fa-calendar-alt', '#6c757d', NULL, '2025-08-20 22:35:05', '2025-08-20 22:35:05');
INSERT INTO `Followup_Task_Dict` VALUES (11, '检后随访', 'after_recheck_critical', '重大阳性复查随访任务', 1, 99.00, 9, 1, NULL, 'fas fa-calendar-alt', '#a33c61', NULL, '2025-08-20 22:35:05', '2025-09-03 15:53:46');
INSERT INTO `Followup_Task_Dict` VALUES (12, '检后随访', 'after_recheck', '普通检后复查随访任务', 1, 98.00, 8, 1, NULL, 'fas fa-calendar-alt', '#352acb', NULL, '2025-08-20 22:35:05', '2025-09-03 15:54:04');
INSERT INTO `Followup_Task_Dict` VALUES (13, '检后随访', 'after_check_normal_hitsry', '普通检后随访任务（历史）', 1, 10.00, 999, 1, NULL, 'fas fa-stethoscope', '#007bff', NULL, '2025-09-05 09:21:22', '2025-09-08 15:31:06');

SET FOREIGN_KEY_CHECKS = 1;
