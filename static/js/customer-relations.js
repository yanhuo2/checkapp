/**
 * 客户关系管理模块
 * 负责处理客户关系的增删改查功能
 */

// 客户关系模块的状态变量
let currentEditingRelationIndex = -1;
let selectedRelationCustomer = null;
let relationSearchTimeout = null;
// 当前客户ID 避免冲突
let currentCustomerIdOne = null;

// 客户关系管理类
class CustomerRelationsManager {
    constructor() {
        this.currentCustomerId = null;
        this.hasDataLoaded = false; // 数据加载状态标志
        this.initializeEventListeners();
        

        // 如果页面已经设置了客户ID，立即尝试加载数据
        setTimeout(() => {
            if (currentCustomerIdOne && !this.hasDataLoaded) {
                console.log('CustomerRelations已加载，自动刷新客户关系数据，客户ID:', currentCustomerIdOne);
                this.refreshCustomerRelations();
            }
        }, 100); // 短暂延迟确保DOM已就绪
    }

    /**
     * 初始化事件监听器
     */
    initializeEventListeners() {
        // 可以在这里添加全局事件监听器
        currentCustomerIdOne = this.getCustomerIdFromCurrentUrl();
        console.log('当前客户ID:', currentCustomerIdOne);
    }

     getCustomerIdFromCurrentUrl() {
        // 获取当前页面的 URL 的查询参数部分
        const params = new URLSearchParams(window.location.search);
      
        // 获取 customerId 的值
        const customerId = params.get('customerId');
      
        // 如果 customerId 不存在，返回 null 或者一个默认值
        return customerId || null;
      }

    /**
     * 显示客户关系列表loading状态
     */
    showRelationsLoading() {
        const container = document.getElementById('customer-relations-list');
        if (container) {
            container.innerHTML = `
                <div class="text-center p-4">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">加载中...</span>
                    </div>
                    <div class="mt-2 text-muted">正在加载客户关系数据...</div>
                </div>
            `;
        }
    }

    /**
     * 隐藏客户关系列表loading状态
     */
    hideRelationsLoading() {
        // loading状态会在fillCustomerRelations方法中被替换，无需额外操作
    }

