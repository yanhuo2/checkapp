# JobOutput 数据字段处理文档

## 概述

本文档描述了呼叫中心系统中 `JobOutput` 数据模型的所有字段，以及在JavaScript中如何正确取值和转换这些字段。

## 数据模型结构

```javascript
// JobOutput 主要数据结构
const jobOutput = {
    // 基础信息
    id: 'string',
    creationTime: 'DateTimeOffset',
    content: 'string', // JSON字符串，包含详细的订单信息
    orderFlowno: 'string', // 体检单号
    
    // 客户信息
    customer: {
        name: 'string',
        mobilePhone: 'string',
        gender: 'string',
        dob: 'DateTimeOffset'
    },
    
    // 机构和项目信息
    institution: {
        name: 'string'
    },
    project: {
        name: 'string'
    },
    
    // 任务状态信息
    progress: 'enum',
    lastContactedDateTime: 'DateTimeOffset?',
    scheduledDateTime: 'DateTimeOffset?',
    lastContactedDuration: 'number',
    lastContactedSeat: 'string',
    lastContactedStatus: 'string',
    lastCoopLevel: 'number',
    
    // 结果数组
    results: [
        {
            name: 'string',
            stringValue: 'string?',
            booleanValue: 'boolean?'
        }
    ]
};
```

## 字段处理方法

### 1. 基础信息字段

#### 1.1 任务ID

```javascript
/**
 * 获取任务ID
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 任务ID
 */
function getJobId(jobOutput) {
    return jobOutput.id || '';
}
```

#### 1.2 体检单号

```javascript
/**
 * 获取体检单号
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 体检单号
 */
function getOrderFlowno(jobOutput) {
    return jobOutput.orderFlowno || '';
}
```

#### 1.3 创建时间

```javascript
/**
 * 格式化创建时间
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化后的时间字符串
 */
function getFormattedCreationTime(jobOutput) {
    if (!jobOutput.creationTime) return '';
    
    const date = new Date(jobOutput.creationTime);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}
```

### 2. 客户信息字段

#### 2.1 客户姓名

```javascript
/**
 * 获取客户姓名
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 客户姓名
 */
function getCustomerName(jobOutput) {
    return jobOutput.customer?.name || '';
}
```

#### 2.2 客户手机号

```javascript
/**
 * 获取客户手机号（脱敏处理）
 * @param {Object} jobOutput - JobOutput对象
 * @param {boolean} masked - 是否需要脱敏
 * @returns {string} 手机号
 */
function getCustomerPhone(jobOutput, masked = false) {
    const phone = jobOutput.customer?.mobilePhone || '';
    
    if (!masked || phone.length < 11) {
        return phone;
    }
    
    // 脱敏处理：138****1234
    return phone.substr(0, 3) + '****' + phone.substr(-4);
}
```

#### 2.3 客户性别

```javascript
/**
 * 获取客户性别
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 性别
 */
function getCustomerGender(jobOutput) {
    return jobOutput.customer?.gender || '';
}
```

#### 2.4 客户年龄

```javascript
/**
 * 计算客户年龄
 * @param {Object} jobOutput - JobOutput对象
 * @returns {number} 年龄
 */
function getCustomerAge(jobOutput) {
    if (!jobOutput.customer?.dob) return 0;
    
    const birthDate = new Date(jobOutput.customer.dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
}

/**
 * 获取格式化的年龄字符串
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 年龄字符串（如：25岁）
 */
function getCustomerAgeString(jobOutput) {
    const age = getCustomerAge(jobOutput);
    return age > 0 ? `${age}岁` : '';
}
```

### 3. 机构和项目信息

#### 3.1 所属医院

```javascript
/**
 * 获取所属医院
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 医院名称
 */
function getInstitutionName(jobOutput) {
    return jobOutput.institution?.name || '';
}
```

#### 3.2 项目名称

```javascript
/**
 * 获取项目名称
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 项目名称
 */
function getProjectName(jobOutput) {
    return jobOutput.project?.name || '';
}
```

