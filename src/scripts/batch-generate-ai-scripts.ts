import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AiScriptService } from '../ai-script/services/ai-script.service';
import { DataSource, DataSourceOptions } from 'typeorm';
import * as XLSX from 'xlsx';
import * as path from 'path';
import concatenateAIScriptFields from '../../utils/AiDifyScript';
import { ConfigService } from '@nestjs/config';

/**
 * 批量生成AI话术脚本
 */
class BatchGenerateAiScripts {
  private app: any;
  private aiScriptService: AiScriptService;
  private dataSource: DataSource;
      private concurrencyLimit = 10; // 降低并发控制：同时处理3个客户，减少数据库压力
  private batchDelay = 2000; // 批次间延迟时间（毫秒）

  /**
   * 创建独立的数据库连接配置
   */
  private createDatabaseConfig(): DataSourceOptions {
    return {
      type: 'mysql',
      // 强制使用 mysql2 驱动而不是默认的 mysql 驱动
      driver: require('mysql2'),
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306') || 3306,
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'hygian',
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      synchronize: false, // 生产环境建议设为false
      logging: false, // 减少日志输出
      // 连接池配置 - 专门为批量处理优化
      extra: {
        connectionLimit: 10, // 最大连接数（降低以避免耗尽）
        acquireTimeout: 60000, // 获取连接超时时间 (60秒)
        timeout: 60000, // 连接超时时间 (60秒)
        reconnect: true, // 自动重连
        charset: 'utf8mb4',
        supportBigNumbers: true,
        bigNumberStrings: false,
        // 连接健康检查
        typeCast: function (field: any, next: any) {
          if (field.type === 'TINY' && field.length === 1) {
            return (field.string() === '1'); // true/false
          }
          return next();
        }
      },
      // 添加 TypeORM 层面的连接池设置
      poolSize: 10,
      // 连接超时设置
      connectTimeout: 60000,
      acquireTimeout: 60000,
      // 确保使用正确的连接参数
      charset: 'utf8mb4'
    };
  }

  /**
   * 初始化应用和独立数据库连接
   */
  async initialize(): Promise<void> {
    console.log('🚀 初始化应用和数据库连接...');
    
    try {
      // 创建独立的数据库连接
      console.log('📦 创建优化的数据库连接...');
      this.dataSource = new DataSource(this.createDatabaseConfig());
      await this.dataSource.initialize();
      console.log('✅ 数据库连接已建立');
      
      // 创建应用上下文，但使用我们自己的数据库连接
      this.app = await NestFactory.createApplicationContext(AppModule);
      this.aiScriptService = this.app.get(AiScriptService);
      
      // 监控数据库连接池状态
      await this.logConnectionPoolStatus();
      console.log('✅ 应用初始化完成');
    } catch (error) {
      console.error('❌ 初始化失败:', error.message);
      throw error;
    }
  }

  /**
   * 监控数据库连接池状态
   */
  async logConnectionPoolStatus(): Promise<void> {
    try {
      // 获取连接池信息（MySQL2 特有的方法）
      const driver = this.dataSource.driver as any;
      if (driver && driver.pool) {
        const pool = driver.pool;
        console.log('📊 数据库连接池状态:');
        console.log(`  - 活跃连接数: ${pool._allConnections ? pool._allConnections.length : 'N/A'}`);
        console.log(`  - 空闲连接数: ${pool._freeConnections ? pool._freeConnections.length : 'N/A'}`);
        console.log(`  - 等待队列长度: ${pool._connectionQueue ? pool._connectionQueue.length : 'N/A'}`);
        
        // 显示配置信息
        console.log('⚙️  连接池配置:');
        console.log(`  - 最大连接数: ${pool.config?.connectionLimit || 'N/A'}`);
        console.log(`  - 超时时间: ${pool.config?.acquireTimeout || 'N/A'}ms`);
      } else {
        console.log('📊 数据库连接池信息不可用');
      }
    } catch (error) {
      console.log('⚠️  无法获取连接池状态:', error.message);
    }
  }