    /**
     * 填充客户关系信息
     * @param {Array} relations - 客户关系数组
     */
    fillCustomerRelations(relations) {
        console.log('=== fillCustomerRelations 开始 ===');
        console.log('关系数据:', relations);
        console.log('关系数据长度:', relations ? relations.length : 'null/undefined');
        
        // 保存当前关系数据供编辑使用
        this.currentRelations = relations;
        
        const container = document.getElementById('customer-relations-list');
        console.log('容器元素:', container);
        console.log('容器是否存在:', !!container);
        
        if (!container) {
            console.error('错误：找不到客户关系列表容器 #customer-relations-list');
            return;
        }
        
        if (!relations || relations.length === 0) {
            console.log('没有关系数据，显示空状态');
            container.innerHTML = '<div style="color: #999; font-size: 14px; padding: 15px; text-align: center;">暂无客户关系信息</div>';
            return;
        }
        
        console.log('准备渲染', relations.length, '条关系数据');
        
        container.innerHTML = relations.map((relation, index) => `
            <div class="relation-item" style="background: white; padding: 12px; border-radius: 4px; margin-bottom: 8px; border-left: 3px solid #28a745;">
                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                    <div style="flex: 1; min-width: 0;">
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
                    <div class="relation-actions" style="display: flex; gap: 5px; flex-shrink: 0; margin-left: 10px;">
                        <button class="btn-icon-only btn-xs" onclick="CustomerRelations.openCustomerHealthPageById(${relation.relatedCustomerId})" title="查看${relation.name}的健康管理页面" style="min-width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-external-link-alt text-success"></i>
                        </button>
                        <button class="btn-icon-only btn-xs" onclick="CustomerRelations.editRelation(${index})" title="编辑关系" style="min-width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-edit text-primary"></i>
                        </button>
                        <button class="btn-icon-only btn-xs" onclick="CustomerRelations.deleteRelationById(${relation.id || index})" title="删除关系" style="min-width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-trash text-danger"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        console.log('HTML内容已设置到容器中');
        console.log('容器当前HTML长度:', container.innerHTML.length);
        console.log('=== fillCustomerRelations 完成 ===');
    }

    /**
     * 添加客户关系
     */
    async addRelation() {
        // 重置编辑模式
        this.isEditMode = false;
        this.currentEditingRelation = null;
        currentEditingRelationIndex = -1;
        selectedRelationCustomer = null;
        
        document.getElementById('relationModalTitle').textContent = '添加客户关系';
        
        // 清空表单
        document.getElementById('customer-search-input').value = '';
        document.getElementById('customer-search-results').style.display = 'none';
        document.getElementById('selected-customer-info').style.display = 'none';
        document.getElementById('edit-relation-type').value = '';
        
        // 加载关系类型
        await this.loadRelationshipTypes();
        
        // 设置搜索事件监听器
        this.setupCustomerSearch();
        
        // 显示模态框
        new bootstrap.Modal(document.getElementById('relationModal')).show();
    }

    /**
     * 编辑客户关系
     * @param {number} index - 关系索引
     */
    async editRelation(index) {
        // 从当前显示的关系列表中获取数据
        if (!this.currentRelations || index >= this.currentRelations.length) {
            showMessage('关系数据不存在', 'error');
            return;
        }
        
        const relation = this.currentRelations[index];
        console.log('编辑关系数据:', relation);
        
        // 设置编辑模式
        this.isEditMode = true;
        this.currentEditingRelation = relation;
        currentEditingRelationIndex = index;
        
        document.getElementById('relationModalTitle').textContent = '编辑客户关系';
        
        // 加载关系类型
        await this.loadRelationshipTypes();
        
        // 填充表单数据
        document.getElementById('edit-relation-type').value = relation.relationshipTypeId || '';
        
        // 设置选中的客户信息
        selectedRelationCustomer = {
            id: relation.relatedCustomerId,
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
     * 映射为反向关系类型
     * 用户选择的关系 -> 数据库存储的关系
     * 需要根据当前客户的性别来决定具体的关系类型
     */
    async mapToReverseRelationshipType(selectedTypeId) {
        // 获取当前客户的性别信息
        const currentCustomer = await this.getCurrentCustomerInfo();
        const currentGender = currentCustomer ? currentCustomer.gender : null;
        
        console.log('关系映射 - 当前客户:', currentCustomer, '性别:', currentGender, '选择的关系ID:', selectedTypeId);
        
        // 如果无法获取性别信息，使用默认映射（假设为女性）
        const effectiveGender = currentGender || '女';
        console.log('使用性别:', effectiveGender);
        
        const relationshipMapping = {
            1: effectiveGender === '男' ? 3 : 4, // 用户选择"父亲"(1) -> 存储"儿子"(3)或"女儿"(4)，根据当前客户性别
            2: effectiveGender === '男' ? 3 : 4, // 用户选择"母亲"(2) -> 存储"儿子"(3)或"女儿"(4)，根据当前客户性别
            3: effectiveGender === '男' ? 1 : 2, // 用户选择"儿子"(3) -> 存储"父亲"(1)或"母亲"(2)，根据当前客户性别
            4: effectiveGender === '男' ? 1 : 2, // 用户选择"女儿"(4) -> 存储"父亲"(1)或"母亲"(2)，根据当前客户性别
            5: 5, // 用户选择"配偶"(5) -> 存储"配偶"(5)，对称关系
            6: 6, // 用户选择"其他"(6) -> 存储"其他"(6)
        };
        
        const mappedId = relationshipMapping[selectedTypeId] || selectedTypeId;
        console.log('映射结果:', selectedTypeId, '->', mappedId);
        
        return mappedId;
    }

    /**
     * 获取当前客户信息
     */
    async getCurrentCustomerInfo() {
        // 方法1：尝试从全局客户对象获取
        if (window.currentCustomer && window.currentCustomer.gender) {
            return window.currentCustomer;
        }
        
        // 方法2：从API获取客户数据
        if (currentCustomerIdOne) {
            try {
                const response = await fetch(`/customer/${currentCustomerIdOne}`);
                if (response.ok) {
                    const customer = await response.json();
                    if (customer) return customer;
                }
            } catch (error) {
                console.error('API获取客户数据失败:', error);
            }
        }
        
        // 方法3：尝试从DOM中获取客户性别信息
        const genderElements = [
            document.querySelector('[data-field="gender"]'),
            document.querySelector('.customer-gender'),
            document.querySelector('#customer-gender')
        ];
        
        for (const element of genderElements) {
            if (element && element.textContent) {
                const gender = element.textContent.trim();
                if (gender === '男' || gender === '女') {
                    return { 
                        id: currentCustomerIdOne, 
                        gender: gender 
                    };
                }
            }
        }
        
        // 方法4：尝试从页面信息中提取
        const basicInfoItems = document.querySelectorAll('.basic-info-item');
        for (const item of basicInfoItems) {
            const text = item.textContent || '';
            if (text.includes('性别') || text.includes('Gender')) {
                const match = text.match(/[男女]/);
                if (match) {
                    return { 
                        id: currentCustomerIdOne, 
                        gender: match[0] 
                    };
                }
            }
        }
        
        console.warn('无法获取当前客户的性别信息，将使用默认映射');
        return null;
    }

    // 注意：mapToUserUnderstandingRelationshipType 方法已被移除
    // 因为后端已经进行了关系类型转换，前端直接使用返回的关系类型名称

    /**
     * 获取关系类型数据
     */
    async getRelationshipTypes() {
        try {
            const response = await fetch('/customer-relationship/types/all');
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.message || '获取关系类型失败');
            }
            
            return result.data || [];
        } catch (error) {
            console.error('获取关系类型失败:', error);
            return [
                { id: 1, name: '父亲' },
                { id: 2, name: '母亲' },
                { id: 3, name: '儿子' },
                { id: 4, name: '女儿' },
                { id: 5, name: '配偶' },
                { id: 6, name: '其他' }
            ];
        }
    }

    /**
     * 加载关系类型
     */
    async loadRelationshipTypes() {
        const relationshipTypes = await this.getRelationshipTypes();
        const selectElement = document.getElementById('edit-relation-type');
        
        // 清空现有选项
        selectElement.innerHTML = '<option value="">请选择关系类型</option>';
        
        // 添加关系类型选项
        relationshipTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = type.name;
            selectElement.appendChild(option);
        });
    }

     getCustomerIdFromCurrentUrl() {
        // 获取当前页面的 URL 的查询参数部分
        const params = new URLSearchParams(window.location.search);
      
        // 获取 customerId 的值
        const customerId = params.get('customerId');
      
        // 如果 customerId 不存在，返回 null 或者一个默认值
        return customerId || null;
      }

    /**
     * 保存客户关系
     */
    async saveRelation() {
        if (!selectedRelationCustomer) {
            showMessage('请选择客户', 'error');
            return;
        }
        
        const relationshipTypeId = document.getElementById('edit-relation-type').value;
        if (!relationshipTypeId) {
            showMessage('请选择关系类型', 'error');
            return;
        }
        
        try {
            let response, result;
            
            if (this.isEditMode && this.currentEditingRelation) {
                // 编辑模式：调用更新接口
                console.log('编辑模式 - 当前编辑关系:', this.currentEditingRelation);
                console.log('编辑模式 - 关系ID:', this.currentEditingRelation.id);
                
                const updateData = {
                    relationshipTypeId: parseInt(relationshipTypeId),
                    isPrimary: false,
                    emergencyContact: false,
                    contactPriority: 99,
                    notes: '',
                    operationReason: '编辑客户关系'
                };
                
                console.log('编辑模式 - 更新数据:', updateData);
                console.log('编辑模式 - 请求URL:', `/customer-relationship/${this.currentEditingRelation.id}`);
                
                response = await fetch(`/customer-relationship/${this.currentEditingRelation.id}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updateData)
                });
                
                result = await response.json();
                
                if (!result.success) {
                    throw new Error(result.message || '更新失败');
                }
                
                showMessage('客户关系已更新', 'success');
            } else {
                // 新增模式：调用创建接口
                // 用户选择的关系表示"所选客户是当前客户的xxx"
                // 直接使用用户选择的关系类型，不进行反向映射
                // 例如：用户选择"儿子"，表示所选客户是当前客户的儿子
                
                const requestData = {
                    customerId: currentCustomerIdOne,            // 当前客户
                    relatedCustomerId: selectedRelationCustomer.id,  // 所选客户
                    relationshipTypeId: parseInt(relationshipTypeId), // 直接使用用户选择的关系类型
                    isPrimary: false,
                    emergencyContact: false,
                    contactPriority: 99,
                    notes: ''
                };
                
                response = await fetch('/customer-relationship', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestData)
                });
                
                result = await response.json();
                
                if (!result.success) {
                    throw new Error(result.message || '保存失败');
                }
                
                showMessage('客户关系已保存', 'success');
            }
            
            // 刷新客户关系列表
            await this.refreshCustomerRelations();
            
            // 关闭模态框 - 多种方式尝试确保关闭
            try {
                const modalElement = document.getElementById('relationModal');
                if (modalElement) {
                    // 方式1：使用Bootstrap Modal API
                    const modalInstance = bootstrap.Modal.getInstance(modalElement);
                    if (modalInstance) {
                        modalInstance.hide();
                    } else {
                        // 方式2：如果没有实例，先创建再关闭
                        const modal = new bootstrap.Modal(modalElement);
                        modal.hide();
                    }
                    
                    // 方式3：强制移除模态框backdrop和样式（兜底方案）
                    setTimeout(() => {
                        modalElement.classList.remove('show');
                        modalElement.style.display = 'none';
                        document.body.classList.remove('modal-open');
                        const backdrop = document.querySelector('.modal-backdrop');
                        if (backdrop) {
                            backdrop.remove();
                        }
                    }, 300);
                }
            } catch (modalError) {
                console.error('关闭模态框失败:', modalError);
                // 强制关闭
                const modalElement = document.getElementById('relationModal');
                if (modalElement) {
                    modalElement.style.display = 'none';
                }
                document.body.classList.remove('modal-open');
                const backdrop = document.querySelector('.modal-backdrop');
                if (backdrop) {
                    backdrop.remove();
                }
            }
            
        } catch (error) {
            console.error('保存客户关系失败:', error);
            showMessage(error.message || '保存失败，请重试', 'error');
        }
    }

    /**
     * 刷新客户关系列表
     */
    async refreshCustomerRelations() {
        try {
            // 显示loading状态
            this.showRelationsLoading();
            
            // 确保使用全局的currentCustomerIdOne
            const customerId = currentCustomerIdOne;
            console.log('正在获取客户关系数据，客户ID:', customerId);
            
            if (!customerId) {
                console.warn('客户ID未设置，无法获取客户关系数据');
                this.fillCustomerRelations([]);
                return;
            }
            
            const response = await fetch(`/customer-relationship/customer/${customerId}`);
            const result = await response.json();
            
            console.log('客户关系接口响应:', result);
            
            if (result.success && result.data) {
                // 后端已经进行了关系类型转换，直接使用返回的数据
                const relations = result.data.map(relation => {
                    return {
                        id: relation.id,
                        name: relation.relatedCustomer?.name || relation.relatedCustomerName || '未知',
                        relationship: relation.relationshipType?.name || relation.relationshipName || '未知',
                        idCard: relation.relatedCustomer?.customerNumber || relation.relatedCustomer?.customerId || relation.relatedCustomer?.idCard || relation.relatedCustomerIdCard || '未填写',
                        phone: relation.relatedCustomer?.phone || relation.relatedCustomerPhone || '未填写',
                        // 保存完整的后端数据用于编辑
                        relatedCustomerId: relation.relatedCustomer?.ID || relation.relatedCustomerId,
                        relationshipTypeId: relation.relationshipType?.id || relation.relationshipTypeId,
                        originalData: relation // 保存原始数据
                    };
                });
                
                console.log('详细关系数据:', relations.map(r => ({
                    name: r.name,
                    relationship: r.relationship,
                    originalData: r
                })));
                this.fillCustomerRelations(relations);
            } else {
                console.log('没有客户关系数据，显示空列表');
                this.fillCustomerRelations([]);
            }
        } catch (error) {
            console.error('刷新客户关系列表失败:', error);
            // 降级处理，使用原有的示例数据
            if (window.sampleData && window.sampleData.customers) {
                const customer = sampleData.customers.find(c => c.id === currentCustomerIdOne);
                if (customer && customer.familyMembers) {
                    console.log('使用示例数据作为降级处理');
                    this.fillCustomerRelations(customer.familyMembers);
                } else {
                    console.log('没有示例数据，显示空列表');
                    this.fillCustomerRelations([]);
                }
            } else {
                this.fillCustomerRelations([]);
            }
        } finally {
            // 无论成功或失败都隐藏loading状态并标记数据已加载
            this.hideRelationsLoading();
            this.hasDataLoaded = true;
        }
    }

    /**
     * 根据关系ID删除客户关系
     * @param {number} relationId - 关系ID
     */
    async deleteRelationById(relationId) {
        if (!confirm('确定要删除这条客户关系记录吗？')) return;
        
        try {
            const response = await fetch(`/customer-relationship/${relationId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    operationReason: '用户手动删除'
                })
            });
            
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.message || '删除失败');
            }
            
            // 刷新客户关系列表
            await this.refreshCustomerRelations();
            showMessage('客户关系已删除', 'success');
            
        } catch (error) {
            console.error('删除客户关系失败:', error);
            showMessage(error.message || '删除失败，请重试', 'error');
        }
    }

    /**
     * 删除客户关系（兼容旧的索引方式）
     * @param {number} index - 关系索引
     */
    deleteRelation(index) {
        if (!confirm('确定要删除这条客户关系记录吗？')) return;
        
        const customer = sampleData.customers.find(c => c.id === currentCustomerIdOne);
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
        if (this.relationSearchTimeout) {
            clearTimeout(this.relationSearchTimeout);
        }
        
        if (query.length < 1) {
            searchResults.style.display = 'none';
            return;
        }
        
        // 延时搜索（防抖）
        this.relationSearchTimeout = setTimeout(() => {
            this.performCustomerSearch(query);
        }, 300);
    }

    /**
     * 执行客户搜索
     * @param {string} query - 搜索关键词
     */
    async performCustomerSearch(query) {
        const searchResults = document.getElementById('customer-search-results');
        
        try {
            // 调用后端搜索接口
            const response = await fetch(`/api/customers/search?keyword=${encodeURIComponent(query)}&limit=10`);
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.message || '搜索失败');
            }
            
            const matchedCustomers = result.data || [];
            
            // 排除当前客户
            const availableCustomers = matchedCustomers.filter(c => c.id !== currentCustomerIdOne);
            
            // 显示搜索结果
            if (availableCustomers.length === 0) {
                searchResults.innerHTML = '<div class="dropdown-item-text text-muted">未找到匹配的客户</div>';
            } else {
                searchResults.innerHTML = availableCustomers.map(customer => {
                    return `
                        <div class="dropdown-item customer-search-item" data-customer-id="${customer.id}" onclick="CustomerRelations.selectCustomer(${customer.id}, ${JSON.stringify(customer).replace(/'/g, '\\\'').replace(/"/g, '&quot;')})">
                            <div><strong>${customer.name || '未知'}</strong></div>
                            <div class="text-muted small">身份证：${customer.idCard || '未知'}</div>
                            <div class="text-muted small">手机：${customer.phone || '未知'}</div>
                        </div>
                    `;
                }).join('');
            }
            
            searchResults.style.display = 'block';
        } catch (error) {
            console.error('搜索客户失败:', error);
            searchResults.innerHTML = '<div class="dropdown-item-text text-danger">搜索失败，请重试</div>';
            searchResults.style.display = 'block';
        }
    }

    /**
     * 选择客户
     * @param {number} customerId - 客户ID
     * @param {Object} customerData - 客户数据（可选）
     */
    selectCustomer(customerId, customerData = null) {
        let customer = customerData;
        
        // 如果没有传入客户数据，尝试从示例数据中查找
        if (!customer && window.sampleData && window.sampleData.customers) {
            customer = sampleData.customers.find(c => c.id === customerId);
        }
        
        if (!customer) {
            console.error('未找到客户数据:', customerId);
            return;
        }
        
        selectedRelationCustomer = {
            id: customer.id,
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
     * 根据客户ID打开客户健康管理页面（新标签页）
     */
    openCustomerHealthPageById(customerId) {
        if (!customerId) {
            showMessage('客户ID无效', 'error');
            return;
        }
        
        // 在新标签页中打开客户健康管理页面
        const url = `http://localhost:3000/customer-health?customerId=${customerId}&from=customers`;
        window.open(url, '_blank');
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
                    idCard: sampleData.customers.find(c => c.id === currentCustomerIdOne)?.idCard || '000000000000000000',
                    phone: sampleData.customers.find(c => c.id === currentCustomerIdOne)?.phone || '未知'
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



