import { createConnection } from 'typeorm';
import * as sqlite3 from 'sqlite3';
import { promisify } from 'util';
import { User } from '../user/entities/user.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity';
import { Summary } from '../summary/entities/summary.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
import { Advice } from '../advice/entities/advice.entity';
import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Prompt } from '../prompt/entities/prompt.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { Group } from '../groups/entities/group.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Department } from '../department/entities/department.entity';
import { StaffPosition } from '../position/entities/staff-position.entity';
import { SummaryExam } from '../summary-exam/entities/summary-exam.entity';
import { Exam } from '../exam/entities/exam.entity';
import { AdviceModuleAdviceType } from '../advice-module-advice-type/entities/advice-module-advice-type.entity';
import { AdviceEditLog } from '../advice-edit-log/entities/advice-edit-log.entity';

function sanitizeData(tableName: string, data: any) {
  const sanitized = { ...data };

  // 转换字段名称
  if (sanitized.name !== undefined) {
    sanitized.Name = sanitized.name;
    delete sanitized.name;
  }
  if (sanitized.username !== undefined) {
    sanitized.Username = sanitized.username;
    delete sanitized.username;
  }
  if (sanitized.password !== undefined) {
    sanitized.Password = sanitized.password;
    delete sanitized.password;
  }

  // 确保必填字段有值
  if (tableName === 'Groups' && !sanitized.Name) {
    sanitized.Name = '默认组织';
  }
  if (tableName === 'Campus' && !sanitized.Name) {
    sanitized.Name = '默认院区';
  }
  if (tableName === 'Department' && !sanitized.Name) {
    sanitized.Name = '默认部门';
  }
  if (tableName === 'Staff_Position' && !sanitized.Name) {
    sanitized.Name = '默认职位';
  }

  // 打印处理后的数据
  console.log(`处理后的${tableName}数据:`, sanitized);

  return sanitized;
}

