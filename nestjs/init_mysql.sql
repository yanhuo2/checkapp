-- 创建数据库
CREATE DATABASE IF NOT EXISTS check_in_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE check_in_app;

-- 创建 Customer 表
CREATE TABLE IF NOT EXISTS Customer (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    customer_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    gender VARCHAR(10) NOT NULL
) ENGINE=InnoDB;

-- 创建 Orders 表
CREATE TABLE IF NOT EXISTS Orders (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID VARCHAR(50) UNIQUE NOT NULL,
    UserID VARCHAR(50) NOT NULL,
    Order_Code VARCHAR(50) NOT NULL,
    Order_Time DATETIME NOT NULL,
    FOREIGN KEY(UserID) REFERENCES Customer(customer_id)
) ENGINE=InnoDB;

-- 创建 Review 表
CREATE TABLE IF NOT EXISTS Review (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID VARCHAR(50) NOT NULL,
    reviewId VARCHAR(50) UNIQUE NOT NULL,
    ReportURL TEXT NOT NULL,
    FOREIGN KEY(OrderID) REFERENCES Orders(OrderID)
) ENGINE=InnoDB;

-- 创建 Summary 表
CREATE TABLE IF NOT EXISTS Summary (
    summaryID VARCHAR(50) PRIMARY KEY,
    diagnosisCode VARCHAR(50) NOT NULL,
    diagnosisName VARCHAR(200) NOT NULL,
    summaryAdvise TEXT NOT NULL,
    consultAdvise TEXT NOT NULL
) ENGINE=InnoDB;

-- 创建 Exam 表
CREATE TABLE IF NOT EXISTS Exam (
    examId VARCHAR(50) PRIMARY KEY,
    examName VARCHAR(200) NOT NULL
) ENGINE=InnoDB;

-- 创建 Summary_Exam 表
CREATE TABLE IF NOT EXISTS Summary_Exam (
    summaryID VARCHAR(50) NOT NULL,
    examId VARCHAR(50) NOT NULL,
    PRIMARY KEY (summaryID, examId),
    FOREIGN KEY(summaryID) REFERENCES Summary(summaryID),
    FOREIGN KEY(examId) REFERENCES Exam(examId)
) ENGINE=InnoDB;

-- 创建 Review_Summary 表
CREATE TABLE IF NOT EXISTS Review_Summary (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    ReviewID VARCHAR(50) NOT NULL,
    SummaryID VARCHAR(50) NOT NULL,
    UNIQUE KEY unique_review_summary (ReviewID, SummaryID),
    FOREIGN KEY(ReviewID) REFERENCES Review(reviewId),
    FOREIGN KEY(SummaryID) REFERENCES Summary(summaryID)
) ENGINE=InnoDB;

