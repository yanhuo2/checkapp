/**
 * 健康管理方案类型选择器管理脚本
 * 负责处理方案类型选择、数据记录和Dify工作流参数生成
 */

// 健康管理方案类型选择器管理类
class HealthPlanTypeSelector {
    constructor() {
        this.selectedPlanType = null;
        
        this.init();
    }
    
    /**
     * 初始化选择器
     */
    init() {
        this.bindEvents();
        this.loadSavedData();
        console.log('健康管理方案类型选择器已初始化');
    }
    
    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 绑定方案类型卡片点击事件
        this.bindPlanTypeCardEvents();
        
        // 绑定重置选择按钮事件
        this.bindResetButtonEvents();
    }
    
    /**
     * 绑定方案类型卡片点击事件
     */
    bindPlanTypeCardEvents() {
        const planTypeCards = document.querySelectorAll('.plan-type-card');
        planTypeCards.forEach(card => {
            card.addEventListener('click', (e) => {
                this.selectPlanType(card);
            });
        });
    }
    
    /**
     * 绑定重置选择按钮事件
     */
    bindResetButtonEvents() {
        const resetBtn = document.getElementById('reset-selection-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetSelection();
            });
        }
    }
    
    /**
     * 绑定补充要求输入框事件
     */
    bindAdditionalRequirementsEvents() {
        const requirementsInput = document.getElementById('additional-requirements');
        if (requirementsInput) {
            requirementsInput.addEventListener('input', (e) => {
                this.updateAdditionalRequirements(e.target.value);
            });
        }
    }
    

    
    /**
     * 选择方案类型
     * @param {HTMLElement} card - 被点击的方案类型卡片
     */
    selectPlanType(card) {
        try {
            // 移除所有卡片的选中状态
            document.querySelectorAll('.plan-type-card').forEach(c => {
                c.classList.remove('selected');
            });
            
            // 添加当前卡片的选中状态
            card.classList.add('selected');
            
            // 获取方案类型信息
            const planType = card.getAttribute('data-type');
            this.selectedPlanType = planType;
            
            // 更新选择状态显示
            this.updateSelectionStatus(planType);
            
            // 记录选择数据
            this.recordSelection();
            
            // 触发选择更新事件
            this.triggerSelectionUpdate();
            
            console.log('方案类型已选择:', planType);
            
        } catch (error) {
            console.error('选择方案类型时出错:', error);
        }
    }
    
    /**
     * 更新选择状态显示
     * @param {string} planType - 选择的方案类型
     */
    updateSelectionStatus(planType) {
        const currentSelection = document.getElementById('current-selection');
        if (currentSelection) {
            currentSelection.textContent = planType;
            currentSelection.classList.add('selected');
        }
        
        // 更新选择状态区域的样式
        const selectionStatus = document.getElementById('selection-status');
        if (selectionStatus) {
            selectionStatus.classList.add('has-selection');
        }
    }
    
    /**
     * 记录选择数据
     */
    recordSelection() {
        try {
            // 获取当前客户信息
            const customerInfo = this.getCurrentCustomerInfo();
            
            // 构建选择数据
            const selectionData = {
                planType: this.selectedPlanType,
                customerInfo: customerInfo,
                selectionTime: new Date().toISOString()
            };
            
            // 保存到localStorage
            localStorage.setItem('healthPlanSelection', JSON.stringify(selectionData));
            
            // 更新全局变量（如果存在）
            if (typeof window.selectedHealthPlanData !== 'undefined') {
                window.selectedHealthPlanData = selectionData;
            }
            
            console.log('健康管理方案选择数据已记录:', selectionData);
            
        } catch (error) {
            console.error('记录选择数据时出错:', error);
        }
    }
    
    /**
     * 获取当前客户信息
     * @returns {Object} 客户信息对象
     */
    getCurrentCustomerInfo() {
        try {
            // 尝试从全局变量获取客户信息
            if (window.currentCustomerId && window.sampleData?.customers) {
                const customer = window.sampleData.customers.find(c => c.id === window.currentCustomerId);
                if (customer) {
                    return {
                        id: customer.id,
                        name: customer.name,
                        age: customer.age,
                        gender: customer.gender,
                        phone: customer.phone
                    };
                }
            }
            
            // 从URL参数获取客户ID
            const urlParams = new URLSearchParams(window.location.search);
            const customerId = urlParams.get('customerId');
            
            return {
                id: customerId || 'unknown',
                name: '未知客户',
                age: '',
                gender: '',
                phone: ''
            };
            
        } catch (error) {
            console.error('获取客户信息时出错:', error);
            return {
                id: 'unknown',
                name: '未知客户',
                age: '',
                gender: '',
                phone: ''
            };
        }
    }
    
    /**
     * 触发选择更新事件
     */
    triggerSelectionUpdate() {
        try {
            const event = new CustomEvent('healthPlanTypeSelected', {
                detail: {
                    planType: this.selectedPlanType,
                    customerInfo: this.getCurrentCustomerInfo(),
                    additionalRequirements: this.additionalRequirements,
                    generationOptions: this.generationOptions,
                    selectionTime: new Date().toISOString()
                }
            });
            
            document.dispatchEvent(event);
            console.log('健康管理方案类型选择事件已触发');
            
        } catch (error) {
            console.error('触发选择更新事件时出错:', error);
        }
    }
    
    /**
     * 重置选择
     */
    resetSelection() {
        try {
            // 移除所有卡片的选中状态
            document.querySelectorAll('.plan-type-card').forEach(c => {
                c.classList.remove('selected');
            });
            
            // 重置选择状态显示
            const currentSelection = document.getElementById('current-selection');
            if (currentSelection) {
                currentSelection.textContent = '请选择方案类型';
                currentSelection.classList.remove('selected');
            }
            
            // 重置选择状态区域样式
            const selectionStatus = document.getElementById('selection-status');
            if (selectionStatus) {
                selectionStatus.classList.remove('has-selection');
            }
            
            // 清空选择数据
            this.selectedPlanType = null;
            
            // 清除localStorage中的数据
            localStorage.removeItem('healthPlanSelection');
            
            // 触发重置事件
            this.triggerResetEvent();
            
            console.log('健康管理方案选择已重置');
            
        } catch (error) {
            console.error('重置选择时出错:', error);
        }
    }
    

    
    /**
     * 触发重置事件
     */
    triggerResetEvent() {
        try {
            const event = new CustomEvent('healthPlanTypeReset');
            document.dispatchEvent(event);
            console.log('健康管理方案类型重置事件已触发');
        } catch (error) {
            console.error('触发重置事件时出错:', error);
        }
    }
    

    
    /**
     * 加载保存的数据
     */
    loadSavedData() {
        try {
            const savedData = localStorage.getItem('healthPlanSelection');
            if (savedData) {
                const data = JSON.parse(savedData);
                
                // 恢复选择状态
                if (data.planType) {
                    this.selectedPlanType = data.planType;
                    this.updateSelectionStatus(data.planType);
                    
                    // 恢复选中状态
                    const selectedCard = document.querySelector(`[data-type="${data.planType}"]`);
                    if (selectedCard) {
                        selectedCard.classList.add('selected');
                    }
                }
                

                
                console.log('保存的健康管理方案选择数据已恢复');
            }
        } catch (error) {
            console.error('加载保存数据时出错:', error);
        }
    }
    

    
    /**
     * 获取当前选择数据（供外部调用）
     * @returns {Object} 当前选择数据
     */
    getCurrentSelection() {
        return {
            planType: this.selectedPlanType,
            customerInfo: this.getCurrentCustomerInfo(),
            selectionTime: new Date().toISOString()
        };
    }
    
    /**
     * 获取Dify工作流参数（供外部调用）
     * @returns {Object} Dify工作流参数
     */
    getDifyWorkflowParams() {
        const customerInfo = this.getCurrentCustomerInfo();
        
        return {
            planType: {
                name: this.selectedPlanType,
                code: this.getPlanTypeCode(this.selectedPlanType),
                description: this.getPlanTypeDescription(this.selectedPlanType)
            },
            customerInfo: customerInfo,
            selectionTime: new Date().toISOString()
        };
    }
    
    /**
     * 获取方案类型代码
     * @param {string} planTypeName - 方案类型名称
     * @returns {string} 方案类型代码
     */
    getPlanTypeCode(planTypeName) {
        const planTypeMap = {
            '心脑血管健康管理方案': 'cardiovascular',
            '肿瘤健康管理方案': 'cancer',
            '代谢健康管理方案': 'metabolism',
            '骨肌健康管理方案': 'musculoskeletal',
            '妇女健康管理方案': 'women'
        };
        
        return planTypeMap[planTypeName] || 'unknown';
    }
    
    /**
     * 获取方案类型描述
     * @param {string} planTypeName - 方案类型名称
     * @returns {string} 方案类型描述
     */
    getPlanTypeDescription(planTypeName) {
        const planTypeDescriptions = {
            '心脑血管健康管理方案': '心脑血管疾病的综合预防、诊疗与康复管理',
            '肿瘤健康管理方案': '肿瘤的早期筛查、预防与康复管理',
            '代谢健康管理方案': '糖尿病、肥胖、血脂异常等代谢性疾病管理',
            '骨肌健康管理方案': '骨质疏松、关节炎、运动损伤的预防与康复',
            '妇女健康管理方案': '妇女健康管理与相关疾病预防'
        };
        
        return planTypeDescriptions[planTypeName] || '';
    }
}

// 页面加载完成后初始化选择器
document.addEventListener('DOMContentLoaded', function() {
    // 检查是否存在健康管理方案类型选择器
    const selector = document.getElementById('health-plan-type-selector');
    if (selector) {
        // 初始化选择器
        window.healthPlanTypeSelector = new HealthPlanTypeSelector();
        
        // 监听选择事件
        document.addEventListener('healthPlanTypeSelected', function(event) {
            console.log('收到健康管理方案类型选择事件:', event.detail);
            
            // 这里可以添加其他处理逻辑
            // 比如调用Dify工作流、更新其他UI组件等
        });
        
        // 监听重置事件
        document.addEventListener('healthPlanTypeReset', function(event) {
            console.log('收到健康管理方案类型重置事件');
            
            // 这里可以添加其他处理逻辑
        });
        
        console.log('健康管理方案类型选择器已成功初始化');
    } else {
        console.log('未找到健康管理方案类型选择器，跳过初始化');
    }
});

// 导出类供外部使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HealthPlanTypeSelector;
}
