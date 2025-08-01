/**
 * CallCenter API 集成类
 * 单例模式，用于与呼叫中心系统进行数据交互
 * 
 * @author 健康管理系统
 * @version 1.0.0
 */

// 任务状态枚举 (转换自C#枚举)
const TaskProgress = {
    // 准备中
    Initial: 0,
    // 待执行  
    Pending: 10,
    // 执行中
    Processing: 20,
    // 已完成
    Completed: 90,
    // 已取消
    Canceled: -1,
    // 获取状态显示名称
    getDisplayName: function (value) {
        const names = {
            0: '准备中',
            10: '待执行',
            20: '执行中',
            90: '已完成',
            '-1': '已取消'
        };
        return names[value] || '未知状态';
    },
    // 获取状态样式类名
    getStatusClass: function (value) {
        const classes = {
            0: 'status-initial',
            10: 'status-pending',
            20: 'status-processing',
            90: 'status-completed',
            '-1': 'status-canceled'
        };
        return classes[value] || 'status-unknown';
    }
};

// 血脂风险等级枚举
const LipidRiskLevel = {
    Normal: 0,
    Low: 1,
    Medium: 2,
    High: 3,
    VeryHigh: 4,
    getDisplayName: function (level) {
        const names = {
            0: '正常',
            1: '低风险',
            2: '中风险',
            3: '高风险',
            4: '极高风险'
        };
        return names[level] || '未知';
    },
    getRiskClass: function (level) {
        const classes = {
            0: 'risk-normal',
            1: 'risk-low',
            2: 'risk-medium',
            3: 'risk-high',
            4: 'risk-very-high'
        };
        return classes[level] || 'risk-unknown';
    }
};

/**
 * CallCenter 单例类
 */
class CallCenter {
    constructor() {
        if (CallCenter.instance) {
            return CallCenter.instance;
        }

        // API配置
        this.baseUrl = 'https://healthcheck.pro.hygeian.com.cn';
        this.identityUrl = '/cloud-services/api-identity/api/account/request-token-by-verification-code';
        this.callCenterUrl = '/cloud-callcenter/api-callcenter/api/job-mgmt';
        this.apiVersion = '1.0';

        // 认证信息
        this.accessToken = null;
        this.tokenType = 'Bearer';
        this.refreshToken = null;
        this.isAuthenticated = false;

        // 缓存数据
        this.taskGroups = [];
        this.currentCustomers = [];

        CallCenter.instance = this;
    }

    /**
     * 获取单例实例
     */
    static getInstance() {
        if (!CallCenter.instance) {
            CallCenter.instance = new CallCenter();
        }
        return CallCenter.instance;
    }

    /**
     * 检查是否已登录
     */
    isLoggedIn() {
        return this.isAuthenticated && this.accessToken !== null;
    }

    /**
     * 登录到CallCenter系统
     * @param {string} phoneNumber - 手机号码
     * @param {string} verificationCode - 验证码
     */
    async login(phoneNumber = '15155121779', verificationCode = '000000') {
        try {
            const loginData = {
                systemId: 'callcenter',
                clientId: 'client-institution-admin',
                phoneNumber: phoneNumber,
                verificationCode: verificationCode,
                // __tenant: '3a0f6e2a-bf07-45f8-f228-776103260605'
            };

            const response = await this.makeRequest(
                `${this.identityUrl}?api-version=${this.apiVersion}&__tenant=3a0f6e2a-bf07-45f8-f228-776103260605`,
                'POST',
                loginData,
                false // 登录请求不需要认证头
            );

            if (response && response.accessToken) {
                this.accessToken = response.accessToken;
                this.tokenType = response.tokenType || 'Bearer';
                this.refreshToken = response.refreshToken;
                this.isAuthenticated = true;

                console.log('CallCenter 登录成功');
                return true;
            } else {
                throw new Error('登录响应无效');
            }
        } catch (error) {
            console.error('CallCenter 登录失败:', error);
            this.isAuthenticated = false;
            throw error;
        }
    }