/**
 * 客户关系操作日志功能
 */

// 显示客户关系操作日志模态框
async function showCustomerRelationOperationLog() {
    console.log('showCustomerRelationOperationLog 被调用');
    
    try {
        // 检查必要的DOM元素是否存在
        const logModalTitle = document.getElementById('logModalTitle');
        const operationLogModal = document.getElementById('operationLogModal');
        
        if (!logModalTitle) {
            console.error('找不到 logModalTitle 元素');
            return;
        }
        
        if (!operationLogModal) {
            console.error('找不到 operationLogModal 元素');
            return;
        }
        
        // 设置标题
        logModalTitle.textContent = '客户关系';
        
        console.log('处理客户关系模块的操作记录');
        // 获取当前客户的所有关系操作记录
        await showAllCustomerRelationLogs();
        
        // 显示模态框
        new bootstrap.Modal(operationLogModal).show();
    } catch (error) {
        console.error('showCustomerRelationOperationLog 执行出错:', error);
        alert('操作日志功能暂时不可用，请稍后重试');
    }
}

// 显示当前客户的所有关系操作记录
async function showAllCustomerRelationLogs() {
    try {
        console.log('showAllCustomerRelationLogs 开始执行');
        console.log('当前客户ID:', currentCustomerIdOne);
        
        if (!currentCustomerIdOne) {
            console.log('没有客户ID，显示空数据');
            renderOperationLogTable([]);
            return;
        }

        // 直接获取当前客户相关的所有操作记录（包括已删除关系的记录）
        console.log('获取客户所有操作记录，URL:', `/customer-relationship/logs/customer/${currentCustomerIdOne}`);
        const allLogsResponse = await fetch(`/customer-relationship/logs/customer/${currentCustomerIdOne}`);
        const allLogsResult = await allLogsResponse.json();
        
        console.log('操作日志查询响应:', allLogsResult);

        if (!allLogsResponse.ok) {
            throw new Error(allLogsResult.message || '获取客户操作记录失败');
        }

        const allLogs = (allLogsResult.data || []).map(log => ({
            content: log.operationDetails || log.operation_details || '无操作详情',
            timestamp: log.createTime || log.create_time,
            operator: log.operatorName || log.operator_name || '未知操作员',
            role: log.operatorRole || log.operator_role || '未知角色'
        }));
        
        console.log('获取到操作日志数量:', allLogs.length);

        // 按时间排序
        allLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        renderOperationLogTable(allLogs);

    } catch (error) {
        console.error('获取客户关系操作记录失败:', error);
        renderOperationLogTable([]);
    }
}

