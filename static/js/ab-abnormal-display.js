/**
 * AB类异常数据展示模块
 * 用于在任务详情页展示AB类异常检出明细
 */
(function() {
    'use strict';

    // 缓存当前订单ID
    let currentOrderId = null;

    /**
     * 初始化AB类数据展示
     * @param {number} orderId - 订单ID
     */
    function initABDataDisplay(orderId) {
        if (!orderId) {
            console.log('AB类数据: 未提供订单ID');
            return;
        }

        currentOrderId = orderId;
        console.log('AB类数据:初始化，订单ID =', orderId);

        // 如果页面上还没有AB类展示区域，创建它
        if (!document.getElementById('abAbnormalSection')) {
            createABSection();
        }

        // 加载AB类数据
        loadABData(orderId);
    }

    /**
     * 创建AB类数据展示区域HTML
     */
    function createABSection() {
        const html = `
        <div class="card mt-3" id="abAbnormalSection" style="display:none;">
            <div class="card-header bg-warning text-white">
                <h5 class="mb-0">
                    <i class="fas fa-exclamation-triangle me-2"></i>AB类异常检出明细
                </h5>
            </div>
            <div class="card-body">
                <div class="accordion" id="abAbnormalAccordion">
                    <!-- 动态生成折叠项 -->
                </div>
            </div>
        </div>
        `;

        // 找到合适的插入位置 - 尝试在最后一个card之后插入
        const container = document.querySelector('.container-fluid') || document.querySelector('.main-container') || document.body;
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        container.appendChild(tempDiv.firstElementChild);
    }

    /**
     * 加载AB类数据
     * @param {number} orderId - 订单ID
     */
    async function loadABData(orderId) {
        try {
            const response = await fetch(`/api/abnormal-statistics/order/${orderId}/details`);
            
            if (!response.ok) {
                console.log('AB类数据: API请求失败', response.status);
                return;
            }

            const result = await response.json();
            
            if (result.success && result.data && result.data.length > 0) {
                console.log('AB类数据: 加载成功', result.data);
                renderABData(result.data);
                // 显示区域
                document.getElementById('abAbnormalSection').style.display = 'block';
            } else {
                console.log('AB类数据: 无数据');
                // 隐藏区域
                const section = document.getElementById('abAbnormalSection');
                if (section) {
                    section.style.display = 'none';
                }
            }
        } catch (error) {
            console.error('AB类数据: 加载失败', error);
        }
    }

    /**
     * 渲染AB类数据
     * @param {Array} dataList - AB类数据列表
     */
    function renderABData(dataList) {
        const accordion = document.getElementById('abAbnormalAccordion');
        if (!accordion) return;

        accordion.innerHTML = '';

        dataList.forEach((batch, index) => {
            const collapseId = `abCollapse${index}`;
            const typeColor = batch.classificationType === 'A' ? 'danger' : 'warning';
            const headerText = `${batch.classificationType}类异常 - ${batch.examCategoryName}`;

            // 创建折叠项
            const accordionItem = document.createElement('div');
            accordionItem.className = 'accordion-item';
            accordionItem.innerHTML = `
                <h2 class="accordion-header" id="heading${index}">
                    <button class="accordion-button collapsed" type="button" 
                            data-bs-toggle="collapse" data-bs-target="#${collapseId}" 
                            aria-expanded="false" aria-controls="${collapseId}">
                        <span class="badge bg-${typeColor} me-2">${batch.classificationType}类</span>
                        ${headerText} (${batch.items ? batch.items.length : 0} 项)
                    </button>
                </h2>
                <div id="${collapseId}" class="accordion-collapse collapse" 
                     aria-labelledby="heading${index}" data-bs-parent="#abAbnormalAccordion">
                    <div class="accordion-body">
                        <!-- 异常项目表格 -->
                        <div class="table-responsive">
                            <table class="table table-sm table-bordered">
                                <thead class="table-light">
                                    <tr>
                                        <th style="width: 25%">项目名称</th>
                                        <th style="width: 35%">检查结果</th>
                                        <th style="width: 40%">分类原因</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${renderItemRows(batch.items)}
                                </tbody>
                            </table>
                        </div>

                        <!-- AI思考过程 (可折叠) -->
                        ${batch.aiThinkingProcess ? renderThinkingProcess(batch.aiThinkingProcess, index) : ''}
                    </div>
                </div>
            `;

            accordion.appendChild(accordionItem);
        });
    }

    /**
     * 渲染异常项目表格行
     * @param {Array} items - 异常项目列表
     * @returns {string} HTML字符串
     */
    function renderItemRows(items) {
        if (!items || items.length === 0) {
            return '<tr><td colspan="3" class="text-center text-muted">无数据</td></tr>';
        }

        return items.map(item => `
            <tr>
                <td><strong>${item.itemName || '-'}</strong></td>
                <td>${item.result || '-'}</td>
                <td>${item.reason || '-'}</td>
            </tr>
        `).join('');
    }

    /**
     * 渲染AI思考过程区域
     * @param {string} thinkingProcess - 思考过程文本
     * @param {number} index - 批次索引
     * @returns {string} HTML字符串
     */
    function renderThinkingProcess(thinkingProcess, index) {
        const thinkingId = `thinking${index}`;
        return `
            <div class="mt-3">
                <div class="card border-info">
                    <div class="card-header bg-info bg-opacity-10">
                        <a class="text-decoration-none text-dark" data-bs-toggle="collapse" 
                           href="#${thinkingId}" role="button" aria-expanded="false">
                            <i class="fas fa-brain me-2"></i>AI思考过程 (调试信息)
                            <i class="fas fa-chevron-down float-end"></i>
                        </a>
                    </div>
                    <div class="collapse" id="${thinkingId}">
                        <div class="card-body">
                            <pre class="mb-0" style="font-size: 0.85rem; max-height: 300px; overflow-y: auto; background-color: #f8f9fa; padding: 10px; border-radius: 4px;">${thinkingProcess}</pre>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 暴露全局函数
    window.initABDataDisplay = initABDataDisplay;
    window.loadABDataForCurrentOrder = function(orderId) {
        if (orderId) {
            initABDataDisplay(orderId);
        }
    };

    console.log('AB类数据展示模块已加载');
})();