async function migrate() {
  // 连接到 MySQL
  const mysqlConnection = await createConnection({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || 'G3nt00567@',
    database: process.env.DB_DATABASE || 'check_in_app',
    entities: [
      User,
      Customer,
      Order,
      Review,
      Summary,
      ReviewSummary,
      Advice,
      AdviceModule,
      AdviceType,
      Prompt,
      CheckinGoal,
      CheckinRecord,
      CheckinType,
      CheckinUnit,
      CheckinInterval,
      Group,
      Campus,
      Department,
      StaffPosition,
      SummaryExam,
      Exam,
      AdviceModuleAdviceType,
      AdviceEditLog,
    ],
    synchronize: false,
  });

  // 清空目标表
  console.log('开始清空目标表...');
  const tables = [
    'Checkin_Record',
    'Checkin_Goal',
    'Checkin_Interval',
    'Checkin_Unit',
    'Checkin_Type',
    'Review_Summary',
    'Summary_Exam',
    'Review',
    'Summary',
    'Exam',
    'Orders',
    'Customer',
    'User',
    'Staff_Position',
    'Department',
    'Campus',
    'Groups',
    'Advice_Module_Advice_Type',
    'Advice_Type',
    'Advice_Module',
    'Advice',
    'Advice_Edit_Log',
    'Prompt',
  ];

  for (const table of tables) {
    try {
      console.log(`清空表 ${table}...`);
      await mysqlConnection.query(`DELETE FROM \`${table}\``);
      console.log(`表 ${table} 已清空`);
    } catch (error) {
      console.error(`清空表 ${table} 时出错:`, error);
      // 继续执行，不中断流程
    }
  }
  console.log('目标表清空完成');

  // 连接到 SQLite
  const db = new sqlite3.Database('./my_app.sqlite');
  const all = promisify(db.all).bind(db);

  try {
    // 1. 基础数据
    // 迁移组织数据
    console.log('开始迁移组织数据...');
    const groups = await all('SELECT * FROM Groups');
    console.log('从SQLite读取到的组织数据:', groups);

    for (const group of groups) {
      try {
        const sanitizedGroup = sanitizeData('Groups', group);
        // 使用原始 SQL 插入数据
        await mysqlConnection
          .createQueryRunner()
          .query('INSERT INTO `Groups` (`ID`, `Name`) VALUES (?, ?)', [
            sanitizedGroup.ID,
            sanitizedGroup.Name,
          ]);
        console.log(`成功迁移组织: ${sanitizedGroup.Name}`);
      } catch (error) {
        console.error('迁移组织数据失败:', error);
        console.error('失败的数据:', group);
        throw error;
      }
    }
    console.log('组织数据迁移完成');

    // 迁移院区数据
    console.log('开始迁移院区数据...');
    const campuses = await all('SELECT * FROM Campus');
    console.log('从SQLite读取到的院区数据:', campuses);

    for (const campus of campuses) {
      try {
        const sanitizedCampus = sanitizeData('Campus', campus);
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Campus` (`ID`, `Name`, `GroupID`) VALUES (?, ?, ?)',
            [sanitizedCampus.ID, sanitizedCampus.Name, sanitizedCampus.GroupID],
          );
        console.log(`成功迁移院区: ${sanitizedCampus.Name}`);
      } catch (error) {
        console.error('迁移院区数据失败:', error);
        console.error('失败的数据:', campus);
        throw error;
      }
    }
    console.log('院区数据迁移完成');

    // 迁移部门数据
    console.log('开始迁移部门数据...');
    const departments = await all('SELECT * FROM Department');
    console.log('从SQLite读取到的部门数据:', departments);

    for (const department of departments) {
      try {
        const sanitizedDepartment = sanitizeData('Department', department);
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Department` (`ID`, `Name`, `CampusID`) VALUES (?, ?, ?)',
            [
              sanitizedDepartment.ID,
              sanitizedDepartment.Name,
              sanitizedDepartment.CampusID,
            ],
          );
        console.log(`成功迁移部门: ${sanitizedDepartment.Name}`);
      } catch (error) {
        console.error('迁移部门数据失败:', error);
        console.error('失败的数据:', department);
        throw error;
      }
    }
    console.log('部门数据迁移完成');

    // 迁移职位数据
    console.log('开始迁移职位数据...');
    const positions = await all('SELECT * FROM Position');
    console.log('从SQLite读取到的职位数据:', positions);

    for (const position of positions) {
      try {
        const sanitizedPosition = sanitizeData('Staff_Position', position);
        await mysqlConnection
          .createQueryRunner()
          .query('INSERT INTO `Staff_Position` (`ID`, `Name`) VALUES (?, ?)', [
            sanitizedPosition.ID,
            sanitizedPosition.Name,
          ]);
        console.log(`成功迁移职位: ${sanitizedPosition.Name}`);
      } catch (error) {
        console.error('迁移职位数据失败:', error);
        console.error('失败的数据:', position);
        throw error;
      }
    }
    console.log('职位数据迁移完成');

    // 2. 用户相关数据
    // 迁移用户数据
    console.log('开始迁移用户数据...');
    const users = await all('SELECT * FROM User');
    console.log('从SQLite读取到的用户数据:', users);
    console.log(`共有 ${users.length} 个用户需要迁移`);

    const queryRunner = mysqlConnection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (let i = 0; i < users.length; i++) {
        const user = users[i];
        console.log(`正在处理第 ${i + 1}/${users.length} 个用户...`);
        try {
          // 检查必要字段
          if (!user.Username || !user.Password || !user.Name) {
            console.error(`用户数据缺少必要字段:`, user);
            continue;
          }

          // 设置默认值
          const userData = {
            ID: user.ID,
            Username: user.Username,
            Password: user.Password,
            Name: user.Name,
            Phone: user.Phone || '',
            GroupID: user.GroupID || null,
            CampusID: user.CampusID || null,
            DepartmentID: user.DepartmentID || null,
            PositionID: user.PositionID || null,
            Enable: typeof user.Enable === 'undefined' ? 1 : user.Enable,
          };

          await queryRunner.query(
            'INSERT INTO `User` (`ID`, `Username`, `Password`, `Name`, `Phone`, `GroupID`, `CampusID`, `DepartmentID`, `PositionID`, `Enable`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
              userData.ID,
              userData.Username,
              userData.Password,
              userData.Name,
              userData.Phone,
              userData.GroupID,
              userData.CampusID,
              userData.DepartmentID,
              userData.PositionID,
              userData.Enable,
            ],
          );
          console.log(`成功迁移用户: ${userData.Name} (${userData.Username})`);
        } catch (error) {
          console.error(`迁移用户失败: ${user.Name || 'Unknown'}`, error);
          throw error;
        }
      }

      await queryRunner.commitTransaction();
      console.log('用户数据迁移完成');
    } catch (error) {
      console.error('用户数据迁移过程中出错，执行回滚:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }

    // 3. 客户相关数据
    // 迁移客户数据
    console.log('开始迁移客户数据...');
    const customers = await all('SELECT * FROM Customer');
    console.log(`从SQLite读取到的客户数据: 共 ${customers.length} 条记录`);

    const customerQueryRunner = mysqlConnection.createQueryRunner();
    await customerQueryRunner.connect();
    await customerQueryRunner.startTransaction();

    try {
      for (let i = 0; i < customers.length; i++) {
        const customer = customers[i];
        console.log(`正在处理第 ${i + 1}/${customers.length} 个客户...`);

        try {
          // 检查必要字段
          if (!customer.customer_id || !customer.name) {
            console.error(`客户数据缺少必要字段:`, customer);
            continue;
          }

          // 设置默认值
          const customerData = {
            ID: customer.ID,
            customer_id: customer.customer_id,
            name: customer.name,
            phone: customer.phone || '',
            gender: customer.gender || '',
          };

          // 使用参数化查询插入数据
          await customerQueryRunner.query(
            'INSERT INTO `Customer` (`ID`, `customer_id`, `name`, `phone`, `gender`) VALUES (?, ?, ?, ?, ?)',
            [
              customerData.ID,
              customerData.customer_id,
              customerData.name,
              customerData.phone,
              customerData.gender,
            ],
          );

          console.log(`成功迁移客户: ${customerData.name}`);

          // 每100条记录提交一次事务
          if ((i + 1) % 100 === 0) {
            await customerQueryRunner.commitTransaction();
            await customerQueryRunner.startTransaction();
            console.log(`已完成 ${i + 1}/${customers.length} 条客户数据的迁移`);
          }
        } catch (error) {
          console.error(`迁移客户失败: ${customer.name || 'Unknown'}`, error);
          if (error.code === 'ER_DUP_ENTRY') {
            console.log(`跳过重复的客户记录: ${customer.name}`);
            continue;
          }
          throw error;
        }
      }

      await customerQueryRunner.commitTransaction();
      console.log('客户数据迁移完成');
    } catch (error) {
      console.error('客户数据迁移过程中出错，执行回滚:', error);
      await customerQueryRunner.rollbackTransaction();
      throw error;
    } finally {
      await customerQueryRunner.release();
    }

    // 4. 打卡相关数据
    // 迁移打卡类型数据
    console.log('开始迁移打卡类型数据...');
    const checkinTypes = await all('SELECT * FROM Checkin_Type');
    console.log('从SQLite读取到的打卡类型数据:', checkinTypes);

    for (const checkinType of checkinTypes) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query('INSERT INTO `Checkin_Type` (`ID`, `Name`) VALUES (?, ?)', [
            checkinType.ID,
            checkinType.Name,
          ]);
        console.log(`成功迁移打卡类型: ${checkinType.Name}`);
      } catch (error) {
        console.error('迁移打卡类型数据失败:', error);
        console.error('失败的数据:', checkinType);
        throw error;
      }
    }
    console.log('打卡类型数据迁移完成');

    // 迁移打卡单位数据
    console.log('开始迁移打卡单位数据...');
    const checkinUnits = await all('SELECT * FROM Checkin_Unit');
    console.log('从SQLite读取到的打卡单位数据:', checkinUnits);

    for (const checkinUnit of checkinUnits) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query('INSERT INTO `Checkin_Unit` (`ID`, `Name`) VALUES (?, ?)', [
            checkinUnit.ID,
            checkinUnit.Name,
          ]);
        console.log(`成功迁移打卡单位: ${checkinUnit.Name}`);
      } catch (error) {
        console.error('迁移打卡单位数据失败:', error);
        console.error('失败的数据:', checkinUnit);
        throw error;
      }
    }
    console.log('打卡单位数据迁移完成');

    // 迁移打卡间隔数据
    console.log('开始迁移打卡间隔数据...');
    const checkinIntervals = await all('SELECT * FROM Checkin_Interval');
    console.log('从SQLite读取到的打卡间隔数据:', checkinIntervals);

    for (const checkinInterval of checkinIntervals) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Checkin_Interval` (`ID`, `Name`) VALUES (?, ?)',
            [checkinInterval.ID, checkinInterval.Name],
          );
        console.log(`成功迁移打卡间隔: ${checkinInterval.Name}`);
      } catch (error) {
        console.error('迁移打卡间隔数据失败:', error);
        console.error('失败的数据:', checkinInterval);
        throw error;
      }
    }
    console.log('打卡间隔数据迁移完成');

    // 迁移打卡目标数据
    console.log('开始迁移打卡目标数据...');
    const checkinGoals = await all('SELECT * FROM Checkin_Goal');
    console.log('从SQLite读取到的打卡目标数据:', checkinGoals);

    for (const checkinGoal of checkinGoals) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Checkin_Goal` (`ID`, `UserID`, `CheckinTypeID`, `CheckinUnitID`, `CheckinIntervalID`, `GoalValue`, `StartDate`, `EndDate`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
              checkinGoal.ID,
              checkinGoal.UserID,
              checkinGoal.CheckinTypeID,
              checkinGoal.CheckinUnitID,
              checkinGoal.CheckinIntervalID,
              checkinGoal.GoalValue,
              checkinGoal.StartDate,
              checkinGoal.EndDate,
            ],
          );
        console.log(`成功迁移打卡目标: ID=${checkinGoal.ID}`);
      } catch (error) {
        console.error('迁移打卡目标数据失败:', error);
        console.error('失败的数据:', checkinGoal);
        throw error;
      }
    }
    console.log('打卡目标数据迁移完成');

    // 迁移打卡记录数据
    console.log('开始迁移打卡记录数据...');
    const checkinRecords = await all('SELECT * FROM Checkin_Record');
    console.log('从SQLite读取到的打卡记录数据:', checkinRecords);

    for (const checkinRecord of checkinRecords) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Checkin_Record` (`ID`, `UserID`, `CheckinTypeID`, `CheckinUnitID`, `Value`, `CheckinDate`) VALUES (?, ?, ?, ?, ?, ?)',
            [
              checkinRecord.ID,
              checkinRecord.UserID,
              checkinRecord.CheckinTypeID,
              checkinRecord.CheckinUnitID,
              checkinRecord.Value,
              checkinRecord.CheckinDate,
            ],
          );
        console.log(`成功迁移打卡记录: ID=${checkinRecord.ID}`);
      } catch (error) {
        console.error('迁移打卡记录数据失败:', error);
        console.error('失败的数据:', checkinRecord);
        throw error;
      }
    }
    console.log('打卡记录数据迁移完成');

    // 4. 建议相关数据
    // 迁移建议模块数据
    console.log('开始迁移建议模块数据...');
    const adviceModules = await all('SELECT * FROM Advice_Module');
    console.log('从SQLite读取到的建议模块数据:', adviceModules);

    for (const adviceModule of adviceModules) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query('INSERT INTO `Advice_Module` (`ID`, `Name`) VALUES (?, ?)', [
            adviceModule.ID,
            adviceModule.Name,
          ]);
        console.log(`成功迁移建议模块: ${adviceModule.Name}`);
      } catch (error) {
        console.error('迁移建议模块数据失败:', error);
        console.error('失败的数据:', adviceModule);
        throw error;
      }
    }
    console.log('建议模块数据迁移完成');

    // 迁移建议类型数据
    console.log('开始迁移建议类型数据...');
    const adviceTypes = await all('SELECT * FROM Advice_Type');
    console.log('从SQLite读取到的建议类型数据:', adviceTypes);

    for (const adviceType of adviceTypes) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query('INSERT INTO `Advice_Type` (`ID`, `Name`) VALUES (?, ?)', [
            adviceType.ID,
            adviceType.Name,
          ]);
        console.log(`成功迁移建议类型: ${adviceType.Name}`);
      } catch (error) {
        console.error('迁移建议类型数据失败:', error);
        console.error('失败的数据:', adviceType);
        throw error;
      }
    }
    console.log('建议类型数据迁移完成');

    // 迁移建议模块-建议类型关联数据
    console.log('开始迁移建议模块-建议类型关联数据...');
    const adviceModuleAdviceTypes = await all(
      'SELECT * FROM Advice_Module_Advice_Type',
    );
    console.log(
      '从SQLite读取到的建议模块-建议类型关联数据:',
      adviceModuleAdviceTypes,
    );

    for (const amAt of adviceModuleAdviceTypes) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Advice_Module_Advice_Type` (`Advice_Module_ID`, `Advice_Type_ID`) VALUES (?, ?)',
            [amAt.Advice_Module_ID, amAt.Advice_Type_ID],
          );
        console.log(
          `成功迁移建议模块-建议类型关联: Module=${amAt.Advice_Module_ID}, Type=${amAt.Advice_Type_ID}`,
        );
      } catch (error) {
        console.error('迁移建议模块-建议类型关联数据失败:', error);
        console.error('失败的数据:', amAt);
        throw error;
      }
    }
    console.log('建议模块-建议类型关联数据迁移完成');

    // 5. 订单和评论相关数据
    // 迁移订单数据
    console.log('开始迁移订单数据...');
    const orders = await all('SELECT * FROM Orders');
    console.log('从SQLite读取到的订单数据:', orders);

    for (const order of orders) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Orders` (`ID`, `OrderID`, `UserID`, `Order_Code`, `Order_Time`) VALUES (?, ?, ?, ?, ?)',
            [
              order.ID,
              order.OrderID,
              order.UserID,
              order.Order_Code,
              order.Order_Time,
            ],
          );
        console.log(`成功迁移订单: ID=${order.ID}`);
      } catch (error) {
        console.error('迁移订单数据失败:', error);
        console.error('失败的数据:', order);
        throw error;
      }
    }
    console.log('订单数据迁移完成');

    // 迁移评论数据
    console.log('开始迁移评论数据...');
    const reviews = await all('SELECT * FROM Review');
    console.log('从SQLite读取到的评论数据:', reviews);

    for (const review of reviews) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Review` (`ID`, `OrderID`, `reviewId`, `ReportURL`) VALUES (?, ?, ?, ?)',
            [review.ID, review.OrderID, review.reviewId, review.ReportURL],
          );
        console.log(`成功迁移评论: ID=${review.ID}`);
      } catch (error) {
        console.error('迁移评论数据失败:', error);
        console.error('失败的数据:', review);
        throw error;
      }
    }
    console.log('评论数据迁移完成');

    // 迁移摘要数据
    console.log('开始迁移摘要数据...');
    const summaries = await all('SELECT * FROM Summary');
    console.log('从SQLite读取到的摘要数据:', summaries);

    for (const summary of summaries) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Summary` (`ID`, `summaryID`, `diagnosisCode`, `diagnosisName`, `summaryAdvise`, `consultAdvise`) VALUES (?, ?, ?, ?, ?, ?)',
            [
              summary.ID,
              summary.summaryID,
              summary.diagnosisCode,
              summary.diagnosisName,
              summary.summaryAdvise,
              summary.consultAdvise,
            ],
          );
        console.log(`成功迁移摘要: ID=${summary.ID}`);
      } catch (error) {
        console.error('迁移摘要数据失败:', error);
        console.error('失败的数据:', summary);
        throw error;
      }
    }
    console.log('摘要数据迁移完成');

    // 迁移检查项目数据
    console.log('开始迁移检查项目数据...');
    const exams = await all('SELECT * FROM Exam');
    console.log('从SQLite读取到的检查项目数据:', exams);

    for (const exam of exams) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Exam` (`ID`, `examId`, `examName`) VALUES (?, ?, ?)',
            [exam.ID, exam.examId, exam.examName],
          );
        console.log(`成功迁移检查项目: ${exam.examName}`);
      } catch (error) {
        console.error('迁移检查项目数据失败:', error);
        console.error('失败的数据:', exam);
        throw error;
      }
    }
    console.log('检查项目数据迁移完成');

    // 迁移摘要-检查项目关联数据
    console.log('开始迁移摘要-检查项目关联数据...');
    const summaryExams = await all('SELECT * FROM Summary_Exam');
    console.log('从SQLite读取到的摘要-检查项目关联数据:', summaryExams);

    for (const summaryExam of summaryExams) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Summary_Exam` (`ID`, `SummaryID`, `ExamID`) VALUES (?, ?, ?)',
            [summaryExam.ID, summaryExam.SummaryID, summaryExam.ExamID],
          );
        console.log(`成功迁移摘要-检查项目关联: ID=${summaryExam.ID}`);
      } catch (error) {
        console.error('迁移摘要-检查项目关联数据失败:', error);
        console.error('失败的数据:', summaryExam);
        throw error;
      }
    }
    console.log('摘要-检查项目关联数据迁移完成');

    // 迁移评论-摘要关联数据
    console.log('开始迁移评论-摘要关联数据...');
    const reviewSummaries = await all('SELECT * FROM Review_Summary');
    console.log('从SQLite读取到的评论-摘要关联数据:', reviewSummaries);

    for (const reviewSummary of reviewSummaries) {
      try {
        await mysqlConnection
          .createQueryRunner()
          .query(
            'INSERT INTO `Review_Summary` (`ID`, `ReviewID`, `SummaryID`) VALUES (?, ?, ?)',
            [reviewSummary.ID, reviewSummary.ReviewID, reviewSummary.SummaryID],
          );
        console.log(`成功迁移评论-摘要关联: ID=${reviewSummary.ID}`);
      } catch (error) {
        console.error('迁移评论-摘要关联数据失败:', error);
        console.error('失败的数据:', reviewSummary);
        throw error;
      }
    }
    console.log('评论-摘要关联数据迁移完成');

    console.log('所有数据迁移完成');
  } catch (error) {
    console.error('迁移过程中出错:', error);
    if (error.code) {
      console.error('错误代码:', error.code);
      console.error('SQL状态:', error.sqlState);
      console.error('SQL消息:', error.sqlMessage);
      if (error.sql) {
        console.error('SQL语句:', error.sql);
      }
    }
    // 在遇到错误时立即退出
    process.exit(1);
  } finally {
    await mysqlConnection.close();
    db.close();
  }
}

migrate()
  .then(() => {
    console.log('数据迁移完成');
  })
  .catch((error) => {
    console.error('迁移失败:', error);
  });