    /**
     * 获取任务列表(任务组)
     * @param {Object} params - 查询参数
     */
    async fetchTaskList(params = {}) {
        await this.ensureAuthenticated();

        const defaultParams = {
            projectId: null,
            name: null,
            startDateTime: null,
            endDateTime: null,
            isCompleted: false,
            isExpiredHidden: null,
            sorting: null,
            skipCount: 0,
            maxResultCount: 999
        };

        const requestParams = { ...defaultParams, ...params };

        try {
            const response = await this.makeRequest(
                `${this.callCenterUrl}/list-job-group?api-version=${this.apiVersion}`,
                'POST',
                requestParams
            );

            if (response && response.items) {
                this.taskGroups = response.items;
                console.log(`获取到 ${response.items.length} 个任务组`);
                return response;
            }
            return null;
        } catch (error) {
            console.error('获取任务列表失败:', error);
            throw error;
        }
    }

    /**
     * 获取客户列表
     * @param {string} jobGroupId - 任务组ID
     * @param {Object} params - 查询参数
     */
    async fetchCustomerList(jobGroupId, params = {}) {
        await this.ensureAuthenticated();

        const defaultParams = {
            jobGroupId: jobGroupId,
            projectId: null,
            customerId: null,
            orderFlowno: null,
            keyword: '',
            startDateTime: null,
            endDateTime: null,
            progresses: [],
            isExpiredHidden: null,
            sorting: null,
            skipCount: 0,
            maxResultCount: 999
        };

        const requestParams = { ...defaultParams, ...params };

        try {
            const response = await this.makeRequest(
                `${this.callCenterUrl}/list-job?api-version=${this.apiVersion}`,
                'POST',
                requestParams
            );

            if (response && response.items) {
                this.currentCustomers = response.items;
                console.log(`获取到 ${response.items.length} 个客户`);
                return response;
            }
            return null;
        } catch (error) {
            console.error('获取客户列表失败:', error);
            throw error;
        }
    }

    /**
     * 确保已认证，如果未认证则自动登录
     */
    async ensureAuthenticated() {
        if (!this.isLoggedIn()) {
            await this.login();
        }
    }

