-- 1. 创建新的关系表 Order_Review
CREATE TABLE IF NOT EXISTS `Order_Review` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ReviewID` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`),
  UNIQUE KEY `uq_order_review` (`OrderID`, `ReviewID`),
  KEY `idx_order_id` (`OrderID`),
  KEY `idx_review_id` (`ReviewID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. 创建新的关系表 Order_Summary
CREATE TABLE IF NOT EXISTS `Order_Summary` (
  `ID` int NOT NULL AUTO_INCREMENT,
  `OrderID` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `SummaryID` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`ID`),
  UNIQUE KEY `uq_order_summary` (`OrderID`, `SummaryID`),
  KEY `idx_order_id` (`OrderID`),
  KEY `idx_summary_id` (`SummaryID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. 通过Review_Summary表迁移数据，建立Order与Summary的直接关联
INSERT INTO Order_Summary (OrderID, SummaryID)
SELECT DISTINCT r.OrderID, rs.SummaryID 
FROM Review r
JOIN Review_Summary rs ON r.reviewId = rs.ReviewID
ON DUPLICATE KEY UPDATE OrderID = VALUES(OrderID), SummaryID = VALUES(SummaryID);

-- 4. 通过Review表迁移数据，建立Order与Review的直接关联
INSERT INTO Order_Review (OrderID, ReviewID)
SELECT DISTINCT r.OrderID, r.reviewId
FROM Review r
ON DUPLICATE KEY UPDATE OrderID = VALUES(OrderID), ReviewID = VALUES(ReviewID);

-- 5. 删除旧的Review_Summary关系表
-- 注意: 请确认数据已经成功迁移后再执行此步骤
-- DROP TABLE IF EXISTS Review_Summary; 