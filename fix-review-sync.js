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
 * 从API获取报告列表
 */
async function fetchReportList(orderId) {
  try {
    logger.log(`开始获取订单报告信息: ${orderId}`);
    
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
      orderId: orderId
    };
    
    logger.debug(`发送POST请求到: ${reportListUrl}`);
    
    // 执行API请求获取报告列表
    const response = await axios.post(reportListUrl, requestData, { headers });
    const reportData = response.data;
    
    // 解析报告列表
    let reports = [];
    if (reportData.items && Array.isArray(reportData.items)) {
      reports = reportData.items;
      logger.debug(`从响应中获取到 ${reports.length} 个报告 (items 格式)`);
    } else if (Array.isArray(reportData)) {
      reports = reportData;
      logger.debug(`从响应中获取到 ${reports.length} 个报告 (数组格式)`);
    } else if (reportData.data && Array.isArray(reportData.data)) {
      reports = reportData.data;
      logger.debug(`从响应中获取到 ${reports.length} 个报告 (data 格式)`);
    } else if (reportData.data && reportData.data.items && Array.isArray(reportData.data.items)) {
      reports = reportData.data.items;
      logger.debug(`从响应中获取到 ${reports.length} 个报告 (data.items 格式)`);
    } else {
      logger.error(`无法解析报告列表响应: ${JSON.stringify(reportData)}`);
      return [];
    }
    
    return reports;
  } catch (error) {
    logger.error(`获取报告列表失败: ${error.message}`);
    if (error.response) {
      logger.error(`状态码: ${error.response.status}`);
      logger.error(`响应数据: ${JSON.stringify(error.response.data)}`);
    }
    return [];
  }
}

/**
 * 保存Review记录到数据库
 */
