/**
 * 批量调用工作流API处理没有话术记录的客户
 * 数据库: hm-scrmyy (8.130.159.244:33306)
 * 更新时间: 2025-10-31 (最新查询)
 * 说明: 每个客户取其最新的一个订单ID
 */

const axios = require('axios');

// 从数据库查询出的客户和最新订单数据
const customerOrders = [
{"customerId": 43656, "orderId": "52284"},
{"customerId": 43660, "orderId": "50382"},
{"customerId": 43665, "orderId": "50387"},
{"customerId": 43944, "orderId": "50828"},
{"customerId": 43946, "orderId": "50830"},
{"customerId": 43948, "orderId": "50832"},
{"customerId": 43953, "orderId": "50839"},
{"customerId": 43958, "orderId": "50847"},
{"customerId": 43964, "orderId": "50853"},
{"customerId": 43965, "orderId": "50854"},
{"customerId": 43966, "orderId": "50855"},
{"customerId": 43968, "orderId": "50857"},
{"customerId": 43969, "orderId": "50858"},
{"customerId": 43970, "orderId": "50859"},
{"customerId": 43971, "orderId": "50860"},
{"customerId": 43973, "orderId": "50862"},
{"customerId": 43976, "orderId": "50865"},
{"customerId": 43978, "orderId": "50867"},
{"customerId": 43984, "orderId": "50873"},
{"customerId": 43987, "orderId": "50876"},
{"customerId": 43988, "orderId": "50877"},
{"customerId": 43989, "orderId": "50878"},
{"customerId": 43990, "orderId": "50879"},
{"customerId": 43992, "orderId": "50881"},
{"customerId": 43997, "orderId": "50886"},
{"customerId": 44953, "orderId": "52286"},
{"customerId": 44960, "orderId": "52293"}
];

// API配置
const API_URL = 'https://hm-scrmyy.medicheck.com.cn/api/workflow/process-order';
const FIXED_PARAMS = {
  fieldsInfo: '随访类型是: 普通检后复查随访任务, 话术语调是: 专业医学, 话术长度是: 中等（3-5分钟）, 重点内容是: 医学重点',
  source: 'scheduled_task'
};

/**
 * 调用单个订单的工作流API
 */
async function callWorkflowAPI(customerId, orderId) {
  try {
    const params = {
      orderId: orderId.toString(),
      customerId: customerId,
      ...FIXED_PARAMS
    };
    
    console.log(`📞 调用API - 客户ID: ${customerId}, 订单ID: ${orderId}`);
    
    const response = await axios.post(API_URL, params, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 60000 // 60秒超时
    });
    
    console.log(`✅ 成功 - 客户ID: ${customerId}, 订单ID: ${orderId}`);
    return { success: true, customerId, orderId, data: response.data };
  } catch (error) {
    console.error(`❌ 失败 - 客户ID: ${customerId}, 订单ID: ${orderId}`, error.message);
    return { success: false, customerId, orderId, error: error.message };
  }
}

/**
 * 批量处理所有客户订单（分批并发执行）
 * @param {number} batchSize - 每批并发数量，默认5个
 */
async function processAllCustomers(batchSize = 5) {
  console.log('=== 开始批量处理客户订单 ===');
  console.log(`总客户数: ${customerOrders.length}`);
  console.log(`总订单数: ${customerOrders.length} (每个客户取最新订单)`);
  console.log(`🚀 分批并发模式：每批 ${batchSize} 个请求`);
  console.log('');
  
  const results = [];
  const totalBatches = Math.ceil(customerOrders.length / batchSize);
  
  for (let i = 0; i < customerOrders.length; i += batchSize) {
    const batch = customerOrders.slice(i, i + batchSize);
    const currentBatch = Math.floor(i / batchSize) + 1;
    
    console.log(`📦 批次 ${currentBatch}/${totalBatches} - 处理 ${batch.length} 个请求 (${i + 1}-${i + batch.length})`);
    
    // 并发执行当前批次
    const promises = batch.map(({ customerId, orderId }) => 
      callWorkflowAPI(customerId, orderId)
    );
    
    const batchResults = await Promise.all(promises);
    results.push(...batchResults);
    
    const batchSuccess = batchResults.filter(r => r.success).length;
    const batchFail = batchResults.filter(r => !r.success).length;
    console.log(`   ✅ 成功: ${batchSuccess} | ❌ 失败: ${batchFail}`);
    console.log('');
    
    // 批次之间短暂延迟，避免服务器压力过大
    if (i + batchSize < customerOrders.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;
  
  console.log('=== 处理完成 ===');
  console.log(`✅ 成功: ${successCount}`);
  console.log(`❌ 失败: ${failCount}`);
  console.log(`📊 总计: ${results.length}`);
  
  return results;
}

/**
 * 主函数
 */
async function main() {
  try {
    const results = await processAllCustomers();
    
    // 保存结果到文件
    const fs = require('fs');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `batch-process-results-${timestamp}.json`;
    
    fs.writeFileSync(
      filename,
      JSON.stringify(results, null, 2)
    );
    
    console.log('');
    console.log(`📄 结果已保存到: ${filename}`);
    
    // 生成统计摘要
    const summary = {
      total: results.length,
      success: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      failedItems: results.filter(r => !r.success).map(r => ({
        customerId: r.customerId,
        orderId: r.orderId,
        error: r.error
      }))
    };
    
    fs.writeFileSync(
      `batch-process-summary-${timestamp}.json`,
      JSON.stringify(summary, null, 2)
    );
    
    console.log(`📊 统计摘要已保存到: batch-process-summary-${timestamp}.json`);
  } catch (error) {
    console.error('❌ 程序执行出错:', error);
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main();
}

// 导出供其他模块使用
module.exports = {
  customerOrders,
  callWorkflowAPI,
  processAllCustomers
};
