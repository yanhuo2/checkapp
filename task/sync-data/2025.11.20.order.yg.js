/**
 * 订单业务类型同步脚本
 * 用途：一次性同步订单的 bizType 和 subBizType 到数据库
 * 使用方法：node task/sync-data/2025.11.20.order.yg.js [--force] [--retry-failed] [--concurrency=10]
 * 
 * 参数说明：
 * --force         强制重新执行所有订单，忽略缓存记录
 * --retry-failed  只重新执行上次失败的订单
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
const CACHE_FILE = path.join(CACHE_DIR, 'order-sync-yg-progress.json');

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
    baseURL: 'http://220.177.40.111:18080/hymn-public/peis/public/openapi',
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
        successOrderIds: [],
        failedOrderIds: [],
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
 * 查询 bizType 为空的订单及其对应的 API Order ID
 * @param {number} apiId - API ID，默认 22
 */
async function fetchOrdersWithEmptyBizType(apiId = 22) {
    try {
        const result = await dataSource.query(
            `SELECT 
                o.ID as order_id,
                o.Order_Code as order_code,
                o.bizType,
                o.subBizType,
                m.api_order_id,
                m.api_id
            FROM Orders o
            INNER JOIN Order_Hash_Mapping m ON o.ID = m.order_id
            WHERE m.api_id = ? 
                AND (o.bizType IS NULL OR o.bizType = '' OR o.subBizType IS NULL OR o.subBizType = '')
            ORDER BY o.ID`,
            [apiId]
        );
        console.log(`✓ 查询到 ${result.length} 条 bizType 为空的订单\n`);
        return result;
    } catch (error) {
        console.error('✗ 查询订单失败:', error.message);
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
            params: { id: apiOrderId, __tenant: '3A0F6E2A-BF07-45F8-F228-776103260605' },
        });
        return response.data;
    } catch (error) {
        console.error(`✗ 获取订单详情失败 (API Order ID: ${apiOrderId}):`, error.message);
        throw error;
    }
}

/**
 * 更新订单的 bizType 和 subBizType 字段
 * @param {number} orderId - 订单ID
 * @param {string} bizType - 业务类型
 * @param {string} subBizType - 子业务类型
 */
async function updateOrderBizType(orderId, bizType, subBizType) {
    try {
        await dataSource.query(
            'UPDATE Orders SET BizType = ?, SubBizType = ? WHERE ID = ?',
            [bizType, subBizType, orderId]
        );
        console.log(`  ✓ 更新订单 BizType: ${bizType}, SubBizType: ${subBizType}`);
        return true;
    } catch (error) {
        console.error(`✗ 更新订单失败 (Order ID: ${orderId}):`, error.message);
        throw error;
    }
}

/**
 * 处理单个订单记录
 * @param {Object} orderRecord - 订单数据（包含 order_id 和 api_order_id）
 * @param {number} current - 当前处理的序号
 * @param {number} total - 总数
 * @param {Object} progress - 进度对象
 */