    /**
     * 发起HTTP请求
     * @param {string} url - 请求URL
     * @param {string} method - 请求方法
     * @param {Object} data - 请求数据
     * @param {boolean} needAuth - 是否需要认证头
     */
    async makeRequest(url, method = 'GET', data = null, needAuth = true) {
        const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;

        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                '__tenant': '3a0f6e2a-bf07-45f8-f228-776103260605'
            }
        };

        // 添加认证头
        if (needAuth && this.accessToken) {
            options.headers['Authorization'] = `${this.tokenType} ${this.accessToken}`;
        }

        // 添加请求体
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(fullUrl, options);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            console.error('HTTP请求失败:', error);
            throw error;
        }
    }

    /**
     * 清除认证信息
     */
    logout() {
        this.accessToken = null;
        this.refreshToken = null;
        this.isAuthenticated = false;
        this.taskGroups = [];
        this.currentCustomers = [];
        console.log('CallCenter 已登出');
    }

    /**
     * 将CallCenter任务数据转换为UI展示格式
     * @param {Array} taskGroups - 任务组数据
     */
    transformTaskGroupsToUI(taskGroups) {
        return taskGroups.map(group => ({
            id: group.id,
            name: group.name,
            projectName: group.project ? group.project.name : '',
            institutionName: group.institution ? group.institution.name : '',
            startDateTime: group.startDateTime,
            endDateTime: group.endDateTime,
            totalCount: group.totalCount || 0,
            completedCount: group.completedCount || 0,
            pendingCount: (group.totalCount || 0) - (group.completedCount || 0),
            progressPercentage: group.totalCount > 0 ? Math.round((group.completedCount / group.totalCount) * 100) : 0
        }));
    }

    /**
     * 将CallCenter客户数据转换为UI展示格式
     * @param {Array} customers - 客户数据
     */
    transformCustomersToUI(customers) {
        return customers.map(job => {
            const customer = job.customer || {};
            const content = this.parseJobContent(job.content);

            return {
                id: job.id,
                customerId: job.customerId,
                customerName: customer.name || job.contactName || '未知客户',
                customerPhone: customer.mobilePhone || job.contactPhone || '无电话',
                gender: customer.gender || '未知',
                age: this.calculateAge(customer.dob),
                orderFlowno: job.orderFlowno || '',

                // 任务相关
                taskStatus: job.progress,
                taskStatusText: TaskProgress.getDisplayName(job.progress),
                taskStatusClass: TaskProgress.getStatusClass(job.progress),

                // 通话相关
                lastContactedDateTime: job.lastContactedDateTime,
                lastContactedSeat: job.lastContactedSeat || '未分配',
                lastContactedStatus: job.lastContactedStatus || '未联系',
                lastContactedDuration: job.lastContactedDuration || 0,
                cooperationLevel: job.lastCoopLevel || 0,

                // 预计下次拨打时间 (简单计算，可以根据业务规则调整)
                nextCallTime: this.calculateNextCallTime(job),

                // 血脂风险等级 (从体检内容中解析)
                lipidRiskLevel: this.extractLipidRiskLevel(content),

                // 机构信息
                institutionName: job.institution ? job.institution.name : '',

                // 原始数据，用于详细展示
                rawData: job,
                medicalContent: content
            };
        });
    }

    /**
     * 解析任务内容JSON
     * @param {string} contentStr - 内容字符串
     */
    parseJobContent(contentStr) {
        try {
            return contentStr ? JSON.parse(contentStr) : {};
        } catch (error) {
            console.warn('解析任务内容失败:', error);
            return {};
        }
    }

    /**
     * 计算年龄
     * @param {string} dobStr - 出生日期字符串
     */
    calculateAge(dobStr) {
        if (!dobStr) return '未知';

        try {
            const dob = new Date(dobStr);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const monthDiff = today.getMonth() - dob.getMonth();

            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                age--;
            }

            return age;
        } catch (error) {
            console.warn('计算年龄失败:', error);
            return '未知';
        }
    }

    /**
     * 计算预计下次拨打时间
     * @param {Object} job - 任务数据
     */
    calculateNextCallTime(job) {
        // 简单的业务规则：如果从未联系过，显示"立即"; 否则根据上次联系时间+间隔
        if (!job.lastContactedDateTime) {
            return '立即';
        }

        try {
            const lastCall = new Date(job.lastContactedDateTime);
            const now = new Date();

            // 简单规则：根据客户配合度决定间隔天数
            let intervalDays = 7; // 默认7天
            if (job.lastCoopLevel >= 4) {
                intervalDays = 3; // 配合度高，3天后再联系
            } else if (job.lastCoopLevel <= 2) {
                intervalDays = 14; // 配合度低，14天后再联系
            }

            const nextCall = new Date(lastCall);
            nextCall.setDate(lastCall.getDate() + intervalDays);

            if (nextCall <= now) {
                return '立即';
            } else {
                return this.formatDateTime(nextCall);
            }
        } catch (error) {
            console.warn('计算下次拨打时间失败:', error);
            return '待确定';
        }
    }

    /**
     * 从体检内容中提取血脂风险等级
     * @param {Object} content - 解析后的内容对象
     */
    extractLipidRiskLevel(content) {
        if (!content || !content.Order || !content.Order.Positives) {
            return LipidRiskLevel.Normal;
        }

        const positives = content.Order.Positives;
        const hasLipidIssue = positives.some(positive =>
            positive.Finding && (
                positive.Finding.includes('血脂') ||
                positive.Finding.includes('胆固醇') ||
                positive.Finding.includes('甘油三酯')
            )
        );

        // 简单判断规则，实际应该根据具体数值和业务规则
        if (hasLipidIssue) {
            const seriousIssues = positives.filter(p => p.IsSerious).length;
            if (seriousIssues > 3) return LipidRiskLevel.VeryHigh;
            if (seriousIssues > 1) return LipidRiskLevel.High;
            return LipidRiskLevel.Medium;
        }

        return LipidRiskLevel.Normal;
    }

    /**
     * 格式化日期时间
     * @param {Date} date - 日期对象
     */
    formatDateTime(date) {
        if (!date) return '';

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day} ${hours}:${minutes}`;
    }

    /**
     * 格式化通话时长 (秒转换为 hh:mm:ss)
     * @param {number} durationSeconds - 时长(秒)
     */
    formatCallDuration(durationSeconds) {
        if (!durationSeconds || durationSeconds === 0) {
            return '00:00:00';
        }

        const hours = Math.floor(durationSeconds / 3600);
        const minutes = Math.floor((durationSeconds % 3600) / 60);
        const seconds = durationSeconds % 60;

        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    /**
     * 完成任务
     * @param {string} jobId - 任务ID
     * @param {string} [jobSessionId] - 会话ID（可选）
     * @param {string} [remark] - 备注信息
     * @param {number} [coopLevel] - 合作度级别，0-5
     */
    async completeJob(jobId, jobSessionId = null, remark = '', coopLevel = 5) {
        await this.ensureAuthenticated();

        if (!jobId) {
            throw new Error('任务ID不能为空');
        }

        const requestData = {
            jobId: jobId,
            jobSessionId: jobSessionId,
            remark: remark,
            coopLevel: coopLevel
        };

        try {
            const response = await this.makeRequest(
                `${this.callCenterUrl}/complete-job?api-version=${this.apiVersion}`,
                'POST',
                requestData
            );

            console.log(`任务完成: ${jobId}`);
            return response;
        } catch (error) {
            console.error('完成任务失败:', error);
            throw error;
        }
    }

    /**
     * 取消任务
     * @param {string} jobId - 任务ID
     * @param {string} [jobSessionId] - 会话ID（可选）
     * @param {string} [reason] - 取消原因
     */
    async cancelJob(jobId, jobSessionId = null, reason = '客户不配合') {
        await this.ensureAuthenticated();

        if (!jobId) {
            throw new Error('任务ID不能为空');
        }

        const requestData = {
            jobId: jobId,
            jobSessionId: jobSessionId,
            reason: reason
        };

        try {
            const response = await this.makeRequest(
                `${this.callCenterUrl}/cancel-job?api-version=${this.apiVersion}`,
                'POST',
                requestData
            );

            console.log(`任务取消: ${jobId}`);
            return response;
        } catch (error) {
            console.error('取消任务失败:', error);
            throw error;
        }
    }

    /**
     * 延迟任务
     * @param {string} jobId - 任务ID
     * @param {string} scheduledDateTime - 预定的延迟时间
     * @param {string} [jobSessionId] - 会话ID（可选）
     * @param {string} [remark] - 备注信息
     * @param {number} [coopLevel] - 合作度级别，0-5
     */
    async delayJob(jobId, scheduledDateTime, jobSessionId = null, remark = '客户要求稍后再联系', coopLevel = 3) {
        await this.ensureAuthenticated();

        if (!jobId) {
            throw new Error('任务ID不能为空');
        }

        if (!scheduledDateTime) {
            throw new Error('延迟时间不能为空');
        }

        const requestData = {
            jobId: jobId,
            jobSessionId: jobSessionId,
            remark: remark,
            coopLevel: coopLevel,
            scheduledDateTime: scheduledDateTime
        };

        try {
            const response = await this.makeRequest(
                `${this.callCenterUrl}/delay-job?api-version=${this.apiVersion}`,
                'POST',
                requestData
            );

            console.log(`任务延迟: ${jobId}, 延迟到: ${scheduledDateTime}`);
            return response;
        } catch (error) {
            console.error('延迟任务失败:', error);
            throw error;
        }
    }

    /**
     * 批量取消任务
     * @param {Array<string>} jobIds - 任务ID数组
     * @param {string} [reason] - 取消原因
     */
    async cancelJobs(jobIds, reason = '批量取消任务') {
        await this.ensureAuthenticated();

        if (!jobIds || !Array.isArray(jobIds) || jobIds.length === 0) {
            throw new Error('任务ID数组不能为空');
        }

        const requestData = {
            jobIds: jobIds,
            reason: reason
        };

        try {
            const response = await this.makeRequest(
                `${this.callCenterUrl}/cancel-jobs?api-version=${this.apiVersion}`,
                'POST',
                requestData
            );

            console.log(`批量取消任务: ${jobIds.length}个任务`);
            return response;
        } catch (error) {
            console.error('批量取消任务失败:', error);
            throw error;
        }
    }
}

// 将TaskProgress和LipidRiskLevel暴露给全局作用域
window.TaskProgress = TaskProgress;
window.LipidRiskLevel = LipidRiskLevel;

// 将CallCenter类暴露给全局作用域
window.CallCenter = CallCenter;

// 导出CallCenter类（支持模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CallCenter, TaskProgress, LipidRiskLevel };
}

// 确保DOMContentLoaded后自动初始化一个实例用于检测
document.addEventListener('DOMContentLoaded', function () {
    try {
        // 创建一个全局实例用于测试API可用性
        if (window.CallCenter) {
            console.log('CallCenter API 模块已加载并可用');
        } else {
            console.error('CallCenter API 模块加载失败');
        }
    } catch (error) {
        console.error('CallCenter 初始化失败:', error);
    }
});

console.log('CallCenter API 模块已加载');