/**
 * 健康管理方案管理模块
 * 负责健康管理方案的创建、编辑、显示和管理
 */

(function() {
    'use strict';

    // 健康管理方案全局变量
    let tinymceEditors = {}; // 存储多个编辑器实例
    let healthPlans = {
        // 存储多个方案数据
    };
    let aiGenerationAbortController = new AbortController(); // AI生成请求控制器

    // 示例数据 - 用于测试和演示
    const sampleData = {
        customers: [
            { id: 1, name: '王晶', age: 43, gender: '女' },
            { id: 2, name: '刘先生', age: 55, gender: '男' }
        ]
    };

    // 获取当前客户ID的函数
    function getCurrentCustomerId() {
        // 优先从URL参数获取
        const urlParams = new URLSearchParams(window.location.search);
        const urlCustomerId = urlParams.get('customerId');
        if (urlCustomerId && !isNaN(urlCustomerId) && parseInt(urlCustomerId) > 0) {
            return parseInt(urlCustomerId);
        }
        
        // 从全局变量获取
        if (window.currentCustomerId && !isNaN(window.currentCustomerId) && parseInt(window.currentCustomerId) > 0) {
            return parseInt(window.currentCustomerId);
        }
        
        // 从客户对象获取
        if (window.currentCustomer && window.currentCustomer.id) {
            return parseInt(window.currentCustomer.id);
        }
        
        return null;
    }

    // 当前客户ID - 使用函数获取
    const currentCustomerId = getCurrentCustomerId();

    // 调试函数：测试客户ID获取
    window.testHealthPlanManagerCustomerId = function() {
        console.log('=== Health Plan Manager 客户ID测试 ===');
        console.log('1. URL参数:', window.location.search);
        console.log('2. window.currentCustomerId:', window.currentCustomerId);
        console.log('3. window.currentCustomer:', window.currentCustomer);
        console.log('4. getCurrentCustomerId() 返回值:', getCurrentCustomerId());
        console.log('5. currentCustomerId 变量:', currentCustomerId);
        
        const testResult = {
            urlParams: window.location.search,
            globalCustomerId: window.currentCustomerId,
            customerObject: window.currentCustomer,
            functionResult: getCurrentCustomerId(),
            variableValue: currentCustomerId
        };
        
        console.log('6. 测试结果:', testResult);
        return testResult;
    };

    // 健康管理方案选择记录 - 用于Dify工作流
    let selectedHealthPlanData = {
        planType: null,           // 选择的方案类型
        planTypeName: null,       // 方案类型中文名称
        planTypeCode: null,       // 方案类型代码
        customerId: null,         // 客户ID
        customerName: null,       // 客户姓名
        selectionTime: null       // 选择时间
    };

    // 方案类型配置 - 对应实际的模板文件
    const planTypes = {
        'cardiovascular': {
            name: '心脑血管健康管理方案',
            icon: 'fas fa-heart-pulse',
            description: '心脑血管疾病的综合预防、诊疗与康复管理',
            template: 'static/健康管理方案模板/心脑血管健康管理方案模板.html'
        },
        'cancer': {
            name: '肿瘤健康管理方案',
            icon: 'fas fa-shield-virus',
            description: '肿瘤的早期筛查、预防与康复管理',
            template: 'static/健康管理方案模板/肿瘤健康管理方案模板.html'
        },
        'metabolism': {
            name: '代谢健康管理方案',
            icon: 'fas fa-dna',
            description: '糖尿病、肥胖、血脂异常等代谢性疾病管理',
            template: 'static/健康管理方案模板/代谢健康管理方案模板.html'
        },
        'musculoskeletal': {
            name: '骨肌健康管理方案',
            icon: 'fas fa-person-walking',
            description: '骨质疏松、关节炎、运动损伤的预防与康复',
            template: 'static/健康管理方案模板/老年健康管理方案模板.html'
        },
        'menopause': {
            name: '妇女健康管理方案',
            icon: 'fas fa-venus',
            description: '妇女健康管理与相关疾病预防',
            template: 'static/健康管理方案模板/妇女健康管理方案模板.html'
        }
    };

    /**
     * 动态加载健康管理方案示例数据
     */
    async function loadHealthPlanTemplate(planType) {
        try {
            // 加载心脑血管健康管理方案模板
            const response = await fetch('健康管理方案模板/心脑血管健康管理方案模板.html');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const templateContent = await response.text();
            
            // 解析模板内容并创建示例数据
            const parser = new DOMParser();
            const doc = parser.parseFromString(templateContent, 'text/html');
            const titleElement = doc.querySelector('h1');
            const title = titleElement ? titleElement.textContent : '健康管理方案';
            
            return {
                id: `plan_${Date.now()}`,
                type: planType,
                title: title,
                content: templateContent,
                status: 'draft',
                createTime: new Date().toISOString(),
                lastUpdate: new Date().toISOString(),
                customerId: getCurrentCustomerId() || null,
                customerName: window.currentCustomerName || '示例客户'
            };
        } catch (error) {
            console.error('加载健康管理方案模板失败:', error);
            // 返回默认模板
            return {
                id: `plan_${Date.now()}`,
                type: planType,
                title: '健康管理方案',
                content: `
                    <h1 style="color: #495057; font-weight: bold; margin-bottom: 10px;">健康管理方案</h1>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #495057; margin-bottom: 15px;">方案概述</h3>
                        <p>这是一个健康管理方案示例。您可以根据客户的具体情况进行编辑和调整。</p>
                        <p>请使用编辑功能来创建个性化的健康管理方案。</p>
                    </div>
                `,
                status: 'draft',
                createTime: new Date().toISOString(),
                lastUpdate: new Date().toISOString(),
                customerId: getCurrentCustomerId() || null,
                customerName: window.currentCustomerName || '示例客户'
            };
        }
    }

    /**
     * 显示健康管理方案选择模态框
     */
    function showHealthPlanSelectionModal() {
        const modalHtml = `
            <div class="modal fade" id="healthPlanSelectionModal" tabindex="-1" aria-labelledby="healthPlanSelectionModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="healthPlanSelectionModalLabel">
                                <i class="fas fa-clipboard-list me-2"></i>选择健康管理方案类型
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-12 mb-3">
                                    <div class="alert alert-info">
                                        <i class="fas fa-info-circle me-2"></i>健康管理方案类型
                                    </div>
                                </div>
                                ${Object.entries(planTypes).map(([key, planType]) => `
                                    <div class="col-md-6 mb-3">
                                        <div class="card h-100 plan-type-card" data-plan-type="${key}" style="cursor: pointer; transition: all 0.3s ease;">
                                            <div class="card-body text-center">
                                                <div class="plan-type-icon mb-3">
                                                    <i class="${planType.icon} fa-3x text-primary"></i>
                                                </div>
                                                <h6 class="card-title">${planType.name}</h6>
                                                <p class="card-text text-muted small">${planType.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 移除已存在的模态框
        const existingModal = document.getElementById('healthPlanSelectionModal');
        if (existingModal) {
            existingModal.remove();
        }

        // 添加新模态框到页面
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // 绑定点击事件
        document.querySelectorAll('.plan-type-card').forEach(card => {
            card.addEventListener('click', function() {
                const planType = this.dataset.planType;
                selectHealthPlanType(planType);
            });
        });

        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('healthPlanSelectionModal'));
        modal.show();
    }

    /**
     * 选择健康管理方案类型
     */
    async function selectHealthPlanType(planType) {
        try {
            // 记录健康管理方案选择数据
            recordHealthPlanSelection(planType);
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('healthPlanSelectionModal'));
            if (modal) {
                modal.hide();
            }

            // 创建新的健康管理方案
            const newPlan = await loadHealthPlanTemplate(planType);
            healthPlans[newPlan.id] = newPlan;

            // 显示成功消息
            showMessage(`已成功创建${planTypes[planType]?.name || '健康管理方案'}！`, 'success');

            // 刷新健康管理方案列表
            renderHealthPlans();

            console.log('健康管理方案选择数据已记录:', selectedHealthPlanData);
        } catch (error) {
            console.error('创建健康管理方案失败:', error);
            showMessage('创建健康管理方案失败，请重试', 'error');
        }
    }

    /**
     * 记录健康管理方案选择数据
     * @param {string} planType - 方案类型代码
     */
    function recordHealthPlanSelection(planType) {
        try {
            // 获取当前客户信息
            const currentCustomer = getCurrentCustomer();
            
            // 更新选择记录
            selectedHealthPlanData.planType = planType;
            selectedHealthPlanData.planTypeName = planTypes[planType]?.name || '未知方案类型';
            selectedHealthPlanData.planTypeCode = planType;
            selectedHealthPlanData.customerId = currentCustomer?.id || getCurrentCustomerId();
            selectedHealthPlanData.customerName = currentCustomer?.name || '未知客户';
            selectedHealthPlanData.selectionTime = new Date().toISOString();
            
            // 保存到localStorage
            localStorage.setItem('selectedHealthPlanData', JSON.stringify(selectedHealthPlanData));
            
            console.log('健康管理方案选择数据已记录:', selectedHealthPlanData);
        } catch (error) {
            console.error('记录健康管理方案选择数据时出错:', error);
        }
    }

    /**
     * 获取当前选择的健康管理方案数据（供外部调用）
     * @returns {Object} 当前选择的健康管理方案数据
     */
    function getSelectedHealthPlanData() {
        return { ...selectedHealthPlanData };
    }

    /**
     * 重置健康管理方案选择数据
     */
    function resetHealthPlanSelectionData() {
        selectedHealthPlanData = {
            planType: null,
            planTypeName: null,
            planTypeCode: null,
            customerId: null,
            customerName: null,
            selectionTime: null
        };
        localStorage.removeItem('selectedHealthPlanData');
        console.log('健康管理方案选择数据已重置');
    }

    /**
     * 初始化健康管理方案选择数据
     */
    function initializeHealthPlanSelectionData() {
        try {
            const savedData = localStorage.getItem('selectedHealthPlanData');
            if (savedData) {
                selectedHealthPlanData = JSON.parse(savedData);
                console.log('健康管理方案选择数据已从localStorage恢复:', selectedHealthPlanData);
            }
        } catch (error) {
            console.error('初始化健康管理方案选择数据时出错:', error);
        }
    }

    /**
     * 从数据库加载健康管理方案
     */
    async function loadHealthPlansFromDatabase() {
        try {
            // 获取客户ID
            const customerId = getCurrentCustomerId();
            
            if (!customerId) {
                console.warn('无法获取客户ID，跳过加载健康管理方案');
                return;
            }

            console.log('正在加载客户健康管理方案，客户ID:', customerId);
            
            // 调用API获取客户的健康管理方案
            const response = await fetch(`/api/health-plan/customer/${customerId}`);
            if (!response.ok) {
                if (response.status === 404) {
                    console.log('该客户暂无健康管理方案');
                    return;
                }
                throw new Error(`加载失败: ${response.status}`);
            }

            const plans = await response.json();
            console.log('从数据库加载到的健康管理方案:', plans);

            // 清空现有方案数据
            healthPlans = {};

            // 将数据库中的方案转换为前端格式
            plans.forEach((plan, index) => {
                const planId = `plan_${plan.id}_${Date.now()}_${index}`;
                healthPlans[planId] = {
                    id: planId,
                    dbId: plan.id,
                    type: plan.type,
                    title: plan.title,
                    content: plan.content,
                    status: plan.status || 'draft',
                    version: plan.version || 1,
                    remark: plan.remark || '',
                    createdBy: plan.createdBy || '当前用户',
                    updatedBy: plan.updatedBy || '当前用户',
                    createdAt: plan.createdAt,
                    updatedAt: plan.updatedAt,
                    lastUpdate: plan.updatedAt,
                    history: []
                };
            });

            console.log('转换后的健康管理方案数据:', healthPlans);
            
        } catch (error) {
            console.error('加载健康管理方案失败:', error);
            showMessage(`加载健康管理方案失败: ${error.message}`, 'error');
        }
    }

    /**
     * 渲染健康管理方案列表
     */
    function renderHealthPlans() {
        const container = document.getElementById('health-plans-container');
        if (!container) {
            console.error('健康管理方案容器未找到: health-plans-container');
            return;
        }

        const plans = Object.values(healthPlans);
        
        if (plans.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                    <h5 class="text-muted">暂无健康管理方案</h5>
                    <p class="text-muted">点击"新增方案"开始创建客户的健康管理方案</p>
                </div>
            `;
            return;
        }

        container.innerHTML = plans.map(plan => createPlanCardHtml(plan)).join('');
    }

    /**
     * 创建健康管理方案卡片HTML
     */
    function createPlanCardHtml(plan) {
        const planType = planTypes[plan.type] || {
            icon: 'fas fa-file-medical-alt',
            name: '健康管理方案'
        };
        const statusClass = getStatusClass(plan.status);
        const statusText = getStatusText(plan.status);
        const updateTime = new Date(plan.lastUpdate).toLocaleString('zh-CN');

        return `
            <div class="plan-card" id="plan-card-${plan.id}">
                <div class="plan-card-header" onclick="togglePlanCard('${plan.id}')">
                    <div class="plan-header-content">
                        <div class="plan-header-left">
                            <div class="plan-type-icon ${plan.type || 'default'}">
                                <i class="${planType.icon}"></i>
                            </div>
                            <div class="plan-info">
                                <h5 class="plan-title">${plan.title}</h5>
                                <div class="plan-meta">
                                    <span><i class="fas fa-clock me-1"></i>更新时间：${updateTime}</span>
                                    <span><i class="fas fa-user me-1"></i>创建者：李医生</span>
                                </div>
                            </div>
                        </div>
                        <div class="plan-header-right">
                            <span class="plan-status-badge ${statusClass}">${statusText}</span>
                            <i class="fas fa-chevron-down collapse-icon" id="collapse-icon-${plan.id}"></i>
                        </div>
                    </div>
                </div>
                <div class="plan-card-body" id="plan-body-${plan.id}">
                    <div class="editor-container">
                        <div class="editor-toolbar">
                            <div class="editor-toolbar-left">
                                <span class="editor-status saved" id="editor-status-${plan.id}">已保存</span>
                            </div>
                            <div class="editor-toolbar-right">
                                <button class="btn btn-sm btn-outline-secondary me-1" onclick="viewPlan('${plan.id}')">
                                    <i class="fas fa-eye me-1"></i>预览
                                </button>
                                <button class="btn btn-sm btn-outline-info me-1" onclick="openAIGenerateModal('${plan.id}')">
                                    <i class="fas fa-robot me-1"></i>AI生成
                                </button>
                                <button class="btn btn-sm btn-outline-primary me-1" onclick="viewPlanHistory('${plan.id}')">
                                    <i class="fas fa-history me-1"></i>历史
                                </button>
                                <button class="btn btn-sm btn-primary me-1" onclick="savePlan('${plan.id}')">
                                    <i class="fas fa-save me-1"></i>保存
                                </button>
                                <button class="btn btn-sm btn-success me-1" onclick="submitPlanForReview('${plan.id}')">
                                    <i class="fas fa-check me-1"></i>审核通过
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="deletePlan('${plan.id}')">
                                    <i class="fas fa-trash me-1"></i>删除
                                </button>
                            </div>
                        </div>
                        <div class="editor-content">
                            <textarea id="editor-${plan.id}" class="tinymce-editor"></textarea>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }


    /**
     * 切换健康管理方案卡片展开/收起状态
     */
    function togglePlanCard(planId) {
        const cardHeader = document.querySelector(`#plan-card-${planId} .plan-card-header`);
        const cardBody = document.getElementById(`plan-body-${planId}`);
        const collapseIcon = document.getElementById(`collapse-icon-${planId}`);

        // 检查元素是否存在
        if (!cardBody) {
            console.error(`方案卡片主体未找到: plan-body-${planId}`);
            return;
        }
        if (!collapseIcon) {
            console.error(`折叠图标未找到: collapse-icon-${planId}`);
            return;
        }

        const isExpanded = cardBody.style.display === 'block';

        if (isExpanded) {
            // 收起
            cardBody.style.display = 'none';
            collapseIcon.style.transform = 'rotate(0deg)';

            // 销毁编辑器
            if (tinymceEditors[planId]) {
                tinymce.get(`editor-${planId}`)?.destroy();
                delete tinymceEditors[planId];
            }
        } else {
            // 展开
            cardBody.style.display = 'block';
            collapseIcon.style.transform = 'rotate(180deg)';

            // 初始化编辑器
            setTimeout(() => {
                initializeTinyMCE(planId);
            }, 100);
        }
    }


    /**
     * 保存健康管理方案
     */
    function saveHealthPlan(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        // 获取编辑器内容
        const editor = tinymce.get(`editor-${planId}`);
        if (editor) {
            plan.content = editor.getContent();
        }

        plan.lastUpdate = new Date().toISOString();
        plan.status = 'draft';

        showMessage('方案已保存', 'success');
        renderHealthPlans();
    }

    /**
     * 发布健康管理方案
     */
    function publishHealthPlan(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        // 获取编辑器内容
        const editor = tinymce.get(`editor-${planId}`);
        if (editor) {
            plan.content = editor.getContent();
        }

        plan.lastUpdate = new Date().toISOString();
        plan.status = 'published';

        showMessage('方案已发布', 'success');
        renderHealthPlans();
    }

    /**
     * 打印健康管理方案
     */
    function printHealthPlan(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        // 获取编辑器内容
        const editor = tinymce.get(`editor-${planId}`);
        const content = editor ? editor.getContent() : plan.content;

        // 创建打印窗口
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>健康管理方案 - 打印版</title>
                <meta charset="utf-8">
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
                    .print-content { line-height: 1.6; }
                </style>
                <link rel="stylesheet" href="健康管理方案模板/健康管理方案数据示例.css">
            </head>
            <body>
                <div class="print-content">
                    ${content}
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        window.onafterprint = function() {
                            window.close();
                        };
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }

    /**
     * 删除健康管理方案
     */
    function deleteHealthPlan(planId) {
        if (!confirm('确定要删除这个健康管理方案吗？此操作不可撤销。')) {
            return;
        }

        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        // 销毁编辑器
        if (tinymceEditors[planId]) {
            tinymce.get(`editor-${planId}`)?.destroy();
            delete tinymceEditors[planId];
        }

        // 删除方案
        delete healthPlans[planId];

        showMessage('方案已删除', 'success');
        renderHealthPlans();
    }

    /**
     * 本地备选生成方案（当AI服务不可用时）
     */
    function generateLocalFallbackContent(planId, includeDiagnosis, includeLifestyle, includeFollowup, customerName) {
        setTimeout(() => {
            // 基于选项生成模拟内容
            let generatedContent = `<div class="health-management-plan-container">
                <div class="text-center mb-4">
                    <h1 style="color: #495057; font-weight: bold; margin-bottom: 10px;">${customerName}健康管理方案</h1>
                    <p style="color: #6c757d; font-size: 1.1rem;">客户：<span>${customerName}</span> | 生成时间：${new Date().toLocaleDateString()}</p>
                    <p style="color: #dc3545; font-size: 0.9rem;"><i class="fas fa-exclamation-triangle me-1"></i>注：此方案为本地模拟生成，AI服务暂时不可用</p>
                </div>`;

            if (includeDiagnosis) {
                generatedContent += `
                    <div class="section-card">
                        <div class="section-header"><i class="fas fa-stethoscope me-2"></i>诊断结果分析</div>
                        <div class="section-content">
                            <p>根据体检报告分析，客户目前健康状况总体良好，但需要关注以下方面：</p>
                            <ul>
                                <li>血脂指标需要监控和管理</li>
                                <li>血压水平建议定期检测</li>
                                <li>体重控制需要持续关注</li>
                            </ul>
                        </div>
                    </div>`;
            }

            if (includeLifestyle) {
                generatedContent += `
                    <div class="section-card">
                        <div class="section-header"><i class="fas fa-heart me-2"></i>生活方式建议</div>
                        <div class="section-content">
                            <h5>饮食建议</h5>
                            <p>建议采用地中海饮食模式，增加蔬菜水果摄入，减少高盐高糖食物。</p>
                            
                            <h5>运动建议</h5>
                            <p>每周至少150分钟中等强度有氧运动，配合2-3次力量训练。</p>
                            
                            <h5>睡眠管理</h5>
                            <p>保持规律作息，每晚7-8小时优质睡眠。</p>
                        </div>
                    </div>`;
            }

            if (includeFollowup) {
                generatedContent += `
                    <div class="section-card">
                        <div class="section-header"><i class="fas fa-calendar-check me-2"></i>随访计划</div>
                        <div class="section-content">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>时间</th>
                                            <th>项目</th>
                                            <th>目标</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>1个月后</td>
                                            <td>生活方式评估</td>
                                            <td>确认饮食运动计划执行情况</td>
                                        </tr>
                                        <tr>
                                            <td>3个月后</td>
                                            <td>血脂复查</td>
                                            <td>评估血脂管理效果</td>
                                        </tr>
                                        <tr>
                                            <td>6个月后</td>
                                            <td>全面评估</td>
                                            <td>调整健康管理方案</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>`;
            }

            generatedContent += `</div>`;

            // 使用相同的处理逻辑
            handleAIGeneratedContent(planId, generatedContent);
            
        }, 2000); // 减少延迟时间
    }

    /**
     * 处理AI生成的内容
     */
    function handleAIGeneratedContent(planId, content) {
        try {
            const plan = healthPlans[planId];
            if (!plan) {
                showMessage('方案不存在', 'error');
                return;
            }

            // 保存生成的内容到历史记录
            if (!plan.history) plan.history = [];
            plan.history.push({
                id: Date.now(),
                content: plan.content,
                status: plan.status,
                timestamp: plan.lastUpdate || new Date().toISOString(),
                operator: 'AI系统',
                action: 'AI生成 (Dify平台)'
            });

            // 更新方案内容
            plan.content = content;
            plan.lastUpdate = new Date().toISOString();
            plan.status = 'draft';

            // 如果编辑器存在，更新编辑器内容
            const editor = tinymce.get(`editor-${planId}`);
            if (editor) {
                editor.setContent(content);
            }

            // 刷新显示
            renderHealthPlans();
            
            // 自动展开新生成的方案
            setTimeout(() => {
                togglePlanCard(planId);
            }, 100);

            showMessage('AI方案生成完成！', 'success');
            
            // 自动关闭AI生成模态框
            setTimeout(() => {
                try {
                    closeModal('ai-generate-modal');
                } catch (error) {
                    console.error('关闭AI生成模态框失败:', error);
                }
            }, 1000);

            // 重置AI生成状态
            resetAIGenerationStatus();

        } catch (error) {
            console.error('处理AI生成内容失败:', error);
            showMessage('处理AI生成内容时出现错误', 'error');
            resetAIGenerationStatus();
        }
    }

    /**
     * 方案历史记录功能
     */
    function viewPlanHistory(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        // 生成模拟历史数据（如果没有的话）
        if (!plan.history || plan.history.length === 0) {
            plan.history = [
                {
                    id: 'history_1',
                    action: '创建',
                    content: '方案已创建',
                    timestamp: plan.createTime,
                    user: '系统'
                },
                {
                    id: 'history_2',
                    action: '编辑',
                    content: '方案内容已更新',
                    timestamp: plan.lastUpdate,
                    user: '当前用户'
                }
            ];
        }

        // 显示历史记录模态框
        const historyHtml = plan.history.map(record => `
            <div class="history-item">
                <div class="history-header">
                    <span class="history-action">${record.action}</span>
                    <span class="history-time">${new Date(record.timestamp).toLocaleString('zh-CN')}</span>
                </div>
                <div class="history-content">${record.content}</div>
                <div class="history-user">操作人：${record.user}</div>
            </div>
        `).join('');

        const modalHtml = `
            <div class="modal fade" id="planHistoryModal" tabindex="-1" aria-labelledby="planHistoryModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="planHistoryModalLabel">
                                <i class="fas fa-history me-2"></i>方案历史记录
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <div class="history-list">
                                ${historyHtml}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 移除已存在的模态框
        const existingModal = document.getElementById('planHistoryModal');
        if (existingModal) {
            existingModal.remove();
        }

        // 添加新模态框到页面
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // 显示模态框
        const modal = new bootstrap.Modal(document.getElementById('planHistoryModal'));
        modal.show();
    }

    /**
     * 新增方案入口函数
     */
    function addNewPlan() {
        // 显示方案类型选择模态框
        showPlanTypeSelectionModal();
    }

    /**
     * 显示方案类型选择模态框
     */
    function showPlanTypeSelectionModal() {
        try {
            // 先检查是否已经存在模态框，如果存在则移除
            const existingModal = document.getElementById('plan-type-modal');
            if (existingModal) {
                // 如果存在Bootstrap模态框实例，先关闭它
                const existingBootstrapModal = bootstrap.Modal.getInstance(existingModal);
                if (existingBootstrapModal) {
                    existingBootstrapModal.dispose();
                }
                existingModal.remove();
            }
            
            // 清理可能残留的背景遮罩
            cleanupModalBackdrops();

            const modalHtml = `
                <div id="plan-type-modal" class="modal fade" tabindex="-1" aria-labelledby="planTypeModalLabel" aria-hidden="true">
                    <div class="modal-dialog modal-lg modal-dialog-centered">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h3 class="modal-title" id="planTypeModalLabel">
                                    <i class="fas fa-plus me-2"></i>选择健康管理方案类型
                                </h3>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body">
                                <div class="plan-category-section">
                                    <h4 class="plan-category-title">
                                        <i class="fas fa-heart-pulse me-2"></i>健康管理方案类型
                                    </h4>
                                    <div class="plan-type-grid">
                                        ${Object.keys(planTypes).map(type => `
                                            <div class="plan-type-option" onclick="selectPlanTypeAndClose('${type}')">
                                                <div class="plan-type-icon ${type}">
                                                    <i class="${planTypes[type].icon}"></i>
                                                </div>
                                                <div class="plan-type-info">
                                                    <h5>${planTypes[type].name}</h5>
                                                    <p>${planTypes[type].description}</p>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // 添加到页面
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 使用Bootstrap Modal API显示模态框（立即显示）
            const modalElement = document.getElementById('plan-type-modal');
            if (modalElement) {
                const modal = new bootstrap.Modal(modalElement);
                modal.show();
                console.log('方案类型选择模态框已显示');
            } else {
                console.error('无法找到方案类型选择模态框元素');
            }
        } catch (error) {
            console.error('显示方案类型选择模态框时出错:', error);
            showMessage('显示方案类型选择界面时出现错误', 'error');
        }
    }

    /**
     * 选择方案类型并立即关闭模态框
     */
    function selectPlanTypeAndClose(planType) {
        // 添加视觉反馈
        const clickedElement = event.target.closest('.plan-type-option');
        if (clickedElement) {
            clickedElement.style.opacity = '0.7';
            clickedElement.style.transform = 'scale(0.95)';
        }
        
        // 立即关闭模态框
        closeModal('plan-type-modal');
        
        // 立即创建新方案
        createNewPlan(planType);
    }

    /**
     * 创建新方案
     */
    async function createNewPlan(planType) {
        try {
            // 记录健康管理方案选择数据
            recordHealthPlanSelection(planType);
            
            const planId = `plan_${Date.now()}`;
            const plan = {
                id: planId,
                type: planType,
                title: planTypes[planType].name,
                content: '',
                status: 'draft',
                createTime: new Date().toISOString(),
                lastUpdate: new Date().toISOString(),
                history: []
            };

            // 保存到healthPlans
            healthPlans[planId] = plan;

            // 重新渲染方案列表
            renderHealthPlans();

            // 自动展开新创建的方案并进入编辑模式（稍微延迟以确保DOM更新完成）
            setTimeout(() => {
                togglePlanCard(planId);
                editPlan(planId);
            }, 50);

            console.log('新方案创建成功:', planId);
            console.log('健康管理方案选择数据已记录:', selectedHealthPlanData);
            
        } catch (error) {
            console.error('创建新方案时出错:', error);
            showMessage('创建新方案时出现错误', 'error');
        }
    }

    /**
     * 编辑方案
     */
    function editPlan(planId) {
        const cardBody = document.getElementById(`plan-body-${planId}`);
        if (cardBody) {
            cardBody.style.display = 'block';
            const collapseIcon = document.getElementById(`collapse-icon-${planId}`);
            if (collapseIcon) {
                collapseIcon.style.transform = 'rotate(180deg)';
            }
            
            // 初始化编辑器
            setTimeout(() => {
                initializeTinyMCE(planId);
            }, 100);
        }
    }

    /**
     * 清理所有模态框背景遮罩
     */
    function cleanupModalBackdrops() {
        // 移除所有modal-backdrop元素
        const backdrops = document.querySelectorAll('.modal-backdrop');
        backdrops.forEach(backdrop => backdrop.remove());
        
        // 恢复body的滚动和样式
        document.body.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
    }

    /**
     * 紧急修复函数 - 清理所有模态框相关问题
     * 如果页面卡住，可以在控制台调用 window.fixModalIssues() 来修复
     */
    window.fixModalIssues = function() {
        console.log('开始修复模态框问题...');
        
        // 清理所有背景遮罩
        cleanupModalBackdrops();
        
        // 移除所有模态框
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            const bootstrapModal = bootstrap.Modal.getInstance(modal);
            if (bootstrapModal) {
                bootstrapModal.dispose();
            }
            modal.remove();
        });
        
        // 移除所有自定义模态框
        const customModals = document.querySelectorAll('.custom-modal');
        customModals.forEach(modal => modal.remove());
        
        console.log('模态框问题修复完成');
    };

    /**
     * 关闭模态框
     */
    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            // 检查是否是Bootstrap模态框
            if (modal.classList.contains('modal')) {
                // 立即清理背景遮罩和body样式
                cleanupModalBackdrops();
                
                // 使用Bootstrap Modal API关闭
                const bootstrapModal = bootstrap.Modal.getInstance(modal);
                if (bootstrapModal) {
                    bootstrapModal.dispose(); // 使用dispose而不是hide，立即清理
                }
                
                // 立即移除模态框DOM元素
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            } else {
                // 自定义模态框的关闭方式
                modal.style.display = 'none';
                // 立即移除DOM元素
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }
        }
    }

    /**
     * 显示消息
     */
    function showMessage(message, type = 'info') {
        // 创建消息元素
        const messageElement = document.createElement('div');
        messageElement.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
        messageElement.style.position = 'fixed';
        messageElement.style.top = '20px';
        messageElement.style.right = '20px';
        messageElement.style.zIndex = '9999';
        messageElement.style.minWidth = '300px';
        
        messageElement.innerHTML = `
            ${message}
            <button type="button" class="btn-close" onclick="this.parentElement.remove()"></button>
        `;

        // 添加到页面
        document.body.appendChild(messageElement);

        // 自动移除
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.remove();
            }
        }, 5000);
    }

    /**
     * TinyMCE编辑器初始化
     */
    function initializeTinyMCE(planId) {
        // 检查TinyMCE是否已加载
        if (typeof tinymce === 'undefined') {
            console.error('TinyMCE未加载，使用简单文本编辑器作为备用方案');
            initializeSimpleEditor(planId);
            return;
        }

        // 销毁现有编辑器（如果存在）
        const existingEditor = tinymce.get(`editor-${planId}`);
        if (existingEditor) {
            existingEditor.destroy();
        }

        tinymce.init({
            selector: `#editor-${planId}`,
            height: 400,
            menubar: true,
            readonly: false,
            promotion: false,
            branding: false,
            license_key: 'gpl',
            language: 'zh-Hans',
            language_url: 'static/vendor/tinymce/langs/zh-Hans.js',
            plugins: [
                'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                'insertdatetime', 'media', 'table', 'help', 'wordcount'
            ],
            toolbar: 'undo redo | blocks | bold italic forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | table | link image | removeformat | code fullscreen',
            content_style: 'body { font-family: "Microsoft YaHei", Arial, sans-serif; font-size: 14px; }',
            setup: function (editor) {
                // 监听内容变化
                editor.on('input change', function () {
                    updateSaveStatus(planId, 'unsaved');
                });
            },
            init_instance_callback: function (editor) {
                // 编辑器初始化完成后加载内容
                tinymceEditors[planId] = editor;

                // 根据方案类型加载对应的模板内容
                const plan = healthPlans[planId];
                let initialContent = plan.content;

                if (!initialContent) {
                    // 如果没有内容，显示空内容，不加载模板
                    initialContent = '';
                }

                editor.setContent(initialContent);
            },
            content_css: [
                'static/vendor/bootstrap/css/bootstrap.min.css',
                'static/健康管理方案模板/健康管理方案数据示例.css'
            ]
        });
    }

    /**
     * 初始化简单编辑器（TinyMCE备用方案）
     */
    function initializeSimpleEditor(planId) {
        const textarea = document.getElementById(`editor-${planId}`);
        if (textarea) {
            textarea.style.height = '400px';
            textarea.style.width = '100%';
            textarea.style.border = '1px solid #ddd';
            textarea.style.borderRadius = '4px';
            textarea.style.padding = '10px';
            textarea.style.fontFamily = 'Arial, sans-serif';
            textarea.style.fontSize = '14px';
            textarea.style.lineHeight = '1.6';
            
            // 监听内容变化
            textarea.addEventListener('input', function() {
                updateSaveStatus(planId, 'unsaved');
            });
        }
    }

    /**
     * 获取模板内容
     */
    async function getTemplateContent(planType) {
        try {
            const templatePath = planTypes[planType]?.template;
            if (!templatePath) {
                return '<p>暂无模板内容</p>';
            }

            const response = await fetch(templatePath);
            if (!response.ok) {
                throw new Error('模板加载失败');
            }

            const templateContent = await response.text();
            return templateContent;
        } catch (error) {
            console.error('加载模板失败:', error);
            return '<p>模板加载失败，请手动编辑内容</p>';
        }
    }

    /**
     * 打开AI生成模态框
     */
    function openAIGenerateModal(planId) {
        try {
            // 先检查是否已经存在模态框，如果存在则移除
            const existingModal = document.getElementById('ai-generate-modal');
            if (existingModal) {
                existingModal.remove();
            }

            const modalHtml = `
                <div id="ai-generate-modal" class="modal fade" tabindex="-1" aria-labelledby="ai-generate-modal-label" aria-hidden="true">
                    <div class="modal-dialog modal-lg modal-dialog-centered">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h5 class="modal-title" id="ai-generate-modal-label">
                                    <i class="fas fa-robot me-2"></i>AI智能生成健康管理方案
                                </h5>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body">
                            <div class="ai-generate-form">
                                <!-- 生成选项 -->
                                <div class="form-group mb-4">
                                    <label class="form-label">
                                        <i class="fas fa-cog me-2"></i>生成选项
                                    </label>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="includeDiagnosis" checked>
                                        <label class="form-check-label" for="includeDiagnosis">
                                            <i class="fas fa-stethoscope me-2"></i>包含诊断结果分析
                                        </label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="includeLifestyle" checked>
                                        <label class="form-check-label" for="includeLifestyle">
                                            <i class="fas fa-heart me-2"></i>包含生活方式建议
                                        </label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="includeFollowup" checked>
                                        <label class="form-check-label" for="includeFollowup">
                                            <i class="fas fa-calendar-check me-2"></i>包含随访计划安排
                                        </label>
                                    </div>
                                </div>
                                
                                <!-- 特殊要求 -->
                                <div class="form-group mb-4">
                                    <label for="customPrompt" class="form-label">
                                        <i class="fas fa-edit me-2"></i>特殊要求（可选）
                                    </label>
                                    <textarea class="form-control" id="customPrompt" rows="3" 
                                        placeholder="请输入特殊要求，如：重点关注血压控制、加强运动指导等..."></textarea>
                                    <small class="form-text text-muted">
                                        <i class="fas fa-info-circle me-1"></i>
                                        可以指定重点关注的健康指标、特殊饮食要求、运动限制等
                                    </small>
                                </div>
                                
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                    <i class="fas fa-times me-2"></i>取消
                                </button>
                                <button type="button" class="btn btn-primary" onclick="startAIGeneration('${planId}')" id="ai-generate-btn">
                                    <i class="fas fa-robot me-2"></i>开始AI生成
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // 添加到页面
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            
            // 使用Bootstrap Modal API显示模态框
            setTimeout(() => {
                const modalElement = document.getElementById('ai-generate-modal');
                if (modalElement) {
                    const modal = new bootstrap.Modal(modalElement);
                    modal.show();
                    console.log('AI生成模态框已显示');
                }
            }, 10);
            
        } catch (error) {
            console.error('显示AI生成模态框时出错:', error);
            showMessage('显示AI生成界面时出现错误', 'error');
        }
    }

    /**
     * 开始AI生成
     */
    async function startAIGeneration(planId) {
        try {
            // 获取表单数据
            const includeDiagnosis = document.getElementById('includeDiagnosis')?.checked || false;
            const includeLifestyle = document.getElementById('includeLifestyle')?.checked || false;
            const includeFollowup = document.getElementById('includeFollowup')?.checked || false;
            const customPrompt = document.getElementById('customPrompt')?.value?.trim() || '';
            
            // 调试：输出复选框状态
            console.log('=== AI生成参数调试 ===');
            console.log('复选框状态:', { includeDiagnosis, includeLifestyle, includeFollowup });
            console.log('自定义提示:', customPrompt);

            // 显示进度条
            showAIGenerationProgress();

            // 调用AI生成API
            await callAIGenerationAPI(planId, customPrompt, includeDiagnosis, includeLifestyle, includeFollowup);

        } catch (error) {
            console.error('AI生成失败:', error);
            showMessage('AI生成失败: ' + error.message, 'error');
            resetAIGenerationStatus();
        }
    }

    /**
     * 显示AI生成进度
     */
    function showAIGenerationProgress() {
        const generateBtn = document.getElementById('ai-generate-btn');
        
        // 在按钮上显示加载效果
        if (generateBtn) {
            generateBtn.disabled = true;
            generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>AI正在生成方案...';
        }
    }

    /**
     * 重置AI生成状态
     */
    function resetAIGenerationStatus() {
        const generateBtn = document.getElementById('ai-generate-btn');
        
        // 恢复生成按钮
        if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.innerHTML = '<i class="fas fa-robot me-2"></i>开始AI生成';
        }
    }

    /**
     * 根据方案类型获取专业的系统提示词
     */
    function getSystemPromptByPlanType(planType) {
        const promptConfigs = {
            'cardiovascular': {
                name: '心脑血管健康管理方案',
                systemPrompt: `你是一个专业的心脑血管疾病健康管理师，请以心脑血管疾病的综合预防、诊疗与康复管理为前提，结合患者的体检数据，生成对应的心脑血管方案。

请确保：
1. 重点关注心脑血管相关的体检指标异常
2. 提供针对性的预防措施和康复建议
3. 制定科学的心脑血管健康管理计划
4. 使用专业的医学术语，但要让患者容易理解
5. 结合患者的具体情况给出个性化建议`
            },
            'cancer': {
                name: '肿瘤健康管理方案',
                systemPrompt: `你是一个专业的肿瘤健康管理师，请以肿瘤的早期筛查、预防与康复管理为前提，结合患者的体检数据，生成对应的肿瘤健康管理方案。

请确保：
1. 重点关注肿瘤标志物和影像学检查结果
2. 提供早期筛查和预防建议
3. 制定科学的肿瘤风险评估和管理计划
4. 使用专业的医学术语，但要让患者容易理解
5. 结合患者的具体情况给出个性化建议`
            },
            'metabolism': {
                name: '代谢健康管理方案',
                systemPrompt: `你是一个专业的代谢性疾病健康管理师，请以糖尿病、肥胖、血脂异常等代谢性疾病管理为前提，结合患者的体检数据，生成对应的代谢健康管理方案。

请确保：
1. 重点关注血糖、血脂、体重等代谢指标
2. 提供针对性的饮食和运动建议
3. 制定科学的代谢健康管理计划
4. 使用专业的医学术语，但要让患者容易理解
5. 结合患者的具体情况给出个性化建议`
            },
            'musculoskeletal': {
                name: '骨肌健康管理方案',
                systemPrompt: `你是一个专业的骨肌健康管理师，请以骨质疏松、关节炎、运动损伤的预防与康复为前提，结合患者的体检数据，生成对应的骨肌健康管理方案。

请确保：
1. 重点关注骨密度、关节功能等检查结果
2. 提供针对性的运动和康复建议
3. 制定科学的骨肌健康管理计划
4. 使用专业的医学术语，但要让患者容易理解
5. 结合患者的具体情况给出个性化建议`
            },
            'menopause': {
                name: '妇女健康管理方案',
                systemPrompt: `你是一个专业的妇女健康管理师，请以妇女健康管理与相关疾病预防为前提，结合患者的体检数据，生成对应的妇女健康管理方案。

请确保：
1. 重点关注妇科检查、激素水平等检查结果
2. 提供针对性的妇女健康管理建议
3. 制定科学的妇女健康管理计划
4. 使用专业的医学术语，但要让患者容易理解
5. 结合患者的具体情况给出个性化建议`
            }
        };

        // 如果找到对应的配置，返回专业提示词；否则返回通用提示词
        if (planType && promptConfigs[planType]) {
            console.log(`使用${promptConfigs[planType].name}的专业提示词`);
            return promptConfigs[planType].systemPrompt;
        } else {
            console.log('使用通用健康管理师提示词');
            return `你是一个专业的健康管理师，请根据客户的体检数据和需求，生成个性化的健康管理方案。`;
        }
    }

    /**
     * 调用AI生成API
     */
    async function callAIGenerationAPI(planId, prompt, includeDiagnosis, includeLifestyle, includeFollowup) {
        try {
            // 重新获取客户ID，确保是最新的
            const customerId = getCurrentCustomerId();
            if (!customerId) {
                throw new Error('无法获取客户ID，请刷新页面重试');
            }

            // 获取当前客户信息
            const customer = getCurrentCustomer();
            const customerName = customer ? customer.name : '客户';

            // 获取方案类型
            const plan = healthPlans[planId];
            const planType = plan ? plan.type : null;

            if (!planType) {
                throw new Error('无法获取方案类型');
            }

            console.log(`开始为客户 ${customerName} (ID: ${customerId}) 生成 ${planType} 类型的健康管理方案`);

            // 构建请求数据
            const requestData = {
                planType: planType,
                includeDiagnosis: includeDiagnosis || false,
                includeLifestyle: includeLifestyle || false,
                includeFollowup: includeFollowup || false,
                customPrompt: prompt || ''
            };

            // 发送请求到健康管理方案生成API
            const response = await fetch(`/api/health-plan/generate?customerId=${customerId}&customerName=${encodeURIComponent(customerName)}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();

            if (result.error) {
                throw new Error(result.message || 'AI生成失败');
            }

            // 处理AI生成的内容
            await handleAIGeneratedContent(planId, result.content);

        } catch (error) {
            console.error('AI API调用失败:', error);
            
            // 检查是否是被取消的请求
            if (error.name === 'AbortError') {
                console.log('AI生成请求已被取消');
                resetAIGenerationStatus();
                return;
            }
            
            // 如果API调用失败，使用本地模拟生成作为备选方案
            showMessage('AI服务暂时不可用，使用本地模拟生成', 'warning');
            const customer = getCurrentCustomer();
            const customerName = customer ? customer.name : '客户';
            generateLocalFallbackContent(planId, includeDiagnosis, includeLifestyle, includeFollowup, customerName);
            
            // 重置AI生成状态
            resetAIGenerationStatus();
        }
    }

    /**
     * 获取当前客户信息
     */
    function getCurrentCustomer() {
        // 这里应该根据实际的数据结构来获取当前客户信息
        return sampleData.customers.find(c => c.id === currentCustomerId) || null;
    }

    /**
     * 保存方案
     */
    async function savePlan(planId) {
        const editor = tinymceEditors[planId];
        if (!editor) {
            showMessage('编辑器未初始化', 'error');
            return;
        }

        // 更新保存状态
        updateSaveStatus(planId, 'saving');

        // 获取编辑器内容
        const content = editor.getContent();
        const plan = healthPlans[planId];

        try {
            // 准备保存数据
            const planData = {
                type: plan.type,
                title: plan.title,
                content: content,
                updatedBy: '当前用户'
            };

            let response;
            if (plan.dbId) {
                // 更新现有方案
                // 确保更新时也包含客户ID
                const updatePlanData = {
                    ...planData,
                    customerId: getCurrentCustomerId()
                };
                response = await fetch(`/api/health-plan/${plan.dbId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatePlanData)
                });
            } else {
                // 创建新方案
                // 获取客户ID
                const customerId = getCurrentCustomerId();
                if (!customerId) {
                    throw new Error('无法获取客户ID，请刷新页面重试');
                }
                
                const createPlanData = {
                    ...planData,
                    customerId: customerId,
                    createdBy: '当前用户'
                };
                response = await fetch('/api/health-plan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(createPlanData)
                });
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `保存失败: ${response.status}`);
            }

            const result = await response.json();
            
            // 保存到历史记录
            if (!plan.history) plan.history = [];
            plan.history.push({
                id: Date.now(),
                content: plan.content,
                status: plan.status,
                timestamp: plan.lastUpdate || new Date().toISOString(),
                operator: '当前用户',
                action: plan.dbId ? '更新方案' : '创建方案'
            });

            // 更新当前数据
            plan.content = content;
            plan.lastUpdate = new Date().toISOString();
            plan.dbId = result.id;

            updateSaveStatus(planId, 'saved');
            updatePlanCardMeta(planId);
            showMessage('方案已保存到数据库', 'success');
            
        } catch (error) {
            console.error('保存失败:', error);
            updateSaveStatus(planId, 'error');
            showMessage(`保存失败: ${error.message}`, 'error');
        }
    }

    /**
     * 删除方案
     */
    async function deletePlan(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        if (confirm('确定要删除此方案吗？此操作不可恢复。')) {
            try {
                // 如果有数据库ID，调用删除API
                if (plan.dbId) {
                    const response = await fetch(`/api/health-plan/${plan.dbId}`, {
                        method: 'DELETE'
                    });
                    
                    if (!response.ok) {
                        throw new Error('删除失败');
                    }
                }

                // 从本地数据中移除
                delete healthPlans[planId];
                
                // 销毁编辑器
                if (tinymceEditors[planId]) {
                    tinymceEditors[planId].destroy();
                    delete tinymceEditors[planId];
                }

                // 重新渲染列表
                renderHealthPlans();
                showMessage('方案已删除', 'success');
                
            } catch (error) {
                console.error('删除方案失败:', error);
                showMessage('删除方案失败: ' + error.message, 'error');
            }
        }
    }

    /**
     * 更新保存状态
     */
    function updateSaveStatus(planId, status) {
        const statusElement = document.getElementById(`editor-status-${planId}`);
        if (statusElement) {
            statusElement.className = `editor-status ${status}`;
            switch (status) {
                case 'saved':
                    statusElement.textContent = '已保存';
                    break;
                case 'unsaved':
                    statusElement.textContent = '未保存';
                    break;
                case 'saving':
                    statusElement.textContent = '保存中...';
                    break;
                case 'error':
                    statusElement.textContent = '保存失败';
                    break;
            }
        }
    }

    /**
     * 更新方案卡片元信息
     */
    function updatePlanCardMeta(planId) {
        const plan = healthPlans[planId];
        if (!plan) return;

        const cardElement = document.getElementById(`plan-card-${planId}`);
        if (cardElement) {
            // 更新状态徽章
            const statusBadge = cardElement.querySelector('.plan-status-badge');
            if (statusBadge) {
                const statusClass = getStatusClass(plan.status);
                const statusText = getStatusText(plan.status);
                statusBadge.className = `plan-status-badge ${statusClass}`;
                statusBadge.textContent = statusText;
            }

            // 更新时间
            const updateTimeElement = cardElement.querySelector('.plan-meta span:first-child');
            if (updateTimeElement) {
                updateTimeElement.innerHTML = `<i class="fas fa-clock me-1"></i>更新时间：${new Date(plan.lastUpdate).toLocaleString('zh-CN')}`;
            }
        }
    }

    /**
     * 获取状态样式类
     */
    function getStatusClass(status) {
        switch (status) {
            case 'draft': return 'status-draft';
            case 'pending_review': return 'status-pending';
            case 'approved': return 'status-approved';
            case 'rejected': return 'status-rejected';
            default: return 'status-draft';
        }
    }

    /**
     * 获取状态文本
     */
    function getStatusText(status) {
        switch (status) {
            case 'draft': return '草稿';
            case 'pending_review': return '待审核';
            case 'approved': return '已通过';
            case 'rejected': return '已拒绝';
            default: return '草稿';
        }
    }

    /**
     * 预览方案
     */
    function viewPlan(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        // 创建预览模态框
        const modalHtml = `
            <div id="plan-preview-modal" class="custom-modal">
                <div class="custom-modal-content" style="max-width: 90%; max-height: 90%;">
                    <div class="custom-modal-header">
                        <h3><i class="fas fa-eye me-2"></i>预览方案 - ${plan.title}</h3>
                        <span class="close" onclick="closeModal('plan-preview-modal')">&times;</span>
                    </div>
                    <div class="custom-modal-body" style="max-height: 70vh; overflow-y: auto;">
                        <div class="plan-preview-content">
                            ${plan.content || '<p class="text-muted">暂无内容</p>'}
                        </div>
                    </div>
                    <div class="custom-modal-footer">
                        <button class="btn btn-secondary" onclick="closeModal('plan-preview-modal')">
                            <i class="fas fa-times me-1"></i>关闭
                        </button>
                        <button class="btn btn-primary" onclick="printPlan('${planId}')">
                            <i class="fas fa-print me-1"></i>打印
                        </button>
                    </div>
                </div>
            </div>
        `;

        // 移除现有模态框
        const existingModal = document.getElementById('plan-preview-modal');
        if (existingModal) {
            existingModal.remove();
        }

        // 添加新模态框
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // 显示模态框
        setTimeout(() => {
            const modalElement = document.getElementById('plan-preview-modal');
            if (modalElement) {
                modalElement.style.display = 'block';
            }
        }, 10);
    }

    /**
     * 打印方案
     */
    function printPlan(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${plan.title}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .plan-header { text-align: center; margin-bottom: 30px; }
                    .plan-content { line-height: 1.6; }
                </style>
            </head>
            <body>
                <div class="plan-header">
                    <h1>${plan.title}</h1>
                    <p>生成时间：${new Date(plan.lastUpdate).toLocaleString('zh-CN')}</p>
                </div>
                <div class="plan-content">
                    ${plan.content || '<p>暂无内容</p>'}
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    /**
     * 提交方案审核
     */
    async function submitPlanForReview(planId) {
        const plan = healthPlans[planId];
        if (!plan) {
            showMessage('方案不存在', 'error');
            return;
        }

        if (confirm('确定要提交此方案进行审核吗？')) {
            try {
                // 更新状态
                plan.status = 'pending_review';
                plan.lastUpdate = new Date().toISOString();
                
                // 保存到历史记录
                if (!plan.history) plan.history = [];
                plan.history.push({
                    id: Date.now(),
                    content: plan.content,
                    status: plan.status,
                    timestamp: plan.lastUpdate,
                    operator: '当前用户',
                    action: '提交审核'
                });

                // 更新UI
                updatePlanCardMeta(planId);
                showMessage('方案已提交审核', 'success');
                
                // 保存到数据库
                await savePlan(planId);
                
            } catch (error) {
                console.error('提交审核失败:', error);
                showMessage('提交审核失败: ' + error.message, 'error');
            }
        }
    }

    /**
     * 初始化健康管理方案模块
     */
    async function initializeHealthPlanManager() {
        // 初始化选择数据
        initializeHealthPlanSelectionData();
        
        // 从数据库加载健康管理方案
        await loadHealthPlansFromDatabase();
        
        // 渲染健康管理方案列表
        renderHealthPlans();
    }

    // 公开API
    window.HealthPlanManager = {
        addNewPlan: addNewPlan,
        showPlanTypeSelectionModal: showPlanTypeSelectionModal,
        createNewPlan: createNewPlan,
        editPlan: editPlan,
        closeModal: closeModal,
        showMessage: showMessage,
        initializeTinyMCE: initializeTinyMCE,
        initializeSimpleEditor: initializeSimpleEditor,
        getTemplateContent: getTemplateContent,
        openAIGenerateModal: openAIGenerateModal,
        startAIGeneration: startAIGeneration,
        showAIGenerationProgress: showAIGenerationProgress,
        resetAIGenerationStatus: resetAIGenerationStatus,
        callAIGenerationAPI: callAIGenerationAPI,
        getCurrentCustomer: getCurrentCustomer,
        savePlan: savePlan,
        deletePlan: deletePlan,
        updateSaveStatus: updateSaveStatus,
        updatePlanCardMeta: updatePlanCardMeta,
        getStatusClass: getStatusClass,
        getStatusText: getStatusText,
        viewPlan: viewPlan,
        printPlan: printPlan,
        submitPlanForReview: submitPlanForReview,
        showHealthPlanSelectionModal: showHealthPlanSelectionModal,
        selectHealthPlanType: selectHealthPlanType,
        recordHealthPlanSelection: recordHealthPlanSelection,
        getSelectedHealthPlanData: getSelectedHealthPlanData,
        resetHealthPlanSelectionData: resetHealthPlanSelectionData,
        renderHealthPlans: renderHealthPlans,
        createPlanCardHtml: createPlanCardHtml,
        togglePlanCard: togglePlanCard,
        saveHealthPlan: saveHealthPlan,
        publishHealthPlan: publishHealthPlan,
        printHealthPlan: printHealthPlan,
        deleteHealthPlan: deleteHealthPlan,
        generateLocalFallbackContent: generateLocalFallbackContent,
        handleAIGeneratedContent: handleAIGeneratedContent,
        viewPlanHistory: viewPlanHistory,
        initializeHealthPlanManager: initializeHealthPlanManager
    };

    // 全局函数别名（保持向后兼容）
    window.addNewPlan = addNewPlan;
    window.showPlanTypeSelectionModal = showPlanTypeSelectionModal;
    window.createNewPlan = createNewPlan;
    window.editPlan = editPlan;
    window.closeModal = closeModal;
    window.showMessage = showMessage;
    window.initializeTinyMCE = initializeTinyMCE;
    window.initializeSimpleEditor = initializeSimpleEditor;
    window.getTemplateContent = getTemplateContent;
    window.openAIGenerateModal = openAIGenerateModal;
    window.startAIGeneration = startAIGeneration;
    window.showAIGenerationProgress = showAIGenerationProgress;
    window.resetAIGenerationStatus = resetAIGenerationStatus;
    window.callAIGenerationAPI = callAIGenerationAPI;
    window.getCurrentCustomer = getCurrentCustomer;
    window.savePlan = savePlan;
    window.deletePlan = deletePlan;
    window.updateSaveStatus = updateSaveStatus;
    window.updatePlanCardMeta = updatePlanCardMeta;
    window.getStatusClass = getStatusClass;
    window.getStatusText = getStatusText;
    window.viewPlan = viewPlan;
    window.printPlan = printPlan;
    window.submitPlanForReview = submitPlanForReview;
    window.showHealthPlanSelectionModal = showHealthPlanSelectionModal;
    window.selectHealthPlanType = selectHealthPlanType;
    window.recordHealthPlanSelection = recordHealthPlanSelection;
    window.getSelectedHealthPlanData = getSelectedHealthPlanData;
    window.resetHealthPlanSelectionData = resetHealthPlanSelectionData;
    window.renderHealthPlans = renderHealthPlans;
    window.loadHealthPlansFromDatabase = loadHealthPlansFromDatabase;
    window.createPlanCardHtml = createPlanCardHtml;
    window.togglePlanCard = togglePlanCard;
    window.saveHealthPlan = saveHealthPlan;
    window.publishHealthPlan = publishHealthPlan;
    window.printHealthPlan = printHealthPlan;
    window.deleteHealthPlan = deleteHealthPlan;
    window.generateLocalFallbackContent = generateLocalFallbackContent;
    window.handleAIGeneratedContent = handleAIGeneratedContent;
    window.viewPlanHistory = viewPlanHistory;
    window.selectPlanTypeAndClose = selectPlanTypeAndClose;

    // 自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeHealthPlanManager);
    } else {
        initializeHealthPlanManager();
    }

})();
