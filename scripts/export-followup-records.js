/**
 * 随访记录关联查询数据导出脚本
 * 功能：查询已随访的任务记录并导出到Excel文件
 * 使用方法：node scripts/export-followup-records.js
 */

const mysql = require('mysql2/promise');
const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

/**
 * 数据库配置
 */
const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  charset: 'utf8mb4'
};

/**
 * SQL查询语句 - 随访记录关联查询（带指标明细-聚合版）
 */
const SQL_QUERY = `
SELECT 
    o.Order_Code AS '订单号',
    o.ID AS '订单ID',
    c.name AS '客户姓名',
    GROUP_CONCAT(DISTINCT e.Exam_Name ORDER BY e.ID SEPARATOR '; ') AS '体检项目组合',
    GROUP_CONCAT(
        DISTINCT CONCAT(
            ed.Item_Name, 
            ': ', 
            ed.Text_Value, 
            IFNULL(ed.Unit, ''),
            ' (', 
            IFNULL(ed.Ref_Range, '无参考范围'),
            ')',
            IF(ed.Result_Flag IS NOT NULL AND ed.Result_Flag != '', CONCAT(' [', ed.Result_Flag, ']'), '')
        ) 
        ORDER BY ed.Exam_Main_ID, ed.Sort 
        SEPARATOR '; '
    ) AS '指标明细',
    ft.create_time AS '创建时间',
    u.Name AS '随访人',
    CASE ft.status
        WHEN 'pending' THEN '待处理'
        WHEN 'processing' THEN '处理中'
        WHEN 'completed' THEN '已完成'
        WHEN 'cancelled' THEN '已取消'
        ELSE ft.status
    END AS '任务状态'
FROM 
    Followup_Task ft
    INNER JOIN Followup_Record fr ON fr.task_id = ft.id
    LEFT JOIN Orders o ON ft.order_id = o.ID
    LEFT JOIN Customer c ON ft.customer_id = c.ID
    LEFT JOIN Order_Exam oe ON o.ID = oe.OrderID
    LEFT JOIN Exam e ON oe.ExamID = e.ID
    LEFT JOIN Exam_Details ed ON e.ID = ed.Exam_Main_ID
    LEFT JOIN User u ON ft.staff_id = u.ID
WHERE 
    ft.create_time >= '2025-10-09 00:00:00'
GROUP BY
    o.Order_Code,
    o.ID,
    c.name,
    ft.id,
    ft.create_time,
    u.Name,
    ft.status
ORDER BY 
    ft.create_time DESC,
    o.ID;
`;

/**
 * 格式化日期时间
 */
function formatDateTime(date) {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * 创建Excel文件
 */
async function createExcelFile(data) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('随访记录');

  // 设置列定义
  worksheet.columns = [
    { header: '订单号', key: '订单号', width: 15 },
    { header: '订单ID', key: '订单ID', width: 10 },
    { header: '客户姓名', key: '客户姓名', width: 12 },
    { header: '体检项目组合', key: '体检项目组合', width: 50 },
    { header: '指标明细', key: '指标明细', width: 80 },
    { header: '创建时间', key: '创建时间', width: 20 },
    { header: '随访人', key: '随访人', width: 12 },
    { header: '任务状态', key: '任务状态', width: 12 }
  ];

  // 设置表头样式
  worksheet.getRow(1).font = { bold: true, size: 12 };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };
  worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

  // 添加数据
  data.forEach(row => {
    worksheet.addRow({
      '订单号': row['订单号'],
      '订单ID': row['订单ID'],
      '客户姓名': row['客户姓名'],
      '体检项目组合': row['体检项目组合'],
      '指标明细': row['指标明细'],
      '创建时间': formatDateTime(row['创建时间']),
      '随访人': row['随访人'],
      '任务状态': row['任务状态']
    });
  });

  // 设置所有单元格的对齐方式和自动换行
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) {
      row.eachCell((cell) => {
        cell.alignment = { 
          vertical: 'top', 
          horizontal: 'left',
          wrapText: true 
        };
      });
    }
  });

  // 生成文件名（包含时间戳）
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const fileName = `随访记录导出_${timestamp}.xlsx`;
  const outputDir = path.join(__dirname, '..', 'reports');
  
  // 确保输出目录存在
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const filePath = path.join(outputDir, fileName);

  // 保存文件
  await workbook.xlsx.writeFile(filePath);
  
  return { filePath, fileName, recordCount: data.length };
}

/**
 * 主函数
 */
async function main() {
  let connection;
  
  try {
    console.log('========================================');
    console.log('随访记录数据导出工具');
    console.log('========================================');
    console.log('');
    
    // 验证环境变量
    if (!process.env.DB_HOST || !process.env.DB_USERNAME || !process.env.DB_PASSWORD || !process.env.DB_DATABASE) {
      throw new Error('数据库配置信息缺失，请检查 .env 文件');
    }
    
    console.log('📊 数据库配置:');
    console.log(`   主机: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`   数据库: ${dbConfig.database}`);
    console.log('');
    
    // 连接数据库
    console.log('🔌 正在连接数据库...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功');
    console.log('');
    
    // 设置 GROUP_CONCAT 最大长度
    await connection.query('SET SESSION group_concat_max_len = 10000');
    
    // 执行查询
    console.log('🔍 正在查询数据...');
    console.log('   查询条件: 创建时间 >= 2025-10-09');
    const [rows] = await connection.query(SQL_QUERY);
    console.log(`✅ 查询完成，共找到 ${rows.length} 条记录`);
    console.log('');
    
    if (rows.length === 0) {
      console.log('⚠️  未找到符合条件的数据');
      return;
    }
    
    // 生成Excel文件
    console.log('📝 正在生成Excel文件...');
    const result = await createExcelFile(rows);
    console.log('✅ Excel文件生成成功');
    console.log('');
    
    // 输出结果
    console.log('========================================');
    console.log('✨ 导出完成！');
    console.log('========================================');
    console.log(`📁 文件名称: ${result.fileName}`);
    console.log(`📂 文件路径: ${result.filePath}`);
    console.log(`📊 记录数量: ${result.recordCount} 条`);
    console.log('========================================');
    
  } catch (error) {
    console.error('');
    console.error('❌ 错误:', error.message);
    console.error('');
    if (error.stack) {
      console.error('错误堆栈:', error.stack);
    }
    process.exit(1);
  } finally {
    // 关闭数据库连接
    if (connection) {
      await connection.end();
      console.log('');
      console.log('🔌 数据库连接已关闭');
    }
  }
}

// 执行主函数
main();

