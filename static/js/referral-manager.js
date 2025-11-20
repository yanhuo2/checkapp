/**
 * 转诊管理功能模块
 * 负责处理转诊相关的前后端交互
 */

class ReferralManager {
    constructor() {
        this.baseUrl = '/api/referral';
        this.currentCustomerId = null;
        this.currentOrderId = null;
    }

    /**
     * 初始化转诊管理器
     */
    initialize(customerId, orderId) {
        this.currentCustomerId = customerId;
        this.currentOrderId = orderId;
        console.log('🏥 转诊管理器已初始化', { customerId, orderId });
    }

    /**
     * 获取所有可用科室
     */
    async getAllDepartments() {
        try {
            const response = await fetch(`${this.baseUrl}/departments/all`, {
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`获取科室列表失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('获取科室列表失败:', error);
            throw error;
        }
    }

    /**
     * 获取订单的推荐科室
     */
    async getRecommendedDepartment(orderId) {
        try {
            const response = await fetch(`${this.baseUrl}/order/${orderId}/recommended-dept`, {
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`获取推荐科室失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('获取推荐科室失败:', error);
            throw error;
        }
    }

    /**
     * 生成AI转诊建议
     */
    async generateAiSuggestion(data) {
        try {
            const response = await fetch(`${this.baseUrl}/ai-suggestion`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`生成AI建议失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('生成AI建议失败:', error);
            throw error;
        }
    }

    /**
     * 创建转诊记录
     */
    async createReferral(data) {
        try {
            console.log('📤 创建转诊记录:', data);
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
                credentials: 'same-origin'
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `创建转诊记录失败: ${response.status}`);
            }
            const result = await response.json();
            console.log('✅ 转诊记录创建成功:', result);
            return result;
        } catch (error) {
            console.error('❌ 创建转诊记录失败:', error);
            throw error;
        }
    }

    /**
     * 查询转诊记录列表
     */
    async getReferralList(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = queryString ? `${this.baseUrl}?${queryString}` : this.baseUrl;
            const response = await fetch(url, {
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`查询转诊记录失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('查询转诊记录失败:', error);
            throw error;
        }
    }

    /**
     * 获取单个转诊记录
     */
    async getReferral(id) {
        try {
            const response = await fetch(`${this.baseUrl}/${id}`, {
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`获取转诊记录失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('获取转诊记录失败:', error);
            throw error;
        }
    }

    /**
     * 更新转诊记录
     */
    async updateReferral(id, data) {
        try {
            const response = await fetch(`${this.baseUrl}/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`更新转诊记录失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('更新转诊记录失败:', error);
            throw error;
        }
    }

    /**
     * 删除转诊记录
     */
    async deleteReferral(id) {
        try {
            const response = await fetch(`${this.baseUrl}/${id}`, {
                method: 'DELETE',
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`删除转诊记录失败: ${response.status}`);
            }
            // 检查响应体是否为空
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const text = await response.text();
                return text ? JSON.parse(text) : { message: '删除成功' };
            }
            return { message: '删除成功' };
        } catch (error) {
            console.error('删除转诊记录失败:', error);
            throw error;
        }
    }

    /**
     * 添加转诊原因
     */
    async addReason(referralId, reasonData) {
        try {
            const response = await fetch(`${this.baseUrl}/${referralId}/reasons`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(reasonData),
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`添加转诊原因失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('添加转诊原因失败:', error);
            throw error;
        }
    }

    /**
     * 更新转诊原因
     */
    async updateReason(referralId, reasonId, reasonData) {
        try {
            const response = await fetch(`${this.baseUrl}/${referralId}/reasons/${reasonId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(reasonData),
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`更新转诊原因失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('更新转诊原因失败:', error);
            throw error;
        }
    }

    /**
     * 删除转诊原因
     */
    async deleteReason(referralId, reasonId) {
        try {
            const response = await fetch(`${this.baseUrl}/${referralId}/reasons/${reasonId}`, {
                method: 'DELETE',
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`删除转诊原因失败: ${response.status}`);
            }
            // 检查响应体是否为空
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const text = await response.text();
                return text ? JSON.parse(text) : { message: '删除成功' };
            }
            return { message: '删除成功' };
        } catch (error) {
            console.error('删除转诊原因失败:', error);
            throw error;
        }
    }

    /**
     * 获取转诊单打印数据
     */
    async getPrintData(id) {
        try {
            const response = await fetch(`${this.baseUrl}/print-data/${id}`, {
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`获取打印数据失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('获取打印数据失败:', error);
            throw error;
        }
    }

    /**
     * 根据订单获取AI转诊建议
     */
    async getAiSuggestionsByOrder(orderId) {
        try {
            if (!orderId) {
                throw new Error('缺少订单ID');
            }
            const response = await fetch(`${this.baseUrl}/ai-suggestion/order/${orderId}`, {
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`获取AI建议失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('获取AI建议失败:', error);
            throw error;
        }
    }

    /**
     * 格式化日期
     */
    formatDate(date) {
        if (!date) {
            return '';
        }
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * 格式化时间
     */
    formatDateTime(date) {
        if (!date) {
            return '';
        }
        const d = new Date(date);
        return d.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    }

    /**
     * 严重程度文本映射
     */
    getSeverityText(severity) {
        const map = {
            low: '轻度',
            medium: '中度',
            high: '重度',
        };
        return map[severity] || severity;
    }

    /**
     * 严重程度颜色映射
     */
    getSeverityColor(severity) {
        const map = {
            low: 'success',
            medium: 'warning',
            high: 'danger',
        };
        return map[severity] || 'secondary';
    }

    async getReasonsByOrder(orderId) {
        const response = await fetch(`${this.baseUrl}/order/${orderId}/reasons`, { credentials: 'same-origin' });
        if (!response.ok) throw new Error(`获取订单原因失败: ${response.status}`);
        return await response.json();
    }

    async addOrderReason(orderId, reasonData) {
        const response = await fetch(`${this.baseUrl}/order/${orderId}/reasons`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(reasonData),
        });
        if (!response.ok) throw new Error(`添加订单原因失败: ${response.status}`);
        return await response.json();
    }

    async updateOrderReason(orderId, reasonId, reasonData) {
        const response = await fetch(`${this.baseUrl}/order/${orderId}/reasons/${reasonId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(reasonData),
        });
        if (!response.ok) throw new Error(`更新订单原因失败: ${response.status}`);
        return await response.json();
    }

    async deleteOrderReason(orderId, reasonId) {
        const response = await fetch(`${this.baseUrl}/order/${orderId}/reasons/${reasonId}`, {
            method: 'DELETE',
            credentials: 'same-origin',
        });
        if (!response.ok) throw new Error(`删除订单原因失败: ${response.status}`);
        // 检查响应体是否为空
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const text = await response.text();
            return text ? JSON.parse(text) : { message: '删除成功' };
        }
        return { message: '删除成功' };
    }
    async markAiSuggestionAdopted(suggestionId, adoptedReferralId) {
        try {
            const response = await fetch(`${this.baseUrl}/ai-suggestion/${suggestionId}/adopt`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adoptedReferralId }),
                credentials: 'same-origin'
            });
            if (!response.ok) {
                throw new Error(`标记AI建议采纳失败: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('标记AI建议采纳失败:', error);
            throw error;
        }
    }
}

// 创建全局实例
window.referralManager = new ReferralManager();