  /**
   * 检查数据库连接健康状态
   */
  async checkDatabaseHealth(): Promise<boolean> {
    try {
      if (!this.dataSource || !this.dataSource.isInitialized) {
        return false;
      }
      
      // 执行简单查询测试连接
      await this.dataSource.query('SELECT 1');
      return true;
    } catch (error) {
      console.warn('⚠️  数据库连接健康检查失败:', error.message);
      return false;
    }
  }

  /**
   * 重新连接数据库
   */
  async reconnectDatabase(): Promise<void> {
    try {
      console.log('🔄 尝试重新连接数据库...');
      
      // 关闭现有连接
      if (this.dataSource && this.dataSource.isInitialized) {
        await this.dataSource.destroy();
      }
      
      // 创建新连接
      this.dataSource = new DataSource(this.createDatabaseConfig());
      await this.dataSource.initialize();
      
      console.log('✅ 数据库重新连接成功');
    } catch (error) {
      console.error('❌ 数据库重新连接失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取50个有诊断结果的客户
   */
  async getCustomersWithDiagnosis(): Promise<Array<{id: number, name: string, gender: string}>> {
    console.log('📊 执行SQL查询获取客户数据...');
    
    const query = `
      SELECT 
          c.ID as customer_id,
          c.name as customer_name,
          c.gender
      FROM Customer c
      INNER JOIN Orders o ON c.ID = o.Customer_ID
      INNER JOIN Order_Summary os ON o.ID = os.OrderID
      INNER JOIN Summary s ON os.SummaryID = s.ID
      WHERE s.diagnosisName IS NOT NULL 
          AND s.diagnosisName != ''
          AND TRIM(s.diagnosisName) != ''
      GROUP BY c.ID, c.name, c.gender
      ORDER BY c.ID
              LIMIT 50
    `;

    const result = await this.dataSource.query(query);
    
    console.log(`✅ 查询完成，获取到 ${result.length} 个客户`);
    
    return result.map((row: any) => ({
      id: row.customer_id,
      name: row.customer_name,
      gender: row.gender
    }));
  }

  /**
   * 为单个客户生成AI话术
   */
  async generateScriptForCustomer(customer: {id: number, name: string, gender: string}): Promise<{
    customerId: number;
    customerName: string;
    success: boolean;
    content?: string;
    error?: string;
  }> {
    const startTime = Date.now();
    
    // 最多重试3次
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        // 在处理前检查数据库连接
        const isHealthy = await this.checkDatabaseHealth();
        if (!isHealthy) {
          console.log(`⚠️  数据库连接不健康，尝试重连 (客户${customer.name}, 第${attempt}次)...`);
          await this.reconnectDatabase();
        }
        
        console.log(`🔄 为客户 ${customer.name}(ID: ${customer.id}) 生成话术... (第${attempt}次尝试)`);

        // 添加超时控制，防止长时间占用连接
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('请求超时：120秒')), 120000);
        });

        // 构造fieldsInfo
        const fieldsInfo = concatenateAIScriptFields({
          followupType: '',
          scriptTone: '专业医学',
          scriptLength: '详细（5-8分钟）',
          keyContent: '医学重点',
          supplementaryRequirements: ''
        });

        // 使用Promise.race添加超时控制
        const generationPromise = this.aiScriptService.generateFollowupScript({
          customerId: customer.id.toString(),
          followupType: undefined,
          typeId: 3, // 统一使用类型ID为3
          scriptTone: undefined,
          scriptLength: undefined,
          keyContent: undefined,
          supplementaryRequirements: undefined,
          fieldsInfo: fieldsInfo
        });

        const result = await Promise.race([generationPromise, timeoutPromise]) as any;

        const executionTime = Date.now() - startTime;
        console.log(`⏱️  客户 ${customer.name} 处理耗时: ${executionTime}ms`);

