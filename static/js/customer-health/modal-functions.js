/**
 * 模态框相关函数
 * 用于处理客户健康管理页面的各种模态框功能
 */

// 添加打卡目标函数
function addCheckinGoal() {
    console.log('打开添加打卡目标模态框');
    
    // 清空表单
    document.getElementById('goal-name').value = '';
    document.getElementById('goal-type').value = '';
    document.getElementById('goal-target').value = '';
    document.getElementById('goal-unit').value = '';
    document.getElementById('goal-frequency').value = 'daily';
    document.getElementById('goal-start-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('goal-end-date').value = '';
    document.getElementById('goal-notes').value = '';
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('checkinGoalModal'));
    modal.show();
}

// 保存打卡目标函数
function saveCheckinGoal() {
    console.log('保存打卡目标');
    
    const goalData = {
        name: document.getElementById('goal-name').value,
        type: document.getElementById('goal-type').value,
        target: document.getElementById('goal-target').value,
        unit: document.getElementById('goal-unit').value,
        frequency: document.getElementById('goal-frequency').value,
        startDate: document.getElementById('goal-start-date').value,
        endDate: document.getElementById('goal-end-date').value,
        notes: document.getElementById('goal-notes').value
    };
    
    // 验证必填字段
    if (!goalData.name || !goalData.type || !goalData.target || !goalData.startDate) {
        alert('请填写所有必填字段');
        return;
    }
    
    console.log('保存目标数据:', goalData);
    
    // 这里可以调用API保存数据
    // await saveGoalToAPI(goalData);
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('checkinGoalModal'));
    modal.hide();
    
    // 刷新打卡目标列表
    renderCheckinGoals();
    
    alert('打卡目标添加成功！');
}

// 保存客户关系函数
function saveRelation() {
    console.log('保存客户关系');
    
    const relationData = {
        relationType: document.getElementById('edit-relation-type').value,
        name: document.getElementById('relation-name').value,
        phone: document.getElementById('relation-phone').value,
        type: document.getElementById('relation-type').value
    };
    
    console.log('保存关系数据:', relationData);
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('relationModal'));
    modal.hide();
    
    alert('客户关系添加成功！');
}

// 保存健康信息函数
function saveHealthItem() {
    console.log('保存健康信息');
    
    const healthData = {
        name: document.getElementById('health-item-name').value,
        content: document.getElementById('edit-health-content').value,
        date: document.getElementById('health-item-date').value,
        notes: document.getElementById('health-item-notes').value
    };
    
    console.log('保存健康信息数据:', healthData);
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('healthItemModal'));
    modal.hide();
    
    alert('健康信息添加成功！');
}

// 保存基本信息函数
function saveBasicInfo() {
    console.log('保存基本信息');
    
    const basicData = {
        name: document.getElementById('edit-name').value,
        gender: document.getElementById('edit-gender').value,
        birthday: document.getElementById('edit-birthday').value,
        idcard: document.getElementById('edit-idcard').value,
        phone: document.getElementById('edit-phone').value,
        email: document.getElementById('edit-email').value,
        height: document.getElementById('edit-height').value,
        weight: document.getElementById('edit-weight').value,
        marital: document.getElementById('edit-marital').value,
        address: document.getElementById('edit-address').value
    };
    
    console.log('保存基本信息数据:', basicData);
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('basicInfoModal'));
    modal.hide();
    
    alert('基本信息更新成功！');
}

// 客户搜索功能
function setupCustomerSearch() {
    const searchInput = document.getElementById('customer-search-input');
    const searchResults = document.getElementById('customer-search-results');
    
    if (!searchInput) return;
    
    searchInput.addEventListener('input', function() {
        const query = this.value.trim();
        if (query.length < 2) {
            searchResults.style.display = 'none';
            return;
        }
        
        // 模拟搜索结果
        const mockResults = [
            { id: 1, name: '张三', phone: '13800138001' },
            { id: 2, name: '李四', phone: '13800138002' },
            { id: 3, name: '王五', phone: '13800138003' }
        ];
        
        const filteredResults = mockResults.filter(customer => 
            customer.name.includes(query) || customer.phone.includes(query)
        );
        
        displaySearchResults(filteredResults);
    });
}

