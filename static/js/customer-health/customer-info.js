/**
 * 客户信息管理模块
 * 负责客户基本信息的显示、编辑和健康信息管理
 */

// 全局变量
window.currentCustomerId = null;
let fromPage = 'customers';
let currentEditingHealthCategory = '';
let currentEditingHealthIndex = -1;

/**
 * 初始化客户健康管理页面
 */
function initializeCustomerHealth() {
    // 从URL参数获取客户ID和来源页面
    const urlParams = new URLSearchParams(window.location.search);
    currentCustomerId = parseInt(urlParams.get('customerId'));
    fromPage = urlParams.get('from') || 'customers';
    const taskId = urlParams.get('taskId'); // 获取任务ID参数

    // 设置全局客户ID
    window.currentCustomerId = currentCustomerId;

    if (!currentCustomerId) {
        console.warn('缺少客户ID参数，使用默认客户ID 3980');
        currentCustomerId = 3980;
        window.currentCustomerId = currentCustomerId;
        // 更新URL参数
        const newUrl = new URL(window.location);
        newUrl.searchParams.set('customerId', currentCustomerId);
        window.history.replaceState({}, '', newUrl);
    }

    // 处理URL中的taskId参数，自动显示任务详情
    if (taskId) {
        // 等待页面完全加载后再显示任务详情
        setTimeout(() => {
            if (typeof viewTaskDetails === 'function') {
                try {
                    const result = viewTaskDetails(taskId);
                    if (result && typeof result.catch === 'function') {
                        result.catch(error => {
                            if (typeof showMessage === 'function') {
                                showMessage('无法显示任务详情：' + error.message, 'error');
                            }
                        });
                    }
                } catch (error) {
                    console.error('调用viewTaskDetails函数失败:', error);
                }
            } else {
                console.error('viewTaskDetails函数未定义');
            }
        }, 2000); // 延迟2秒以确保任务数据已加载
    }
}

/**
 * 安全设置元素内容
 */
function safeSetText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    } else {
        console.warn(`元素未找到: ${elementId}`);
    }
}

/**
 * 设置info-item内容，并根据长度调整布局
 */
function setInfoItemContent(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;

        // 获取父级info-item元素
        const infoItem = element.closest('.info-item');
        if (infoItem) {
            // 检查内容长度，超过20个字符则独立一行
            if (text && text.length > 20) {
                infoItem.classList.add('long-content');
            } else {
                infoItem.classList.remove('long-content');
            }
        }
    }
}

/**
 * 填充客户基本信息
 */
function fillCustomerBasicInfo(customer) {
    setInfoItemContent('customer-name', customer.name || '-');
    setInfoItemContent('customer-gender', customer.gender || '-');
    setInfoItemContent('customer-age', customer.age ? `${customer.age}岁` : '-');
    setInfoItemContent('customer-birthday', customer.birthday || '-');
    setInfoItemContent('customer-idcard', customer.idCard || '-');
    setInfoItemContent('customer-phone', customer.phone || '-');
    setInfoItemContent('customer-height', customer.height ? `${customer.height}cm` : '-');
    setInfoItemContent('customer-weight', customer.weight ? `${customer.weight}kg` : '-');
    setInfoItemContent('customer-marital', customer.maritalStatus || '-');
    setInfoItemContent('customer-email', customer.email || '-');
    setInfoItemContent('customer-address', customer.address || '-');
}

/**
 * 填充健康信息
 */
function fillHealthInfo(customer) {
    // 既往病史
    if (customer.medicalHistory) {
        fillMedicalList('surgical-history', customer.medicalHistory.surgicalHistory);
        fillMedicalList('allergy-history', customer.medicalHistory.allergyHistory);
        fillMedicalList('chronic-diseases', customer.medicalHistory.chronicDiseases);
        fillMedicalList('hereditary-diseases', customer.medicalHistory.hereditaryDiseases);
    }

    // 用药信息
    if (customer.medicationInfo) {
        fillMedicalList('long-term-medication', customer.medicationInfo.longTermMedication);
        fillMedicalList('vaccination-records', customer.medicationInfo.vaccinationRecords);
    }

    // 生活质量
    if (customer.lifestyleInfo) {
        setInfoItemContent('exercise-info', customer.lifestyleInfo.exercise || '-');
        setInfoItemContent('diet-info', customer.lifestyleInfo.diet || '-');
        setInfoItemContent('sleep-info', customer.lifestyleInfo.sleep || '-');
        setInfoItemContent('mental-info', customer.lifestyleInfo.mentalState || '-');
        setInfoItemContent('smoking-info', customer.lifestyleInfo.smoking || '-');
        setInfoItemContent('drinking-info', customer.lifestyleInfo.drinking || '-');
    }
}

/**
 * 填充医疗信息列表
 */
function fillMedicalList(elementId, data) {
    const container = document.getElementById(elementId);

    if (!data || data.length === 0) {
        container.innerHTML = '<li style="color: #999; background: white; justify-content: center;">无记录</li>';
        return;
    }

    container.innerHTML = data.map((item, index) => `
                <li>
                    <span>${item}</span>
                    <div class="actions">
                        <button class="btn-edit" onclick="editHealthListItem('${elementId}', ${index})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" onclick="deleteHealthListItem('${elementId}', ${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </li>
            `).join('');
}

/**
 * 切换健康信息标签
 */
function switchHealthTab(tabName) {
    // 移除所有活跃状态
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.health-tab-content').forEach(content => content.classList.remove('active'));

    // 添加当前标签的活跃状态
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

// 导出函数
window.initializeCustomerHealth = initializeCustomerHealth;
window.fillCustomerBasicInfo = fillCustomerBasicInfo;
window.fillHealthInfo = fillHealthInfo;
window.switchHealthTab = switchHealthTab;
