// 体检数据模拟测试脚本
const mysql = require('mysql2/promise');
require('dotenv').config();

// 配置MySQL连接
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'check_in_app'
};

// 测试配置
const testConfig = {
  customerId: '42282220020702253X', // 李宏伟的身份证号
  orderCode: '2412160034',
  orderId: '3a16df08-7f36-3e22-42f3-5b36b92fde16'
};

// 模拟体检数据
const mockPhysicalExamData = {
  height: 175.5,
  weight: 68.2,
  bmi: 22.1,
  systolic_pressure: 120,
  diastolic_pressure: 80,
  waist: 86,
  hip: 94,
  exam_date: new Date()
};

// 检查Physical_Exam_Record表中是否有该订单的记录
async function checkPhysicalExamRecords(connection, customerId, orderId) {
  try {
    // 首先获取内部IDs
    const [customerRows] = await connection.execute(
      'SELECT ID FROM Customer WHERE Customer_Number = ?',
      [customerId]
    );
    
    if (customerRows.length === 0) {
      console.error(`错误: 找不到客户 ${customerId}`);
      return null;
    }
    
    const customerInternalId = customerRows[0].ID;
    
    const [orderRows] = await connection.execute(
      'SELECT ID FROM Orders WHERE OrderID = ?',
      [orderId]
    );
    
    if (orderRows.length === 0) {
      console.error(`错误: 找不到订单 ${orderId}`);
      return null;
    }
    
    const orderInternalId = orderRows[0].ID;
    
    // 查询该客户和订单的体检记录
    const [records] = await connection.execute(
      'SELECT * FROM Physical_Exam_Record WHERE Customer_ID = ? AND Order_ID = ?',
      [customerInternalId, orderInternalId]
    );
    
    return {
      customerInternalId,
      orderInternalId,
      records
    };
  } catch (error) {
    console.error('检查体检记录时出错:', error);
    return null;
  }
}

// 删除Physical_Exam_Record表中的测试记录
async function deleteTestRecords(connection, customerInternalId, orderInternalId) {
  try {
    await connection.execute(
      'DELETE FROM Physical_Exam_Record WHERE Customer_ID = ? AND Order_ID = ?',
      [customerInternalId, orderInternalId]
    );
    console.log(`已删除客户ID=${customerInternalId}，订单ID=${orderInternalId}的测试记录`);
  } catch (error) {
    console.error('删除测试记录时出错:', error);
  }
}

// 直接插入模拟体检数据
async function insertMockPhysicalExamData(connection, customerInternalId, orderInternalId, mockData) {
  try {
    const [result] = await connection.execute(
      `INSERT INTO Physical_Exam_Record (
        Customer_ID, 
        Order_ID, 
        Exam_Date, 
        Height, 
        Weight, 
        BMI, 
        Systolic_Pressure, 
        Diastolic_Pressure, 
        Waist, 
        Hip
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customerInternalId,
        orderInternalId,
        mockData.exam_date,
        mockData.height,
        mockData.weight,
        mockData.bmi,
        mockData.systolic_pressure,
        mockData.diastolic_pressure,
        mockData.waist,
        mockData.hip
      ]
    );
    
    return result.insertId;
  } catch (error) {
    console.error('插入模拟数据时出错:', error);
    throw error;
  }
}

// 主测试函数
async function runTest() {
  let connection;
  try {
    // 连接数据库
    connection = await mysql.createConnection(dbConfig);
    console.log('数据库连接成功');
    
    // 1. 检查是否已有测试记录
    console.log('第一步: 检查是否已有测试记录...');
    const beforeTest = await checkPhysicalExamRecords(
      connection, 
      testConfig.customerId, 
      testConfig.orderId
    );
    
    if (!beforeTest) {
      throw new Error('无法检查现有记录，测试终止');
    }
    
    if (beforeTest.records.length > 0) {
      console.log('发现现有测试记录，先删除这些记录');
      await deleteTestRecords(
        connection, 
        beforeTest.customerInternalId, 
        beforeTest.orderInternalId
      );
    } else {
      console.log('未发现现有测试记录，继续测试');
    }
    
    // 2. 直接插入模拟体检数据
    console.log('第二步: 插入模拟体检数据...');
    const insertId = await insertMockPhysicalExamData(
      connection,
      beforeTest.customerInternalId,
      beforeTest.orderInternalId,
      mockPhysicalExamData
    );
    
    console.log(`成功插入模拟体检数据，记录ID: ${insertId}`);
    
    // 3. 检查记录是否已正确插入
    console.log('第三步: 验证记录是否已正确插入...');
    const afterTest = await checkPhysicalExamRecords(
      connection, 
      testConfig.customerId, 
      testConfig.orderId
    );
    
    if (!afterTest) {
      throw new Error('无法检查插入后的记录，测试终止');
    }
    
    if (afterTest.records.length === 0) {
      console.error('测试失败: 未能插入体检记录');
    } else {
      console.log('测试成功: 已找到插入的体检记录');
      console.log('体检记录详情:');
      console.table(afterTest.records[0]);
    }
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  } finally {
    // 关闭数据库连接
    if (connection) {
      await connection.end();
      console.log('数据库连接已关闭');
    }
  }
}

// 运行测试
runTest().then(() => {
  console.log('测试完成');
}).catch(err => {
  console.error('测试异常终止:', err);
}); 