// 显示搜索结果
function displaySearchResults(results) {
    const searchResults = document.getElementById('customer-search-results');
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="no-results">未找到匹配的客户</div>';
        searchResults.style.display = 'block';
        return;
    }
    
    const resultsHtml = results.map(customer => `
        <div class="search-result-item" onclick="selectCustomer(${customer.id}, '${customer.name}', '${customer.phone}')">
            <div class="customer-name">${customer.name}</div>
            <div class="customer-phone text-muted">${customer.phone}</div>
        </div>
    `).join('');
    
    searchResults.innerHTML = resultsHtml;
    searchResults.style.display = 'block';
}

// 选择客户
function selectCustomer(id, name, phone) {
    const selectedInfo = document.getElementById('selected-customer-info');
    const selectedName = document.getElementById('selected-customer-name');
    const selectedPhone = document.getElementById('selected-customer-phone');
    const searchResults = document.getElementById('customer-search-results');
    
    selectedName.textContent = name;
    selectedPhone.textContent = phone;
    selectedInfo.style.display = 'block';
    searchResults.style.display = 'none';
    
    console.log('选择客户:', { id, name, phone });
}

// 生成AI话术
function generateAIScript() {
    console.log('生成AI话术');
    
    const formData = {
        followupType: document.getElementById('ai-script-followup-type').value,
        tone: document.getElementById('ai-script-tone').value,
        length: document.getElementById('ai-script-length').value,
        focus: document.getElementById('ai-script-focus').value,
        requirements: document.getElementById('ai-script-requirements').value
    };
    
    console.log('AI话术生成参数:', formData);
    
    // 模拟AI生成的话术
    const mockScript = `您好，我是健康管理师。根据您的体检报告，我想和您聊聊健康管理的事情。

您的${formData.followupType}结果显示需要特别关注一些指标。建议您：

1. 定期复查相关指标
2. 保持良好的生活习惯
3. 适当调整饮食结构
4. 坚持适量运动

如果您有任何疑问，随时可以联系我们。祝您身体健康！`;
    
    // 显示预览
    const previewDiv = document.getElementById('ai-script-preview');
    const contentDiv = document.getElementById('ai-script-content');
    
    contentDiv.textContent = mockScript;
    previewDiv.style.display = 'block';
    
    // 显示使用按钮
    document.getElementById('use-ai-script-btn').style.display = 'inline-block';
}

// 使用AI话术
function useAIScript() {
    console.log('使用AI话术');
    
    const script = document.getElementById('ai-script-content').textContent;
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('aiScriptModal'));
    modal.hide();
    
    alert('话术已应用！');
}

// 保存自定义话术
function saveCustomScript() {
    console.log('保存自定义话术');
    
    const scriptData = {
        title: document.getElementById('custom-script-title').value,
        content: document.getElementById('custom-script-content').value
    };
    
    if (!scriptData.title || !scriptData.content) {
        alert('请填写话术标题和内容');
        return;
    }
    
    console.log('保存话术数据:', scriptData);
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('customScriptModal'));
    modal.hide();
    
    alert('自定义话术保存成功！');
}

// 确认转移
function confirmTransfer() {
    console.log('确认转移客户');
    
    const transferData = {
        reason: document.getElementById('transfer-reason').value,
        targetManager: document.getElementById('target-manager').value,
        notes: document.getElementById('transfer-notes').value
    };
    
    if (!transferData.reason || !transferData.targetManager) {
        alert('请填写转移原因和目标健康管理师');
        return;
    }
    
    console.log('转移数据:', transferData);
    
    // 关闭模态框
    const modal = bootstrap.Modal.getInstance(document.getElementById('transferModal'));
    modal.hide();
    
    alert('客户转移成功！');
}

// 导出所有函数到全局作用域
window.addCheckinGoal = addCheckinGoal;
window.saveCheckinGoal = saveCheckinGoal;
window.saveRelation = saveRelation;
window.saveHealthItem = saveHealthItem;
window.saveBasicInfo = saveBasicInfo;
window.generateAIScript = generateAIScript;
window.useAIScript = useAIScript;
window.saveCustomScript = saveCustomScript;
window.confirmTransfer = confirmTransfer;
window.setupCustomerSearch = setupCustomerSearch;
window.selectCustomer = selectCustomer;

console.log('模态框函数已加载');