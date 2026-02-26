/**
 * 历史数据补录脚本：将已有 AB 类判定数据同步到转诊原因表
 *
 * 逻辑：
 *   1. 查询 abnormal_classification_batch + abnormal_classification_item 中的所有订单
 *   2. 跳过已存在 ab_classification 来源转诊原因的订单（幂等）
 *   3. 按 A/B 类和检验/影像维度，将每条明细写入 referral_reason_analysis
 *
 * 运行方式：
 *   node scripts/sync-ab-to-referral-reasons.js
 *   node scripts/sync-ab-to-referral-reasons.js --dry-run   （只预览，不写入）
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const isDryRun = process.argv.includes('--dry-run');

const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
};

/**
 * 根据分类类型决定严重程度
 * A 类（最紧急）→ high；B 类 → medium
 */
function resolveSeverity(classificationType) {
  return classificationType === 'A' ? 'high' : 'medium';
}

/**
 * 查询所有需要同步的订单（有 AB 类数据且尚无 ab_classification 来源的转诊原因）
 */
async function fetchPendingOrders(conn) {
  const [rows] = await conn.query(`
    SELECT DISTINCT b.order_id
    FROM abnormal_classification_batch b
    WHERE b.order_id NOT IN (
      SELECT DISTINCT order_id
      FROM referral_reason_analysis
      WHERE source = 'ab_classification'
        AND order_id IS NOT NULL
    )
    ORDER BY b.order_id
  `);
  return rows.map((r) => r.order_id);
}

/**
 * 查询某订单的所有 AB 类批次及其明细
 */
async function fetchBatchesForOrder(conn, orderId) {
  const [rows] = await conn.query(
    `
    SELECT
      b.id          AS batchId,
      b.classification_type AS classificationType,
      b.exam_category       AS examCategory,
      i.item_name,
      i.result,
      i.reason
    FROM abnormal_classification_batch b
    INNER JOIN abnormal_classification_item i ON i.batch_id = b.id
    WHERE b.order_id = ?
    ORDER BY b.classification_type, b.exam_category, i.id
    `,
    [orderId],
  );
  return rows;
}

/**
 * 批量写入转诊原因
 */
async function insertReferralReasons(conn, orderId, items) {
  if (items.length === 0) return 0;

  const values = items.map((item) => [
    orderId,
    item.reasonDescription,
    item.severity,
    'ab_classification',
    item.healthIndicatorType,
    item.healthIndicatorValue,
    item.suggestion || null,
  ]);

  const [result] = await conn.query(
    `INSERT INTO referral_reason_analysis
       (order_id, reason_description, severity, source,
        health_indicator_type, health_indicator_value, suggestion)
     VALUES ?`,
    [values],
  );
  return result.affectedRows;
}

async function main() {
  console.log(`\n🚀 AB类 → 转诊原因同步脚本${isDryRun ? ' [DRY RUN - 不写入数据库]' : ''}`);
  console.log('━'.repeat(60));

  const conn = await mysql.createConnection(dbConfig);

  try {
    const pendingOrders = await fetchPendingOrders(conn);
    console.log(`📋 待同步订单数：${pendingOrders.length}`);

    if (pendingOrders.length === 0) {
      console.log('✅ 所有订单已同步，无需操作');
      return;
    }

    let totalInserted = 0;
    let successOrders = 0;
    let skipOrders = 0;
    let failOrders = 0;

    for (const orderId of pendingOrders) {
      try {
        const rows = await fetchBatchesForOrder(conn, orderId);

        if (rows.length === 0) {
          skipOrders++;
          continue;
        }

        // 构造要插入的转诊原因条目
        const reasonItems = rows.map((row) => {
          const categoryName = row.examCategory === 'lab' ? '检验' : '影像';
          return {
            reasonDescription: `【${row.classificationType}类${categoryName}异常】${row.item_name}：${row.result}`,
            severity: resolveSeverity(row.classificationType),
            healthIndicatorType: row.item_name,
            healthIndicatorValue: row.result,
            suggestion: row.reason || null,
          };
        });

        if (isDryRun) {
          console.log(`  [DRY] 订单 ${orderId}：将写入 ${reasonItems.length} 条原因`);
          reasonItems.forEach((r) =>
            console.log(`         - [${r.severity}] ${r.reasonDescription.slice(0, 60)}`),
          );
          successOrders++;
          totalInserted += reasonItems.length;
        } else {
          const inserted = await insertReferralReasons(conn, orderId, reasonItems);
          successOrders++;
          totalInserted += inserted;
          process.stdout.write(`\r  ✔ 已处理 ${successOrders}/${pendingOrders.length} 个订单，写入 ${totalInserted} 条原因`);
        }
      } catch (err) {
        failOrders++;
        console.error(`\n  ❌ 订单 ${orderId} 处理失败:`, err.message);
      }
    }

    console.log('\n' + '━'.repeat(60));
    console.log(`✅ 同步完成`);
    console.log(`   成功订单：${successOrders}`);
    console.log(`   跳过订单：${skipOrders}（无明细数据）`);
    console.log(`   失败订单：${failOrders}`);
    console.log(`   写入原因：${totalInserted} 条`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('脚本执行失败:', err);
  process.exit(1);
});