        if (result.success) {
          console.log(`✅ 客户 ${customer.name} 话术生成成功`);
          return {
            customerId: customer.id,
            customerName: customer.name,
            success: true,
            content: result.data
          };
        } else {
          console.log(`❌ 客户 ${customer.name} 话术生成失败: ${result.error}`);
          return {
            customerId: customer.id,
            customerName: customer.name,
            success: false,
            error: result.error || result.message
          };
        }
      } catch (error) {
        const executionTime = Date.now() - startTime;
        console.error(`❌ 客户 ${customer.name} 第${attempt}次尝试失败 (耗时: ${executionTime}ms):`, error.message);
        
        // 如果是连接相关错误且还有重试机会，则继续重试
        if (attempt < 3 && (
          error.message.includes('Connection') || 
          error.message.includes('connect') || 
          error.message.includes('timeout') ||
          error.message.includes('ECONNRESET') ||
          error.message.includes('Connection is not established') ||
          error.message.includes('Access denied')
        )) {
          console.log(`⏳ 等待3秒后重试...`);
          await new Promise(resolve => setTimeout(resolve, 3000));
          continue;
        }
        
        // 最后一次重试失败或非连接错误，返回失败结果
        const errorMsg = error.message.includes('超时') ? 
          `${error.message} - 可能由于数据库连接不足或AI服务响应慢` : 
          error.message;
          
        return {
          customerId: customer.id,
          customerName: customer.name,
          success: false,
          error: errorMsg
        };
      }
    }
  }

  /**
   * 并发控制的批量处理
   */
  async processBatchWithConcurrencyControl(customers: Array<{id: number, name: string, gender: string}>): Promise<Array<{
    customerId: number;
    customerName: string;
    success: boolean;
    content?: string;
    error?: string;
  }>> {
    const results: Array<any> = [];
    const total = customers.length;
    
    console.log(`🎯 开始批量处理 ${total} 个客户，并发限制: ${this.concurrencyLimit}`);

    for (let i = 0; i < customers.length; i += this.concurrencyLimit) {
      const batch = customers.slice(i, i + this.concurrencyLimit);
      console.log(`📦 处理批次 ${Math.floor(i / this.concurrencyLimit) + 1}/${Math.ceil(total / this.concurrencyLimit)}，包含 ${batch.length} 个客户`);

      // 并发处理当前批次
      const batchPromises = batch.map(customer => this.generateScriptForCustomer(customer));
      const batchResults = await Promise.all(batchPromises);
      
      results.push(...batchResults);
      
      console.log(`✅ 批次完成，当前进度: ${results.length}/${total}`);
      
      // 批次间暂停，避免过载，并释放连接
      if (i + this.concurrencyLimit < customers.length) {
        console.log(`⏳ 批次间暂停${this.batchDelay/1000}秒，释放数据库连接...`);
        
        // 检查数据库连接健康状态
        const isHealthy = await this.checkDatabaseHealth();
        if (!isHealthy) {
          console.log('⚠️  数据库连接不健康，尝试重连...');
          await this.reconnectDatabase();
        }
        
        // 手动触发垃圾回收，释放可能的内存引用
        if (global.gc) {
          global.gc();
        }
        
        // 监控连接池状态
        await this.logConnectionPoolStatus();
        
        await new Promise(resolve => setTimeout(resolve, this.batchDelay));
      }
    }

    return results;
  }

  /**
   * 导出结果到Excel
   */
  async exportToExcel(results: Array<{
    customerId: number;
    customerName: string;
    success: boolean;
    content?: string;
    error?: string;
  }>): Promise<void> {
    console.log('📋 生成Excel报告...');

    // 准备Excel数据
    const excelData = results.map((result, index) => ({
      '序号': index + 1,
      '客户ID': result.customerId,
      '客户姓名': result.customerName,
      '生成状态': result.success ? '成功' : '失败',
      '话术内容': result.success ? (result.content || '') : '',
      '失败原因': result.success ? '' : (result.error || '未知错误')
    }));

    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // 设置列宽
    worksheet['!cols'] = [
      { width: 8 },   // 序号
      { width: 12 },  // 客户ID
      { width: 15 },  // 客户姓名
      { width: 12 },  // 生成状态
      { width: 50 },  // 话术内容
      { width: 30 }   // 失败原因
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'AI话术生成结果');

    // 生成文件名
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `AI话术批量生成结果_${timestamp}.xlsx`;
    const filePath = path.join(process.cwd(), fileName);

    // 写入文件
    XLSX.writeFile(workbook, filePath);
    
    console.log(`✅ Excel文件已生成: ${filePath}`);
    
    // 输出统计信息
    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;
    
    console.log('\n📊 处理结果统计:');
    console.log(`总客户数: ${results.length}`);
    console.log(`成功生成: ${successCount}`);
    console.log(`生成失败: ${failCount}`);
    console.log(`成功率: ${((successCount / results.length) * 100).toFixed(2)}%`);
  }

  /**
   * 主执行流程
   */
  async run(): Promise<void> {
    try {
      // 1. 初始化
      await this.initialize();

      // 2. 获取客户数据
      const customers = await this.getCustomersWithDiagnosis();
      
      if (customers.length === 0) {
        console.log('⚠️  未找到有诊断结果的客户');
        return;
      }

      // 3. 批量生成话术
      const results = await this.processBatchWithConcurrencyControl(customers);

      // 4. 导出Excel
      await this.exportToExcel(results);

      console.log('🎉 批量生成AI话术任务完成!');
      
    } catch (error) {
      console.error('❌ 脚本执行失败:', error);
    } finally {
      // 5. 清理资源
      console.log('🧹 开始清理资源...');
      
      // 清理数据库连接
      if (this.dataSource && this.dataSource.isInitialized) {
        console.log('📦 关闭独立数据库连接...');
        await this.dataSource.destroy();
        console.log('✅ 数据库连接已关闭');
      }
      
      // 关闭应用
      if (this.app) {
        await this.app.close();
        console.log('🔚 应用已关闭');
      }
    }
  }

  /**
   * 设置并发限制
   */
  setConcurrencyLimit(limit: number): void {
    this.concurrencyLimit = limit;
    console.log(`⚙️  并发限制设置为: ${limit}`);
  }

  /**
   * 设置批次延迟时间
   */
  setBatchDelay(delay: number): void {
    this.batchDelay = delay;
    console.log(`⚙️  批次延迟设置为: ${delay}ms`);
  }

  /**
   * 手动检查和清理数据库连接
   */
  async checkAndCleanupConnections(): Promise<void> {
    try {
      // 强制清理可能的悬挂连接
      const driver = this.dataSource.driver as any;
      if (driver && driver.pool) {
        const pool = driver.pool;
        
        // 记录清理前的状态
        console.log('🧹 清理前连接池状态:');
        await this.logConnectionPoolStatus();
        
        // 如果有清理方法，调用它
        if (typeof pool.releaseConnection === 'function') {
          // 尝试释放空闲连接
          console.log('🔄 正在释放空闲连接...');
        }
        
        // 等待一段时间让连接自然释放
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        console.log('🧹 清理后连接池状态:');
        await this.logConnectionPoolStatus();
      }
    } catch (error) {
      console.log('⚠️  连接清理过程中出现错误:', error.message);
    }
  }
}

