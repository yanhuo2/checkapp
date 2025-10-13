/**
 * TCCC服务模块
 * 负责与TCCC后端API交互
 */

class TcccService {
    constructor() {
        this.baseUrl = '/tccc';
        this.availableCallers = [];
    }

    /**
     * 创建自动外呼任务
     * @param {Object} taskData - 任务数据
     * @returns {Promise<Object>} - 创建结果
     */
    async createAutoCalloutTask(taskData) {
        try {
            console.log('开始创建外呼任务:', taskData);

            const response = await fetch(`${this.baseUrl}/auto-callout-task`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(taskData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || '创建任务失败');
            }

            const result = await response.json();
            console.log('任务创建成功:', result);
            
            return result;
        } catch (error) {
            console.error('创建任务失败:', error);
            throw error;
        }
    }

    /**
     * 获取可用的主叫号码列表
     * @returns {Promise<Array>} - 号码列表
     */
    async getAvailableCallers() {
        try {
            console.log('开始获取可用号码列表');

            const response = await fetch(`${this.baseUrl}/available-callers`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || '获取号码列表失败');
            }

            const callers = await response.json();
            console.log('获取到可用号码:', callers);
            
            this.availableCallers = callers;
            return callers;
        } catch (error) {
            console.error('获取号码列表失败:', error);
            throw error;
        }
    }

    /**
     * 获取TCCC配置信息
     * @returns {Promise<Object>} - 配置信息
     */
    async getConfig() {
        try {
            const response = await fetch(`${this.baseUrl}/config`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('获取配置失败');
            }

            return await response.json();
        } catch (error) {
            console.error('获取配置失败:', error);
            throw error;
        }
    }

    /**
     * 健康检查
     * @returns {Promise<Object>} - 健康状态
     */
    async healthCheck() {
        try {
            const response = await fetch(`${this.baseUrl}/health`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('健康检查失败');
            }

            return await response.json();
        } catch (error) {
            console.error('健康检查失败:', error);
            throw error;
        }
    }

    /**
     * 构建任务配置对象
     * @param {Object} formData - 表单数据
     * @param {Array} callees - 被叫号码列表
     * @param {Array} calleeAttributes - 被叫属性列表
     * @returns {Object} - 任务配置对象
     */
    buildTaskConfig(formData, callees, calleeAttributes) {
        const config = {
            callees: callees,
            callers: formData.callers
        };

        // IVR流程ID
        if (formData.ivrId) {
            config.ivrId = parseInt(formData.ivrId);
        }

        // AI坐席ID
        if (formData.aiAgentId) {
            config.aiAgentId = parseInt(formData.aiAgentId);
        }

        // 任务名称
        if (formData.name) {
            config.name = formData.name;
        }

        // 任务描述
        if (formData.description) {
            config.description = formData.description;
        }

        // 不早于时间
        if (formData.notBefore) {
            config.notBefore = TaskUtils.datetimeLocalToTimestamp(formData.notBefore);
        }

        // 不晚于时间
        if (formData.notAfter) {
            config.notAfter = TaskUtils.datetimeLocalToTimestamp(formData.notAfter);
        }

        // 重试次数
        if (formData.tries) {
            config.tries = parseInt(formData.tries);
        }

        // UUI数据
        if (formData.uui) {
            config.uui = formData.uui;
        }

        // 时区
        if (formData.timeZone) {
            config.timeZone = formData.timeZone;
        }

        // 被叫属性
        if (calleeAttributes && calleeAttributes.length > 0) {
            config.calleeAttributes = calleeAttributes;
        }

        return config;
    }

    /**
     * 验证任务配置
     * @param {Object} config - 任务配置
     * @returns {Object} - 验证结果
     */
    validateTaskConfig(config) {
        return FormValidator.validateTaskConfig(config);
    }

    /**
     * 获取缓存的号码列表
     * @returns {Array} - 号码列表
     */
    getCachedCallers() {
        return this.availableCallers;
    }

    /**
     * 清除号码缓存
     */
    clearCallersCache() {
        this.availableCallers = [];
    }

    /**
     * 格式化错误消息
     * @param {Error} error - 错误对象
     * @returns {string} - 格式化后的错误消息
     */
    formatError(error) {
        if (error.message) {
            return error.message;
        }
        if (typeof error === 'string') {
            return error;
        }
        return '未知错误';
    }

    /**
     * 重试请求
     * @param {Function} requestFunc - 请求函数
     * @param {number} maxRetries - 最大重试次数
     * @param {number} delay - 重试延迟（毫秒）
     * @returns {Promise<any>} - 请求结果
     */
    async retryRequest(requestFunc, maxRetries = 3, delay = 1000) {
        let lastError;
        
        for (let i = 0; i < maxRetries; i++) {
            try {
                return await requestFunc();
            } catch (error) {
                lastError = error;
                console.warn(`请求失败，第 ${i + 1}/${maxRetries} 次重试...`);
                
                if (i < maxRetries - 1) {
                    await TaskUtils.sleep(delay);
                }
            }
        }
        
        throw lastError;
    }

    /**
     * 批量创建任务（用于大批量数据分批创建）
     * @param {Array} callees - 被叫号码列表
     * @param {Object} baseConfig - 基础配置
     * @param {number} batchSize - 每批数量
     * @returns {Promise<Array>} - 创建结果列表
     */
    async batchCreateTasks(callees, baseConfig, batchSize = 1000) {
        const results = [];
        const totalBatches = Math.ceil(callees.length / batchSize);

        console.log(`开始批量创建任务，共 ${totalBatches} 批，每批 ${batchSize} 条`);

        for (let i = 0; i < totalBatches; i++) {
            const start = i * batchSize;
            const end = Math.min((i + 1) * batchSize, callees.length);
            const batchCallees = callees.slice(start, end);

            console.log(`创建第 ${i + 1}/${totalBatches} 批任务，包含 ${batchCallees.length} 条数据`);

            try {
                const taskConfig = {
                    ...baseConfig,
                    callees: batchCallees
                };

                const result = await this.createAutoCalloutTask(taskConfig);
                
                results.push({
                    batchIndex: i + 1,
                    start: start + 1,
                    end: end,
                    count: batchCallees.length,
                    success: true,
                    result: result
                });

                toast.info(`第 ${i + 1}/${totalBatches} 批任务创建成功`);

            } catch (error) {
                results.push({
                    batchIndex: i + 1,
                    start: start + 1,
                    end: end,
                    count: batchCallees.length,
                    success: false,
                    error: error.message
                });

                toast.error(`第 ${i + 1}/${totalBatches} 批任务创建失败: ${error.message}`);
            }

            // 批次间延迟，避免请求过快
            if (i < totalBatches - 1) {
                await TaskUtils.sleep(500);
            }
        }

        return results;
    }

    /**
     * 获取批量创建结果统计
     * @param {Array} results - 批量创建结果
     * @returns {Object} - 统计信息
     */
    getBatchStatistics(results) {
        const successCount = results.filter(r => r.success).length;
        const failCount = results.filter(r => !r.success).length;
        const totalCount = results.reduce((sum, r) => sum + r.count, 0);
        const successTotal = results.filter(r => r.success).reduce((sum, r) => sum + r.count, 0);
        const failTotal = results.filter(r => !r.success).reduce((sum, r) => sum + r.count, 0);

        return {
            totalBatches: results.length,
            successBatches: successCount,
            failBatches: failCount,
            totalCallees: totalCount,
            successCallees: successTotal,
            failCallees: failTotal,
            successRate: totalCount > 0 ? (successTotal / totalCount * 100).toFixed(2) + '%' : '0%'
        };
    }
}

// 导出到全局
window.TcccService = TcccService;
