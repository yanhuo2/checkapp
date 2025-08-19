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

// 显示新增客户模态框
function showAddCustomerModal() {
    // 清空表单
    document.getElementById('add-customer-form').reset();
    // 清空体检项目明细表
    clearExamItems();
    // 显示模态框
    document.getElementById('add-customer-modal').style.display = 'block';
}

// 清空体检项目明细
function clearExamItems() {
    document.getElementById('exam-items-tbody').innerHTML = '';
    window.examItemsCounter = 0;
}

// 测试函数
function testAddExamItem() {
    console.log('测试添加体检项目...');
    const tbody = document.getElementById('exam-items-tbody');
    console.log('找到表格体:', tbody);
    addExamItem();
}

// 添加体检项目
function addExamItem() {
    try {
        console.log('开始添加体检项目...');
        if (!window.examItemsCounter) {
            window.examItemsCounter = 0;
        }
        window.examItemsCounter++;
        
        const tbody = document.getElementById('exam-items-tbody');
        if (!tbody) {
            console.error('找不到exam-items-tbody元素');
            alert('找不到体检项目表格，请刷新页面重试');
            return;
        }
        
        console.log('找到表格体，创建新行...');
        const row = document.createElement('tr');
        row.id = `exam-item-${window.examItemsCounter}`;
    
    row.innerHTML = `
        <td>
            <select class="form-select form-select-sm exam-item-name" onchange="updateExamItemReference(this)">
                <option value="">请选择检查项目</option>
                <optgroup label="常规检查">
                    <option value="血压">血压</option>
                    <option value="心率">心率</option>
                    <option value="体温">体温</option>
                    <option value="身高">身高</option>
                    <option value="体重">体重</option>
                    <option value="BMI">BMI</option>
                </optgroup>
                <optgroup label="血液检查">
                    <option value="血常规">血常规</option>
                    <option value="血糖">血糖</option>
                    <option value="糖化血红蛋白">糖化血红蛋白</option>
                    <option value="总胆固醇">总胆固醇</option>
                    <option value="甘油三酯">甘油三酯</option>
                    <option value="低密度脂蛋白">低密度脂蛋白</option>
                    <option value="高密度脂蛋白">高密度脂蛋白</option>
                    <option value="尿酸">尿酸</option>
                    <option value="肌酐">肌酐</option>
                    <option value="尿素氮">尿素氮</option>
                    <option value="ALT">ALT</option>
                    <option value="AST">AST</option>
                    <option value="总胆红素">总胆红素</option>
                </optgroup>
                <optgroup label="影像检查">
                    <option value="心电图">心电图</option>
                    <option value="胸片">胸片</option>
                    <option value="腹部B超">腹部B超</option>
                    <option value="肝脏B超">肝脏B超</option>
                    <option value="甲状腺B超">甲状腺B超</option>
                    <option value="颈动脉超声">颈动脉超声</option>
                    <option value="乳腺B超">乳腺B超</option>
                    <option value="子宫附件B超">子宫附件B超</option>
                </optgroup>
                <optgroup label="专科检查">
                    <option value="宫颈TCT">宫颈TCT</option>
                    <option value="HPV检测">HPV检测</option>
                    <option value="眼底检查">眼底检查</option>
                    <option value="骨密度">骨密度</option>
                    <option value="肺功能">肺功能</option>
                </optgroup>
                <optgroup label="其他">
                    <option value="自定义">自定义项目</option>
                </optgroup>
            </select>
        </td>
        <td>
            <input type="text" class="form-control form-control-sm exam-item-value" placeholder="检查结果">
        </td>
        <td>
            <input type="text" class="form-control form-control-sm exam-item-reference" placeholder="参考范围">
        </td>
        <td>
            <select class="form-select form-select-sm exam-item-severity">
                <option value="normal">正常</option>
                <option value="mild">轻度异常</option>
                <option value="moderate">中度异常</option>
                <option value="severe">重度异常</option>
            </select>
        </td>
        <td>
            <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeExamItem('exam-item-${window.examItemsCounter}')">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    
    tbody.appendChild(row);
    } catch (error) {
        console.error('添加体检项目时出错:', error);
        alert('添加体检项目失败，请重试');
    }
}

// 更新检查项目的参考范围
function updateExamItemReference(selectElement) {
    const row = selectElement.closest('tr');
    const referenceInput = row.querySelector('.exam-item-reference');
    const itemName = selectElement.value;
    
    // 常见检查项目的参考范围
    const referenceRanges = {
        '血压': '<140/90 mmHg',
        '心率': '60-100次/分',
        '体温': '36.1-37.2℃',
        '血糖': '<6.1 mmol/L',
        '糖化血红蛋白': '<6.0%',
        '总胆固醇': '<5.2 mmol/L',
        '甘油三酯': '<1.7 mmol/L',
        '低密度脂蛋白': '<3.4 mmol/L',
        '高密度脂蛋白': '>1.0 mmol/L',
        '尿酸': '<420 μmol/L',
        '肌酐': '44-133 μmol/L',
        'ALT': '<40 U/L',
        'AST': '<40 U/L',
        '总胆红素': '<21 μmol/L',
        'BMI': '18.5-24.9',
        '骨密度': 'T值>-1.0'
    };
    
    if (referenceRanges[itemName]) {
        referenceInput.value = referenceRanges[itemName];
    } else {
        referenceInput.value = '';
    }
    
    // 如果选择自定义，允许用户修改项目名称
    if (itemName === '自定义') {
        selectElement.outerHTML = `<input type="text" class="form-control form-control-sm exam-item-name" placeholder="请输入检查项目名称">`;
    }
}

// 删除体检项目
function removeExamItem(itemId) {
    const row = document.getElementById(itemId);
    if (row) {
        row.remove();
    }
}

// 获取所有体检项目数据
function getExamItemsData() {
    const tbody = document.getElementById('exam-items-tbody');
    const rows = tbody.querySelectorAll('tr');
    const examItems = [];
    
    rows.forEach(row => {
        const nameElement = row.querySelector('.exam-item-name');
        const valueElement = row.querySelector('.exam-item-value');
        const referenceElement = row.querySelector('.exam-item-reference');
        const severityElement = row.querySelector('.exam-item-severity');
        
        const name = nameElement.tagName === 'SELECT' ? nameElement.value : nameElement.value;
        const value = valueElement.value;
        const reference = referenceElement.value;
        const severity = severityElement.value;
        
        if (name && value) {  // 只有项目名称和结果都不为空才添加
            examItems.push({
                item: name,
                value: value,
                referenceRange: reference || '详见报告',
                severity: severity
            });
        }
    });
    
    return examItems;
}

// 从体检明细中提取异常项目
function getAbnormalItemsFromExamData() {
    const examItems = getExamItemsData();
    const abnormalItems = [];
    
    examItems.forEach(item => {
        if (item.severity && item.severity !== 'normal') {
            abnormalItems.push(item.item);
        }
    });
    
    return abnormalItems;
}

// 创建体检记录
function createExamRecord() {
    const examItems = getExamItemsData();
    
    if (examItems.length === 0) {
        return [];
    }
    
    const examDate = document.getElementById('add-exam-date').value || new Date().toISOString().split('T')[0];
    const examType = document.getElementById('add-package').value || '全身健康体检';
    const institution = document.getElementById('add-hospital').value || '';
    
    return [{
        id: 'manual_' + Date.now(),
        date: examDate,
        type: examType,
        institution: institution,
        abnormalResults: examItems
    }];
}

// 保存新客户
function saveNewCustomer() {
    const form = document.getElementById('add-customer-form');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // 获取表单数据
    const newCustomer = {
        id: sampleData.customers.length + 1,
        name: document.getElementById('add-name').value,
        phone: document.getElementById('add-phone').value,
        gender: document.getElementById('add-gender').value,
        age: parseInt(document.getElementById('add-age').value) || 0,
        birthday: calculateBirthday(document.getElementById('add-age').value),
        idCard: document.getElementById('add-idcard').value || '',
        height: parseInt(document.getElementById('add-height').value) || 0,
        weight: parseInt(document.getElementById('add-weight').value) || 0,
        maritalStatus: '未知',
        email: document.getElementById('add-email').value || '',
        address: document.getElementById('add-address').value || '',
        orderTime: document.getElementById('add-exam-date').value || new Date().toISOString().split('T')[0],
        orderType: document.getElementById('add-package').value || '全身体检',
        organization: document.getElementById('add-organization').value || '',
        dataSource: document.getElementById('add-hospital').value || '',
        diagnosisResult: getAbnormalItemsFromExamData(),
        managementModule: ['待分配'],
        healthManager: document.getElementById('add-manager').value || '待分配',
        doctor: '待分配',
        cooperationLevel: 3,
        
        // 初始化完整的数据结构
        familyMembers: [],
        medicalHistory: {
            surgicalHistory: [],
            allergyHistory: [],
            chronicDiseases: [],
            hereditaryDiseases: []
        },
        medicationInfo: {
            longTermMedication: [],
            vaccinationRecords: []
        },
        lifestyleInfo: {
            exercise: '',
            diet: '',
            sleep: '',
            mentalState: '',
            smoking: '',
            drinking: ''
        },
        medicalExaminations: createExamRecord(),
        healthQuestionnaires: []
    };

    // 添加到数据源
    sampleData.customers.push(newCustomer);
    filteredCustomers = [...sampleData.customers];
    
    // 刷新客户列表
    loadCustomers();
    
    // 关闭模态框
    closeModal('add-customer-modal');
    
    // 显示成功提示
    showSuccessMessage('客户档案创建成功！');
}

// 显示批量导入模态框
function showImportCustomerModal() {
    // 重置表单状态
    document.getElementById('import-file').value = '';
    document.getElementById('file-preview').style.display = 'none';
    document.getElementById('import-progress').style.display = 'none';
    document.getElementById('import-result').style.display = 'none';
    document.getElementById('import-btn').disabled = true;
    
    // 显示模态框
    document.getElementById('import-customer-modal').style.display = 'block';
}

// 下载Excel模板
function downloadTemplate() {
    try {
        // 使用优化的Excel生成器
        if (typeof downloadOptimizedExcelTemplate === 'function') {
            downloadOptimizedExcelTemplate();
        } else {
            // 备用方案：生成CSV格式
            downloadCSVTemplate();
        }
        
        // 显示使用说明
        showTemplateDownloadInfo();
        
    } catch (error) {
        console.error('下载模板失败:', error);
        // 使用备用的CSV生成方法
        downloadCSVTemplate();
        showTemplateDownloadInfo();
    }
}

// 备用CSV模板下载方法
function downloadCSVTemplate() {
    const headers = [
        '姓名*', '性别*', '年龄', '生日', '身份证号', '身高(cm)', '体重(kg)', '婚姻状况', 
        '电话*', '邮箱', '联系地址', '体检医院', '体检套餐', '体检日期', '所属机构', 
        '健康管理师', '主检医生', '体检项目1', '检查结果1', '参考范围1', '异常程度1', 
        '体检项目2', '检查结果2', '参考范围2', '异常程度2', '体检项目3', '检查结果3', 
        '参考范围3', '异常程度3', '手术史', '过敏史', '慢性病史', '家族病史', '长期用药', 
        '疫苗接种', '运动情况', '饮食习惯', '睡眠情况', '心理状态', '吸烟情况', '饮酒情况',
        '家庭成员1', '关系1', '成员电话1', '家庭成员2', '关系2', '成员电话2'
    ];
    
    const exampleData = [
        ['张三', '男', '35', '1988-01-01', "'110101198801011234", '175', '70', '已婚', "'13800138001", 'zhangsan@email.com', '北京市朝阳区建国路88号', '黄冈中医院', '全身健康体检', '2024-01-15', '某科技公司', '李医生', '王主任', '血压', '158/95mmHg', '<140/90mmHg', '中度异常', '总胆固醇', '6.8mmol/L', '<5.2mmol/L', '轻度异常', '肝脏B超', '轻度脂肪肝', '正常', '轻度异常', '无手术史', '无已知过敏', '高血压,高血脂', '冠心病家族史', '氨氯地平5mg每日一次', '2023年流感疫苗', '偶尔散步运动量不足', '饮食偏咸偏油', '每日7-8小时睡眠质量良好', '工作压力较大', '吸烟史20年正在戒烟', '偶尔饮酒应酬较多', '李美丽', '配偶', "'13800138011", '张小三', '儿子', "'13800138012"],
        ['王美华', '女', '38', '1986-07-22', "'110101198607222345", '162', '55', '已婚', "'13800138002", 'wangmeihua@email.com', '北京市海淀区中关村大街123号', '黄冈中医院', '妇科专项体检', '2024-01-20', '某事业单位', '张医生', '赵主任', 'HPV检测', 'HPV16阳性', '阴性', '重度异常', '乳腺超声', '双乳增生左乳结节', '正常', '中度异常', '子宫B超', '子宫肌瘤3.2cm', '正常', '中度异常', '2020年阑尾炎手术', '海鲜过敏', '甲状腺功能减退', '家族性乳腺癌', '左甲状腺素钠片50μg每日一次', '2023年HPV疫苗', '瑜伽每周2次', '素食为主营养均衡', '每日6-7小时偶尔失眠', '情绪稳定心态积极', '从不吸烟', '从不饮酒', '王建国', '配偶', "'13800138013", '王小红', '女儿', '']
    ];
    
    let csvContent = headers.map(h => `"${h}"`).join(',') + '\n';
    exampleData.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });
    
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { 
        type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', '黄冈中医院-客户档案导入模板.xls');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 显示模板下载说明
function showTemplateDownloadInfo() {
    const infoContent = `
<div class="alert alert-success">
    <h5><i class="fas fa-download me-2"></i>模板下载成功！</h5>
    <p>已下载：<strong>黄冈中医院-客户档案导入模板.xls</strong></p>
</div>

<div class="alert alert-info">
    <h6><i class="fas fa-info-circle me-2"></i>重要说明</h6>
    <ul class="mb-0">
        <li><strong style="color: #dc3545;">红色字段</strong>为必填项：姓名*、性别*、电话*</li>
        <li><strong>数字格式</strong>：电话号码、身份证号已自动格式化，请勿修改格式</li>
        <li><strong>示例数据</strong>：模板包含2行示例，可参考填写，使用时请删除示例行</li>
        <li><strong>批量导入</strong>：建议单次导入不超过500条记录</li>
        <li><strong>技术支持</strong>：如遇问题请联系系统管理员</li>
    </ul>
</div>

<div class="alert alert-warning">
    <h6><i class="fas fa-exclamation-triangle me-2"></i>注意事项</h6>
    <ul class="mb-0">
        <li>请使用<strong>Microsoft Excel</strong>打开和编辑模板文件</li>
        <li>保存时请选择<strong>Excel工作簿(.xlsx)</strong>或<strong>CSV UTF-8</strong>格式</li>
        <li>电话号码和身份证号前的单引号<strong>请勿删除</strong>，这可防止显示为科学计数法</li>
        <li>日期格式请使用：<strong>YYYY-MM-DD</strong>（如：2024-01-15）</li>
    </ul>
</div>

<div class="text-end mt-3">
    <button type="button" class="btn btn-primary" onclick="this.closest('.custom-modal').remove()">
        <i class="fas fa-check me-1"></i>我知道了
    </button>
</div>
`;
    
    // 创建模态框显示说明
    const modal = document.createElement('div');
    modal.className = 'custom-modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="custom-modal-content" style="max-width: 700px;">
            <div class="custom-modal-header">
                <h3><i class="fas fa-file-excel me-2 text-success"></i>Excel模板使用说明</h3>
                <span class="close" onclick="this.closest('.custom-modal').remove()">&times;</span>
            </div>
            <div class="custom-modal-body">
                ${infoContent}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 查看示例数据
function viewSampleData() {
    const helpContent = `
客户档案导入字段说明：

【基本信息】（必填字段标*）
• 姓名*：客户真实姓名
• 性别*：男/女
• 年龄：数字格式，如：35
• 生日：格式YYYY-MM-DD，如：1988-01-01
• 身份证号：18位身份证号码
• 身高(cm)：数字格式，如：175
• 体重(kg)：数字格式，如：70
• 婚姻状况：已婚/未婚/离异/丧偶

【联系信息】
• 电话*：联系电话，如：13800138001
• 邮箱：有效邮箱地址
• 联系地址：详细地址信息

【体检信息】
• 体检医院：如：北京协和医院
• 体检套餐：如：全身健康体检
• 体检日期：格式YYYY-MM-DD
• 所属机构：工作单位或机构
• 健康管理师：分配的管理师
• 主检医生：主检医生姓名

【体检结果】
• 异常项目：多项用逗号分隔，如：血压偏高,血脂异常
• 体检结果详情：详细结果，用分号分隔，如：血压:158/95mmHg;总胆固醇:6.8mmol/L

【病史信息】
• 手术史：多项用逗号分隔，如：2020年阑尾炎手术
• 过敏史：多项用逗号分隔，如：海鲜过敏
• 慢性病史：多项用逗号分隔，如：高血压,糖尿病
• 家族病史：多项用逗号分隔，如：冠心病家族史

【用药信息】
• 长期用药：多项用逗号分隔，包含药名剂量用法
• 疫苗接种：多项用逗号分隔，如：2023年流感疫苗

【生活方式】
• 运动情况：运动类型和频率
• 饮食习惯：饮食特点描述
• 睡眠情况：睡眠时长和质量
• 心理状态：心理健康状况
• 吸烟情况：吸烟史或现状
• 饮酒情况：饮酒习惯

【家庭成员】（最多支持2个成员）
• 家庭成员1：成员姓名
• 关系1：与客户关系，如：配偶、儿子、女儿
• 成员电话1：成员联系电话
• 家庭成员2、关系2、成员电话2：第二个成员信息

注意事项：
1. 带*的字段为必填项
2. 多个值用逗号分隔，详细结果用分号分隔
3. 日期格式必须为YYYY-MM-DD
4. 空值可留空，系统会自动设置默认值
5. 建议先下载模板查看示例格式
`;
    
    // 创建模态框显示详细说明
    const modal = document.createElement('div');
    modal.className = 'custom-modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="custom-modal-content" style="max-width: 800px;">
            <div class="custom-modal-header">
                <h3><i class="fas fa-info-circle me-2"></i>导入字段详细说明</h3>
                <span class="close" onclick="this.closest('.custom-modal').remove()">&times;</span>
            </div>
            <div class="custom-modal-body">
                <pre style="white-space: pre-wrap; font-family: Arial; line-height: 1.5; font-size: 14px;">${helpContent}</pre>
            </div>
            <div class="custom-modal-footer">
                <button type="button" class="btn btn-primary" onclick="this.closest('.custom-modal').remove()">
                    <i class="fas fa-check me-1"></i>我知道了
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 处理文件选择
function handleFileSelect() {
    const fileInput = document.getElementById('import-file');
    const file = fileInput.files[0];
    
    if (!file) {
        document.getElementById('import-btn').disabled = true;
        document.getElementById('file-preview').style.display = 'none';
        return;
    }
    
    // 检查文件类型
    const allowedTypes = ['.xlsx', '.xls', '.csv'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
        alert('请选择Excel文件（.xlsx, .xls）或CSV文件');
        fileInput.value = '';
        return;
    }
    
    // 检查文件大小（10MB限制）
    if (file.size > 10 * 1024 * 1024) {
        alert('文件大小不能超过10MB');
        fileInput.value = '';
        return;
    }
    
    // 如果是CSV文件，直接解析预览
    if (fileExtension === '.csv') {
        const reader = new FileReader();
        reader.onload = function(e) {
            const csv = e.target.result;
            previewCSVData(csv);
        };
        reader.readAsText(file, 'UTF-8');
    } else {
        // Excel文件需要专门的库来解析，这里模拟预览
        simulateExcelPreview(file.name);
    }
}

// 预览CSV数据
function previewCSVData(csvText) {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',');
    const data = lines.slice(1, 6); // 只显示前5行数据
    
    // 生成表头
    let headerHTML = '<tr>';
    headers.forEach(header => {
        headerHTML += `<th>${header.trim()}</th>`;
    });
    headerHTML += '</tr>';
    document.getElementById('preview-header').innerHTML = headerHTML;
    
    // 生成数据行
    let bodyHTML = '';
    data.forEach(line => {
        if (line.trim()) {
            const cells = line.split(',');
            bodyHTML += '<tr>';
            cells.forEach(cell => {
                bodyHTML += `<td>${cell.trim()}</td>`;
            });
            bodyHTML += '</tr>';
        }
    });
    document.getElementById('preview-body').innerHTML = bodyHTML;
    
    // 显示预览
    document.getElementById('file-preview').style.display = 'block';
    document.getElementById('import-btn').disabled = false;
}

// 模拟Excel预览（实际项目中需要使用SheetJS等库）
function simulateExcelPreview(filename) {
    const mockHeaders = ['姓名', '性别', '年龄', '电话', '身份证号', '邮箱', '体检医院'];
    const mockData = [
        ['张三', '男', '35', '13800138001', '110101198801011234', 'zhangsan@email.com', '北京协和医院'],
        ['李四', '女', '28', '13800138002', '110101199501011234', 'lisi@email.com', '上海华山医院']
    ];
    
    // 生成表头
    let headerHTML = '<tr>';
    mockHeaders.forEach(header => {
        headerHTML += `<th>${header}</th>`;
    });
    headerHTML += '</tr>';
    document.getElementById('preview-header').innerHTML = headerHTML;
    
    // 生成数据行
    let bodyHTML = '';
    mockData.forEach(row => {
        bodyHTML += '<tr>';
        row.forEach(cell => {
            bodyHTML += `<td>${cell}</td>`;
        });
        bodyHTML += '</tr>';
    });
    document.getElementById('preview-body').innerHTML = bodyHTML;
    
    // 显示预览
    document.getElementById('file-preview').style.display = 'block';
    document.getElementById('import-btn').disabled = false;
    
    showSuccessMessage(`已读取文件：${filename}，显示前2行数据预览`);
}

// 开始导入
function startImport() {
    const fileInput = document.getElementById('import-file');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('请先选择要导入的文件');
        return;
    }
    
    // 显示进度条
    document.getElementById('import-progress').style.display = 'block';
    document.getElementById('import-btn').disabled = true;
    
    // 模拟导入过程
    let progress = 0;
    const progressBar = document.getElementById('import-progress-bar');
    
    const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            completeImport();
        }
        
        progressBar.style.width = progress + '%';
        progressBar.textContent = Math.round(progress) + '%';
    }, 200);
}

// 完成导入
function completeImport() {
    // 获取预览的数据进行解析
    const fileInput = document.getElementById('import-file');
    const file = fileInput.files[0];
    
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            let data = [];
            const content = e.target.result;
            
            // 解析CSV数据
            const lines = content.split('\n');
            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
            
            // 验证必要的列是否存在
            const requiredFields = ['姓名', '性别', '电话'];
            const missingFields = requiredFields.filter(field => !headers.some(h => h.includes(field)));
            
            if (missingFields.length > 0) {
                showImportError(`缺少必填字段：${missingFields.join(', ')}`);
                return;
            }
            
            let successCount = 0;
            let errorCount = 0;
            const errors = [];
            
            // 解析每一行数据
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                
                try {
                    const values = parseCSVLine(line);
                    const customer = parseCustomerData(headers, values, i + 1);
                    
                    if (customer) {
                        // 检查是否为已存在客户
                        const existingCustomer = sampleData.customers.find(c => c.phone === customer.phone);
                        
                        if (existingCustomer) {
                            // 如果是已存在客户，检查是否为新的体检记录
                            if (customer.orderTime && customer.orderTime !== existingCustomer.orderTime) {
                                // 追加新的体检记录
                                const newExam = {
                                    id: 'imported_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                                    date: customer.orderTime,
                                    type: customer.orderType,
                                    institution: customer.dataSource,
                                    abnormalResults: customer.medicalExaminations.length > 0 ? 
                                        customer.medicalExaminations[0].abnormalResults : []
                                };
                                
                                // 确保体检记录数组存在
                                if (!existingCustomer.medicalExaminations) {
                                    existingCustomer.medicalExaminations = [];
                                }
                                
                                // 检查是否已存在相同日期的体检记录
                                const existingExam = existingCustomer.medicalExaminations.find(e => e.date === customer.orderTime);
                                if (!existingExam) {
                                    existingCustomer.medicalExaminations.push(newExam);
                                    
                                    // 合并异常项目到客户的诊断结果中
                                    if (customer.diagnosisResult && customer.diagnosisResult.length > 0) {
                                        const existingDiagnosis = existingCustomer.diagnosisResult || [];
                                        customer.diagnosisResult.forEach(diagnosis => {
                                            if (!existingDiagnosis.includes(diagnosis)) {
                                                existingDiagnosis.push(diagnosis);
                                            }
                                        });
                                        existingCustomer.diagnosisResult = existingDiagnosis;
                                    }
                                    
                                    successCount++;
                                } else {
                                    errors.push(`第${i + 1}行：客户 ${customer.name} 在 ${customer.orderTime} 的体检记录已存在`);
                                    errorCount++;
                                }
                            } else {
                                errors.push(`第${i + 1}行：客户 ${customer.name} (${customer.phone}) 已存在，且无新体检记录`);
                                errorCount++;
                            }
                        } else {
                            // 新客户，直接添加
                            customer.id = sampleData.customers.length + successCount + 1;
                            sampleData.customers.push(customer);
                            successCount++;
                        }
                    }
                } catch (error) {
                    errors.push(`第${i + 1}行：${error.message}`);
                    errorCount++;
                }
            }
            
            // 显示导入结果
            showImportResult(successCount, errorCount, errors);
            
        } catch (error) {
            showImportError('文件解析失败：' + error.message);
        }
    };
    
    reader.readAsText(file, 'UTF-8');
}

// 解析CSV行（处理引号和逗号）
function parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"' && (i === 0 || line[i-1] === ',')) {
            inQuotes = true;
        } else if (char === '"' && inQuotes && (i === line.length - 1 || line[i+1] === ',')) {
            inQuotes = false;
        } else if (char === ',' && !inQuotes) {
            values.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    values.push(current.trim());
    
    return values;
}

// 解析客户数据
function parseCustomerData(headers, values, lineNumber) {
    const customer = {
        // 基本信息
        name: getFieldValue(headers, values, '姓名'),
        gender: getFieldValue(headers, values, '性别'),
        age: parseInt(getFieldValue(headers, values, '年龄')) || 0,
        birthday: getFieldValue(headers, values, '生日') || '',
        idCard: getFieldValue(headers, values, '身份证号') || '',
        height: parseInt(getFieldValue(headers, values, '身高')) || 0,
        weight: parseInt(getFieldValue(headers, values, '体重')) || 0,
        maritalStatus: getFieldValue(headers, values, '婚姻状况') || '未知',
        
        // 联系信息
        phone: getFieldValue(headers, values, '电话'),
        email: getFieldValue(headers, values, '邮箱') || '',
        address: getFieldValue(headers, values, '联系地址') || '',
        
        // 体检信息
        orderTime: getFieldValue(headers, values, '体检日期') || new Date().toISOString().split('T')[0],
        orderType: getFieldValue(headers, values, '体检套餐') || '全身健康体检',
        organization: getFieldValue(headers, values, '所属机构') || '',
        dataSource: getFieldValue(headers, values, '体检医院') || '',
        diagnosisResult: parseArrayField(getFieldValue(headers, values, '异常项目')),
        managementModule: ['待分配'],
        healthManager: getFieldValue(headers, values, '健康管理师') || '待分配',
        doctor: getFieldValue(headers, values, '主检医生') || '待分配',
        cooperationLevel: 3
    };
    
    // 验证必填字段
    if (!customer.name || !customer.gender || !customer.phone) {
        throw new Error('姓名、性别、电话为必填字段');
    }
    
    // 验证电话格式
    if (!/^1[3-9]\d{9}$/.test(customer.phone)) {
        throw new Error('电话号码格式不正确');
    }
    
    // 解析病史信息
    customer.medicalHistory = {
        surgicalHistory: parseArrayField(getFieldValue(headers, values, '手术史')),
        allergyHistory: parseArrayField(getFieldValue(headers, values, '过敏史')),
        chronicDiseases: parseArrayField(getFieldValue(headers, values, '慢性病史')),
        hereditaryDiseases: parseArrayField(getFieldValue(headers, values, '家族病史'))
    };
    
    // 解析用药信息
    customer.medicationInfo = {
        longTermMedication: parseArrayField(getFieldValue(headers, values, '长期用药')),
        vaccinationRecords: parseArrayField(getFieldValue(headers, values, '疫苗接种'))
    };
    
    // 解析生活方式
    customer.lifestyleInfo = {
        exercise: getFieldValue(headers, values, '运动情况') || '',
        diet: getFieldValue(headers, values, '饮食习惯') || '',
        sleep: getFieldValue(headers, values, '睡眠情况') || '',
        mentalState: getFieldValue(headers, values, '心理状态') || '',
        smoking: getFieldValue(headers, values, '吸烟情况') || '',
        drinking: getFieldValue(headers, values, '饮酒情况') || ''
    };
    
    // 解析家庭成员
    customer.familyMembers = [];
    const member1 = getFieldValue(headers, values, '家庭成员1');
    if (member1) {
        customer.familyMembers.push({
            name: member1,
            relationship: getFieldValue(headers, values, '关系1') || '',
            phone: getFieldValue(headers, values, '成员电话1') || '',
            idCard: ''
        });
    }
    const member2 = getFieldValue(headers, values, '家庭成员2');
    if (member2) {
        customer.familyMembers.push({
            name: member2,
            relationship: getFieldValue(headers, values, '关系2') || '',
            phone: getFieldValue(headers, values, '成员电话2') || '',
            idCard: ''
        });
    }
    
    // 解析体检记录明细
    const examResults = parseExamDetailsFromImport(headers, values);
    if (examResults.length > 0) {
        customer.medicalExaminations = [{
            id: 'imported_' + Date.now(),
            date: customer.orderTime,
            type: customer.orderType,
            institution: customer.dataSource,
            abnormalResults: examResults
        }];
    } else {
        customer.medicalExaminations = [];
    }
    
    return customer;
}

// 获取字段值
function getFieldValue(headers, values, fieldName) {
    const index = headers.findIndex(h => h.includes(fieldName));
    return index >= 0 ? (values[index] || '').replace(/"/g, '') : '';
}

// 解析数组字段（用逗号分隔）
function parseArrayField(value) {
    if (!value || value === '') return [];
    return value.split(',').map(item => item.trim()).filter(item => item);
}

// 解析导入文件中的体检明细
function parseExamDetailsFromImport(headers, values) {
    const examResults = [];
    
    // 支持最多3个体检项目的导入
    for (let i = 1; i <= 3; i++) {
        const itemName = getFieldValue(headers, values, `体检项目${i}`);
        const itemValue = getFieldValue(headers, values, `检查结果${i}`);
        const itemReference = getFieldValue(headers, values, `参考范围${i}`);
        const itemSeverity = getFieldValue(headers, values, `异常程度${i}`);
        
        if (itemName && itemValue) {
            // 映射异常程度
            const severityMap = {
                '正常': 'normal',
                '轻度异常': 'mild',
                '中度异常': 'moderate',
                '重度异常': 'severe'
            };
            
            examResults.push({
                item: itemName,
                value: itemValue,
                referenceRange: itemReference || '详见报告',
                severity: severityMap[itemSeverity] || 'mild'
            });
        }
    }
    
    return examResults;
}

// 解析体检结果详情（保留兼容旧格式）
function parseExamResults(details) {
    if (!details) return [];
    
    const results = [];
    const items = details.split(';');
    
    items.forEach(item => {
        const parts = item.split(':');
        if (parts.length >= 2) {
            results.push({
                item: parts[0].trim(),
                value: parts[1].trim(),
                referenceRange: '详见报告',
                severity: 'mild'
            });
        }
    });
    
    return results;
}

// 显示导入结果
function showImportResult(successCount, errorCount, errors) {
    const resultDiv = document.getElementById('import-result');
    
    if (successCount > 0) {
        resultDiv.className = 'alert alert-success';
        resultDiv.innerHTML = `
            <h6><i class="fas fa-check-circle me-2"></i>导入完成</h6>
            <p>成功导入 <strong>${successCount}</strong> 条客户记录</p>
            ${errorCount > 0 ? `<p class="text-warning">失败 ${errorCount} 条记录</p>` : ''}
            ${errors.length > 0 ? `<details><summary>查看错误详情</summary><ul>${errors.slice(0, 10).map(e => `<li>${e}</li>`).join('')}</ul></details>` : ''}
            <small class="text-muted">导入时间：${new Date().toLocaleString()}</small>
        `;
    } else {
        resultDiv.className = 'alert alert-danger';
        resultDiv.innerHTML = `
            <h6><i class="fas fa-exclamation-circle me-2"></i>导入失败</h6>
            <p>没有成功导入任何记录</p>
            <details><summary>查看错误详情</summary><ul>${errors.slice(0, 10).map(e => `<li>${e}</li>`).join('')}</ul></details>
        `;
    }
    
    resultDiv.style.display = 'block';
    
    // 刷新客户列表
    if (successCount > 0) {
        filteredCustomers = [...sampleData.customers];
        loadCustomers();
    }
    
    // 重新启用导入按钮
    document.getElementById('import-btn').disabled = false;
}

// 显示导入错误
function showImportError(message) {
    const resultDiv = document.getElementById('import-result');
    resultDiv.className = 'alert alert-danger';
    resultDiv.innerHTML = `
        <h6><i class="fas fa-exclamation-circle me-2"></i>导入失败</h6>
        <p>${message}</p>
    `;
    resultDiv.style.display = 'block';
    document.getElementById('import-btn').disabled = false;
}

// 关闭模态框的通用函数
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// 工具函数：根据年龄计算生日
function calculateBirthday(age) {
    if (!age) return '';
    const currentYear = new Date().getFullYear();
    const birthYear = currentYear - parseInt(age);
    return `${birthYear}-01-01`;
}

// 工具函数：解析诊断结果
function parseDiagnosis(diagnosisText) {
    if (!diagnosisText.trim()) return ['正常'];
    return diagnosisText.split(',').map(item => item.trim()).filter(item => item);
}

// 显示成功消息
function showSuccessMessage(message) {
    // 创建临时提示元素
    const alert = document.createElement('div');
    alert.className = 'alert alert-success alert-dismissible fade show position-fixed';
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>${message}
        <button type="button" class="btn-close" onclick="this.parentElement.remove()"></button>
    `;
    
    document.body.appendChild(alert);
    
    // 3秒后自动消失
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 3000);
}

 