// 渲染操作日志表格
function renderOperationLogTable(logs) {
    const tableBody = document.getElementById('operationLogTableBody');
    const noDataDiv = document.getElementById('noLogData');
    
    if (!tableBody) {
        console.error('找不到 operationLogTableBody 元素');
        return;
    }
    
    if (!noDataDiv) {
        console.error('找不到 noLogData 元素');
        return;
    }
    
    if (!logs || logs.length === 0) {
        tableBody.innerHTML = '';
        noDataDiv.style.display = 'block';
        return;
    }
    
    noDataDiv.style.display = 'none';
    
    // 按时间倒序排列
    const sortedLogs = logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    tableBody.innerHTML = sortedLogs.map(log => `
        <tr>
            <td>
                <span>${log.content}</span>
            </td>
            <td>
                <small class="text-muted">${formatLogTimestamp(log.timestamp)}</small>
            </td>
            <td>
                <span class="fw-medium">${log.operator}</span>
            </td>
            <td>
                <span>${log.role}</span>
            </td>
        </tr>
    `).join('');
}

// 格式化时间戳
function formatLogTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    
    // 获取数据库实际存储的日期（假设数据库存储的是UTC+8本地时间）
    // 从UTC时间戳还原数据库的本地日期
    const utcDate = new Date(timestamp);
    const timezoneOffset = 8 * 60 * 60 * 1000; // UTC+8 偏移量（毫秒）
    const dbLocalDate = new Date(utcDate.getTime() - timezoneOffset);
    
    // 获取今天的日期（本地时间）
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetDate = new Date(dbLocalDate.getFullYear(), dbLocalDate.getMonth(), dbLocalDate.getDate());
    
    // 计算日期差异（以天为单位）
    const diffTime = today.getTime() - targetDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // 格式化时间为 HH:MM（使用本地显示时间）
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const timeStr = hours + ':' + minutes;
    
    if (diffDays === 0) {
        return '今天 ' + timeStr;
    } else if (diffDays === 1) {
        return '昨天 ' + timeStr;
    } else if (diffDays < 7) {
        return diffDays + '天前 ' + timeStr;
    } else {
        // 显示完整日期
        const year = dbLocalDate.getFullYear();
        const month = String(dbLocalDate.getMonth() + 1).padStart(2, '0');
        const day = String(dbLocalDate.getDate()).padStart(2, '0');
        return year + '/' + month + '/' + day + ' ' + timeStr;
    }
}