async function processOrderMapping(orderRecord, current, total, progress) {
    try {
        console.log(`\n[${current}/${total}] 处理订单: Order ID=${orderRecord.order_id}, Code=${orderRecord.order_code}, API Order ID=${orderRecord.api_order_id}`);
        console.log(`  当前 bizType: ${orderRecord.bizType || '(空)'}, subBizType: ${orderRecord.subBizType || '(空)'}`);

        // 1. 调用接口获取订单详情
        console.log('  正在获取订单详情...');
        const orderDetail = await fetchOrderDetail(orderRecord.api_order_id);

        if (!orderDetail) {
            console.log('  ✗ 接口返回数据为空');
            return false;
        }

        console.log(`  ✓ 获取订单详情成功: ${orderDetail.code}`);

        // 2. 更新订单的 bizType 和 subBizType
        if (orderDetail.bizType !== undefined || orderDetail.subBizType !== undefined) {
            await updateOrderBizType(
                orderRecord.order_id,
                orderDetail.bizType,
                orderDetail.subBizType
            );
        } else {
            console.log('  ⚠ 接口未返回 bizType 或 subBizType 数据');
        }

        console.log(`✓ 订单处理完成: Order ID=${orderRecord.order_id}`);

        // 记录到缓存（成功）
        if (!progress.processedOrderIds.includes(orderRecord.order_id)) {
            progress.processedOrderIds.push(orderRecord.order_id);
        }
        if (!progress.successOrderIds.includes(orderRecord.order_id)) {
            progress.successOrderIds.push(orderRecord.order_id);
        }
        // 从失败列表中移除（如果之前失败过）
        const failedIndex = progress.failedOrderIds.indexOf(orderRecord.order_id);
        if (failedIndex > -1) {
            progress.failedOrderIds.splice(failedIndex, 1);
        }
        progress.successCount++;
        await saveProgress(progress);

        return true;
    } catch (error) {
        console.error(`✗ 处理订单失败 (Order ID: ${orderRecord.order_id}):`, error.message);

        // 失败也记录到缓存，但标记为失败
        if (!progress.processedOrderIds.includes(orderRecord.order_id)) {
            progress.processedOrderIds.push(orderRecord.order_id);
        }
        if (!progress.failedOrderIds.includes(orderRecord.order_id)) {
            progress.failedOrderIds.push(orderRecord.order_id);
        }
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
    console.log('订单业务类型同步脚本（并发模式）');
    console.log('========================================\n');

    // 解析命令行参数
    const args = process.argv.slice(2);
    const forceReset = args.includes('--force');
    const retryFailed = args.includes('--retry-failed');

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

        // 确保缓存结构包含新字段（向后兼容）
        if (!progress.successOrderIds) progress.successOrderIds = [];
        if (!progress.failedOrderIds) progress.failedOrderIds = [];

        if (forceReset) {
            console.log('🔄 检测到 --force 参数，清除缓存并重新执行所有订单\n');
            clearCache();
            progress = {
                processedOrderIds: [],
                successOrderIds: [],
                failedOrderIds: [],
                successCount: 0,
                failCount: 0,
                lastUpdated: null,
            };
        } else if (retryFailed) {
            if (progress.failedOrderIds.length > 0) {
                console.log('🔄 检测到 --retry-failed 参数，只重新执行失败的订单');
                console.log(`   ✗ 失败订单数: ${progress.failedOrderIds.length} 条`);
                console.log(`   ✓ 成功订单数: ${progress.successOrderIds.length} 条`);
                console.log(`   ⏰ 上次更新: ${progress.lastUpdated || '未知'}`);
                console.log('\n🔄 开始重试失败的订单...\n');
                // 从 processedOrderIds 中移除失败的订单，以便重新处理
                progress.processedOrderIds = progress.processedOrderIds.filter(
                    id => !progress.failedOrderIds.includes(id)
                );
                // 重置失败计数
                progress.failCount = 0;
            } else {
                console.log('✅ 没有失败的订单需要重试\n');
            }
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

        // 3. 查询 bizType 为空的订单
        console.log('正在查询 bizType 为空的订单 (api_id=22)...');
        const ordersWithEmptyBizType = await fetchOrdersWithEmptyBizType(22);

        if (ordersWithEmptyBizType.length === 0) {
            console.log('✅ 没有找到 bizType 为空的订单，所有订单都已有 bizType！');
            return;
        }

        // 4. 过滤已处理的订单
        const pendingOrders = ordersWithEmptyBizType.filter(
            order => !progress.processedOrderIds.includes(order.order_id)
        );

        if (pendingOrders.length === 0) {
            console.log('\n✅ 所有订单已处理完成！');
            if (retryFailed && progress.failedOrderIds.length === 0) {
                console.log('\n💡 所有失败的订单已重试完成！');
            }
            console.log('\n💡 如需重新执行所有订单，请使用: node task/sync-data/2025.11.20.order.yg.js --force');
            console.log('💡 如需重试失败订单，请使用: node task/sync-data/2025.11.20.order.yg.js --retry-failed\n');
            return;
        }

        const totalCount = ordersWithEmptyBizType.length;
        const pendingCount = pendingOrders.length;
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
            pendingOrders,
            concurrency,
            async (order, index) => {
                const currentIndex = processedCount + pendingOrders.indexOf(order) + 1;
                const pendingIndex = pendingOrders.indexOf(order) + 1;

                console.log(`\n🔄 [${pendingIndex}/${pendingCount}] 开始处理: Order ID=${order.order_id}`);
                const result = await processOrderMapping(order, currentIndex, totalCount, progress);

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
    updateOrderBizType,
};