-- 创建 Groups 表
CREATE TABLE IF NOT EXISTS `Groups` (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 创建 Campus 表
CREATE TABLE IF NOT EXISTS Campus (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    GroupID INT NOT NULL,
    FOREIGN KEY(GroupID) REFERENCES `Groups`(ID)
) ENGINE=InnoDB;

-- 创建 Department 表
CREATE TABLE IF NOT EXISTS Department (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    CampusID INT NOT NULL,
    FOREIGN KEY(CampusID) REFERENCES Campus(ID)
) ENGINE=InnoDB;

-- 创建 Position 表
CREATE TABLE IF NOT EXISTS Staff_Position (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 创建 User 表
CREATE TABLE IF NOT EXISTS User (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL,
    Password VARCHAR(100) NOT NULL,
    Name VARCHAR(100) NOT NULL,
    Phone VARCHAR(20) NOT NULL,
    GroupID INT,
    CampusID INT,
    DepartmentID INT,
    PositionID INT,
    Enable TINYINT DEFAULT 1,
    FOREIGN KEY(GroupID) REFERENCES `Groups`(ID),
    FOREIGN KEY(CampusID) REFERENCES Campus(ID),
    FOREIGN KEY(DepartmentID) REFERENCES Department(ID),
    FOREIGN KEY(PositionID) REFERENCES Staff_Position(ID)
) ENGINE=InnoDB;

-- 创建 Advice_Module 表
CREATE TABLE IF NOT EXISTS Advice_Module (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 创建 Advice_Type 表
CREATE TABLE IF NOT EXISTS Advice_Type (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 创建 Prompt 表
CREATE TABLE IF NOT EXISTS Prompt (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    UserID INT NOT NULL,
    Advice_Module_ID INT NOT NULL,
    Advice_Type_ID INT NOT NULL,
    Prompt TEXT NOT NULL,
    isActive TINYINT DEFAULT 1,
    UNIQUE KEY unique_prompt (UserID, Advice_Module_ID, Advice_Type_ID),
    FOREIGN KEY(UserID) REFERENCES User(ID),
    FOREIGN KEY(Advice_Module_ID) REFERENCES Advice_Module(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID)
) ENGINE=InnoDB;

-- 创建 Advice 表
CREATE TABLE IF NOT EXISTS Advice (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID VARCHAR(50) NOT NULL,
    Advice_Module_ID INT NOT NULL,
    Advice_Type_ID INT NOT NULL,
    Prompt_ID INT,
    Advice_Text TEXT NOT NULL,
    Assign_User_ID INT NOT NULL,
    Advice_User_ID INT NOT NULL,
    datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Enable TINYINT DEFAULT 0,
    AI_Created TINYINT DEFAULT 0,
    FOREIGN KEY(OrderID) REFERENCES Orders(OrderID),
    FOREIGN KEY(Advice_Module_ID) REFERENCES Advice_Module(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID),
    FOREIGN KEY(Prompt_ID) REFERENCES Prompt(ID),
    FOREIGN KEY(Assign_User_ID) REFERENCES User(ID),
    FOREIGN KEY(Advice_User_ID) REFERENCES User(ID)
) ENGINE=InnoDB;

-- 创建 Advice_Module_Advice_Type 表
CREATE TABLE IF NOT EXISTS Advice_Module_Advice_Type (
    Advice_Module_ID INT NOT NULL,
    Advice_Type_ID INT NOT NULL,
    PRIMARY KEY(Advice_Module_ID, Advice_Type_ID),
    FOREIGN KEY(Advice_Module_ID) REFERENCES Advice_Module(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID)
) ENGINE=InnoDB;

-- 创建 Checkin_Type 表
CREATE TABLE IF NOT EXISTS Checkin_Type (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 创建 Checkin_Unit 表
CREATE TABLE IF NOT EXISTS Checkin_Unit (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- 创建 Checkin_Interval 表
CREATE TABLE IF NOT EXISTS Checkin_Interval (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- 创建 Checkin_Goal 表
CREATE TABLE IF NOT EXISTS Checkin_Goal (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(20) NOT NULL,
    customer_id VARCHAR(50) NOT NULL,
    Checkin_Type_ID INT NOT NULL,
    Quantity DECIMAL(10,2) NOT NULL,
    Unit_ID INT NOT NULL,
    Interval_ID INT NOT NULL,
    comparison_operator VARCHAR(2) DEFAULT '>=',
    is_quantity_required TINYINT DEFAULT 1,
    FOREIGN KEY(customer_id) REFERENCES Customer(customer_id),
    FOREIGN KEY(Checkin_Type_ID) REFERENCES Checkin_Type(ID),
    FOREIGN KEY(Unit_ID) REFERENCES Checkin_Unit(ID),
    FOREIGN KEY(Interval_ID) REFERENCES Checkin_Interval(ID)
) ENGINE=InnoDB;

-- 创建 Checkin_Record 表
CREATE TABLE IF NOT EXISTS Checkin_Record (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(20) NOT NULL,
    customer_id VARCHAR(50) NOT NULL,
    Checkin_Type_ID INT NOT NULL,
    Quantity DECIMAL(10,2) NOT NULL,
    Unit_ID INT NOT NULL,
    Completion_Time DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY(customer_id) REFERENCES Customer(customer_id),
    FOREIGN KEY(Checkin_Type_ID) REFERENCES Checkin_Type(ID),
    FOREIGN KEY(Unit_ID) REFERENCES Checkin_Unit(ID)
) ENGINE=InnoDB;

-- 创建 Advice_Edit_Log 表
CREATE TABLE IF NOT EXISTS Advice_Edit_Log (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Advice_ID INT NOT NULL,
    Advice_Text TEXT NOT NULL,
    Advice_Type_ID INT NOT NULL,
    Submit_User_ID INT NOT NULL DEFAULT 0,
    Submit_Time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Is_AI_Generated TINYINT DEFAULT 0,
    FOREIGN KEY(Advice_ID) REFERENCES Advice(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID)
) ENGINE=InnoDB;

-- 创建视图
CREATE OR REPLACE VIEW advice_prompt AS
SELECT 
    COALESCE(p.UserID, 1) AS prompt_userID,
    a.Advice_Module_ID AS prompt_advice_module_id,
    a.Advice_Type_ID AS prompt_advice_type_id,
    COALESCE(p.Prompt, (
        SELECT Prompt 
        FROM Prompt 
        WHERE UserID = 1 
        AND Advice_Module_ID = a.Advice_Module_ID 
        AND Advice_Type_ID = a.Advice_Type_ID 
        LIMIT 1
    )) AS prompt_text,
    a.ID as AdviceID,
    a.Advice_Text,
    a.datetime,
    a.Enable,
    a.AI_Created,
    a.OrderID,
    a.Prompt_ID,
    a.Assign_User_ID,
    a.Advice_User_ID
FROM
    Advice a
LEFT JOIN
    Prompt p ON p.UserID = a.Advice_User_ID 
    AND p.Advice_Module_ID = a.Advice_Module_ID 
    AND p.Advice_Type_ID = a.Advice_Type_ID
WHERE
    (p.UserID IS NOT NULL OR a.Advice_User_ID NOT IN (SELECT UserID FROM Prompt))
    AND a.Enable = 0;

CREATE OR REPLACE VIEW OrderList AS
SELECT 
    o.*,
    GROUP_CONCAT(d.Name SEPARATOR '|||') as diagnosisNames,
    am.Name as AdviceModuleName,
    u1.Name as managerName,
    u2.Name as doctorName
FROM Orders o
LEFT JOIN Order_Diagnosis od ON o.OrderID = od.OrderID
LEFT JOIN Diagnosis d ON od.DiagnosisID = d.ID
LEFT JOIN Advice a ON o.OrderID = a.OrderID
LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
LEFT JOIN User u1 ON a.Assign_User_ID = u1.ID
LEFT JOIN User u2 ON a.Advice_User_ID = u2.ID
GROUP BY o.OrderID;

-- 插入初始数据
INSERT INTO `Groups` (ID, Name) VALUES
(1, '汉吉健康'),
(2, '黄冈医疗集团');

INSERT INTO Campus (Name, GroupID) VALUES
('南昌院区', 1),
('黄冈中心医院', 2);

INSERT INTO Department (Name, CampusID) VALUES
('客户运营部', 1);

INSERT INTO Staff_Position (Name) VALUES
('系统管理员'),
('总检医生'),
('客服经理');

INSERT INTO User (Username, Password, Name, Phone, GroupID, CampusID, DepartmentID, PositionID, Enable) VALUES
('setup', 'g3nt00567', '管理员', '0000', 1, 1, 1, 1, 1),
('yang', '123', '杨军', '0000', 1, 1, 1, 2, 1),
('zhou', '123', '周英', '0000', 2, 2, 1, 2, 1),
('dahong', '123', '陈大宏', '0000', 2, 2, 1, 3, 1);

INSERT INTO Advice_Module (Name) VALUES
('BMI 管理'),
('血脂管理');

INSERT INTO Advice_Type (Name) VALUES
('运动建议'),
('饮食建议');

INSERT INTO Checkin_Type (Name) VALUES
('走路'),
('跑步');

INSERT INTO Checkin_Unit (Name) VALUES
('步数'),
('公里');

INSERT INTO Checkin_Interval (Name) VALUES
('每天'),
('每周');

INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID) VALUES
(1, 1),
(1, 2);

-- 插入初始 Prompt
INSERT INTO Prompt (UserID, Advice_Module_ID, Advice_Type_ID, Prompt, isActive) VALUES
(1, 1, 1, '根据用户的体能水平、时间和兴趣，制定适合的运动计划。包括运动类型（如有氧运动、力量训练、柔韧性训练）、频率、强度和持续时间。确保运动计划安全可行，并有助于实现用户的健康管理目标。为用户设立以体重控制为核心的短期（1-3个月）和长期（3-12个月）健康管理目标。重点考虑用户的当前体重状况、血糖水平、血脂指标（如总胆固醇、低密度脂蛋白、高密度脂蛋白、甘油三酯），以及其他与体重相关的阳性体检指标（如血压、尿酸等）。同时，结合用户的病史、家族史和预期的健康管理时间，制定出切实可行且具有挑战性的目标。', 1),
(1, 1, 2, '根据提供的客户体检结果，提供客户的BMI管理的饮食建议', 1),
(2, 1, 1, '你是一个体检中心的总检医生，有30年的从业经验。根据提供给你的客户阳性信息，设计一套切实可性的运动建议，包括运动类型，运动频度等等。并给客户制定一个运动目标。', 1); 