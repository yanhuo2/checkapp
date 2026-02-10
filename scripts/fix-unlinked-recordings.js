/**
 * 修复未关联录音的随访记录
 * 
 * 问题：客服在通话过程中提交随访记录，导致录音写入数据库时无法自动关联
 * 解决：查找时间上匹配的录音记录并建立关联
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
};

// 时间窗口：前后10分钟
const TIME_WINDOW_SECONDS = 600;

/**
 * 查找未关联录音的随访记录
 */
async function findUnlinkedRecords(connection, daysBack = 7) {
  // 计算起始日期
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);
  const startDateStr = startDate.toISOString().split('T')[0] + ' 00:00:00';
  
  console.log(`[DEBUG] 查询起始日期: ${startDateStr}`);
  
  const query = `
    SELECT 
      fr.id,
      fr.task_id,
      fr.customer_id,
      fr.staff_id,
      fr.create_time,
      fr.contact_method,
      fr.contact_result
    FROM Followup_Record fr
    WHERE (fr.session_id IS NULL OR fr.session_id = '')
    AND fr.contact_method = 'phone'
    AND fr.create_time >= ?
    ORDER BY fr.create_time DESC
  `;
  
  console.log(`[DEBUG] 执行查询...`);
  const [records] = await connection.query(query, [startDateStr]);
  console.log(`[DEBUG] 查询返回 ${records.length} 条记录`);
  
  return records;
}

/**
 * 为单条随访记录查找匹配的录音
 */
async function findMatchingRecording(connection, record) {
  // 查找时间窗口内的录音记录，优先选择时间最接近的
  const query = `
    SELECT 
      tr.id,
      tr.session_id,
      tr.record_id,
      FROM_UNIXTIME(tr.time) as call_time,
      tr.callee,
      tr.duration,
      tr.end_status,
      tr.record_url,
      ABS(TIMESTAMPDIFF(SECOND, FROM_UNIXTIME(tr.time), ?)) as time_diff
    FROM Tel_Record tr
    WHERE ABS(TIMESTAMPDIFF(SECOND, FROM_UNIXTIME(tr.time), ?)) <= ?
    AND tr.duration IS NOT NULL
    AND tr.duration > 0
    ORDER BY time_diff ASC
    LIMIT 5
  `;
  
  const [recordings] = await connection.query(query, [
    record.create_time,
    record.create_time,
    TIME_WINDOW_SECONDS
  ]);
  
  return recordings;
}

/**
 * 更新随访记录的录音关联
 */
async function linkRecording(connection, recordId, recording, dryRun = true) {
  const updateQuery = `
    UPDATE Followup_Record
    SET 
      session_id = ?,
      recording_id = ?,
      has_recording = 1,
      call_duration = ?
    WHERE id = ?
  `;
  
  if (dryRun) {
    console.log(`[DRY RUN] 将更新随访记录 ${recordId}:`);
    console.log(`  - session_id: ${recording.session_id}`);
    console.log(`  - recording_id: ${recording.record_id}`);
    console.log(`  - duration: ${recording.duration}秒`);
    console.log(`  - 时间差: ${recording.time_diff}秒`);
    return { affectedRows: 0, dryRun: true };
  }
  
  const [result] = await connection.query(updateQuery, [
    recording.session_id,
    recording.record_id,
    recording.duration,
    recordId
  ]);
  
  return result;
}

/**
 * 主函数
 */
async function main() {
  const args = process.argv.slice(2);
  const dryRun = !args.includes('--execute');
  const daysBack = parseInt(args.find(arg => arg.startsWith('--days='))?.split('=')[1]) || 7;
  
  console.log('='.repeat(80));
  console.log('修复未关联录音的随访记录');
  console.log('='.repeat(80));
  console.log(`模式: ${dryRun ? 'DRY RUN（仅预览）' : 'EXECUTE（实际执行）'}`);
  console.log(`查询范围: 最近 ${daysBack} 天`);
  console.log(`时间窗口: ±${TIME_WINDOW_SECONDS}秒`);
  console.log('');
  
  let connection;
  
  try {
    // 连接数据库
    connection = await mysql.createConnection(dbConfig);
    console.log('✓ 数据库连接成功\n');
    
    // 查找未关联的记录
    console.log('正在查找未关联录音的随访记录...');
    const unlinkedRecords = await findUnlinkedRecords(connection, daysBack);
    console.log(`找到 ${unlinkedRecords.length} 条未关联的随访记录`);
    if (unlinkedRecords.length > 0) {
      console.log(`示例记录: ID=${unlinkedRecords[0].id}, 时间=${unlinkedRecords[0].create_time}`);
    }
    console.log('');
    
    if (unlinkedRecords.length === 0) {
      console.log('没有需要处理的记录');
      return;
    }
    
    // 统计信息
    let matchedCount = 0;
    let unmatchedCount = 0;
    let multipleMatchesCount = 0;
    let updatedCount = 0;
    
    // 处理每条记录
    for (const record of unlinkedRecords) {
      console.log(`\n处理随访记录 #${record.id}:`);
      console.log(`  客户ID: ${record.customer_id}`);
      console.log(`  客服ID: ${record.staff_id}`);
      console.log(`  创建时间: ${record.create_time}`);
      console.log(`  联系结果: ${record.contact_result}`);
      
      // 查找匹配的录音
      const matchingRecordings = await findMatchingRecording(connection, record);
      
      if (matchingRecordings.length === 0) {
        console.log(`  ⚠ 未找到匹配的录音`);
        unmatchedCount++;
        continue;
      }
      
      if (matchingRecordings.length > 1) {
        console.log(`  ⚠ 找到 ${matchingRecordings.length} 个可能的录音，选择时间最接近的`);
        multipleMatchesCount++;
      }
      
      // 选择时间最接近的录音
      const bestMatch = matchingRecordings[0];
      console.log(`  ✓ 找到匹配录音:`);
      console.log(`    - Tel_Record ID: ${bestMatch.id}`);
      console.log(`    - Session ID: ${bestMatch.session_id}`);
      console.log(`    - 通话时间: ${bestMatch.call_time}`);
      console.log(`    - 时间差: ${bestMatch.time_diff}秒`);
      console.log(`    - 通话时长: ${bestMatch.duration}秒`);
      console.log(`    - 结束状态: ${bestMatch.end_status}`);
      
      matchedCount++;
      
      // 更新关联
      const result = await linkRecording(connection, record.id, bestMatch, dryRun);
      if (!dryRun && result.affectedRows > 0) {
        updatedCount++;
        console.log(`  ✓ 已更新关联`);
      }
    }
    
    // 输出统计结果
    console.log('\n' + '='.repeat(80));
    console.log('处理完成');
    console.log('='.repeat(80));
    console.log(`总记录数: ${unlinkedRecords.length}`);
    console.log(`找到匹配: ${matchedCount}`);
    console.log(`未找到匹配: ${unmatchedCount}`);
    console.log(`多个匹配: ${multipleMatchesCount}`);
    
    if (!dryRun) {
      console.log(`实际更新: ${updatedCount}`);
    } else {
      console.log('\n提示: 这是预览模式，未实际修改数据');
      console.log('如需执行修复，请运行: node scripts/fix-unlinked-recordings.js --execute');
    }
    
  } catch (error) {
    console.error('错误:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n✓ 数据库连接已关闭');
    }
  }
}

// 运行主函数
if (require.main === module) {
  main().catch(error => {
    console.error('脚本执行失败:', error);
    process.exit(1);
  });
}

module.exports = { findUnlinkedRecords, findMatchingRecording, linkRecording };