async function saveReview(connection, reviewData, orderId) {
  try {
    const reportName = reviewData.name || '健康体检报告';
    const status = reviewData.status || '';
    const version = reviewData.version || '1';
    const generateDateTime = reviewData.generateDateTime ? new Date(reviewData.generateDateTime) : new Date();
    
    // 构建报告下载URL
    const baseUrl = apiConfig.apiTenantUrl;
    const tenant = apiConfig.apiTenantId.toUpperCase();
    const reportUrl = `${baseUrl}/public/openapi/report/download?orderId=${orderId}&__tenant=${tenant}&name=${encodeURIComponent(reportName)}`;
    
    // 生成reviewId
    const reviewId = `${orderId}_${reportName}_${version}`;
    
    logger.debug(`处理报告: ${reportName}, ReviewID=${reviewId}`);
    
    // 检查Review是否已存在
    const [existingReviews] = await connection.execute(
      'SELECT * FROM Review WHERE reviewId = ? LIMIT 1',
      [reviewId]
    );
    
    let reviewInternalId;
    
    if (existingReviews.length > 0) {
      // 更新现有记录
      reviewInternalId = existingReviews[0].ID;
      logger.debug(`更新现有报告记录: ID=${reviewInternalId}`);
      
      await connection.execute(
        `UPDATE Review SET 
          ReportName = ?, 
          ReportURL = ?, 
          Status = ?, 
          version = ?, 
          generateDateTime = ?,
          hospital_id = ?,
          system_id = ?,
          api_id = ?
        WHERE ID = ?`,
        [
          reportName,
          reportUrl,
          status,
          version,
          generateDateTime,
          apiConfig.hospitalId,
          apiConfig.systemId,
          apiConfig.id,
          reviewInternalId
        ]
      );
    } else {
      // 创建新记录
      logger.debug(`创建新报告记录: ReviewID=${reviewId}`);
      
      // 查询目前的最大ID
      const [maxIdResult] = await connection.execute(
        'SELECT MAX(ID) as maxId FROM Review'
      );
      
      // 计算新ID
      reviewInternalId = maxIdResult[0].maxId ? Number(maxIdResult[0].maxId) + 1 : 1;
      
      await connection.execute(
        `INSERT INTO Review (
          ID,
          reviewId, 
          ReportName, 
          ReportURL, 
          Status, 
          version, 
          generateDateTime, 
          hospital_id, 
          system_id, 
          api_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          reviewInternalId,
          reviewId,
          reportName,
          reportUrl,
          status,
          version,
          generateDateTime,
          apiConfig.hospitalId,
          apiConfig.systemId,
          apiConfig.id
        ]
      );
      
      logger.debug(`报告记录已创建: ID=${reviewInternalId}`);
    }
    
    return reviewInternalId;
  } catch (error) {
    logger.error(`保存报告记录失败: ${error.message}`);
    throw error;
  }
}

/**
 * 创建Order_Review关联记录
 */
async function createOrderReviewRelation(connection, orderInternalId, reviewInternalId) {
  try {
    // 检查关联是否已存在
    const [existingRelations] = await connection.execute(
      'SELECT * FROM Order_Review WHERE OrderID = ? AND ReviewID = ? LIMIT 1',
      [orderInternalId, reviewInternalId]
    );
    
    if (existingRelations.length === 0) {
      // 关联不存在，创建新的关联
      logger.debug(`创建订单-报告关联: OrderID=${orderInternalId}, ReviewID=${reviewInternalId}`);
      
      await connection.execute(
        `INSERT INTO Order_Review (
          OrderID, 
          ReviewID, 
          hospital_id, 
          system_id, 
          api_id
        ) VALUES (?, ?, ?, ?, ?)`,
        [
          orderInternalId,
          reviewInternalId,
          apiConfig.hospitalId,
          apiConfig.systemId,
          apiConfig.id
        ]
      );
      
      logger.debug(`订单-报告关联已创建`);
      return true;
    } else {
      logger.debug(`订单-报告关联已存在: ID=${existingRelations[0].ID}`);
      return false;
    }
  } catch (error) {
    logger.error(`创建订单-报告关联失败: ${error.message}`);
    throw error;
  }
}

/**
 * 保存报告记录到数据库
 */
async function saveReportsToDatabase(reports, orderId) {
  // 创建数据库连接
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    // 开始事务
    await connection.beginTransaction();
    
    // 获取订单内部ID
    const [orderRows] = await connection.execute(
      'SELECT ID FROM Orders WHERE OrderID = ? LIMIT 1',
      [orderId]
    );
    
    if (orderRows.length === 0) {
      logger.error(`找不到订单记录: ${orderId}`);
      await connection.rollback();
      return false;
    }
    
    const orderInternalId = orderRows[0].ID;
    logger.debug(`订单 ${orderId} 的内部ID: ${orderInternalId}`);
    
    // 处理每个报告
    for (const report of reports) {
      try {
        // 保存报告记录
        const reviewInternalId = await saveReview(connection, report, orderId);
        
        // 创建Order_Review关联
        await createOrderReviewRelation(connection, orderInternalId, reviewInternalId);
      } catch (error) {
        logger.error(`处理报告失败: ${error.message}`);
        await connection.rollback();
        return false;
      }
    }
    
    // 提交事务
    await connection.commit();
    logger.log(`报告保存成功，共处理 ${reports.length} 个报告`);
    return true;
  } catch (error) {
    // 回滚事务
    await connection.rollback();
    logger.error(`保存报告失败: ${error.message}`);
    return false;
  } finally {
    // 关闭连接
    await connection.end();
  }
}

/**
 * 验证数据是否已正确保存
 */
async function verifyDataSaved(orderId) {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    logger.log(`验证数据是否已正确保存...`);
    
    // 查询Review记录
    const [reviewRows] = await connection.execute(
      `SELECT r.* FROM Review r
       JOIN Order_Review orv ON r.ID = orv.ReviewID
       JOIN Orders o ON orv.OrderID = o.ID
       WHERE o.OrderID = ?`,
      [orderId]
    );
    
    if (reviewRows.length === 0) {
      logger.error(`验证失败: 未找到与订单 ${orderId} 关联的报告记录!`);
      return false;
    }
    
    logger.log(`验证成功: 找到 ${reviewRows.length} 条与订单 ${orderId} 关联的报告记录`);
    reviewRows.forEach(review => {
      logger.log(`报告记录: ID=${review.ID}, reviewId=${review.reviewId}, ReportName=${review.ReportName}`);
    });
    
    return true;
  } catch (error) {
    logger.error(`验证失败: ${error.message}`);
    return false;
  } finally {
    await connection.end();
  }
}

/**
 * 运行修复
 */
async function runFix(orderId = testOrderId) {
  try {
    logger.log(`开始修复订单报告关联: ${orderId}`);
    
    // 获取报告列表
    const reports = await fetchReportList(orderId);
    
    if (reports.length === 0) {
      logger.error(`未找到报告数据，修复终止`);
      return false;
    }
    
    logger.log(`找到 ${reports.length} 个报告，开始保存到数据库`);
    
    // 保存报告到数据库
    const saveSuccess = await saveReportsToDatabase(reports, orderId);
    
    if (!saveSuccess) {
      logger.error(`保存报告失败`);
      return false;
    }
    
    // 验证数据是否已正确保存
    const verifySuccess = await verifyDataSaved(orderId);
    
    if (verifySuccess) {
      logger.log(`修复成功完成: 订单 ${orderId} 的报告数据已正确保存`);
      return true;
    } else {
      logger.error(`修复失败: 无法验证数据已正确保存`);
      return false;
    }
  } catch (error) {
    logger.error(`修复过程中发生错误: ${error.message}`, error.stack);
    return false;
  }
}

// 运行修复
runFix().then(success => {
  if (success) {
    logger.log(`修复脚本执行成功`);
  } else {
    logger.error(`修复脚本执行失败`);
  }
}).catch(error => {
  logger.error(`修复脚本执行失败: ${error.message}`, error.stack);
}); 