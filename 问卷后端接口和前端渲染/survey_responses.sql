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

 Date: 12/06/2025 15:05:30
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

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
) ENGINE = InnoDB AUTO_INCREMENT = 138 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of survey_responses
-- ----------------------------
INSERT INTO `survey_responses` VALUES (53, 11, '1976-04-29', 165.00, 65.00, 82.00, 0, NULL, 'A', 'A', 'D', 'B', 'A', NULL, NULL, '2', '2', NULL, '0', '2', '0', '2', '2', '1', '2', '0', '0', '0', '0', 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-04-09 12:05:33', 16, 3, 'B', NULL, 0, 1, 0, 1, 0, 0, 'C', NULL, 'A', 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (77, 14, '1943-04-15', 152.00, 30.00, 15.00, 1, '2025-03-15', 'A', 'B', 'D', 'C', 'C', NULL, NULL, '0', '0', NULL, '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, NULL, 0, 1, '2025-04-15 18:02:16', 21, 12, 'A', '2025-04-15', 1, 1, 1, 1, 1, 1, 'A', '64545', 'A', 1, 1, 1, 1, 1, 1, '222', '111');
INSERT INTO `survey_responses` VALUES (110, 21, '2001-04-28', 163.00, 60.00, 92.00, 0, NULL, 'C', 'A', 'C', 'C', 'C', NULL, NULL, '1', '0', NULL, '0', '0', '0', '0', '1', '0', '1', '0', '1', '1', '0', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-04-28 15:12:32', 15, 1, 'B', NULL, 0, 0, 0, 1, 0, 0, NULL, NULL, NULL, 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (111, 16, '1968-06-11', 158.00, 52.00, 78.00, 1, '2010-10-28', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '0', '0', NULL, '2', '1', '1', '1', '1', '0', '1', '1', '2', '0', '1', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-04-28 15:16:24', 13, 1, 'B', NULL, 1, 0, 0, 0, 0, 0, 'A', NULL, 'B', 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (116, 18, '1988-04-24', 162.00, 65.00, 255.00, 0, NULL, 'A', 'A', 'B', 'B', 'B', NULL, NULL, '3', '2', NULL, '1', '3', '2', '2', '1', '3', '2', '0', '3', '2', '3', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-04-30 11:06:12', 14, 1, 'B', NULL, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (118, 10, '1990-05-21', 165.00, 64.00, 48.00, 1, '2023-05-05', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '0', '0', NULL, '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, NULL, 0, 0, '2025-05-05 12:17:08', 13, 2, 'B', NULL, 1, 0, 0, 1, 0, 0, NULL, NULL, 'B', 1, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (121, 22, '1946-05-12', 183.00, 100.00, 80.00, 0, NULL, 'C', NULL, 'D', 'C', 'B', NULL, NULL, '3', '3', NULL, '2', '3', '3', '3', '3', '3', '3', '3', '3', '3', '3', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-05-12 11:07:38', 15, 1, 'B', NULL, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (130, 23, '1970-05-16', 158.00, 62.00, 95.00, 0, NULL, 'B', NULL, 'C', 'A', 'C', NULL, NULL, '0', '0', NULL, '1', '1', '0', '0', '1', '0', '0', '1', '0', '0', '0', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-05-16 08:49:19', 12, 1, 'B', NULL, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (135, 24, '1943-05-16', 158.00, 62.00, 95.00, 1, NULL, 'B', NULL, 'C', 'A', 'C', NULL, NULL, '0', '0', NULL, '1', '1', '0', '0', '1', '0', '0', '1', '0', '0', '0', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-05-16 08:49:19', 12, 1, 'B', NULL, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (136, 25, '1981-05-16', 158.00, 62.00, 95.00, 0, NULL, 'B', NULL, 'C', 'A', 'C', NULL, NULL, '0', '0', NULL, '1', '1', '0', '0', '1', '0', '0', '1', '0', '0', '0', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-05-16 08:49:19', 12, 1, 'B', NULL, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, 0, 0, 0, 0, 0, 0, '', '');
INSERT INTO `survey_responses` VALUES (137, 26, '1974-04-15', 156.00, 58.00, 78.00, 0, NULL, '周期紊乱', '偶尔', '25-30天', '2-3天', '正常', NULL, NULL, '偶尔', '无', '无', '偶尔', '偶尔', '无', '无', '偶尔', '偶尔', '偶尔', '偶尔', '偶尔', '无', '无变化', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, NULL, 0, 0, '2025-06-12 15:00:40', 13, 1, '0', NULL, 0, 0, 0, 0, 0, 0, 'C3-6个月', NULL, 'A接受', 0, 0, 0, 0, 0, 0, NULL, NULL);

SET FOREIGN_KEY_CHECKS = 1;