// 导出客户关系操作日志函数
window.showCustomerRelationOperationLog = showCustomerRelationOperationLog;

// 立即确保函数可用性
(function() {
    console.log('customer-relations.js 正在初始化...');
    console.log('showCustomerRelationOperationLog 函数类型:', typeof showCustomerRelationOperationLog);
    console.log('window.showCustomerRelationOperationLog 函数类型:', typeof window.showCustomerRelationOperationLog);
    
    // 如果函数没有正确导出，重新导出
    if (typeof window.showCustomerRelationOperationLog !== 'function') {
        console.warn('重新导出 showCustomerRelationOperationLog 函数');
        window.showCustomerRelationOperationLog = showCustomerRelationOperationLog;
    }
})();


// 创建全局实例
const CustomerRelations = new CustomerRelationsManager();

/**
 * 客户关系操作日志功能
 */

// 显示客户关系操作日志模态框
async function showCustomerRelationOperationLog() {
    console.log('showCustomerRelationOperationLog 被调用');
    
    // 设置标题
    document.getElementById('logModalTitle').textContent = '客户关系';
    
    console.log('处理客户关系模块的操作记录');
    // 获取当前客户的所有关系操作记录
    await showAllCustomerRelationLogs();
    
    // 显示模态框
    new bootstrap.Modal(document.getElementById('operationLogModal')).show();
}

