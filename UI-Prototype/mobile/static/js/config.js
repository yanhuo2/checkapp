// 任务类型配置（按优先级从高到低排序）
const taskTypes = [
    '重大阳性检后随访',
    '重大阳性复查提醒',
    'VIP检后随访',
    '重点公司检后随访', 
    '常规检后随访',
    '检前提醒',
    '预约确认',
    '年度复查提醒'
];

// 任务类型图标和颜色配置
const taskTypeConfig = {
    '重大阳性检后随访': { 
        icon: 'fas fa-exclamation-triangle', 
        color: '#dc3545', 
        bgColor: '#fff5f5',
        priority: 1 
    },
    '重大阳性复查提醒': { 
        icon: 'fas fa-bell', 
        color: '#fd7e14', 
        bgColor: '#fff8f3',
        priority: 2 
    },
    'VIP检后随访': { 
        icon: 'fas fa-crown', 
        color: '#6f42c1', 
        bgColor: '#f8f7ff',
        priority: 3 
    },
    '重点公司检后随访': { 
        icon: 'fas fa-building', 
        color: '#0d6efd', 
        bgColor: '#f0f8ff',
        priority: 4 
    },
    '常规检后随访': { 
        icon: 'fas fa-stethoscope', 
        color: '#198754', 
        bgColor: '#f0fff4',
        priority: 5 
    },
    '检前提醒': { 
        icon: 'fas fa-calendar-plus', 
        color: '#0dcaf0', 
        bgColor: '#f0fcff',
        priority: 6 
    },
    '预约确认': { 
        icon: 'fas fa-calendar-check', 
        color: '#6c757d', 
        bgColor: '#f8f9fa',
        priority: 7 
    },
    '年度复查提醒': { 
        icon: 'fas fa-calendar-alt', 
        color: '#adb5bd', 
        bgColor: '#f8f9fa',
        priority: 8 
    }
};

// 状态配置
const statusConfig = {
    pending: { text: '待处理', class: 'status-pending', icon: 'fas fa-clock' },
    completed: { text: '已完成', class: 'status-completed', icon: 'fas fa-check-circle' },
    failed: { text: '未完成', class: 'status-failed', icon: 'fas fa-times-circle' }
};

// 优先级配置
const priorityConfig = {
    high: { text: '高', class: 'priority-high', icon: 'fas fa-exclamation-triangle' },
    normal: { text: '中', class: 'priority-normal', icon: 'fas fa-minus-circle' },
    low: { text: '低', class: 'priority-low', icon: 'fas fa-arrow-down' }
};

// 联系结果配置
const contactResultConfig = {
    success: { text: '接通成功', class: 'text-success' },
    no_answer: { text: '未接听', class: 'text-warning' },
    refused: { text: '拒绝', class: 'text-danger' }
};

// 管理模块配置
const managementModules = [
    'BMI管理',
    '血脂管理', 
    '围绝经期管理',
    '血压管理',
    '血糖管理',
    '心血管管理'
];

// 医院列表
const hospitals = [
    '黄冈中医院',
    '北京协和医院',
    '上海华山医院',
    '广州中山医院',
    '深圳人民医院',
    '天津医科大学总医院',
    '西安交大一附院'
];

// 常见诊断结果
const commonDiagnosis = [
    '血压偏高', '血脂异常', '脂肪肝', '宫颈糜烂', '乳腺增生', 
    '子宫肌瘤', '冠心病', '糖尿病前期', '高血压', '甲状腺功能减退',
    '贫血', '前列腺增生', '骨质疏松', '白内障', '胃炎', '颈椎病',
    '肺结节', '血尿酸高', 'HPV阳性', '卵巢囊肿', '肝囊肿', 
    '胆结石', '高血脂', '子宫内膜厚', '乳腺结节', '骨密度低',
    '血糖异常', '肾结石', '乳腺纤维瘤', '宫颈炎'
];

// 全局配置变量
window.taskTypes = taskTypes;
window.taskTypeConfig = taskTypeConfig;
window.statusConfig = statusConfig;
window.priorityConfig = priorityConfig; 