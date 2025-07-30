/**
 * 客户关系管理模块
 * 负责处理客户关系的增删改查功能
 */

// 客户关系模块的状态变量
let currentEditingRelationIndex = -1;
let selectedRelationCustomer = null;
let relationSearchTimeout = null;

// 客户关系管理类
class CustomerRelationsManager {
    constructor() {
        this.initializeEventListeners();
    }

    /**
     * 初始化事件监听器
     */
    initializeEventListeners() {
        // 可以在这里添加全局事件监听器
    }

    /**
     * 填充客户关系信息
     * @param {Array} relations - 客户关系数组
     */
    fillCustomerRelations(relations) {
        const container = document.getElementById('customer-relations-list');
        
        if (!relations || relations.length === 0) {
            container.innerHTML = '<div style="color: #999; font-size: 14px; padding: 15px; text-align: center;">暂无客户关系信息</div>';
            return;
        }
        
        container.innerHTML = relations.map((relation, index) => `
            <div class="relation-item" style="background: white; padding: 12px; border-radius: 4px; margin-bottom: 8px; border-left: 3px solid #28a745;">
                <div style="display: flex; justify-content: between; align-items: center;">
                    <div style="flex: 1;">
                        <div style="font-weight: 500; color: #333; margin-bottom: 5px;">
                            <a href="#" onclick="CustomerRelations.openCustomerHealthPage('${relation.idCard}')" style="color: #007bff; text-decoration: none; cursor: pointer;" title="点击查看${relation.name}的健康管理页面">
                                ${relation.name}
                            </a>
                            (${relation.relationship})
                        </div>
                        <div style="font-size: 13px; color: #666;">
                            身份证：${relation.idCard}<br>
                            电话：${relation.phone || '未填写'}
                        </div>
                    </div>
                    <div class="relation-actions" style="display: flex; gap: 5px;">
                        <button class="btn-icon-only btn-xs" onclick="CustomerRelations.openCustomerHealthPage('${relation.idCard}')" title="查看${relation.name}的健康管理页面">
                            <i class="fas fa-external-link-alt text-success"></i>
                        </button>
                        <button class="btn-icon-only btn-xs" onclick="CustomerRelations.editRelation(${index})" title="编辑关系">
                            <i class="fas fa-edit text-primary"></i>
                        </button>
                        <button class="btn-icon-only btn-xs" onclick="CustomerRelations.deleteRelation(${index})" title="删除关系">
                            <i class="fas fa-trash text-danger"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * 添加客户关系
     */
    addRelation() {
        currentEditingRelationIndex = -1;
        selectedRelationCustomer = null;
        document.getElementById('relationModalTitle').textContent = '添加客户关系';
        
        // 清空表单
        document.getElementById('edit-relation-type').value = '父亲';
        document.getElementById('customer-search-input').value = '';
        document.getElementById('customer-search-results').style.display = 'none';
        document.getElementById('selected-customer-info').style.display = 'none';
        
        // 设置搜索事件监听器
        this.setupCustomerSearch();
        
        // 显示模态框
        new bootstrap.Modal(document.getElementById('relationModal')).show();
    }

    /**
     * 编辑客户关系
     * @param {number} index - 关系索引
     */
    editRelation(index) {
        const customer = sampleData.customers.find(c => c.id === currentCustomerId);
        if (!customer || !customer.familyMembers || index >= customer.familyMembers.length) return;
        
        currentEditingRelationIndex = index;
        const relation = customer.familyMembers[index];
        
        document.getElementById('relationModalTitle').textContent = '编辑客户关系';
        
        // 填充表单
        document.getElementById('edit-relation-type').value = relation.relationship || '父亲';
        
        // 设置选中的客户信息
        selectedRelationCustomer = {
            name: relation.name,
            idCard: relation.idCard,
            phone: relation.phone
        };
        
        // 显示已选择的客户信息
        document.getElementById('customer-search-input').value = relation.name || '';
        this.showSelectedCustomerInfo(selectedRelationCustomer);
        document.getElementById('customer-search-results').style.display = 'none';
        
        // 设置搜索事件监听器
        this.setupCustomerSearch();
        
        // 显示模态框
        new bootstrap.Modal(document.getElementById('relationModal')).show();
    }

    /**
     * 保存客户关系
     */
    saveRelation() {
        const customer = sampleData.customers.find(c => c.id === currentCustomerId);
        if (!customer) return;
        
        if (!selectedRelationCustomer) {
            showMessage('请选择客户', 'error');
            return;
        }
        
        if (!customer.familyMembers) {
            customer.familyMembers = [];
        }
        
        const relationData = {
            relationship: document.getElementById('edit-relation-type').value,
            name: selectedRelationCustomer.name,
            idCard: selectedRelationCustomer.idCard,
            phone: selectedRelationCustomer.phone
        };
        
        if (currentEditingRelationIndex === -1) {
            // 添加新关系
            customer.familyMembers.push(relationData);
        } else {
            // 更新现有关系
            customer.familyMembers[currentEditingRelationIndex] = relationData;
        }
        
        // 刷新显示
        this.fillCustomerRelations(customer.familyMembers);
        
        // 关闭模态框
        bootstrap.Modal.getInstance(document.getElementById('relationModal')).hide();
        showMessage('客户关系已保存', 'success');
    }

    /**
     * 删除客户关系
     * @param {number} index - 关系索引
     */
    deleteRelation(index) {
        if (!confirm('确定要删除这条客户关系记录吗？')) return;
        
        const customer = sampleData.customers.find(c => c.id === currentCustomerId);
        if (!customer || !customer.familyMembers || index >= customer.familyMembers.length) return;
        
        customer.familyMembers.splice(index, 1);
        this.fillCustomerRelations(customer.familyMembers);
        showMessage('客户关系已删除', 'success');
    }

    /**
     * 设置客户搜索功能
     */
    setupCustomerSearch() {
        const searchInput = document.getElementById('customer-search-input');
        const searchResults = document.getElementById('customer-search-results');
        
        // 移除之前的事件监听器
        searchInput.removeEventListener('input', this.handleCustomerSearch.bind(this));
        searchInput.removeEventListener('blur', this.hideSearchResults.bind(this));
        
        // 添加新的事件监听器
        searchInput.addEventListener('input', this.handleCustomerSearch.bind(this));
        searchInput.addEventListener('blur', this.hideSearchResults.bind(this));
    }

    /**
     * 处理客户搜索
     * @param {Event} event - 输入事件
     */
    handleCustomerSearch(event) {
        const query = event.target.value.trim();
        const searchResults = document.getElementById('customer-search-results');
        
        // 清除之前的搜索延时
        if (relationSearchTimeout) {
            clearTimeout(relationSearchTimeout);
        }
        
        if (query.length < 1) {
            searchResults.style.display = 'none';
            return;
        }
        
        // 延时搜索（防抖）
        relationSearchTimeout = setTimeout(() => {
            this.performCustomerSearch(query);
        }, 300);
    }

    /**
     * 执行客户搜索
     * @param {string} query - 搜索关键词
     */
    performCustomerSearch(query) {
        const searchResults = document.getElementById('customer-search-results');
        const allCustomers = sampleData.customers || [];
        
        // 排除当前客户
        const availableCustomers = allCustomers.filter(c => c.id !== currentCustomerId);
        
        // 搜索匹配的客户
        const matchedCustomers = availableCustomers.filter(customer => {
            const name = (customer.name || '').toLowerCase();
            const idCard = (customer.idCard || '').toLowerCase();
            const phone = (customer.phone || '').toLowerCase();
            const searchTerm = query.toLowerCase();
            
            return name.includes(searchTerm) || 
                   idCard.includes(searchTerm) || 
                   phone.includes(searchTerm);
        });
        
        // 显示搜索结果
        if (matchedCustomers.length === 0) {
            searchResults.innerHTML = '<div class="dropdown-item-text text-muted">未找到匹配的客户</div>';
        } else {
            searchResults.innerHTML = matchedCustomers.map(customer => {
                return `
                    <div class="dropdown-item customer-search-item" data-customer-id="${customer.id}" onclick="CustomerRelations.selectCustomer(${customer.id})">
                        <div><strong>${customer.name || '未知'}</strong></div>
                        <div class="text-muted small">身份证：${customer.idCard || '未知'}</div>
                        <div class="text-muted small">手机：${customer.phone || '未知'}</div>
                    </div>
                `;
            }).join('');
        }
        
        searchResults.style.display = 'block';
    }

    /**
     * 选择客户
     * @param {number} customerId - 客户ID
     */
    selectCustomer(customerId) {
        const customer = sampleData.customers.find(c => c.id === customerId);
        if (!customer) return;
        
        selectedRelationCustomer = {
            name: customer.name,
            idCard: customer.idCard,
            phone: customer.phone
        };
        
        // 更新输入框和显示信息
        document.getElementById('customer-search-input').value = customer.name || '';
        this.showSelectedCustomerInfo(selectedRelationCustomer);
        
        // 隐藏搜索结果
        document.getElementById('customer-search-results').style.display = 'none';
    }

    /**
     * 显示选中的客户信息
     * @param {Object} customerInfo - 客户信息
     */
    showSelectedCustomerInfo(customerInfo) {
        document.getElementById('selected-customer-name').textContent = customerInfo.name || '-';
        
        // 检查是否存在这些元素，如果不存在则创建或忽略
        const idCardElement = document.getElementById('selected-customer-idcard');
        if (idCardElement) {
            idCardElement.textContent = customerInfo.idCard || '-';
        }
        
        const phoneElement = document.getElementById('selected-customer-phone');
        if (phoneElement) {
            phoneElement.textContent = customerInfo.phone || '-';
        }
        
        document.getElementById('selected-customer-info').style.display = 'block';
    }

    /**
     * 隐藏搜索结果
     */
    hideSearchResults() {
        setTimeout(() => {
            document.getElementById('customer-search-results').style.display = 'none';
        }, 200); // 延时以允许点击搜索结果
    }

    /**
     * 打开客户健康管理页面
     * @param {string} idCard - 身份证号
     */
    openCustomerHealthPage(idCard) {
        // 根据身份证号找到对应的客户ID
        let customer = sampleData.customers.find(c => c.idCard === idCard);
        
        // 如果没有找到客户，创建一个模拟的客户数据来展示效果
        if (!customer) {
            // 生成模拟的客户数据
            customer = this.generateMockCustomer(idCard);
            showMessage(`正在为关系客户 ${customer.name} 创建健康管理档案...`, 'info');
        }
        
        // 在新窗口中打开客户健康管理页面
        const url = `customer-health.html?customerId=${customer.id}&fromPage=relation&mockData=${encodeURIComponent(JSON.stringify(customer))}`;
        window.open(url, '_blank', 'width=1400,height=900,scrollbars=yes,resizable=yes');
    }

    /**
     * 生成模拟客户数据
     * @param {string} idCard - 身份证号
     * @returns {Object} 模拟客户数据
     */
    generateMockCustomer(idCard) {
        const mockNames = ['张三', '李四', '王五', '赵六', '孙七', '周八', '吴九', '郑十'];
        const mockName = mockNames[Math.floor(Math.random() * mockNames.length)];
        const mockId = Date.now() + Math.floor(Math.random() * 1000);
        
        return {
            id: mockId,
            name: mockName,
            idCard: idCard,
            phone: '138' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0'),
            gender: Math.random() > 0.5 ? '男' : '女',
            age: Math.floor(Math.random() * 50) + 20,
            orderTime: new Date().toISOString().split('T')[0],
            dataSource: '示例医院',
            healthManager: '李医生',
            diagnosisResult: ['血脂异常', '高血压'],
            riskLevel: '中风险',
            followUpStatus: '待随访',
            lastFollowUp: '2024-03-15',
            nextFollowUp: '2024-04-15',
            familyMembers: [
                {
                    name: '返回原客户',
                    relationship: '关系客户',
                    idCard: sampleData.customers.find(c => c.id === currentCustomerId)?.idCard || '000000000000000000',
                    phone: sampleData.customers.find(c => c.id === currentCustomerId)?.phone || '未知'
                }
            ],
            medicalHistory: {
                surgicalHistory: ['无重大手术史'],
                allergyHistory: ['无已知过敏史'],
                chronicDiseases: ['高血压', '血脂异常'],
                hereditaryDiseases: ['家族性高血压史']
            },
            medicationInfo: {
                longTermMedication: ['降压药', '他汀类药物'],
                vaccinationRecords: ['新冠疫苗 2023-01-15']
            },
            lifestyleInfo: {
                exercise: '每周2-3次散步',
                diet: '低盐低脂饮食',
                sleep: '每晚7-8小时',
                mentalState: '情绪稳定',
                smoking: '不吸烟',
                drinking: '偶尔饮酒'
            }
        };
    }
}

// 创建全局实例
const CustomerRelations = new CustomerRelationsManager();

// 兼容性：导出全局函数供EJS模板调用
window.addRelation = () => CustomerRelations.addRelation();
window.editRelation = (index) => CustomerRelations.editRelation(index);
window.deleteRelation = (index) => CustomerRelations.deleteRelation(index);
window.saveRelation = () => CustomerRelations.saveRelation();
window.selectCustomer = (customerId) => CustomerRelations.selectCustomer(customerId);
window.fillCustomerRelations = (relations) => CustomerRelations.fillCustomerRelations(relations);