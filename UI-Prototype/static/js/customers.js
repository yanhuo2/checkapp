// 客户管理相关函数

let filteredCustomers = [...sampleData.customers];

// 加载客户列表
function loadCustomers() {
    const tbody = document.getElementById('customers-table');
    
    if (filteredCustomers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center py-5">
                    <div class="empty-state">
                        <i class="fas fa-users"></i>
                        <p>没有找到匹配的客户</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = filteredCustomers.map((customer, index) => {
        const genderBadge = customer.gender === '男' ? 'bg-primary' : 'bg-danger';
        const diagnosisTags = customer.diagnosisResult.slice(0, 2).map(d => 
            `<span class="diagnosis-tag">${d}</span>`
        ).join('');
        const moreCount = customer.diagnosisResult.length > 2 ? `<small class="text-muted">+${customer.diagnosisResult.length - 2}项</small>` : '';
        
        return `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${customer.name}</strong></td>
                <td>
                    <span class="task-phone-display">
                        ${customer.phone}
                    </span>
                </td>
                <td>
                    <span class="badge ${genderBadge} me-1">${customer.gender}</span>
                    <span>${customer.age}岁</span>
                </td>
                <td>
                    <div>${customer.orderTime}</div>
                    <small class="text-muted">${customer.orderType}</small>
                </td>
                <td>
                    <div>${customer.organization}</div>
                    <small class="text-muted">${customer.dataSource}</small>
                </td>
                <td>
                    <div>${diagnosisTags}</div>
                    ${moreCount}
                </td>
                                    <td>
                    <div class="management-modules">
                        ${(customer.managementModule || ['未分配']).map(module => 
                            `<span class="management-module-tag">${module}</span>`
                        ).join('')}
                    </div>
                    </td>
                                    <td class="actions">
                        <button class="btn btn-primary btn-sm" onclick="openCustomerHealth(${customer.id}, 'customers')">
                            <i class="fas fa-eye"></i> 详情
                        </button>
                    </td>
            </tr>
        `;
    }).join('');
}

// 搜索客户
function searchCustomers() {
    const searchTerm = document.getElementById('customer-search').value.toLowerCase();
    
    filteredCustomers = sampleData.customers.filter(customer => {
        return customer.name.toLowerCase().includes(searchTerm) ||
               customer.phone.includes(searchTerm) ||
               customer.organization.toLowerCase().includes(searchTerm) ||
               customer.dataSource.toLowerCase().includes(searchTerm) ||
               customer.diagnosisResult.some(d => d.toLowerCase().includes(searchTerm));
    });
    
    loadCustomers();
}

 