### 4. Content字段解析（JSON数据）

#### 4.1 解析Content JSON

```javascript
/**
 * 解析Content字段中的JSON数据
 * @param {Object} jobOutput - JobOutput对象
 * @returns {Object|null} 解析后的订单信息
 */
function parseContentData(jobOutput) {
    try {
        if (!jobOutput.content) return null;
        
        const data = JSON.parse(jobOutput.content);
        return data.Order || data;
    } catch (error) {
        console.error('解析Content数据失败:', error);
        return null;
    }
}
```

#### 4.2 体检套餐名称

```javascript
/**
 * 获取体检套餐名称
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 套餐名称
 */
function getPackageName(jobOutput) {
    const contentData = parseContentData(jobOutput);
    return contentData?.PackageName || '';
}
```

#### 4.3 体检时间

```javascript
/**
 * 获取体检时间
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化的体检时间
 */
function getCheckInDateTime(jobOutput) {
    const contentData = parseContentData(jobOutput);
    if (!contentData?.CheckInDateTime) return '';
    
    const date = new Date(contentData.CheckInDateTime);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}
```

#### 4.4 单位名称

```javascript
/**
 * 获取单位名称
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 单位名称
 */
function getOrganizationName(jobOutput) {
    const contentData = parseContentData(jobOutput);
    return contentData?.OrgnazitionName || '';
}
```

#### 4.5 部门名称

```javascript
/**
 * 获取部门名称
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 部门名称
 */
function getDepartmentName(jobOutput) {
    const contentData = parseContentData(jobOutput);
    return contentData?.DeptName || '';
}
```

#### 4.6 计划名称

```javascript
/**
 * 获取计划名称
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 计划名称
 */
function getPlanName(jobOutput) {
    const contentData = parseContentData(jobOutput);
    return contentData?.PlanName || '';
}
```

#### 4.7 数据来源

```javascript
/**
 * 获取数据来源（转换显示名称）
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 数据来源
 */
function getDataSource(jobOutput) {
    const contentData = parseContentData(jobOutput);
    const source = contentData?.Source || '';
    
    // 转换源系统代码为显示名称
    const sourceMap = {
        'DS': '袋鼠',
        'HJW': '火箭蛙'
    };
    
    return sourceMap[source] || source;
}
```

#### 4.8 重大阳性信息

```javascript
/**
 * 获取重大阳性信息
 * @param {Object} jobOutput - JobOutput对象
 * @returns {Array} 重大阳性列表
 */
function getSeriousPositives(jobOutput) {
    const contentData = parseContentData(jobOutput);
    if (!contentData?.Positives) return [];
    
    return contentData.Positives
        .filter(positive => positive.IsSerious)
        .map(positive => ({
            finding: positive.Finding || '',
            recommendation: positive.Recommendation || ''
        }));
}

/**
 * 获取重大阳性摘要
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 重大阳性摘要
 */
function getSeriousPositiveSummary(jobOutput) {
    const seriousPositives = getSeriousPositives(jobOutput);
    if (seriousPositives.length === 0) return '';
    
    return seriousPositives
        .map(positive => positive.finding)
        .join('；')
        .substring(0, 100) + (seriousPositives.length > 3 ? '...' : '');
}
```

### 5. 任务状态字段

#### 5.1 任务进度状态

```javascript
/**
 * 获取任务状态显示文本
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 状态显示文本
 */
function getProgressText(jobOutput) {
    const progressMap = {
        0: '待处理',
        1: '进行中', 
        2: '已完成',
        3: '已取消',
        4: '已延期'
    };
    
    return progressMap[jobOutput.progress] || '未知状态';
}

/**
 * 获取任务状态样式类
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} CSS类名
 */
function getProgressClass(jobOutput) {
    const classMap = {
        0: 'status-pending',
        1: 'status-processing',
        2: 'status-completed', 
        3: 'status-cancelled',
        4: 'status-delayed'
    };
    
    return classMap[jobOutput.progress] || 'status-unknown';
}
```

