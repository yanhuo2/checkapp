/**
 * 表单验证模块
 * 提供统一的表单验证功能
 */

const FormValidator = {
    /**
     * 验证必填字段
     */
    validateRequired(value, fieldName = '此字段') {
        if (value === null || value === undefined || value === '') {
            return { valid: false, message: `${fieldName}不能为空` };
        }
        if (typeof value === 'string' && value.trim() === '') {
            return { valid: false, message: `${fieldName}不能为空` };
        }
        if (Array.isArray(value) && value.length === 0) {
            return { valid: false, message: `${fieldName}不能为空` };
        }
        return { valid: true };
    },

    /**
     * 验证号码列表（主叫号码）
     */
    validateCallers(callers) {
        const result = this.validateRequired(callers, '主叫号码');
        if (!result.valid) {
            return result;
        }

        if (!Array.isArray(callers)) {
            return { valid: false, message: '主叫号码格式错误' };
        }

        if (callers.length === 0) {
            return { valid: false, message: '请至少选择一个主叫号码' };
        }

        return { valid: true };
    },

    /**
     * 验证被叫号码列表
     */
    validateCallees(callees) {
        const result = this.validateRequired(callees, '被叫号码');
        if (!result.valid) {
            return result;
        }

        if (!Array.isArray(callees)) {
            return { valid: false, message: '被叫号码格式错误' };
        }

        if (callees.length === 0) {
            return { valid: false, message: '请至少添加一条数据' };
        }

        // 验证每个号码格式
        const invalidPhones = [];
        callees.forEach((phone, index) => {
            if (!TaskUtils.isValidPhone(phone)) {
                invalidPhones.push(`第${index + 1}行`);
            }
        });

        if (invalidPhones.length > 0) {
            return { 
                valid: false, 
                message: `以下行的号码格式不正确: ${invalidPhones.join(', ')}` 
            };
        }

        return { valid: true };
    },

    /**
     * 验证IVR ID或AI坐席ID（至少填一个）
     */
    validateIvrOrAiAgent(ivrId, aiAgentId) {
        const hasIvr = ivrId !== null && ivrId !== undefined && ivrId !== '';
        const hasAi = aiAgentId !== null && aiAgentId !== undefined && aiAgentId !== '';

        if (!hasIvr && !hasAi) {
            return { 
                valid: false, 
                message: 'IVR流程ID和AI坐席ID至少需要填写一个' 
            };
        }

        return { valid: true };
    },

    /**
     * 验证数字范围
     */
    validateNumberRange(value, min, max, fieldName = '此字段') {
        if (value === null || value === undefined || value === '') {
            return { valid: true }; // 空值由必填验证处理
        }

        const num = Number(value);
        if (isNaN(num)) {
            return { valid: false, message: `${fieldName}必须是数字` };
        }

        if (min !== undefined && num < min) {
            return { valid: false, message: `${fieldName}不能小于${min}` };
        }

        if (max !== undefined && num > max) {
            return { valid: false, message: `${fieldName}不能大于${max}` };
        }

        return { valid: true };
    },

    /**
     * 验证字符串长度
     */
    validateLength(value, min, max, fieldName = '此字段') {
        if (value === null || value === undefined || value === '') {
            return { valid: true }; // 空值由必填验证处理
        }

        const str = String(value);
        const length = str.length;

        if (min !== undefined && length < min) {
            return { valid: false, message: `${fieldName}长度不能少于${min}个字符` };
        }

        if (max !== undefined && length > max) {
            return { valid: false, message: `${fieldName}长度不能超过${max}个字符` };
        }

        return { valid: true };
    },

    /**
     * 验证时间范围
     */
    validateTimeRange(notBefore, notAfter) {
        if (!notBefore || !notAfter) {
            return { valid: true }; // 空值由必填验证处理
        }

        if (notAfter <= notBefore) {
            return { 
                valid: false, 
                message: '结束时间必须大于开始时间' 
            };
        }

        return { valid: true };
    },

    /**
     * 验证表单
     * @param {HTMLFormElement} form - 表单元素
     * @returns {boolean} - 是否通过验证
     */
    validateForm(form) {
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');

        requiredFields.forEach(field => {
            const value = field.value?.trim();
            
            // 特殊处理：主叫号码选择（不是input元素）
            if (field.id === 'callers-selection') {
                return; // 单独处理
            }

            if (!value || value === '') {
                isValid = false;
                field.classList.add('is-invalid');
                
                // 显示错误提示
                let errorDiv = field.nextElementSibling;
                if (!errorDiv || !errorDiv.classList.contains('invalid-feedback')) {
                    errorDiv = document.createElement('div');
                    errorDiv.className = 'invalid-feedback';
                    field.parentNode.insertBefore(errorDiv, field.nextSibling);
                }
                errorDiv.textContent = '此字段为必填项';
                errorDiv.style.display = 'block';
            } else {
                field.classList.remove('is-invalid');
                const errorDiv = field.nextElementSibling;
                if (errorDiv && errorDiv.classList.contains('invalid-feedback')) {
                    errorDiv.style.display = 'none';
                }
            }
        });

        return isValid;
    },

    /**
     * 清除字段验证状态
     */
    clearValidation(field) {
        field.classList.remove('is-invalid');
        field.classList.remove('is-valid');
        
        const errorDiv = field.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('invalid-feedback')) {
            errorDiv.style.display = 'none';
        }
    },

    /**
     * 设置字段为有效状态
     */
    setValid(field) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
        
        const errorDiv = field.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('invalid-feedback')) {
            errorDiv.style.display = 'none';
        }
    },

    /**
     * 设置字段为无效状态
     */
    setInvalid(field, message) {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
        
        let errorDiv = field.nextElementSibling;
        if (!errorDiv || !errorDiv.classList.contains('invalid-feedback')) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback';
            field.parentNode.insertBefore(errorDiv, field.nextSibling);
        }
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    },

    /**
     * 验证任务配置数据
     */
    validateTaskConfig(config) {
        const errors = [];

        // 验证主叫号码
        const callersResult = this.validateCallers(config.callers);
        if (!callersResult.valid) {
            errors.push(callersResult.message);
        }

        // 验证被叫号码
        const calleesResult = this.validateCallees(config.callees);
        if (!calleesResult.valid) {
            errors.push(calleesResult.message);
        }

        // 验证IVR或AI坐席
        const ivrAiResult = this.validateIvrOrAiAgent(config.ivrId, config.aiAgentId);
        if (!ivrAiResult.valid) {
            errors.push(ivrAiResult.message);
        }

        // 验证重试次数
        if (config.tries !== undefined && config.tries !== null && config.tries !== '') {
            const triesResult = this.validateNumberRange(config.tries, 1, 10, '重试次数');
            if (!triesResult.valid) {
                errors.push(triesResult.message);
            }
        }

        // 验证任务名称长度
        if (config.name) {
            const nameResult = this.validateLength(config.name, 1, 100, '任务名称');
            if (!nameResult.valid) {
                errors.push(nameResult.message);
            }
        }

        // 验证任务描述长度
        if (config.description) {
            const descResult = this.validateLength(config.description, 0, 500, '任务描述');
            if (!descResult.valid) {
                errors.push(descResult.message);
            }
        }

        // 验证时间范围
        if (config.notBefore && config.notAfter) {
            const timeResult = this.validateTimeRange(config.notBefore, config.notAfter);
            if (!timeResult.valid) {
                errors.push(timeResult.message);
            }
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
};

// 导出到全局
window.FormValidator = FormValidator;
