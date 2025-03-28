/*
 Navicat Premium Dump SQL

 Source Server         : 检后管理本地数据库-local
 Source Server Type    : MySQL
 Source Server Version : 80404 (8.4.4)
 Source Host           : 127.0.0.1:3306
 Source Schema         : check_in_app

 Target Server Type    : MySQL
 Target Server Version : 80404 (8.4.4)
 File Encoding         : 65001

 Date: 28/03/2025 10:57:40
*/
USE check_in_app_beta;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for data_source
-- ----------------------------
DROP TABLE IF EXISTS `data_source`;
CREATE TABLE `data_source` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tag` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '来源标识',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '来源名称',
  `api_tenant_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'API 机构 ID',
  `api_tenant_url` text COLLATE utf8mb4_unicode_ci COMMENT 'API URL',
  `api_client_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '鉴权 ID',
  `api_client_secret` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '鉴权密钥',
  `is_enable` int DEFAULT NULL COMMENT '是否启用',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Records of data_source
-- ----------------------------
BEGIN;
INSERT INTO `data_source` (`id`, `tag`, `name`, `api_tenant_id`, `api_tenant_url`, `api_client_id`, `api_client_secret`, `is_enable`) VALUES (1, 'excel', 'Excel 导入', NULL, NULL, NULL, NULL, 1);
INSERT INTO `data_source` (`id`, `tag`, `name`, `api_tenant_id`, `api_tenant_url`, `api_client_id`, `api_client_secret`, `is_enable`) VALUES (2, NULL, '南昌一脉综合门诊部', 'E3CD2992-7CA8-05B7-1488-39FF09EE2AA0\n', NULL, NULL, NULL, NULL);
INSERT INTO `data_source` (`id`, `tag`, `name`, `api_tenant_id`, `api_tenant_url`, `api_client_id`, `api_client_secret`, `is_enable`) VALUES (3, 'hgzxyy', '黄冈市中心医院（体软）', '3D5E0A4D-62CD-684B-352D-3A0CCB454BF3', NULL, NULL, NULL, 1);
INSERT INTO `data_source` (`id`, `tag`, `name`, `api_tenant_id`, `api_tenant_url`, `api_client_id`, `api_client_secret`, `is_enable`) VALUES (4, 'hgzyyy', '黄冈市中医院（体软）', '0EC5303D-B5D3-1191-1D3B-3A116CBA0BF9\n', NULL, NULL, NULL, 1);
INSERT INTO `data_source` (`id`, `tag`, `name`, `api_tenant_id`, `api_tenant_url`, `api_client_id`, `api_client_secret`, `is_enable`) VALUES (5, NULL, '黄冈市人民医院', '459CC6EF-D2D3-A9F9-57A2-3A116CBAC25C\n', NULL, NULL, NULL, NULL);
INSERT INTO `data_source` (`id`, `tag`, `name`, `api_tenant_id`, `api_tenant_url`, `api_client_id`, `api_client_secret`, `is_enable`) VALUES (6, NULL, '分宜县人民医院', 'B8C5F74E-5A78-4F3C-BB8C-6E3F8D6D1A45', NULL, NULL, NULL, NULL);
INSERT INTO `data_source` (`id`, `tag`, `name`, `api_tenant_id`, `api_tenant_url`, `api_client_id`, `api_client_secret`, `is_enable`) VALUES (7, NULL, '余干县人民医院', '3A0F6E2A-BF07-45F8-F228-776103260605\n', NULL, NULL, NULL, NULL);
COMMIT;

SET FOREIGN_KEY_CHECKS = 1;