#### 5.2 上次拨打时间

```javascript
/**
 * 获取上次拨打时间
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化的时间字符串
 */
function getLastContactedDateTime(jobOutput) {
    if (!jobOutput.lastContactedDateTime) return '';
    
    const date = new Date(jobOutput.lastContactedDateTime);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}
```

#### 5.3 预计下次拨打时间

```javascript
/**
 * 获取预计下次拨打时间
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化的时间字符串
 */
function getScheduledDateTime(jobOutput) {
    if (!jobOutput.scheduledDateTime) return '';
    
    const date = new Date(jobOutput.scheduledDateTime);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}
```

#### 5.4 通话时长

```javascript
/**
 * 获取通话时长（格式化为时:分:秒）
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 格式化的时长字符串
 */
function getFormattedDuration(jobOutput) {
    const duration = jobOutput.lastContactedDuration || 0;
    if (duration <= 0) return '00:00:00';
    
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;
    
    return [hours, minutes, seconds]
        .map(v => v.toString().padStart(2, '0'))
        .join(':');
}

/**
 * 获取通话时长（秒）
 * @param {Object} jobOutput - JobOutput对象
 * @returns {number} 通话时长（秒）
 */
function getDurationSeconds(jobOutput) {
    return jobOutput.lastContactedDuration || 0;
}
```

#### 5.5 坐席信息

```javascript
/**
 * 获取坐席名称
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 坐席名称
 */
function getLastContactedSeat(jobOutput) {
    return jobOutput.lastContactedSeat || '';
}
```

#### 5.6 上次接入状态

```javascript
/**
 * 获取上次接入状态
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 接入状态
 */
function getLastContactedStatus(jobOutput) {
    return jobOutput.lastContactedStatus || '';
}
```

#### 5.7 客户配合度

```javascript
/**
 * 获取客户配合度等级
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 配合度等级文本
 */
function getCooperationLevel(jobOutput) {
    const level = jobOutput.lastCoopLevel || 0;
    
    const levelMap = {
        1: '很不配合',
        2: '不太配合', 
        3: '一般配合',
        4: '比较配合',
        5: '非常配合'
    };
    
    return levelMap[level] || '';
}

/**
 * 获取配合度星级显示
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 星级字符串
 */
function getCooperationStars(jobOutput) {
    const level = jobOutput.lastCoopLevel || 0;
    return '★'.repeat(level) + '☆'.repeat(5 - level);
}
```

### 6. Results数组字段处理

#### 6.1 通知状态

```javascript
/**
 * 获取重大阳性通知状态
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 通知状态
 */
function getNotificationStatus(jobOutput) {
    if (!jobOutput.results || !Array.isArray(jobOutput.results)) {
        return '';
    }
    
    const notifyResult = jobOutput.results.find(r => r.name === 'zdyxsfytz');
    if (!notifyResult || notifyResult.booleanValue === null) {
        return '';
    }
    
    return notifyResult.booleanValue ? '已通知' : '通知失败';
}
```

#### 6.2 问题咨询原因

```javascript
/**
 * 获取问题咨询原因
 * @param {Object} jobOutput - JobOutput对象
 * @returns {string} 咨询原因
 */
function getConsultationReason(jobOutput) {
    if (!jobOutput.results || !Array.isArray(jobOutput.results)) {
        return '';
    }
    
    const reasonResult = jobOutput.results.find(r => r.name === 'wtzyy');
    return reasonResult?.stringValue || '';
}
```

### 7. 综合工具方法

#### 7.1 数据完整性检查

```javascript
/**
 * 检查JobOutput数据完整性
 * @param {Object} jobOutput - JobOutput对象
 * @returns {Object} 检查结果
 */
function validateJobOutput(jobOutput) {
    const issues = [];
    
    if (!jobOutput.id) issues.push('缺少任务ID');
    if (!jobOutput.customer?.name) issues.push('缺少客户姓名');
    if (!jobOutput.customer?.mobilePhone) issues.push('缺少客户手机号');
    if (!jobOutput.institution?.name) issues.push('缺少医院信息');
    if (!jobOutput.project?.name) issues.push('缺少项目信息');
    
    return {
        isValid: issues.length === 0,
        issues: issues
    };
}
```

