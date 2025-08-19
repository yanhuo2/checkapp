// 基本信息页面脚本

class BasicInfoPage {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadUserData();
        this.updateDisplay();
    }

    // 加载用户数据
    loadUserData() {
        try {
            // 从原系统数据中获取用户信息
            if (window.sampleData && window.sampleData.customers && window.sampleData.customers.length > 0) {
                this.currentUser = window.sampleData.customers[0];
            } else {
                // 默认用户数据
                this.currentUser = {
                    id: 1,
                    name: '刘先生',
                    gender: '男',
                    gender: '女',
                    age: 45,
                    birthday: '1978-05-15',
                    idCard: '320123197805151234',
                    phone: '13812345678',
                    email: 'zhang@email.com',
                    height: 165,
                    weight: 58,
                    maritalStatus: '已婚',
                    address: '江苏省南京市建邺区江东中路369号',
                    diagnosisResults: ['血脂异常', '乳腺增生'],
                    orderInfo: {
                        hospital: '黄冈中医院',
                        examDate: '2024-03-15'
                    },
                    healthManager: '李医生',
                    familyMembers: [
                        { name: '李先生', relationship: '配偶', phone: '13923456789' },
                        { name: '张小明', relationship: '儿子', phone: '13812345679' }
                    ]
                };
            }
        } catch (error) {
            console.error('加载用户数据失败:', error);
        }
    }

    // 更新页面显示
    updateDisplay() {
        if (!this.currentUser) return;

        // 基本信息
        this.updateElement('patientName', this.currentUser.name);
        this.updateElement('patientGender', this.currentUser.gender);
        this.updateElement('patientAge', `${this.currentUser.age}岁`);
        this.updateElement('patientBirthday', this.formatDate(this.currentUser.birthday));
        this.updateElement('patientIdCard', this.maskIdCard(this.currentUser.idCard));
        this.updateElement('patientHeight', `${this.currentUser.height} cm`);
        this.updateElement('patientWeight', `${this.currentUser.weight} kg`);
        this.updateElement('patientMarital', this.currentUser.maritalStatus);

        // 联系信息
        this.updateElement('patientPhone', this.maskPhone(this.currentUser.phone));
        this.updateElement('patientEmail', this.currentUser.email);
        this.updateElement('patientAddress', this.currentUser.address);

        // 计算和显示BMI
        this.calculateAndShowBMI();

        // 更新健康状态
        this.updateHealthStatus();

        // 更新上次体检信息
        this.updateLastCheckup();
    }

    // 更新DOM元素内容
    updateElement(id, content) {
        const element = document.getElementById(id);
        if (element && content) {
            element.textContent = content;
        }
    }

    // 格式化日期
    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    }

    // 脱敏身份证号
    maskIdCard(idCard) {
        if (!idCard) return '';
        return idCard.substring(0, 6) + '********' + idCard.substring(14);
    }

    // 脱敏手机号
    maskPhone(phone) {
        if (!phone) return '';
        return phone.substring(0, 3) + '****' + phone.substring(7);
    }

    // 计算并显示BMI
    calculateAndShowBMI() {
        if (!this.currentUser.height || !this.currentUser.weight) return;

        const height = this.currentUser.height / 100; // 转换为米
        const weight = this.currentUser.weight;
        const bmi = (weight / (height * height)).toFixed(1);

        // 更新BMI显示
        const bmiElements = document.querySelectorAll('#patientBMI, .indicator-value');
        bmiElements.forEach(element => {
            if (element.textContent.includes('21.3') || element.id === 'patientBMI') {
                element.textContent = bmi;
            }
        });

        // 根据BMI值设置状态样式
        const bmiElement = document.getElementById('patientBMI');
        if (bmiElement) {
            bmiElement.className = this.getBMIClass(parseFloat(bmi));
        }

        // 更新BMI状态文本
        const statusElement = document.querySelector('.indicator-status.normal');
        if (statusElement) {
            statusElement.textContent = this.getBMIStatusText(parseFloat(bmi));
            statusElement.className = `indicator-status ${this.getBMIStatusClass(parseFloat(bmi))}`;
        }
    }

    // 获取BMI样式类
    getBMIClass(bmi) {
        if (bmi < 18.5) return 'bmi-warning';
        if (bmi < 24) return 'bmi-normal';
        if (bmi < 28) return 'bmi-warning';
        return 'bmi-danger';
    }

    // 获取BMI状态文本
    getBMIStatusText(bmi) {
        if (bmi < 18.5) return '偏瘦';
        if (bmi < 24) return '正常范围';
        if (bmi < 28) return '超重';
        return '肥胖';
    }

    // 获取BMI状态样式类
    getBMIStatusClass(bmi) {
        if (bmi < 18.5) return 'warning';
        if (bmi < 24) return 'normal';
        if (bmi < 28) return 'warning';
        return 'danger';
    }

    // 更新健康状态
    updateHealthStatus() {
        const abnormalCount = this.currentUser.diagnosisResults ? this.currentUser.diagnosisResults.length : 0;
        
        // 更新健康状态文本
        const statusValue = document.querySelector('.indicator-item:nth-child(2) .indicator-value');
        const statusStatus = document.querySelector('.indicator-item:nth-child(2) .indicator-status');
        
        if (statusValue && statusStatus) {
            if (abnormalCount === 0) {
                statusValue.textContent = '健康正常';
                statusStatus.textContent = '无异常';
                statusStatus.className = 'indicator-status normal';
            } else if (abnormalCount <= 2) {
                statusValue.textContent = '需要关注';
                statusStatus.textContent = `${abnormalCount}项异常`;
                statusStatus.className = 'indicator-status warning';
            } else {
                statusValue.textContent = '重点关注';
                statusStatus.textContent = `${abnormalCount}项异常`;
                statusStatus.className = 'indicator-status danger';
            }
        }
    }

    // 更新上次体检信息
    updateLastCheckup() {
        if (!this.currentUser.orderInfo || !this.currentUser.orderInfo.examDate) return;

        const examDate = this.currentUser.orderInfo.examDate;
        const checkupValue = document.querySelector('.indicator-item:nth-child(3) .indicator-value');
        const checkupStatus = document.querySelector('.indicator-item:nth-child(3) .indicator-status');
        
        if (checkupValue && checkupStatus) {
            checkupValue.textContent = examDate;
            
            // 计算时间差
            const today = new Date();
            const examDateObj = new Date(examDate);
            const diffTime = Math.abs(today - examDateObj);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays <= 30) {
                checkupStatus.textContent = `${diffDays}天前`;
            } else if (diffDays <= 365) {
                const diffMonths = Math.floor(diffDays / 30);
                checkupStatus.textContent = `${diffMonths}个月前`;
            } else {
                const diffYears = Math.floor(diffDays / 365);
                checkupStatus.textContent = `${diffYears}年前`;
            }
        }
    }
}

