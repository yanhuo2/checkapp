import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

db.serialize(() => {
  // 创建 Customer 表
  console.log('Creating Customer table...');
  db.run(`CREATE TABLE IF NOT EXISTS Customer (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    gender TEXT NOT NULL
  )`, (err) => {
    if (err) {
      console.error('Error creating Customer table:', err.message);
    } else {
      console.log('Customer table created successfully.');
    }
  });

  // 创建 Orders 表
  db.run(`CREATE TABLE IF NOT EXISTS Orders (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    OrderID TEXT UNIQUE NOT NULL,
    UserID TEXT NOT NULL,
    Order_Code TEXT NOT NULL,
    Order_Time DATE NOT NULL,
    FOREIGN KEY(UserID) REFERENCES Customer(customer_id)
  )`);

  // 创建 Review 表
  db.run(`CREATE TABLE IF NOT EXISTS Review (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    OrderID TEXT NOT NULL,
    reviewId TEXT UNIQUE NOT NULL,
    ReportURL TEXT NOT NULL,
    FOREIGN KEY(OrderID) REFERENCES Orders(OrderID)
  )`);

  // 创建 Summary 表
  db.run(`CREATE TABLE IF NOT EXISTS Summary (
    summaryID TEXT PRIMARY KEY,
    diagnosisCode TEXT NOT NULL,
    diagnosisName TEXT NOT NULL,
    summaryAdvise TEXT NOT NULL,
    consultAdvise TEXT NOT NULL
  )`);

  // 创建 Exam 表
  db.run(`CREATE TABLE IF NOT EXISTS Exam (
    examId TEXT PRIMARY KEY NOT NULL,
    examName TEXT NOT NULL
  )`);

  // 创建 Summary_Exam 表
  db.run(`CREATE TABLE IF NOT EXISTS Summary_Exam (
    summaryID TEXT NOT NULL,
    examId TEXT NOT NULL,
    FOREIGN KEY(summaryID) REFERENCES Summary(summaryID),
    FOREIGN KEY(examId) REFERENCES Exam(examId)
  )`);

  // 创建 Review_Summary 表
  db.run(`CREATE TABLE IF NOT EXISTS Review_Summary (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    ReviewID TEXT NOT NULL,
    SummaryID TEXT NOT NULL,
    FOREIGN KEY(ReviewID) REFERENCES Review(reviewId),
    FOREIGN KEY(SummaryID) REFERENCES Summary(summaryID)
  )`);

  // 添加唯一约束
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_summary_exam ON Summary_Exam (summaryID, examId)`);
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_review_summary ON Review_Summary (ReviewID, SummaryID)`);

  // 创建 Groups 表
  db.run(`CREATE TABLE IF NOT EXISTS Groups (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Groups 表初始值 如果不存在
  db.run(`
    INSERT INTO Groups (ID, Name)
    SELECT 1, '汉吉健康'
    WHERE NOT EXISTS (SELECT 1 FROM Groups WHERE ID = 1)
  `);
  db.run(`
    INSERT INTO Groups (ID, Name)
    SELECT 2, '黄冈医疗集团'
    WHERE NOT EXISTS (SELECT 1 FROM Groups WHERE ID = 2)
  `);

  // 创建 Campus 表
  db.run(`CREATE TABLE IF NOT EXISTS Campus (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    GroupID INTEGER NOT NULL,
    FOREIGN KEY(GroupID) REFERENCES Groups(ID)
  )`);

  // 插入 Campus 表初始值 如果不存在
  db.run(`
    INSERT INTO Campus (Name, GroupID)
    SELECT '南昌院区', 1
    WHERE NOT EXISTS (SELECT 1 FROM Campus WHERE Name = '南昌院区' AND GroupID = 1)
  `);
  db.run(`
    INSERT INTO Campus (Name, GroupID)
    SELECT '黄冈中心医院', 2
    WHERE NOT EXISTS (SELECT 1 FROM Campus WHERE Name = '黄冈中心医院' AND GroupID = 2)
  `);

  // 创建 Department 表
  db.run(`CREATE TABLE IF NOT EXISTS Department (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    CampusID INTEGER NOT NULL,
    FOREIGN KEY(CampusID) REFERENCES Campus(ID)
  )`);

  // 插入 Department 表初始值 如果不存在
  db.run(`
    INSERT INTO Department (Name, CampusID)
    SELECT '客户运营部', 1
    WHERE NOT EXISTS (SELECT 1 FROM Department WHERE Name = '客户运营部' AND CampusID = 1)
  `);

  // 创建 Position 表
  db.run(`CREATE TABLE IF NOT EXISTS Position (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Position 表初始值 如果不存在
  db.run(`
    INSERT INTO Position (Name)
    SELECT '系统管理员'
    WHERE NOT EXISTS (SELECT 1 FROM Position WHERE Name = '系统管理员')
  `);
  db.run(`
    INSERT INTO Position (Name)
    SELECT '总检医生'
    WHERE NOT EXISTS (SELECT 1 FROM Position WHERE Name = '总检医生')
  `);

  db.run(`
    INSERT INTO Position (Name)
    SELECT '客服经理'
    WHERE NOT EXISTS (SELECT 1 FROM Position WHERE Name = '客服经理')
  `);

  // 创建 User 表
  db.run(`CREATE TABLE IF NOT EXISTS User (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Username TEXT NOT NULL,
    Password TEXT NOT NULL,
    Name TEXT NOT NULL,
    Phone TEXT NOT NULL,
    GroupID INTEGER,
    CampusID INTEGER,
    DepartmentID INTEGER,
    PositionID INTEGER,
    Enable INTEGER DEFAULT 1,
    FOREIGN KEY(GroupID) REFERENCES Groups(ID),
    FOREIGN KEY(CampusID) REFERENCES Campus(ID),
    FOREIGN KEY(DepartmentID) REFERENCES Department(ID),
    FOREIGN KEY(PositionID) REFERENCES Position(ID)
  )`);

  // 插入 User 表初始值 如果不存在
  db.run(`
    INSERT INTO User (Username, Password, Name, Phone, GroupID, CampusID, DepartmentID, PositionID, Enable)
    SELECT 'setup', 'g3nt00567', '管理员', '0000', 1, 1, 1, 1, 1
    WHERE NOT EXISTS (SELECT 1 FROM User WHERE Username = 'setup')
  `);
  db.run(`
    INSERT INTO User (Username, Password, Name, Phone, GroupID, CampusID, DepartmentID, PositionID, Enable)
    SELECT 'yang', '123', '杨军', '0000', 1, 1, 1, 2, 1
    WHERE NOT EXISTS (SELECT 1 FROM User WHERE Username = 'yang')
  `);
  db.run(`
    INSERT INTO User (Username, Password, Name, Phone, GroupID, CampusID, DepartmentID, PositionID, Enable)
    SELECT 'zhou', '123', '周英', '0000', 2, 2, 2, 2, 1
    WHERE NOT EXISTS (SELECT 1 FROM User WHERE Username = 'zhou')
  `);

  db.run(`
    INSERT INTO User (Username, Password, Name, Phone, GroupID, CampusID, DepartmentID, PositionID, Enable)
    SELECT 'dahong', '123', '陈大宏', '0000', 2, 2, 2, 3, 1
    WHERE NOT EXISTS (SELECT 1 FROM User WHERE Username = 'dahong')
  `);

  // 创建 Advice_Module 表
  db.run(`CREATE TABLE IF NOT EXISTS Advice_Module (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Advice_Module 表初始值 如果不存在
  db.run(`
    INSERT INTO Advice_Module (Name)
    SELECT 'BMI 管理'
    WHERE NOT EXISTS (SELECT 1 FROM Advice_Module WHERE Name = 'BMI 管理')
  `);
  // 插入 Advice_Module 表初始值 如果不存在
  db.run(`
    INSERT INTO Advice_Module (Name)
    SELECT '血脂管理'
    WHERE NOT EXISTS (SELECT 1 FROM Advice_Module WHERE Name = '血脂管理')
  `);

  // 创建 Advice_Type 表
  db.run(`CREATE TABLE IF NOT EXISTS Advice_Type (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Advice_Type 表初始值 如果不存在
  db.run(`
    INSERT INTO Advice_Type (Name)
    SELECT '运动建议'
    WHERE NOT EXISTS (SELECT 1 FROM Advice_Type WHERE Name = '运动建议')
  `);
  db.run(`
    INSERT INTO Advice_Type (Name)
    SELECT '饮食建议'
    WHERE NOT EXISTS (SELECT 1 FROM Advice_Type WHERE Name = '饮食建议')
  `);

  // 创建 Prompt 表
  db.run(`CREATE TABLE IF NOT EXISTS Prompt (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    UserID INTEGER NOT NULL,
    Advice_Module_ID INTEGER NOT NULL,
    Advice_Type_ID INTEGER NOT NULL,
    Prompt TEXT NOT NULL,
    isActive INTEGER DEFAULT 1,
    FOREIGN KEY(UserID) REFERENCES User(ID),
    FOREIGN KEY(Advice_Module_ID) REFERENCES Advice_Module(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID)
  )`);

  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_prompt_unique ON Prompt (UserID, Advice_Module_ID, Advice_Type_ID)`);

  // 插入 Prompt 表初始值 如果不存在
  db.run(`
    INSERT INTO Prompt (UserID, Advice_Module_ID, Advice_Type_ID, Prompt, isActive)
    SELECT 1, 1, 1, '根据用户的体能水平、时间和兴趣，制定适合的运动计划。包括运动类型（如有氧运动、力量训练、柔韧性训练）、频率、强度和持续时间。确保运动计划安全可行，并有助于实现用户的健康管理目标。为用户设立以体重控制为核心的短期（1-3个月）和长期（3-12个月）健康管理目标。重点考虑用户的当前体重状况、血糖水平、血脂指标（如总胆固醇、低密度脂蛋白、高密度脂蛋白、甘油三酯），以及其他与体重相关的阳性体检指标（如血压、尿酸等）。同时，结合用户的病史、家族史和预期的健康管理时间，制定出切实可行且具有挑战性的目标。

根据用户的体能水平、时间和兴趣，制定适合的运动计划。包括运动类型（如有氧运动、力量训练、柔韧性训练）、频率、强度和持续时间。确保运动计划安全可行，并有助于实现用户的健康管理目标。', 1
    WHERE NOT EXISTS (SELECT 1 FROM Prompt WHERE UserID = 1 AND Advice_Module_ID = 1 AND Advice_Type_ID = 1)
  `);

  db.run(`
    INSERT INTO Prompt (UserID, Advice_Module_ID, Advice_Type_ID, Prompt, isActive)
    SELECT 1, 1, 2, '根据提供的客户体检结果，提供客户的BMI管理的饮食建议', 1
    WHERE NOT EXISTS (SELECT 1 FROM Prompt WHERE UserID = 1 AND Advice_Module_ID = 1 AND Advice_Type_ID = 2)
  `);

  db.run(`
    INSERT INTO Prompt (UserID, Advice_Module_ID, Advice_Type_ID, Prompt, isActive)
    SELECT 2, 1, 1, '你是一个体检中心的总检医生，有30年的从业经验。根据提供给你的客户阳性信息，设计一套切实可性的运动建议，包括运动类型，运动频度等等。并给客户制定一个运动目标。', 1
    WHERE NOT EXISTS (SELECT 1 FROM Prompt WHERE UserID = 2 AND Advice_Module_ID = 1 AND Advice_Type_ID = 1)
  `);

  // 创建 Advice 表
  db.run(`CREATE TABLE IF NOT EXISTS Advice (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    OrderID TEXT NOT NULL,
    Advice_Module_ID INTEGER NOT NULL,
    Advice_Type_ID INTEGER NOT NULL,
    Prompt_ID INTEGER,
    Advice_Text TEXT NOT NULL,
    Assign_User_ID INTEGER NOT NULL,
    Advice_User_ID INTEGER NOT NULL,
    datetime DATETIME DEFAULT CURRENT_TIMESTAMP,
    Enable INTEGER DEFAULT 0,
    AI_Created INTEGER DEFAULT 0,
    FOREIGN KEY(OrderID) REFERENCES Orders(OrderID),
    FOREIGN KEY(Advice_Module_ID) REFERENCES Advice_Module(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID),
    FOREIGN KEY(Prompt_ID) REFERENCES Prompt(ID),
    FOREIGN KEY(Assign_User_ID) REFERENCES User(ID),
    FOREIGN KEY(Advice_User_ID) REFERENCES User(ID)
  )`);

  // 创建 Advice_Module_Advice_Type 表
  db.run(`CREATE TABLE IF NOT EXISTS Advice_Module_Advice_Type (
    Advice_Module_ID INTEGER NOT NULL,
    Advice_Type_ID INTEGER NOT NULL,
    PRIMARY KEY(Advice_Module_ID, Advice_Type_ID),
    FOREIGN KEY(Advice_Module_ID) REFERENCES Advice_Module(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID)
  )`);

  // 插入 Advice_Module_Advice_Type 表初始值 1,1 如果不存在
  db.run(`
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT 1, 1
    WHERE NOT EXISTS (SELECT 1 FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = 1 AND Advice_Type_ID = 1)
  `);

  // 插入 Advice_Module_Advice_Type 表初始值 1,1 如果不存在
  db.run(`
    INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID)
    SELECT 1, 2
    WHERE NOT EXISTS (SELECT 1 FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = 1 AND Advice_Type_ID = 2)
  `);

  // 创建 Checkin_Type 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Type (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Checkin_Type 表初始值 如果不存在
  db.run(`
    INSERT INTO Checkin_Type (Name)
    SELECT '走路'
    WHERE NOT EXISTS (SELECT 1 FROM Checkin_Type WHERE Name = '走路')
  `);
  db.run(`
    INSERT INTO Checkin_Type (Name)
    SELECT '跑步'
    WHERE NOT EXISTS (SELECT 1 FROM Checkin_Type WHERE Name = '跑步')
  `);

  // 创建 Checkin_Unit 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Unit (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Checkin_Unit 表初始值 如果不存在
  db.run(`
    INSERT INTO Checkin_Unit (Name)
    SELECT '步数'
    WHERE NOT EXISTS (SELECT 1 FROM Checkin_Unit WHERE Name = '步数')
  `);
  db.run(`
    INSERT INTO Checkin_Unit (Name)
    SELECT '公里'
    WHERE NOT EXISTS (SELECT 1 FROM Checkin_Unit WHERE Name = '公里')
  `);

  // 创建 Checkin_Interval 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Interval (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Checkin_Interval 表初始值 如果不存在
  db.run(`
    INSERT INTO Checkin_Interval (Name)
    SELECT '每天'
    WHERE NOT EXISTS (SELECT 1 FROM Checkin_Interval WHERE Name = '每天')
  `);
  db.run(`
    INSERT INTO Checkin_Interval (Name)
    SELECT '每周'
    WHERE NOT EXISTS (SELECT 1 FROM Checkin_Interval WHERE Name = '每周')
  `);

  // 创建 Checkin_Goal 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Goal (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    Checkin_Type_ID INTEGER NOT NULL,
    Quantity REAL NOT NULL,
    Unit_ID INTEGER NOT NULL,
    Interval_ID INTEGER NOT NULL,
    comparison_operator TEXT DEFAULT '>=',
    is_quantity_required INTEGER DEFAULT 1,
    FOREIGN KEY(customer_id) REFERENCES Customer(customer_id),
    FOREIGN KEY(Checkin_Type_ID) REFERENCES Checkin_Type(ID),
    FOREIGN KEY(Unit_ID) REFERENCES Checkin_Unit(ID),
    FOREIGN KEY(Interval_ID) REFERENCES Checkin_Interval(ID)
  )`);

  // 创建 Checkin_Record 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Record (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    Checkin_Type_ID INTEGER NOT NULL,
    Quantity REAL NOT NULL,
    Unit_ID INTEGER NOT NULL,
    Completion_Time DATE DEFAULT CURRENT_DATE,
    FOREIGN KEY(customer_id) REFERENCES Customer(customer_id),
    FOREIGN KEY(Checkin_Type_ID) REFERENCES Checkin_Type(ID),
    FOREIGN KEY(Unit_ID) REFERENCES Checkin_Unit(ID)
  )`);

  // 创建 advice_prompt 视图
  db.run(`CREATE VIEW IF NOT EXISTS advice_prompt AS
    SELECT 
      COALESCE(p.UserID, 1) AS prompt_userID,
      a.Advice_Module_ID AS prompt_advice_module_id,
      a.Advice_Type_ID AS prompt_advice_type_id,
      COALESCE(p.Prompt, (SELECT Prompt FROM Prompt WHERE UserID = 1 AND Advice_Module_ID = a.Advice_Module_ID AND Advice_Type_ID = a.Advice_Type_ID LIMIT 1)) AS prompt_text,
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
      Prompt p ON p.UserID = a.Advice_User_ID AND
                  p.Advice_Module_ID = a.Advice_Module_ID AND
                  p.Advice_Type_ID = a.Advice_Type_ID
    WHERE
      (p.UserID IS NOT NULL OR a.Advice_User_ID NOT IN (SELECT UserID FROM Prompt))
      AND a.Enable = 0
  `);

  // 创建订单列表视图
  db.run(`CREATE VIEW IF NOT EXISTS OrderList AS
    SELECT 
      o.*,
      GROUP_CONCAT(d.Name, '|||') as diagnosisNames,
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
    GROUP BY o.OrderID
  `);

  // Create Advice_Edit_Log table
  db.run(`CREATE TABLE IF NOT EXISTS Advice_Edit_Log (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Advice_ID INTEGER NOT NULL,
    Advice_Text TEXT NOT NULL,
    Advice_Type_ID INTEGER NOT NULL,
    Submit_User_ID INTEGER NOT NULL DEFAULT 0,
    Submit_Time DATETIME DEFAULT CURRENT_TIMESTAMP,
    Is_AI_Generated INTEGER DEFAULT 0,
    FOREIGN KEY(Advice_ID) REFERENCES Advice(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID)
  )`);
});

db.close((err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Database initialized successfully.');
});
