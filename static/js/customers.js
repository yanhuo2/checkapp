// 客户管理相关函数

let filteredCustomers = [];
let allCustomers = [];

// 加载客户列表（支持多数据源）
async function loadCustomers() {
    const tbody = document.getElementById('customers-table');

    // 显示加载状态
    tbody.innerHTML = `
        <tr>
            <td colspan="9" class="text-center py-4">
                <div class="loading-state">
                    <i class="fas fa-spinner fa-spin me-2"></i>
                    正在加载客户数据...
                </div>
            </td>
        </tr>
    `;

    try {
        console.log('loadCustomers被调用，开始加载客户数据...');

        // 强制只使用CallCenter API - 不再使用任何模拟数据
        await loadCallCenterCustomers();

        console.log('loadCallCenterCustomers完成，allCustomers数量:', allCustomers.length);
        console.log('filteredCustomers数量:', filteredCustomers.length);

        // 渲染客户列表
        console.log('开始调用renderCustomerList...');
        renderCustomerList();
        console.log('renderCustomerList调用完成');

    } catch (error) {
        console.error('加载客户列表失败:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center py-5">
                    <div class="empty-state text-danger">
                        <i class="fas fa-exclamation-triangle"></i>
                        <p>无法连接到CallCenter API</p>
                        <p class="text-muted small">请检查网络连接或联系技术支持</p>
                        <button class="btn btn-sm btn-outline-primary mt-2" onclick="loadCustomers()">
                            <i class="fas fa-redo"></i> 重试
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }
}

// 注意：已移除loadSampleDataCustomers()函数 - 只使用CallCenter API数据

// 加载CallCenter API客户数据（优化版：使用缓存数据）
async function loadCallCenterCustomers() {
    try {
        // 等待数据缓存完成，最多等待10秒
        let retryCount = 0;
        const maxRetries = 20; // 20次 * 500ms = 10秒

        while (retryCount < maxRetries) {
            if (window.callCenterAllCustomersCache && window.callCenterAllCustomersCache.length > 0) {
                console.log(`使用缓存的客户数据: ${window.callCenterAllCustomersCache.length} 个`);
                console.log('缓存数据示例:', window.callCenterAllCustomersCache[0]);

                // 转换JobOutput数据为客户管理页面格式
                allCustomers = convertJobOutputsToCustomers(window.callCenterAllCustomersCache);
                filteredCustomers = [...allCustomers];

                console.log('已加载CallCenter客户数据（来自缓存）:', allCustomers.length, '个');
                console.log('转换后的客户数据示例:', allCustomers[0]);
                return;
            }

            console.log(`等待数据缓存完成... (${retryCount + 1}/${maxRetries})`);
            await new Promise(resolve => setTimeout(resolve, 500)); // 等待500ms
            retryCount++;
        }

        // 超时后仍然没有缓存数据
        console.error('等待超时，缓存数据仍不存在');
        throw new Error('数据加载超时，请刷新页面重试');

    } catch (error) {
        console.error('加载CallCenter客户数据失败:', error);
        // 不再使用任何回退机制，抛出错误让上层处理
        throw error;
    }
}

// 将JobOutput数据转换为客户管理页面需要的格式
function convertJobOutputsToCustomers(jobOutputs) {
    console.log('=== convertJobOutputsToCustomers 开始执行 ===');
    console.log('输入jobOutputs数量:', jobOutputs.length);
    console.log('jobOutputs是否为数组:', Array.isArray(jobOutputs));

    if (!jobOutputs || jobOutputs.length === 0) {
        console.warn('没有JobOutput数据需要转换');
        return [];
    }

    const convertedData = jobOutputs.map((jobOutput, index) => {
        try {
            // 调试：输出原始数据结构
            if (index === 0) {
                console.log('第一个JobOutput数据结构:', JSON.stringify(jobOutput, null, 2));
            }

            // 解析Content中的订单信息
            let contentData = {};
            try {
                if (jobOutput.content) {
                    const parsed = JSON.parse(jobOutput.content);
                    contentData = parsed.Order || parsed;
                }
            } catch (error) {
                console.warn('解析JobOutput.content失败:', error);
            }

            // 使用安全的字段访问方式，避免依赖外部函数
            const customerData = {
                id: jobOutput.customerId || jobOutput.id || `callcenter_${index}`,
                name: jobOutput.customer?.name || '未知客户',
                phone: jobOutput.customer?.mobilePhone || '未知电话',
                gender: jobOutput.customer?.gender || '未知',
                age: calculateAge(jobOutput.customer?.dob) || '未知',
                birthday: jobOutput.customer?.dob || '',
                orderTime: contentData.CheckInDateTime ?
                    new Date(contentData.CheckInDateTime).toISOString().split('T')[0] :
                    new Date().toISOString().split('T')[0],
                orderType: contentData.PackageName || '体检',
                organization: contentData.OrgnazitionName || '未知单位',
                dataSource: jobOutput.institution?.name || 'CallCenter',
                diagnosisResult: extractDiagnosisFromContent(contentData),
                managementModule: ['CallCenter健康管理'],
                // 添加原始数据引用
                _jobOutput: jobOutput,
                _isCallCenterData: true
            };

            // 调试：输出转换后的数据
            if (index === 0) {
                console.log('转换后的客户数据:', customerData);
            }

            return customerData;
        } catch (error) {
            console.error(`转换第${index}个JobOutput数据失败:`, error, jobOutput);
            return null;
        }
    }).filter(customer => customer !== null); // 过滤掉转换失败的数据

    console.log('数据转换完成:', convertedData.length, '个客户');
    console.log('转换后的第一个客户数据:', JSON.stringify(convertedData[0], null, 2));
    console.log('=== convertJobOutputsToCustomers 执行完成 ===');
    return convertedData;
}

// 计算年龄的辅助函数
function calculateAge(dobString) {
    if (!dobString) return null;

    try {
        const birthDate = new Date(dobString);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        return age > 0 ? age : null;
    } catch (error) {
        console.warn('计算年龄失败:', error);
        return null;
    }
}

// 从Content中提取诊断结果
function extractDiagnosisFromContent(contentData) {
    const diagnoses = [];

    if (contentData.Positives && Array.isArray(contentData.Positives)) {
        contentData.Positives.forEach(positive => {
            if (positive.Finding) {
                diagnoses.push(positive.Finding);
            }
        });
    }

    return diagnoses.length > 0 ? diagnoses : ['待检查'];
}

// 渲染客户列表
function renderCustomerList() {
    console.log('=== renderCustomerList 开始执行 ===');
    console.log('filteredCustomers数量:', filteredCustomers.length);
    console.log('allCustomers数量:', allCustomers.length);
    console.log('缓存数据数量:', window.callCenterAllCustomersCache?.length || 0);

    const tbody = document.getElementById('customers-table');

    if (!tbody) {
        console.error('找不到客户表格元素 #customers-table');
        console.log('当前页面可见性:', document.getElementById('customers-page')?.style.display);
        console.log('页面中所有带ID的元素:', Array.from(document.querySelectorAll('[id]')).map(el => `${el.id}: ${el.tagName}`));
        return;
    }

    console.log('找到客户表格元素:', tbody.tagName, tbody.id);

    if (filteredCustomers.length === 0) {
        console.warn('没有客户数据需要渲染');
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center py-5">
                    <div class="empty-state">
                        <i class="fas fa-users"></i>
                        <p>没有找到匹配的客户</p>
                        <p class="text-muted small">请检查数据源连接或稍后重试</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    console.log('准备渲染客户数据:', filteredCustomers[0]);

    const tableHtml = filteredCustomers.map((customer, index) => {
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

    tbody.innerHTML = tableHtml;
    console.log('客户列表渲染完成，生成HTML长度:', tableHtml.length);
}

// 搜索客户
function searchCustomers() {
    const searchTerm = document.getElementById('customer-search').value.toLowerCase();

    if (!searchTerm.trim()) {
        // 如果搜索词为空，显示所有客户
        filteredCustomers = [...allCustomers];
    } else {
        // 按搜索词筛选客户
        filteredCustomers = allCustomers.filter(customer => {
            return customer.name.toLowerCase().includes(searchTerm) ||
                customer.phone.includes(searchTerm) ||
                customer.organization.toLowerCase().includes(searchTerm) ||
                customer.dataSource.toLowerCase().includes(searchTerm) ||
                (customer.diagnosisResult && customer.diagnosisResult.some(d => d.toLowerCase().includes(searchTerm)));
        });
    }

    // 重新渲染客户列表
    renderCustomerList();
}

// 刷新客户列表（重新从数据源加载）
async function refreshCustomers() {
    await loadCustomers();
}

