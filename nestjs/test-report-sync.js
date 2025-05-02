const axios = require('axios');
const mysql = require('mysql2/promise');

// 数据库配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'G3nt00567@',
  database: 'check_in_app'
};

// API配置
const apiConfig = {
  id: 4,
  hospitalId: 2,
  systemId: 3,
  tag: 'hgzyyy',
  name: '黄冈市中心医院',
  apiTenantId: '0EC5303D-B5D3-1191-1D3B-3A116CBA0BF9',
  apiTenantUrl: 'http://hgzyyy-public.medicheck.com.cn:13080/peis/core',
  apiClientId: '',
  apiClientSecret: ''
};

// 测试订单ID
const testOrderId = '3a16df08-7f36-3e22-42f3-5b36b92fde16';

// 日志函数
const logger = {
  log: (message) => console.log(`[INFO] ${message}`),
  debug: (message) => console.log(`[DEBUG] ${message}`),
  error: (message, stack) => console.error(`[ERROR] ${message}`, stack || '')
};

/**
 * 直接测试API请求获取报告列表
 */
async function testApiRequest() {
  try {
    logger.log(`开始测试API请求，订单ID: ${testOrderId}`);
    
    // 准备API请求参数
    const baseUrl = apiConfig.apiTenantUrl;
    const tenant = apiConfig.apiTenantId.toUpperCase();
    const reportListUrl = `${baseUrl}/public/openapi/report/list`;
    
    // 设置请求头
    const headers = {
      'Content-Type': 'application/json',
      '__tenant': tenant,
      'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId.toLowerCase()}`
    };
    
    // 设置请求体
    const requestData = {
      orderId: testOrderId
    };
    
    logger.debug(`请求URL: ${reportListUrl}`);
    logger.debug(`请求头: ${JSON.stringify(headers)}`);
    logger.debug(`请求体: ${JSON.stringify(requestData)}`);
    
    // 执行API请求获取报告列表
    const response = await axios.post(reportListUrl, requestData, { headers });
    
    logger.log(`API请求成功，状态码: ${response.status}`);
    logger.debug(`响应数据: ${JSON.stringify(response.data)}`);
    
    return response.data;
  } catch (error) {
    logger.error(`API请求失败: ${error.message}`);
    if (error.response) {
      logger.error(`状态码: ${error.response.status}`);
      logger.error(`响应数据: ${JSON.stringify(error.response.data)}`);
    }
    return null;
  }
}

/**
 * 测试数据库连接和查询订单记录
 */
async function testDatabaseConnection() {
  let connection;
  
  try {
    logger.log('测试数据库连接...');
    
    connection = await mysql.createConnection(dbConfig);
    logger.log('数据库连接成功');
    
    // 查询订单记录
    const [orderRows] = await connection.execute(
      'SELECT * FROM Orders WHERE OrderID = ? LIMIT 1',
      [testOrderId]
    );
    
    if (orderRows.length === 0) {
      logger.error(`找不到订单记录: ${testOrderId}`);
      return false;
    }
    
    logger.log(`成功查询到订单记录: ID=${orderRows[0].ID}, OrderID=${orderRows[0].OrderID}`);
    
    // 查询是否有关联的Review记录
    const [reviewRows] = await connection.execute(
      `SELECT r.* FROM Review r
       JOIN Order_Review orv ON r.ID = orv.ReviewID
       JOIN Orders o ON orv.OrderID = o.ID
       WHERE o.OrderID = ?`,
      [testOrderId]
    );
    
    if (reviewRows.length === 0) {
      logger.log(`没有找到与订单关联的Review记录: ${testOrderId}`);
    } else {
      logger.log(`找到 ${reviewRows.length} 条与订单关联的Review记录`);
      reviewRows.forEach(review => {
        logger.debug(`Review: ID=${review.ID}, reviewId=${review.reviewId}, ReportName=${review.ReportName}`);
      });
    }
    
    return true;
  } catch (error) {
    logger.error(`数据库操作失败: ${error.message}`);
    return false;
  } finally {
    if (connection) {
      await connection.end();
      logger.log('数据库连接已关闭');
    }
  }
}

/**
 * 测试构建报告URL
 */
async function testBuildReportUrl() {
  try {
    // 假设我们知道报告名称
    const reportName = '职业病个人体检报告';
    
    // 构建URL
    const baseUrl = apiConfig.apiTenantUrl;
    const tenant = apiConfig.apiTenantId.toUpperCase();
    const reportUrl = `${baseUrl}/public/openapi/report/download?orderId=${testOrderId}&__tenant=${tenant}&name=${encodeURIComponent(reportName)}`;
    
    logger.log(`构建的报告URL为:`);
    logger.log(reportUrl);
    
    // 尝试获取报告
    logger.log('尝试获取报告...');
    try {
      const response = await axios.get(reportUrl, {
        headers: {
          'Cookie': `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${apiConfig.apiTenantId.toLowerCase()}`
        },
        // 只检查头部，不下载完整内容
        method: 'HEAD'
      });
      
      logger.log(`报告URL有效，状态码: ${response.status}`);
      return true;
    } catch (error) {
      logger.error(`报告URL无效: ${error.message}`);
      return false;
    }
  } catch (error) {
    logger.error(`测试构建报告URL失败: ${error.message}`);
    return false;
  }
}

/**
 * 主测试函数
 */
async function runTests() {
  try {
    logger.log('===== 开始测试 =====');
    
    // 测试API请求
    logger.log('\n----- 测试1: API请求 -----');
    const apiResult = await testApiRequest();
    
    // 测试数据库连接
    logger.log('\n----- 测试2: 数据库操作 -----');
    const dbResult = await testDatabaseConnection();
    
    // 测试报告URL构建
    logger.log('\n----- 测试3: 报告URL -----');
    const urlResult = await testBuildReportUrl();
    
    // 汇总结果
    logger.log('\n===== 测试结果汇总 =====');
    logger.log(`API请求测试: ${apiResult ? '成功' : '失败'}`);
    logger.log(`数据库操作测试: ${dbResult ? '成功' : '失败'}`);
    logger.log(`报告URL测试: ${urlResult ? '成功' : '失败'}`);
    
  } catch (error) {
    logger.error(`测试过程中发生错误: ${error.message}`, error.stack);
  }
}

// 执行测试
runTests().catch(error => {
  logger.error(`测试执行失败: ${error.message}`, error.stack);
});