#### 7.2 数据导出

```javascript
/**
 * 将JobOutput转换为导出格式
 * @param {Object} jobOutput - JobOutput对象
 * @returns {Object} 导出数据对象
 */
function exportJobOutputData(jobOutput) {
    return {
        '任务ID': getJobId(jobOutput),
        '体检单号': getOrderFlowno(jobOutput),
        '客户姓名': getCustomerName(jobOutput),
        '客户手机': getCustomerPhone(jobOutput),
        '客户年龄': getCustomerAgeString(jobOutput),
        '所属医院': getInstitutionName(jobOutput),
        '项目名称': getProjectName(jobOutput),
        '体检套餐': getPackageName(jobOutput),
        '体检时间': getCheckInDateTime(jobOutput),
        '单位名称': getOrganizationName(jobOutput),
        '任务状态': getProgressText(jobOutput),
        '上次拨打时间': getLastContactedDateTime(jobOutput),
        '通话时长': getFormattedDuration(jobOutput),
        '坐席': getLastContactedSeat(jobOutput),
        '客户配合度': getCooperationLevel(jobOutput),
        '通知状态': getNotificationStatus(jobOutput),
        '创建时间': getFormattedCreationTime(jobOutput)
    };
}
```

#### 7.3 批量处理

```javascript
/**
 * 批量处理JobOutput数组
 * @param {Array} jobOutputList - JobOutput数组
 * @returns {Array} 处理后的数据数组
 */
function processJobOutputList(jobOutputList) {
    if (!Array.isArray(jobOutputList)) return [];
    
    return jobOutputList.map(jobOutput => {
        const validation = validateJobOutput(jobOutput);
        
        return {
            ...exportJobOutputData(jobOutput),
            '_validation': validation,
            '_seriousPositives': getSeriousPositives(jobOutput),
            '_raw': jobOutput
        };
    });
}
```

## 使用示例

```javascript
// 示例数据
const jobOutput = {
    id: "123456",
    customer: {
        name: "张三",
        mobilePhone: "13800138000",
        gender: "男",
        dob: "1990-01-01T00:00:00Z"
    },
    institution: { name: "某某医院" },
    project: { name: "健康体检" },
    progress: 1,
    lastContactedDateTime: "2024-01-15T10:30:00Z",
    lastContactedDuration: 300,
    lastCoopLevel: 4,
    content: JSON.stringify({
        Order: {
            PackageName: "基础体检套餐",
            CheckInDateTime: "2024-01-10T08:00:00Z",
            OrgnazitionName: "某某公司"
        }
    })
};

// 使用示例
console.log('客户姓名:', getCustomerName(jobOutput));
console.log('客户年龄:', getCustomerAgeString(jobOutput));
console.log('通话时长:', getFormattedDuration(jobOutput));
console.log('任务状态:', getProgressText(jobOutput));
console.log('体检套餐:', getPackageName(jobOutput));

// 批量处理
const processedData = processJobOutputList([jobOutput]);
console.log('处理结果:', processedData);
```

## 注意事项

1. **空值处理**: 所有方法都包含了空值检查，避免运行时错误
2. **时间格式**: 所有时间字段都使用ISO 8601格式，需要转换为本地时间显示
3. **JSON解析**: Content字段包含JSON数据，需要安全解析
4. **数据脱敏**: 手机号等敏感信息需要根据业务需求进行脱敏处理
5. **枚举转换**: Progress等枚举字段需要转换为用户友好的显示文本
6. **性能考虑**: 批量处理大量数据时，建议使用分页或虚拟滚动

## 版本信息

- **文档版本**: 1.0
- **最后更新**: 2024年
- **适用项目**: CloudCallCenter.Web
- **数据模型**: JobOutput
