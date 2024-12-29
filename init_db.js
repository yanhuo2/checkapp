import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

db.serialize(() => {
  // 创建 Groups 表
  db.run(`CREATE TABLE IF NOT EXISTS Groups (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);

  // 插入 Groups 表初始值
  db.run(`INSERT INTO Groups (Name) VALUES ('汉吉健康')`);
  db.run(`INSERT INTO Groups (Name) VALUES ('黄冈医疗集团')`);

  // 创建 Campus 表
  db.run(`CREATE TABLE IF NOT EXISTS Campus (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    GroupID INTEGER NOT NULL,
    FOREIGN KEY(GroupID) REFERENCES Groups(ID)
  )`);

  // 插入 Campus 表初始值
  db.run(`INSERT INTO Campus (Name, GroupID) VALUES ('南昌院区', 1)`);
  db.run(`INSERT INTO Campus (Name, GroupID) VALUES ('黄冈中心医院', 2)`);

  // 创建 Department 表
  db.run(`CREATE TABLE IF NOT EXISTS Department (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    CampusID INTEGER NOT NULL,
    FOREIGN KEY(CampusID) REFERENCES Campus(ID)
  )`);

  // 插入 Department 表初始值
  db.run(`INSERT INTO Department (Name, CampusID) VALUES ('客户运营部', 1)`);

  // 创建 Position 表
  db.run(`CREATE TABLE IF NOT EXISTS Position (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);
  db.run(`INSERT INTO Position (Name) VALUES ('客服经理')`);
  db.run(`INSERT INTO Position (Name) VALUES ('总检医生')`);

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

  // 创建 Review 表
  db.run(`CREATE TABLE IF NOT EXISTS Review (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    OrderID TEXT NOT NULL,
    reviewId TEXT UNIQUE NOT NULL,
    ReportURL TEXT NOT NULL,
    FOREIGN KEY(OrderID) REFERENCES Orders(ID)
  )`);

  // 创建 Summary 表
  db.run(`CREATE TABLE IF NOT EXISTS Summary (
    summaryID TEXT PRIMARY KEY,
    diagnosisCode TEXT NOT NULL,
    diagnosisName TEXT NOT NULL,
    summaryAdvise TEXT NOT NULL,
    consultAdvise TEXT NOT NULL
  )`);

  // 创建 Orders 表
db.run(`CREATE TABLE IF NOT EXISTS Orders (
  ID INTEGER PRIMARY KEY AUTOINCREMENT,
  OrderID TEXT UNIQUE NOT NULL,
  UserID TEXT NOT NULL,
  Order_Code TEXT NOT NULL,
  Order_Time DATE NOT NULL,
  FOREIGN KEY(UserID) REFERENCES Customer(customer_id)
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
  
  // 添加唯一约束到 Summary_Exam 表
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_summary_exam ON Summary_Exam (summaryID, examId)`);

  // 创建 Review_Summary 表
  db.run(`CREATE TABLE IF NOT EXISTS Review_Summary (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    ReviewID INTEGER NOT NULL,
    SummaryID TEXT NOT NULL,
    FOREIGN KEY(ReviewID) REFERENCES Review(ID),
    FOREIGN KEY(SummaryID) REFERENCES Summary(summaryID)
  )`);
  
  // 添加唯一约束到 Review_Summary 表
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_review_summary ON Review_Summary (ReviewID, SummaryID)`);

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

  // 插入 User 表初始值
  db.run(`INSERT INTO User (Username, Password, Name, Phone, GroupID, CampusID, DepartmentID, PositionID, Enable) VALUES ('setup', 'g3nt00567', '管理员', '0000', 1, 1, 1, 1, 1)`);
  db.run(`INSERT INTO User (Username, Password, Name, Phone, GroupID, CampusID, DepartmentID, PositionID, Enable) VALUES ('yang', '123', '杨军', '0000', 1, 1, 1, 2, 1)`);

  // 创建 Advice_Module 表
  db.run(`CREATE TABLE IF NOT EXISTS Advice_Module (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);
  db.run(`INSERT INTO Advice_Module (Name) VALUES ('BMI 管理')`);

  // 创建 Advice_Type 表
  db.run(`CREATE TABLE IF NOT EXISTS Advice_Type (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);
  db.run(`INSERT INTO Advice_Type (Name) VALUES ('运动建议')`);
  db.run(`INSERT INTO Advice_Type (Name) VALUES ('饮食建议')`);

  // 创建 Prompt 表
  db.run(`CREATE TABLE IF NOT EXISTS Prompt (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    UserID INTEGER NOT NULL,
    Advice_Module_ID INTEGER NOT NULL,
    Advice_Type_ID INTEGER NOT NULL,
    Prompt TEXT NOT NULL,
    FOREIGN KEY(UserID) REFERENCES User(ID),
    FOREIGN KEY(Advice_Module_ID) REFERENCES Advice_Module(ID),
    FOREIGN KEY(Advice_Type_ID) REFERENCES Advice_Type(ID)
  )`);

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
    FOREIGN KEY(OrderID) REFERENCES Orders(ID),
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

// 插入 Advice_Module_Advice_Type 表初始值 1,1
db.run(`INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID) VALUES (1, 1)`);


  // 创建 Checkin_Type 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Type (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);
  db.run(`INSERT INTO Checkin_Type (Name) VALUES ('走路')`);
  db.run(`INSERT INTO Checkin_Type (Name) VALUES ('跑步')`);

  // 创建 Checkin_Unit 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Unit (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);
  db.run(`INSERT INTO Checkin_Unit (Name) VALUES ('步数')`);
  db.run(`INSERT INTO Checkin_Unit (Name) VALUES ('公里')`);

  // 创建 Checkin_Interval 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Interval (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL
  )`);
  db.run(`INSERT INTO Checkin_Interval (Name) VALUES ('每天')`);
  db.run(`INSERT INTO Checkin_Interval (Name) VALUES ('每周')`);

  // 创建 Checkin_Goal 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Goal (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    Checkin_Type_ID INTEGER NOT NULL,
    Quantity REAL NOT NULL,
    Unit_ID INTEGER NOT NULL,
    Interval_ID INTEGER NOT NULL,
    FOREIGN KEY(phone) REFERENCES Customer(phone),
    FOREIGN KEY(Checkin_Type_ID) REFERENCES Checkin_Type(ID),
    FOREIGN KEY(Unit_ID) REFERENCES Checkin_Unit(ID),
    FOREIGN KEY(Interval_ID) REFERENCES Checkin_Interval(ID)
  )`);

  // 添加唯一约束到 Checkin_Goal 表
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_checkin_goal ON Checkin_Goal (phone, Checkin_Type_ID)`);

  // 创建 Checkin_Record 表
  db.run(`CREATE TABLE IF NOT EXISTS Checkin_Record (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    Checkin_Type_ID INTEGER NOT NULL,
    Quantity REAL NOT NULL,
    Unit_ID INTEGER NOT NULL,
    Completion_Time DATE DEFAULT CURRENT_DATE,
    FOREIGN KEY(phone) REFERENCES Customer(phone),
    FOREIGN KEY(Checkin_Type_ID) REFERENCES Checkin_Type(ID),
    FOREIGN KEY(Unit_ID) REFERENCES Checkin_Unit(ID)
  )`);
});

db.close((err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Database initialized successfully.');
});
