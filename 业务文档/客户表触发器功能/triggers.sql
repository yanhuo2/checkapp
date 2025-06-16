-- 删除已存在的触发器（如果有）以避免冲突
DROP TRIGGER IF EXISTS update_customer_status_on_order;
DROP TRIGGER IF EXISTS update_customer_status_on_order_update;

-- 创建插入后触发器
DELIMITER //
CREATE TRIGGER update_customer_status_on_order
AFTER INSERT ON Orders
FOR EACH ROW
BEGIN
    IF NEW.hospital_id = 2 AND NEW.system_id = 3 AND NEW.api_id = 4 THEN
        UPDATE Customer
        SET status = 1
        WHERE ID = NEW.Customer_ID;
    END IF;
END//
DELIMITER ;

-- 创建更新后触发器
DELIMITER //
CREATE TRIGGER update_customer_status_on_order_update
AFTER UPDATE ON Orders
FOR EACH ROW
BEGIN
    IF NEW.hospital_id = 2 AND NEW.system_id = 3 AND NEW.api_id = 4 THEN
        UPDATE Customer
        SET status = 1
        WHERE ID = NEW.Customer_ID;
    END IF;
END//
DELIMITER ; 