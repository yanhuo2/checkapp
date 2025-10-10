/**
 * 工具函数模块
 * 提供通用的辅助函数
 */

const TaskUtils = {
    /**
     * 将 datetime-local 格式转换为时间戳（秒）
     */
    datetimeLocalToTimestamp(datetimeLocal) {
        if (!datetimeLocal) return undefined;
        return Math.floor(new Date(datetimeLocal).getTime() / 1000);
    },

    /**
     * 格式化日期时间
     */
    formatDateTime(timestamp) {
        if (!timestamp) return '';
        const date = new Date(timestamp * 1000);
        return date.toLocaleString('zh-CN');
    },

    /**
     * 生成唯一ID
     */
    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    /**
     * 深拷贝对象
     */
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    /**
     * 防抖函数
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * 节流函数
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * 验证手机号
     */
    isValidPhone(phone) {
        if (!phone) return false;
        const phoneStr = phone.toString().trim();
        // 支持11位手机号或固话号码
        return /^1[3-9]\d{9}$/.test(phoneStr) || /^0\d{2,3}-?\d{7,8}$/.test(phoneStr);
    },

    /**
     * 格式化手机号
     */
    formatPhone(phone) {
        if (!phone) return '';
        const phoneStr = phone.toString().trim();
        // 移除所有非数字字符
        return phoneStr.replace(/\D/g, '');
    },

    /**
     * 验证身份证号
     */
    isValidIdCard(idCard) {
        if (!idCard) return false;
        const idCardStr = idCard.toString().trim();
        // 18位身份证号码正则
        return /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/.test(idCardStr);
    },

    /**
     * 从身份证号提取性别
     * @param {string} idCard - 身份证号
     * @returns {string} - 'male' 或 'female' 或 ''
     */
    extractGenderFromIdCard(idCard) {
        if (!idCard) return '';
        
        const idCardStr = idCard.toString().trim();
        
        // 验证身份证格式
        if (!this.isValidIdCard(idCardStr)) {
            return '';
        }
        
        // 提取性别位（倒数第二位）
        const genderCode = parseInt(idCardStr.charAt(16));
        
        // 奇数为男，偶数为女
        return genderCode % 2 === 0 ? 'female' : 'male';
    },

    /**
     * 根据性别获取称呼
     * @param {string} gender - 'male' 或 'female'
     * @returns {string} - '先生' 或 '女士'
     */
    getGenderTitle(gender) {
        const titles = {
            'male': '先生',
            'female': '女士'
        };
        return titles[gender] || '';
    },

    /**
     * 从身份证号提取年龄
     */
    extractAgeFromIdCard(idCard) {
        if (!idCard) return null;
        
        const idCardStr = idCard.toString().trim();
        if (!this.isValidIdCard(idCardStr)) {
            return null;
        }
        
        // 提取出生年月日
        const year = parseInt(idCardStr.substr(6, 4));
        const month = parseInt(idCardStr.substr(10, 2));
        const day = parseInt(idCardStr.substr(12, 2));
        
        // 计算年龄
        const today = new Date();
        const birthDate = new Date(year, month - 1, day);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age;
    },

    /**
     * 从身份证号提取出生日期
     */
    extractBirthFromIdCard(idCard) {
        if (!idCard) return '';
        
        const idCardStr = idCard.toString().trim();
        if (!this.isValidIdCard(idCardStr)) {
            return '';
        }
        
        const year = idCardStr.substr(6, 4);
        const month = idCardStr.substr(10, 2);
        const day = idCardStr.substr(12, 2);
        
        return `${year}-${month}-${day}`;
    },

    /**
     * 转换数据类型
     */
    convertDataType(value, type) {
        if (value === null || value === undefined || value === '') {
            return value;
        }

        switch (type) {
            case 'string':
                return String(value);
            case 'number':
                return Number(value);
            case 'boolean':
                return Boolean(value);
            case 'date':
                return new Date(value);
            default:
                return value;
        }
    },

    /**
     * 安全获取嵌套对象属性
     */
    safeGet(obj, path, defaultValue = undefined) {
        const keys = path.split('.');
        let result = obj;
        
        for (const key of keys) {
            if (result === null || result === undefined) {
                return defaultValue;
            }
            result = result[key];
        }
        
        return result !== undefined ? result : defaultValue;
    },

    /**
     * 导出CSV文件
     */
    exportToCSV(data, filename = 'export.csv') {
        if (!data || data.length === 0) {
            toast.warning('没有数据可导出');
            return;
        }

        // 获取表头
        const headers = Object.keys(data[0]);
        
        // 构建CSV内容
        let csvContent = '\uFEFF'; // UTF-8 BOM
        csvContent += headers.join(',') + '\n';
        
        data.forEach(row => {
            const values = headers.map(header => {
                const value = row[header];
                // 处理包含逗号、引号的字段
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value || '';
            });
            csvContent += values.join(',') + '\n';
        });

        // 创建下载链接
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        
        URL.revokeObjectURL(link.href);
    },

    /**
     * 下载JSON文件
     */
    downloadJSON(data, filename = 'data.json') {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        
        URL.revokeObjectURL(link.href);
    },

    /**
     * 复制文本到剪贴板
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            toast.success('已复制到剪贴板');
            return true;
        } catch (err) {
            toast.error('复制失败');
            return false;
        }
    },

    /**
     * 格式化文件大小
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    },

    /**
     * 延迟函数
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * 数组去重
     */
    unique(array, key) {
        if (!key) {
            return [...new Set(array)];
        }
        
        const seen = new Set();
        return array.filter(item => {
            const value = item[key];
            if (seen.has(value)) {
                return false;
            }
            seen.add(value);
            return true;
        });
    }
};

// 导出到全局
window.TaskUtils = TaskUtils;
