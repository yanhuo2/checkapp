/**
 * 订单数据同步脚本
 * 用途：一次性同步订单数据到数据库
 * 使用方法：node task/sync-data/2025.10.28.order.js [--force] [--concurrency=10]
 * 
 * 参数说明：
 * --force         强制重新执行所有订单，忽略缓存记录
 * --concurrency   并发数量，默认为 10（建议范围: 5-20）
 */

const axios = require('axios');
const { DataSource } = require('typeorm');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// 加载环境变量
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * 缓存配置
 */
const CACHE_DIR = path.resolve(__dirname, '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'order-sync-progress.json');

/**
 * 并发控制配置
 */
const DEFAULT_CONCURRENCY = 10; // 默认并发数

/**
 * 数据库连接配置
 */
const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE || 'check_in_app',
    entities: [path.resolve(__dirname, '../../dist/src/**/*.entity.js')],
    synchronize: false,
    logging: false,
    charset: 'utf8mb4',
    timezone: '+08:00',
    driver: require('mysql2'),
});

/**
 * API配置
 */
const API_CONFIG = {
    baseURL: 'http://hgzxyy-public.medicheck.com.cn:13080/peis/ds/public/openapi',
};

/**
 * 确保缓存目录存在
 */
function ensureCacheDirectory() {
    if (!fs.existsSync(CACHE_DIR)) {
        fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
}

/**
 * 读取缓存进度
 * @returns {Object} 缓存的进度信息
 */
function loadProgress() {
    try {
        if (fs.existsSync(CACHE_FILE)) {
            const data = fs.readFileSync(CACHE_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.warn('⚠ 读取缓存文件失败，将重新开始:', error.message);
    }
    return {
        processedOrderIds: [],
        successCount: 0,
        failCount: 0,
        lastUpdated: null,
    };
}

/**
 * 缓存写入锁（防止并发写入冲突）
 */
let cacheLock = Promise.resolve();

/**
 * 保存进度到缓存（支持并发安全）
 * @param {Object} progress - 进度信息
 */
function saveProgress(progress) {
    // 使用锁机制，确保串行写入
    cacheLock = cacheLock.then(() => {
        try {
            ensureCacheDirectory();
            progress.lastUpdated = new Date().toISOString();
            fs.writeFileSync(CACHE_FILE, JSON.stringify(progress, null, 2), 'utf8');
        } catch (error) {
            console.error('⚠ 保存缓存文件失败:', error.message);
        }
    });
    return cacheLock;
}

/**
 * 清除缓存
 */
function clearCache() {
    try {
        if (fs.existsSync(CACHE_FILE)) {
            fs.unlinkSync(CACHE_FILE);
            console.log('✓ 缓存已清除\n');
        }
    } catch (error) {
        console.error('⚠ 清除缓存失败:', error.message);
    }
}

/**
 * 从 order_hash_mapping 表获取需要同步的订单映射数据
 * @param {number} apiId - API ID，默认 23
 */
async function fetchOrderMappings(apiId = 23) {
    try {
        const result = await dataSource.query(
            'SELECT * FROM Order_Hash_Mapping WHERE api_id = ? ORDER BY ID',
            [apiId]
        );
        console.log(`✓ 从 Order_Hash_Mapping 表获取到 ${result.length} 条记录\n`);
        return result;
    } catch (error) {
        console.error('✗ 查询 Order_Hash_Mapping 表失败:', error.message);
        throw error;
    }
}

/**
 * 调用接口获取订单详情
 * @param {string} apiOrderId - 接口订单ID
 */
async function fetchOrderDetail(apiOrderId) {
    try {
        const response = await axios.get(`${API_CONFIG.baseURL}/order/get`, {
            params: { id: apiOrderId },
        });
        return response.data;
    } catch (error) {
        console.error(`✗ 获取订单详情失败 (API Order ID: ${apiOrderId}):`, error.message);
        throw error;
    }
}

/**
 * 更新订单的 cost 和 charge 字段
 * @param {number} orderId - 订单ID
 * @param {number} cost - 成本
 * @param {number} charge - 费用
 */
async function updateOrderCostAndCharge(orderId, cost, charge) {
    try {
        await dataSource.query(
            'UPDATE Orders SET Cost = ?, Charge = ? WHERE ID = ?',
            [cost, charge, orderId]
        );
        console.log(`  ✓ 更新订单 Cost: ${cost}, Charge: ${charge}`);
        return true;
    } catch (error) {
        console.error(`✗ 更新订单失败 (Order ID: ${orderId}):`, error.message);
        throw error;
    }
}

/**
 * 获取订单关联的所有 Summary
 * @param {number} orderId - 订单ID
 */
async function getOrderSummaries(orderId) {
    try {
        const result = await dataSource.query(
            `SELECT 
                os.ID as orderSummaryId,
                os.OrderID,
                os.SummaryID,
                s.diagnosisCode,
                s.diagnosisName,
                s.isCritical
            FROM Order_Summary os
            LEFT JOIN Summary s ON os.SummaryID = s.ID
            WHERE os.OrderID = ?
            ORDER BY os.ID`,
            [orderId]
        );
        return result;
    } catch (error) {
        console.error(`✗ 获取订单关联的 Summary 失败 (Order ID: ${orderId}):`, error.message);
        throw error;
    }
}

/**
 * 更新 Summary 的 isCritical 字段
 * @param {number} summaryId - Summary ID
 * @param {boolean} isCritical - 是否危急
 */
async function updateSummaryIsCritical(summaryId, isCritical) {
    try {
        const isCriticalValue = isCritical ? 1 : 0;
        await dataSource.query(
            'UPDATE Summary SET isCritical = ? WHERE ID = ?',
            [isCriticalValue, summaryId]
        );
        return true;
    } catch (error) {
        console.error(`✗ 更新 Summary isCritical 失败 (Summary ID: ${summaryId}):`, error.message);
        throw error;
    }
}

/**
 * 处理单个订单映射记录
 * @param {Object} mapping - 订单映射数据
 * @param {number} current - 当前处理的序号
 * @param {number} total - 总数
 * @param {Object} progress - 进度对象
 */
async function processOrderMapping(mapping, current, total, progress) {
    try {
        console.log(`\n[${current}/${total}] 处理订单映射: Order ID=${mapping.order_id}, API Order ID=${mapping.api_order_id}`);

        // 1. 调用接口获取订单详情
        console.log('  正在获取订单详情...');
        const orderDetail = await fetchOrderDetail(mapping.api_order_id);

        if (!orderDetail) {
            console.log('  ✗ 接口返回数据为空');
            return false;
        }

        console.log(`  ✓ 获取订单详情成功: ${orderDetail.code}`);

        // 2. 更新订单的 cost 和 charge
        if (orderDetail.cost !== undefined || orderDetail.charge !== undefined) {
            await updateOrderCostAndCharge(
                mapping.order_id,
                orderDetail.cost,
                orderDetail.charge
            );
        }

        // 3. 处理 summaries 数据
        if (orderDetail.summaries && orderDetail.summaries.length > 0) {
            console.log(`  正在处理 ${orderDetail.summaries.length} 条 Summary 数据...`);

            // 获取数据库中该订单关联的所有 Summary
            const dbSummaries = await getOrderSummaries(mapping.order_id);
            console.log(`  ✓ 数据库中找到 ${dbSummaries.length} 条 Summary 记录`);

            // 遍历接口返回的 summaries，更新 isCritical
            for (const apiSummary of orderDetail.summaries) {
                // 通过 diagnosisName 匹配数据库中的 Summary
                const matchedSummary = dbSummaries.find(
                    dbSum => dbSum.diagnosisName === apiSummary.diagnosisName
                );

                if (matchedSummary) {
                    await updateSummaryIsCritical(
                        matchedSummary.SummaryID,
                        apiSummary.isCritical
                    );
                    console.log(`    ✓ 更新 Summary "${apiSummary.diagnosisName}" isCritical=${apiSummary.isCritical}`);
                } else {
                    console.log(`    ⚠ 未找到匹配的 Summary: ${apiSummary.diagnosisName}`);
                }
            }
        }

        console.log(`✓ 订单处理完成: Order ID=${mapping.order_id}`);

        // 记录到缓存
        progress.processedOrderIds.push(mapping.order_id);
        progress.successCount++;
        await saveProgress(progress);

        return true;
    } catch (error) {
        console.error(`✗ 处理订单映射失败 (Order ID: ${mapping.order_id}):`, error.message);

        // 失败也记录到缓存，但标记为失败
        progress.processedOrderIds.push(mapping.order_id);
        progress.failCount++;
        await saveProgress(progress);

        return false;
    }
}

/**
 * 并发控制函数：批量处理订单，控制并发数量
 * @param {Array} tasks - 任务列表
 * @param {number} concurrency - 并发数量
 * @param {Function} taskHandler - 任务处理函数
 */
async function processConcurrently(tasks, concurrency, taskHandler) {
    const results = [];
    const executing = [];

    for (const task of tasks) {
        const promise = taskHandler(task).then(result => {
            executing.splice(executing.indexOf(promise), 1);
            return result;
        });

        results.push(promise);
        executing.push(promise);

        if (executing.length >= concurrency) {
            await Promise.race(executing);
        }
    }

    return Promise.all(results);
}

/**
 * 主函数
 */
async function main() {
    console.log('========================================');
    console.log('订单数据同步脚本（并发模式）');
    console.log('========================================\n');

    // 解析命令行参数
    const args = process.argv.slice(2);
    const forceReset = args.includes('--force');

    // 解析并发数参数
    let concurrency = DEFAULT_CONCURRENCY;
    const concurrencyArg = args.find(arg => arg.startsWith('--concurrency='));
    if (concurrencyArg) {
        const value = parseInt(concurrencyArg.split('=')[1], 10);
        if (!isNaN(value) && value > 0 && value <= 50) {
            concurrency = value;
        } else {
            console.warn(`⚠ 无效的并发数参数，使用默认值: ${DEFAULT_CONCURRENCY}\n`);
        }
    }

    console.log(`⚡ 并发数: ${concurrency}\n`);

    try {
        // 1. 处理缓存
        let progress = loadProgress();

        if (forceReset) {
            console.log('🔄 检测到 --force 参数，清除缓存并重新执行所有订单\n');
            clearCache();
            progress = {
                processedOrderIds: [],
                successCount: 0,
                failCount: 0,
                lastUpdated: null,
            };
        } else if (progress.processedOrderIds.length > 0) {
            console.log('📦 检测到上次执行缓存:');
            console.log(`   ✓ 已处理: ${progress.processedOrderIds.length} 条`);
            console.log(`   ✓ 成功: ${progress.successCount} 条`);
            console.log(`   ✗ 失败: ${progress.failCount} 条`);
            console.log(`   ⏰ 上次更新: ${progress.lastUpdated || '未知'}`);
            console.log('\n🔄 继续未完成的订单...\n');
        } else {
            console.log('🆕 首次执行，开始处理所有订单\n');
        }

        // 2. 初始化数据库连接
        console.log('正在连接数据库...');
        await dataSource.initialize();
        console.log('✓ 数据库连接成功\n');

        // 3. 从 Order_Hash_Mapping 表获取数据
        console.log('正在查询 Order_Hash_Mapping 表 (api_id=23)...');
        const orderMappings = await fetchOrderMappings(23);

        if (orderMappings.length === 0) {
            console.log('✗ 没有找到需要同步的订单映射数据');
            return;
        }

        // 4. 过滤已处理的订单
        const pendingMappings = orderMappings.filter(
            mapping => !progress.processedOrderIds.includes(mapping.order_id)
        );

        if (pendingMappings.length === 0) {
            console.log('\n✅ 所有订单已处理完成！');
            console.log('\n💡 如需重新执行，请使用: node task/sync-data/2025.10.28.order.js --force\n');
            return;
        }

        const totalCount = orderMappings.length;
        const pendingCount = pendingMappings.length;
        const processedCount = totalCount - pendingCount;

        console.log(`\n📊 执行计划:`);
        console.log(`   📦 总订单数: ${totalCount} 条`);
        console.log(`   ✅ 已完成: ${processedCount} 条`);
        console.log(`   ⏳ 待处理: ${pendingCount} 条`);
        console.log(`   ⚡ 并发数: ${concurrency}\n`);
        console.log('========================================\n');

        // 5. 并发处理待处理的订单
        const startTime = Date.now();
        let completedInBatch = 0;

        await processConcurrently(
            pendingMappings,
            concurrency,
            async (mapping, index) => {
                const currentIndex = processedCount + pendingMappings.indexOf(mapping) + 1;
                const pendingIndex = pendingMappings.indexOf(mapping) + 1;

                console.log(`\n🔄 [${pendingIndex}/${pendingCount}] 开始处理: Order ID=${mapping.order_id}`);
                const result = await processOrderMapping(mapping, currentIndex, totalCount, progress);

                completedInBatch++;

                // 每处理一批后输出进度
                if (completedInBatch % concurrency === 0 || completedInBatch === pendingCount) {
                    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
                    const speed = (completedInBatch / elapsed).toFixed(2);
                    console.log(`\n📊 批次进度: ${completedInBatch}/${pendingCount} | 速度: ${speed} 条/秒 | 耗时: ${elapsed}s`);
                    console.log(`📊 总体进度: ${progress.processedOrderIds.length}/${totalCount} | ✓ 成功: ${progress.successCount} | ✗ 失败: ${progress.failCount}`);
                    console.log('----------------------------------------');
                }

                return result;
            }
        );

        // 6. 输出最终统计信息
        const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(2);
        const avgSpeed = (pendingCount / totalElapsed).toFixed(2);

        console.log('\n========================================');
        console.log('🎉 同步完成');
        console.log('========================================');
        console.log(`✓ 成功: ${progress.successCount} 条`);
        console.log(`✗ 失败: ${progress.failCount} 条`);
        console.log(`📦 总计: ${totalCount} 条`);
        console.log(`📈 成功率: ${((progress.successCount / totalCount) * 100).toFixed(2)}%`);
        console.log(`⏱  本次耗时: ${totalElapsed}s`);
        console.log(`⚡ 平均速度: ${avgSpeed} 条/秒`);
        console.log(`⚙️  并发数: ${concurrency}`);
        console.log('========================================\n');

        // 7. 执行完成后清除缓存
        if (progress.processedOrderIds.length === totalCount) {
            console.log('✨ 所有订单处理完成，清除缓存文件');
        }

    } catch (error) {
        console.error('\n✗ 脚本执行失败:', error.message);
        console.error(error.stack);
        console.log('\n💡 提示: 修复问题后可直接重新运行脚本，会从上次中断处继续\n');
        process.exit(1);
    } finally {
        // 8. 关闭数据库连接
        if (dataSource.isInitialized) {
            await dataSource.destroy();
            console.log('✓ 数据库连接已关闭');
        }
    }
}

// 执行主函数
if (require.main === module) {
    main().catch(error => {
        console.error('未处理的错误:', error);
        process.exit(1);
    });
}

module.exports = {
    fetchOrderDetail,
    updateOrderCostAndCharge,
    updateSummaryIsCritical,
};
