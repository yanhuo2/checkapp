/**
 * 客户健康信息管理模块
 */

(function() {
    'use strict';

    let currentCustomerId = null;
    let healthData = {};

    // 初始化健康信息管理
    window.initHealthInfoManager = function(customerId) {
        debugger
        currentCustomerId = customerId;
        debugger
        loadHealthInfo();
    };

    /**
     * 加载健康信息
     */
    async function loadHealthInfo() {

        debugger
        if (!currentCustomerId) {
            console.error('客户ID不能为空');
            return;
        }

        try {
            console.log('开始加载健康信息...');
            
            const response = await fetch(`/api/customer-health-info/${currentCustomerId}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            healthData = await response.json();
            console.log('健康信息加载成功:', healthData);

            // 渲染各模块数据
            renderMedicalHistory();
            renderMedication();
            renderLifestyle();

        } catch (error) {
            console.error('加载健康信息失败:', error);
            // 显示错误状态
            showHealthInfoError('加载健康信息失败，请稍后重试');
        }
    }

    /**
     * 渲染既往病史
     */
    function renderMedicalHistory() {
        const medicalHistory = healthData.medicalHistory || {};
        
        // 手术史
        renderHealthList('surgical-history', medicalHistory.SURGERY || [], 'SURGERY');
        
        // 过敏史  
        renderHealthList('allergy-history', medicalHistory.ALLERGY || [], 'ALLERGY');
        
        // 慢性病
        renderHealthList('chronic-diseases', medicalHistory.CHRONIC || [], 'CHRONIC');
        
        // 遗传疾病
        renderHealthList('hereditary-diseases', medicalHistory.GENETIC || [], 'GENETIC');
    }

    /**
     * 渲染用药信息
     */
    function renderMedication() {
        const medication = healthData.medication || {};
        
        // 长期用药
        renderHealthList('long-term-medication', medication.LONG_TERM || [], 'LONG_TERM');
        
        // 疫苗接种记录
        renderHealthList('vaccination-records', medication.VACCINE || [], 'VACCINE');
    }

    /**
     * 渲染生活方式
     */
    function renderLifestyle() {
        const lifestyle = healthData.lifestyle || {};
        
        // 更新各个生活方式字段
        updateLifestyleItem('exercise-info', lifestyle.EXERCISE);
        updateLifestyleItem('diet-info', lifestyle.DIET);
        updateLifestyleItem('sleep-info', lifestyle.SLEEP);
        updateLifestyleItem('mental-info', lifestyle.MENTAL);
        updateLifestyleItem('smoking-info', lifestyle.SMOKING);
        updateLifestyleItem('drinking-info', lifestyle.DRINKING);
    }

    /**
     * 渲染健康信息列表
     */
    function renderHealthList(containerId, items, type) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.warn(`容器 ${containerId} 不存在`);
            return;
        }

        container.innerHTML = '';

        if (items.length === 0) {
            container.innerHTML = '<li class="health-item empty">暂无记录</li>';
            return;
        }

        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'health-item';
            li.innerHTML = `
                <div class="health-content">
                    <span class="content-text">${item.content}</span>
                    <div class="health-meta">
                        <small class="text-muted">
                            ${item.operator} • ${formatDate(item.updateTime)}
                        </small>
                        <div class="health-actions">
                            <button class="btn-icon-only btn-xs me-1" onclick="editHealthItem('${type}', ${item.id})" title="编辑">
                                <i class="fas fa-edit text-primary"></i>
                            </button>
                            <button class="btn-icon-only btn-xs" onclick="deleteHealthItem('${type}', ${item.id})" title="删除">
                                <i class="fas fa-trash text-danger"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(li);
        });
    }

    /**
     * 更新生活方式项目
     */
    function updateLifestyleItem(elementId, data) {
        const element = document.getElementById(elementId);
        if (!element) {
            console.warn(`元素 ${elementId} 不存在`);
            return;
        }

        if (data && data.content) {
            element.textContent = data.content;
            element.title = `${data.operator} • ${formatDate(data.updateTime)}`;
        } else {
            element.textContent = '未填写';
            element.className = 'text-muted';
        }
    }

    /**
     * 添加健康信息项目
     */
    window.addHealthItem = function(type) {
        console.log('添加健康信息项目:', type);
        
        const typeMap = {
            'surgical-history': { category: 'MEDICAL_HISTORY', code: 'SURGERY', name: '手术史' },
            'allergy-history': { category: 'MEDICAL_HISTORY', code: 'ALLERGY', name: '过敏史' },
            'chronic-diseases': { category: 'MEDICAL_HISTORY', code: 'CHRONIC', name: '慢性病' },
            'hereditary-diseases': { category: 'MEDICAL_HISTORY', code: 'GENETIC', name: '遗传疾病' },
            'long-term-medication': { category: 'MEDICATION', code: 'LONG_TERM', name: '长期用药' },
            'vaccination-records': { category: 'MEDICATION', code: 'VACCINE', name: '疫苗接种记录' }
        };

        const config = typeMap[type];
        if (!config) {
            console.error('不支持的健康信息类型:', type);
            return;
        }

        showHealthItemModal(config, 'add');
    };

    /**
     * 编辑生活方式项目
     */
    window.editLifestyleItem = function(type) {
        console.log('编辑生活方式:', type);
        
        const typeMap = {
            'exercise': { code: 'EXERCISE', name: '运动情况' },
            'diet': { code: 'DIET', name: '饮食习惯' },
            'sleep': { code: 'SLEEP', name: '睡眠情况' },
            'mental': { code: 'MENTAL', name: '心理状态' },
            'smoking': { code: 'SMOKING', name: '吸烟情况' },
            'drinking': { code: 'DRINKING', name: '饮酒情况' }
        };

        const config = typeMap[type];
        if (!config) {
            console.error('不支持的生活方式类型:', type);
            return;
        }

        const currentData = healthData.lifestyle && healthData.lifestyle[config.code];
        showLifestyleModal(config, currentData);
    };

    /**
     * 显示健康信息模态框
     */
    function showHealthItemModal(config, mode, data = null) {
        console.log('显示健康信息模态框:', config, mode, data);
        
        // 设置模态框标题和字段
        document.getElementById('healthInfoModalLabel').textContent = 
            mode === 'add' ? `添加${config.name}` : `编辑${config.name}`;
        document.getElementById('health-info-type').value = config.name;
        document.getElementById('health-info-content').value = data ? data.content : '';
        document.getElementById('health-info-operator').value = data ? data.operator : '';
        
        // 存储当前操作信息到模态框
        const modal = document.getElementById('healthInfoModal');
        modal.setAttribute('data-config', JSON.stringify(config));
        modal.setAttribute('data-mode', mode);
        modal.setAttribute('data-item-id', data ? data.id : '');
        
        // 显示模态框
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();
    }

    /**
     * 显示生活方式模态框
     */
    function showLifestyleModal(config, currentData) {
        console.log('显示生活方式模态框:', config, currentData);
        
        // 设置模态框标题和字段
        document.getElementById('lifestyleModalLabel').textContent = `编辑${config.name}`;
        document.getElementById('lifestyle-type').value = config.name;
        document.getElementById('lifestyle-content').value = currentData ? currentData.content : '';
        document.getElementById('lifestyle-operator').value = currentData ? currentData.operator : '';
        
        // 存储当前操作信息到模态框
        const modal = document.getElementById('lifestyleModal');
        modal.setAttribute('data-config', JSON.stringify(config));
        
        // 显示模态框
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();
    }

    /**
     * 添加健康信息到服务器
     */
    async function addHealthItemToServer(config, content, operator) {
        try {
            let url, body;
            
            if (config.category === 'MEDICAL_HISTORY') {
                url = `/api/customer-health-info/${currentCustomerId}/medical-history`;
                body = { type: config.code, content, operator };
            } else if (config.category === 'MEDICATION') {
                url = `/api/customer-health-info/${currentCustomerId}/medication`;
                body = { type: config.code, content, operator };
            }

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();
            console.log('添加成功:', result);
            
            // 重新加载数据
            await loadHealthInfo();
            
            // 显示成功消息
            if (typeof showMessage === 'function') {
                showMessage('添加成功', 'success');
            }

        } catch (error) {
            console.error('添加失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('添加失败，请重试', 'error');
            }
        }
    }

    /**
     * 更新生活方式到服务器
     */
    async function updateLifestyleToServer(type, content, operator) {
        try {
            const response = await fetch(`/api/customer-health-info/${currentCustomerId}/lifestyle`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ type, content, operator })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();
            console.log('更新成功:', result);
            
            // 重新加载数据
            await loadHealthInfo();
            
            // 显示成功消息
            if (typeof showMessage === 'function') {
                showMessage('更新成功', 'success');
            }

        } catch (error) {
            console.error('更新失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('更新失败，请重试', 'error');
            }
        }
    }

    /**
     * 更新健康信息到服务器
     */
    async function updateHealthItemToServer(config, itemId, content, operator) {
        // TODO: 实现编辑功能
        console.log('更新健康信息项目:', config, itemId, content, operator);
        if (typeof showMessage === 'function') {
            showMessage('编辑功能待开发', 'info');
        }
    }

    /**
     * 删除健康信息项目
     */
    window.deleteHealthItem = function(type, itemId) {
        if (!confirm('确定要删除这条记录吗？')) {
            return;
        }

        const categoryMap = {
            'SURGERY': 'MEDICAL_HISTORY',
            'ALLERGY': 'MEDICAL_HISTORY', 
            'CHRONIC': 'MEDICAL_HISTORY',
            'GENETIC': 'MEDICAL_HISTORY',
            'LONG_TERM': 'MEDICATION',
            'VACCINE': 'MEDICATION'
        };

        const category = categoryMap[type];
        if (!category) {
            console.error('不支持的删除类型:', type);
            return;
        }

        deleteHealthItemFromServer(category, itemId);
    };

    /**
     * 从服务器删除健康信息
     */
    async function deleteHealthItemFromServer(category, itemId) {
        try {
            const response = await fetch(`/api/customer-health-info/${category}/${itemId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();
            console.log('删除成功:', result);
            
            // 重新加载数据
            await loadHealthInfo();
            
            // 显示成功消息
            if (typeof showMessage === 'function') {
                showMessage('删除成功', 'success');
            }

        } catch (error) {
            console.error('删除失败:', error);
            if (typeof showMessage === 'function') {
                showMessage('删除失败，请重试', 'error');
            }
        }
    }

    /**
     * 显示健康信息错误
     */
    function showHealthInfoError(message) {
        console.error('健康信息错误:', message);
        // 可以在这里显示错误提示
    }

    /**
     * 格式化日期
     */
    function formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    /**
     * 保存健康信息（模态框调用）
     */
    window.saveHealthInfo = function() {
        console.log('保存健康信息');
        
        const modal = document.getElementById('healthInfoModal');
        const config = JSON.parse(modal.getAttribute('data-config'));
        const mode = modal.getAttribute('data-mode');
        const itemId = modal.getAttribute('data-item-id');
        
        const content = document.getElementById('health-info-content').value.trim();
        const operator = document.getElementById('health-info-operator').value.trim();
        
        if (!content) {
            alert('请输入详细内容');
            return;
        }
        
        if (mode === 'add') {
            addHealthItemToServer(config, content, operator);
        } else {
            updateHealthItemToServer(config, itemId, content, operator);
        }
        
        // 关闭模态框
        const bootstrapModal = bootstrap.Modal.getInstance(modal);
        bootstrapModal.hide();
    };

    /**
     * 保存生活方式（模态框调用）
     */
    window.saveLifestyle = function() {
        console.log('保存生活方式');
        
        const modal = document.getElementById('lifestyleModal');
        const config = JSON.parse(modal.getAttribute('data-config'));
        
        const content = document.getElementById('lifestyle-content').value.trim();
        const operator = document.getElementById('lifestyle-operator').value.trim();
        
        updateLifestyleToServer(config.code, content, operator);
        
        // 关闭模态框
        const bootstrapModal = bootstrap.Modal.getInstance(modal);
        bootstrapModal.hide();
    };

    /**
     * 编辑健康信息项目
     */
    window.editHealthItem = function(type, itemId) {
        console.log('编辑健康信息项目:', type, itemId);
        
        // 从当前数据中找到对应项目
        let item = null;
        let config = null;
        
        const typeConfigMap = {
            'SURGERY': { category: 'MEDICAL_HISTORY', code: 'SURGERY', name: '手术史' },
            'ALLERGY': { category: 'MEDICAL_HISTORY', code: 'ALLERGY', name: '过敏史' },
            'CHRONIC': { category: 'MEDICAL_HISTORY', code: 'CHRONIC', name: '慢性病' },
            'GENETIC': { category: 'MEDICAL_HISTORY', code: 'GENETIC', name: '遗传疾病' },
            'LONG_TERM': { category: 'MEDICATION', code: 'LONG_TERM', name: '长期用药' },
            'VACCINE': { category: 'MEDICATION', code: 'VACCINE', name: '疫苗接种记录' }
        };
        
        config = typeConfigMap[type];
        if (!config) {
            console.error('不支持的健康信息类型:', type);
            return;
        }
        
        // 从对应的数据中查找项目
        if (config.category === 'MEDICAL_HISTORY') {
            const items = healthData.medicalHistory && healthData.medicalHistory[type];
            item = items && items.find(i => i.id == itemId);
        } else if (config.category === 'MEDICATION') {
            const items = healthData.medication && healthData.medication[type];
            item = items && items.find(i => i.id == itemId);
        }
        
        if (!item) {
            console.error('找不到指定的健康信息项目:', type, itemId);
            return;
        }
        
        showHealthItemModal(config, 'edit', item);
    };

    /**
     * 显示操作日志（占位符）
     */
    window.showOperationLog = function(type) {
        console.log('显示操作日志:', type);
        // TODO: 实现操作日志功能
        if (typeof showMessage === 'function') {
            showMessage('操作日志功能待开发', 'info');
        }
    };


    initHealthInfoManager(getCustomerIdFromCurrentUrl())
})();

function getCustomerIdFromCurrentUrl() {
    // 获取当前页面的 URL 的查询参数部分
    const params = new URLSearchParams(window.location.search);
  
    // 获取 customerId 的值
    const customerId = params.get('customerId');
  
    // 如果 customerId 不存在，返回 null 或者一个默认值
    return customerId || null;
  }