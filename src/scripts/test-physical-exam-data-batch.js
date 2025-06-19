// 体检数据批量同步测试脚本
const axios = require('axios');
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

// 测试订单配置列表
const testOrders = [
  {
    orderId: '3a16df08-7f36-3e22-42f3-5b36b92fde16',
    orderCode: '2412160034',
    customerId: '42282220020702253X',
    apiId: '4',  // 黄冈市中医院（体软）API配置ID
    description: '李宏伟的体检订单'
  },
  // 可以添加更多订单进行批量测试
];

// 基本配置
const baseConfig = {
  baseUrl: 'http://localhost:3000',
  apiPath: '/api/data-sync/test-physical-exam',
};

// 检查数据库中是否已存在客户和订单
async function checkEntityExists(connection, customerId, orderId) {
  try {
    // 查询客户ID
    const [customerRows] = await connection.execute(
      'SELECT ID FROM Customer WHERE Customer_Number = ?',
      [customerId]
    );
    
    if (customerRows.length === 0) {
      return { exists: false, message: `找不到客户 ${customerId}` };
    }
    
    const customerInternalId = customerRows[0].ID;
    
    // 查询订单ID
    const [orderRows] = await connection.execute(
      'SELECT ID FROM Orders WHERE OrderID = ?',
      [orderId]
    );
    
    if (orderRows.length === 0) {
      return { exists: false, message: `找不到订单 ${orderId}` };
    }
    
    const orderInternalId = orderRows[0].ID;
    
    return { 
      exists: true, 
      customerInternalId, 
      orderInternalId 
    };
  } catch (error) {
    console.error('检查记录时出错:', error);
    return { exists: false, message: error.message };
  }
}

// 检查Physical_Exam_Record表中是否有体检记录
async function checkPhysicalExamRecords(connection, customerInternalId, orderInternalId) {
  try {
    // 查询该客户和订单的体检记录
    const [records] = await connection.execute(
      'SELECT * FROM Physical_Exam_Record WHERE Customer_ID = ? AND Order_ID = ?',
      [customerInternalId, orderInternalId]
    );
    
    return records;
  } catch (error) {
    console.error('检查体检记录时出错:', error);
    return [];
  }
}

// 删除Physical_Exam_Record表中的测试记录
async function deleteTestRecords(connection, customerInternalId, orderInternalId) {
  try {
    await connection.execute(
      'DELETE FROM Physical_Exam_Record WHERE Customer_ID = ? AND Order_ID = ?',
      [customerInternalId, orderInternalId]
    );
    return true;
  } catch (error) {
    console.error('删除测试记录时出错:', error);
    return false;
  }
}

// 调用API同步体检数据
async function syncPhysicalExamData(order) {
  try {
    const apiUrl = `${baseConfig.baseUrl}${baseConfig.apiPath}?orderId=${order.orderId}&orderCode=${order.orderCode}&customerId=${order.customerId}&apiId=${order.apiId}`;
    
    const response = await axios.get(apiUrl);
    return {
      success: response.data.success,
      message: response.data.message,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      error: error
    };
  }
}

// 运行批量测试
async function runBatchTest() {
  let connection;
  const results = [];
  
  try {
    // 连接数据库
    connection = await mysql.createConnection(dbConfig);
    console.log('数据库连接成功');
    
    // 处理每个测试订单
    for (const order of testOrders) {
      console.log(`\n处理订单: ${order.description || order.orderId}`);
      
      // 1. 检查客户和订单是否存在
      console.log('步骤1: 检查客户和订单是否存在...');
      const entityCheck = await checkEntityExists(connection, order.customerId, order.orderId);
      
      if (!entityCheck.exists) {
        console.error(`错误: ${entityCheck.message}`);
        results.push({
          orderId: order.orderId,
          description: order.description,
          status: 'FAILED',
          phase: '检查实体',
          message: entityCheck.message
        });
        continue;
      }
      
      // 2. 检查是否已有体检记录
      console.log('步骤2: 检查是否已有体检记录...');
      const existingRecords = await checkPhysicalExamRecords(
        connection, 
        entityCheck.customerInternalId, 
        entityCheck.orderInternalId
      );
      
      if (existingRecords.length > 0) {
        console.log(`发现 ${existingRecords.length} 条现有体检记录，删除中...`);
        const deleteResult = await deleteTestRecords(
          connection, 
          entityCheck.customerInternalId, 
          entityCheck.orderInternalId
        );
        
        if (!deleteResult) {
          results.push({
            orderId: order.orderId,
            description: order.description,
            status: 'FAILED',
            phase: '删除记录',
            message: '无法删除现有记录'
          });
          continue;
        }
      } else {
        console.log('未发现现有体检记录');
      }
      
      // 3. 调用API同步体检数据
      console.log('步骤3: 调用API同步体检数据...');
      const syncResult = await syncPhysicalExamData(order);
      
      if (!syncResult.success) {
        console.error(`API调用失败: ${syncResult.message}`);
        results.push({
          orderId: order.orderId,
          description: order.description,
          status: 'FAILED',
          phase: 'API调用',
          message: syncResult.message
        });
        continue;
      }
      
      console.log('API调用成功');
      
      // 4. 验证记录是否已插入
      console.log('步骤4: 验证记录是否已插入...');
      const newRecords = await checkPhysicalExamRecords(
        connection, 
        entityCheck.customerInternalId, 
        entityCheck.orderInternalId
      );
      
      if (newRecords.length === 0) {
        console.error('测试失败: 未能插入体检记录');
        results.push({
          orderId: order.orderId,
          description: order.description,
          status: 'FAILED',
          phase: '验证插入',
          message: '未能插入体检记录'
        });
      } else {
        console.log(`测试成功: 已插入 ${newRecords.length} 条体检记录`);
        
        // 显示插入的第一条记录详情
        const record = newRecords[0];
        console.log('体检记录详情:');
        console.log(`- 身高: ${record.height} cm`);
        console.log(`- 体重: ${record.weight} kg`);
        console.log(`- BMI: ${record.bmi}`);
        console.log(`- 收缩压: ${record.systolic_pressure} mmHg`);
        console.log(`- 舒张压: ${record.diastolic_pressure} mmHg`);
        
        results.push({
          orderId: order.orderId,
          description: order.description,
          status: 'SUCCESS',
          phase: '完成',
          physicalData: {
            height: record.height,
            weight: record.weight,
            bmi: record.bmi,
            systolicPressure: record.systolic_pressure,
            diastolicPressure: record.diastolic_pressure
          }
        });
      }
    }
  } catch (error) {
    console.error('批量测试过程中出错:', error);
  } finally {
    // 总结测试结果
    console.log('\n==== 测试结果摘要 ====');
    console.table(results.map(r => ({
      订单: r.description || r.orderId,
      状态: r.status === 'SUCCESS' ? '成功' : '失败',
      阶段: r.phase,
      消息: r.message || (r.status === 'SUCCESS' ? '成功' : '')
    })));
    
    // 关闭数据库连接
    if (connection) {
      await connection.end();
      console.log('数据库连接已关闭');
    }
  }
  
  return results;
}

// 运行测试
runBatchTest().then(results => {
  const successCount = results.filter(r => r.status === 'SUCCESS').length;
  console.log(`测试完成: ${successCount}/${results.length} 测试成功`);
}).catch(err => {
  console.error('测试异常终止:', err);
}); 