// 电话拨打功能
function callPhone() {
    const phone = basicInfoPage?.currentUser?.phone || '13812345678';
    const fullPhone = phone.replace(/\*/g, ''); // 移除脱敏字符
    
    if (confirm(`是否拨打电话 ${phone}？`)) {
        window.location.href = `tel:${fullPhone}`;
    }
}

// 联系医生
function contactDoctor() {
    const doctorPhone = '0713-8888999'; // 医生电话
    
    if (confirm('是否拨打健康管理师电话？')) {
        window.location.href = `tel:${doctorPhone}`;
    }
}

// 与医生聊天
function chatWithDoctor() {
    // 显示提示信息
    if (window.mobileApp) {
        window.mobileApp.showToast('在线咨询服务暂时不可用', 'info');
    } else {
        alert('在线咨询服务暂时不可用');
    }
}

// 拨打家庭成员电话
function callFamily(phone) {
    if (confirm(`是否拨打电话 ${phone}？`)) {
        window.location.href = `tel:${phone}`;
    }
}

// 紧急联系
function emergencyCall() {
    const hospitalPhone = '0713-8888888'; // 黄冈中医院电话
    
    if (confirm('是否拨打黄冈中医院紧急联系电话？')) {
        window.location.href = `tel:${hospitalPhone}`;
    }
}

// 全局变量
let basicInfoPage;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    basicInfoPage = new BasicInfoPage();
});

// 导出供其他模块使用
window.basicInfoPage = basicInfoPage;