// 显示当前客户的所有关系操作记录
async function showAllCustomerRelationLogs() {
    try {
        console.log('showAllCustomerRelationLogs 开始执行');
        console.log('当前客户ID:', window.currentCustomerId);
        
        if (!window.currentCustomerId) {
            console.log('没有客户ID，显示空数据');
            renderOperationLogTable([]);
            return;
        }

        // 直接获取当前客户相关的所有操作记录（包括已删除关系的记录）
        console.log('获取客户所有操作记录，URL:', `/customer-relationship/logs/customer/${window.currentCustomerId}`);
        const allLogsResponse = await fetch(`/customer-relationship/logs/customer/${window.currentCustomerId}`);
        const allLogsResult = await allLogsResponse.json();
        
        console.log('操作日志查询响应:', allLogsResult);

        if (!allLogsResponse.ok) {
            throw new Error(allLogsResult.message || '获取客户操作记录失败');
        }

        const allLogs = (allLogsResult.data || []).map(log => ({
            content: log.operationDetails || log.operation_details || '无操作详情',
            timestamp: log.createTime || log.create_time,
            operator: log.operatorName || log.operator_name || '未知操作员',
            role: log.operatorRole || log.operator_role || '未知角色'
        }));
        
        console.log('获取到操作日志数量:', allLogs.length);

        // 按时间排序
        allLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        renderOperationLogTable(allLogs);

    } catch (error) {
        console.error('获取客户关系操作记录失败:', error);
        renderOperationLogTable([]);
    }
}

