import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ContentFormatConversionService } from '../src/ai-script/services/content-format-conversion.service';

/**
 * AI话术内容格式转换脚本
 * 用法：
 * - npm run script:convert-content (默认转换5条)
 * - npm run script:convert-content 10 (转换10条)
 * - npm run script:convert-content all (转换所有)
 */
async function main() {
  console.log('=== AI话术内容格式转换脚本 ===');
  
  // 获取命令行参数
  const limitArg = process.argv[2];
  let limit = 5; // 默认5条
  
  if (limitArg === 'all') {
    limit = 999999; // 设置一个大数值表示全部
    console.log('转换模式: 全部记录');
  } else if (limitArg && !isNaN(parseInt(limitArg))) {
    limit = parseInt(limitArg);
    console.log(`转换模式: ${limit} 条记录`);
  } else {
    console.log(`转换模式: ${limit} 条记录 (默认)`);
  }

  try {
    // 创建NestJS应用实例
    console.log('正在初始化应用...');
    const app = await NestFactory.createApplicationContext(AppModule);
    
    // 获取转换服务
    const conversionService = app.get(ContentFormatConversionService);
    
    // 先获取统计信息
    console.log('\n=== 转换前统计信息 ===');
    const beforeStats = await conversionService.getConversionStatistics();
    console.log(`总记录数: ${beforeStats.totalRecords}`);
    console.log(`HTML格式记录: ${beforeStats.htmlFormatRecords}`);
    console.log(`Markdown格式记录: ${beforeStats.markdownFormatRecords}`);
    
    // 确认是否继续
    if (beforeStats.markdownFormatRecords === 0) {
      console.log('\n没有需要转换的Markdown格式记录，脚本退出。');
      await app.close();
      return;
    }
    
    console.log('\n=== 开始转换 ===');
    
    // 执行转换
    const result = await conversionService.convertMarkdownToHtml(limit);
    
    // 显示转换结果
    console.log('\n=== 转换结果 ===');
    console.log(`总处理记录数: ${result.totalProcessed}`);
    console.log(`成功转换记录数: ${result.convertedCount}`);
    console.log(`跳过记录数: ${result.skippedCount}`);
    console.log(`错误记录数: ${result.errorCount}`);
    
    // 显示详细信息
    if (result.details.length > 0) {
      console.log('\n=== 详细信息 ===');
      result.details.forEach((detail, index) => {
        console.log(`${index + 1}. ID: ${detail.id}, 状态: ${detail.status}, 原长度: ${detail.originalLength}, 新长度: ${detail.convertedLength}`);
        if (detail.error) {
          console.log(`   错误: ${detail.error}`);
        }
      });
    }
    
    // 获取转换后统计信息
    console.log('\n=== 转换后统计信息 ===');
    const afterStats = await conversionService.getConversionStatistics();
    console.log(`总记录数: ${afterStats.totalRecords}`);
    console.log(`HTML格式记录: ${afterStats.htmlFormatRecords}`);
    console.log(`Markdown格式记录: ${afterStats.markdownFormatRecords}`);
    
    console.log('\n=== 转换完成 ===');
    
    // 关闭应用
    await app.close();
    
  } catch (error) {
    console.error('脚本执行失败:', error);
    process.exit(1);
  }
}

// 执行主函数
if (require.main === module) {
  main().catch((error) => {
    console.error('脚本执行出错:', error);
    process.exit(1);
  });
}

export { main };