// 执行脚本
async function main() {
  const batchGenerator = new BatchGenerateAiScripts();
  
  // 可以通过命令行参数设置并发限制
  const concurrencyArg = process.argv.find(arg => arg.startsWith('--concurrency='));
  if (concurrencyArg) {
    const limit = parseInt(concurrencyArg.split('=')[1]);
    if (!isNaN(limit) && limit > 0 && limit <= 10) { // 最大不超过10
      batchGenerator.setConcurrencyLimit(limit);
    } else {
      console.warn('⚠️  并发限制必须在1-10之间，使用默认值');
    }
  }
  
  // 可以通过命令行参数设置批次延迟
  const delayArg = process.argv.find(arg => arg.startsWith('--delay='));
  if (delayArg) {
    const delay = parseInt(delayArg.split('=')[1]);
    if (!isNaN(delay) && delay >= 1000) { // 最少1秒
      batchGenerator.setBatchDelay(delay);
    } else {
      console.warn('⚠️  批次延迟必须至少1000ms，使用默认值');
    }
  }
  
  console.log('\n📝 使用说明:');
  console.log('  --concurrency=N  设置并发限制 (1-10，默认3)');
  console.log('  --delay=N        设置批次延迟ms (最少1000，默认2000)');
  console.log('  示例: npm run script:batch-ai -- --concurrency=2 --delay=3000\n');
  
  await batchGenerator.run();
}

// 如果直接运行此文件
if (require.main === module) {
  main().catch(console.error);
}

export default BatchGenerateAiScripts;