// 渲染操作日志表格
function renderOperationLogTable(logs) {
    const tableBody = document.getElementById('operationLogTableBody');
    const noDataDiv = document.getElementById('noLogData');
    
    if (!logs || logs.length === 0) {
        tableBody.innerHTML = '';
        noDataDiv.style.display = 'block';
        return;
    }
    
    noDataDiv.style.display = 'none';
    
    // 按时间倒序排列
    const sortedLogs = logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    tableBody.innerHTML = sortedLogs.map(log => `
        <tr>
            <td>
                <span>${log.content}</span>
            </td>
            <td>
                <small class="text-muted">${formatLogTimestamp(log.timestamp)}</small>
            </td>
            <td>
                <span class="fw-medium">${log.operator}</span>
            </td>
            <td>
                <span>${log.role}</span>
            </td>
        </tr>
    `).join('');
}

// 格式化时间戳
function formatLogTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    
    // 获取数据库实际存储的日期（假设数据库存储的是UTC+8本地时间）
    // 从UTC时间戳还原数据库的本地日期
    const utcDate = new Date(timestamp);
    const timezoneOffset = 8 * 60 * 60 * 1000; // UTC+8 偏移量（毫秒）
    const dbLocalDate = new Date(utcDate.getTime() - timezoneOffset);
    
    // 获取今天的日期（本地时间）
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetDate = new Date(dbLocalDate.getFullYear(), dbLocalDate.getMonth(), dbLocalDate.getDate());
    
    // 计算日期差异（以天为单位）
    const diffTime = today.getTime() - targetDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // 格式化时间为 HH:MM（使用本地显示时间）
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const timeStr = hours + ':' + minutes;
    
    if (diffDays === 0) {
        return '今天 ' + timeStr;
    } else if (diffDays === 1) {
        return '昨天 ' + timeStr;
    } else if (diffDays < 7) {
        return diffDays + '天前 ' + timeStr;
    } else {
        // 显示完整日期
        const year = dbLocalDate.getFullYear();
        const month = String(dbLocalDate.getMonth() + 1).padStart(2, '0');
        const day = String(dbLocalDate.getDate()).padStart(2, '0');
        return year + '/' + month + '/' + day + ' ' + timeStr;
    }
}

// 导出全局对象
window.CustomerRelations = CustomerRelations;

// 兼容性：导出全局函数供EJS模板调用
window.addRelation = () => CustomerRelations.addRelation();
window.addCustomerRelation = () => CustomerRelations.addRelation(); // 兼容性别名
window.editRelation = (index) => CustomerRelations.editRelation(index);
window.deleteRelation = (index) => CustomerRelations.deleteRelation(index);
window.deleteRelationById = (relationId) => CustomerRelations.deleteRelationById(relationId);
window.saveRelation = () => CustomerRelations.saveRelation();
window.selectCustomer = (customerId, customerData) => CustomerRelations.selectCustomer(customerId, customerData);
window.fillCustomerRelations = (relations) => CustomerRelations.fillCustomerRelations(relations);
window.openCustomerHealthPageById = (customerId) => CustomerRelations.openCustomerHealthPageById(customerId);

// 导出客户关系操作日志函数
window.showCustomerRelationOperationLog = showCustomerRelationOperationLog;