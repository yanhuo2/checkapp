// 健康信息页面脚本

class HealthInfoPage {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadUserData();
        this.updateDisplay();
        this.addStylesForHealthInfo();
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
                    age: 45,
                    medicalHistory: {
                        surgicalHistory: ['无手术史'],
                        allergyHistory: ['无已知过敏'],
                        chronicDiseases: ['血脂异常', '乳腺增生'],
                        hereditaryDiseases: ['母亲有高血压病史', '父亲有糖尿病史']
                    },
                    medicationInfo: {
                        longTermMedication: [
                            '阿托伐他汀钙片 20mg 每晚一次',
                            '维生素E软胶囊 100mg 每日一次'
                        ],
                        vaccinationRecords: [
                            '新冠疫苗 - 2024-01-15',
                            '流感疫苗 - 2023-10-20'
                        ]
                    },
                    lifestyleInfo: {
                        exercise: '偶尔散步，运动量不足',
                        diet: '饮食偏咸偏油，喜食肉类',
                        sleep: '每日7-8小时，睡眠质量良好',
                        mentalState: '工作压力较大，对健康有担忧',
                        smoking: '无吸烟史',
                        drinking: '偶尔少量饮酒，主要是社交需要'
                    }
                };
            }
        } catch (error) {
            console.error('加载用户数据失败:', error);
        }
    }

    // 更新页面显示
    updateDisplay() {
        if (!this.currentUser) return;

        this.updateMedicalHistory();
        this.updateMedicationInfo();
        this.updateLifestyleInfo();
    }

    // 更新既往病史信息
    updateMedicalHistory() {
        const history = this.currentUser.medicalHistory || {};
        
        // 手术史
        this.updateHistoryItem('surgicalHistory', history.surgicalHistory, '暂无手术史记录');
        
        // 过敏史
        this.updateHistoryItem('allergyHistory', history.allergyHistory, '暂无已知过敏史');
        
        // 慢性病史
        this.updateHistoryItem('chronicDiseases', history.chronicDiseases, '暂无慢性疾病');
        
        // 家族病史
        this.updateHistoryItem('hereditaryDiseases', history.hereditaryDiseases, '暂无家族病史');
    }

    // 更新病史项目
    updateHistoryItem(elementId, data, defaultText) {
        const element = document.querySelector(`#${elementId} .history-content`);
        if (!element) return;

        if (data && data.length > 0) {
            const content = Array.isArray(data) ? data.join('、') : data;
            element.textContent = content;
        } else {
            element.textContent = defaultText;
            element.style.color = '#9CA3AF';
            element.style.fontStyle = 'italic';
        }
    }

    // 更新用药信息
    updateMedicationInfo() {
        const medication = this.currentUser.medicationInfo || {};
        
        // 长期用药
        this.updateMedications(medication.longTermMedication);
        
        // 疫苗接种
        this.updateVaccinations(medication.vaccinationRecords);
    }

    // 更新用药列表
    updateMedications(medications) {
        const container = document.querySelector('#longTermMedication .history-content');
        if (!container) return;

        if (medications && medications.length > 0) {
            const medicationList = medications.map(med => {
                const parts = med.split(' ');
                const name = parts[0];
                const dosage = parts.slice(1).join(' ');
                
                return `
                    <div class="medication-item">
                        <div class="med-name">${name}</div>
                        <div class="med-dosage">${dosage}</div>
                    </div>
                `;
            }).join('');
            
            container.innerHTML = `<div class="medication-list">${medicationList}</div>`;
        } else {
            container.innerHTML = '<span style="color: #9CA3AF; font-style: italic;">暂无长期用药</span>';
        }
    }

    // 更新疫苗接种记录
    updateVaccinations(vaccinations) {
        const container = document.querySelector('#vaccinationRecords .history-content');
        if (!container) return;

        if (vaccinations && vaccinations.length > 0) {
            const vaccineList = vaccinations.map(vaccine => {
                const parts = vaccine.split(' - ');
                const name = parts[0];
                const date = parts[1] || '';
                
                return `
                    <div class="vaccine-item">
                        <span class="vaccine-name">${name}</span>
                        <span class="vaccine-date">${date}</span>
                    </div>
                `;
            }).join('');
            
            container.innerHTML = `<div class="vaccine-list">${vaccineList}</div>`;
        } else {
            container.innerHTML = '<span style="color: #9CA3AF; font-style: italic;">暂无疫苗接种记录</span>';
        }
    }

    // 更新生活方式信息
    updateLifestyleInfo() {
        const lifestyle = this.currentUser.lifestyleInfo || {};
        
        const lifestyleItems = document.querySelectorAll('.lifestyle-item');
        
        lifestyleItems.forEach((item, index) => {
            const content = item.querySelector('.lifestyle-content');
            if (!content) return;
            
            switch (index) {
                case 0: // 运动情况
                    this.updateLifestyleItem(content, lifestyle.exercise, '运动情况良好');
                    break;
                case 1: // 饮食习惯
                    this.updateLifestyleItem(content, lifestyle.diet, '饮食习惯健康');
                    break;
                case 2: // 睡眠情况
                    this.updateLifestyleItem(content, lifestyle.sleep, '睡眠质量良好');
                    break;
                case 3: // 心理状态
                    this.updateLifestyleItem(content, lifestyle.mentalState, '心理状态良好');
                    break;
                case 4: // 吸烟情况
                    this.updateLifestyleItem(content, lifestyle.smoking, '无吸烟史');
                    break;
                case 5: // 饮酒情况
                    this.updateLifestyleItem(content, lifestyle.drinking, '不饮酒');
                    break;
            }
        });
    }

    // 更新生活方式项目
    updateLifestyleItem(element, data, defaultText) {
        if (data) {
            element.textContent = data;
        } else {
            element.textContent = defaultText;
            element.style.color = '#9CA3AF';
        }
    }

    // 添加健康信息页面特定样式
    addStylesForHealthInfo() {
        const style = document.createElement('style');
        style.textContent = `
            /* 用药信息样式 */
            .medication-list {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            
            .medication-item {
                background: var(--gray-50);
                padding: 12px;
                border-radius: var(--radius-md);
                border: 1px solid var(--gray-200);
            }
            
            .med-name {
                font-size: 14px;
                font-weight: 600;
                color: var(--primary-color);
                margin-bottom: 4px;
            }
            
            .med-dosage {
                font-size: 12px;
                color: var(--gray-600);
                margin-bottom: 2px;
            }
            
            .med-purpose {
                font-size: 11px;
                color: var(--gray-500);
                background: rgba(79, 70, 229, 0.1);
                padding: 2px 8px;
                border-radius: 12px;
                display: inline-block;
            }
            
            /* 疫苗记录样式 */
            .vaccine-list {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            
            .vaccine-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 12px;
                background: var(--gray-50);
                border-radius: var(--radius-md);
                border: 1px solid var(--gray-200);
            }
            
            .vaccine-name {
                font-size: 13px;
                font-weight: 500;
                color: var(--gray-900);
            }
            
            .vaccine-date {
                font-size: 12px;
                color: var(--gray-500);
            }
            
            /* 病史项目样式增强 */
            .history-item .history-title {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
            }
            
            .history-item .history-title i {
                color: var(--primary-color);
                font-size: 16px;
            }
            
            /* 风险评估样式 */
            .risk-assessment {
                display: flex;
                flex-direction: column;
                gap: 16px;
            }
            
            .risk-item {
                padding: 16px;
                background: var(--gray-50);
                border-radius: var(--radius-lg);
                border: 1px solid var(--gray-200);
            }
            
            .risk-header {
                display: flex;
                align-items: center;
                gap: 16px;
                margin-bottom: 12px;
            }
            
            .risk-icon {
                width: 40px;
                height: 40px;
                border-radius: var(--radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 16px;
            }
            
            .risk-icon.cardiovascular {
                background: linear-gradient(135deg, var(--danger-color) 0%, #F87171 100%);
            }
            
            .risk-icon.diabetes {
                background: linear-gradient(135deg, var(--info-color) 0%, #22D3EE 100%);
            }
            
            .risk-icon.cancer {
                background: linear-gradient(135deg, #EC4899 0%, #F472B6 100%);
            }
            
            .risk-info {
                flex: 1;
            }
            
            .risk-title {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 4px;
            }
            
            .risk-level {
                font-size: 12px;
                font-weight: 500;
                padding: 2px 8px;
                border-radius: 12px;
                display: inline-block;
            }
            
            .risk-level.low {
                background: rgba(16, 185, 129, 0.1);
                color: var(--secondary-color);
            }
            
            .risk-level.medium {
                background: rgba(245, 158, 11, 0.1);
                color: var(--warning-color);
            }
            
            .risk-level.high {
                background: rgba(239, 68, 68, 0.1);
                color: var(--danger-color);
            }
            
            .risk-score {
                font-size: 18px;
                font-weight: 700;
                color: var(--primary-color);
            }
            
            .risk-description {
                font-size: 12px;
                color: var(--gray-600);
                line-height: 1.5;
            }
            
            /* 健康建议样式 */
            .suggestions-list {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            
            .suggestion-item {
                display: flex;
                gap: 12px;
                padding: 14px;
                border-radius: var(--radius-lg);
                border-left: 4px solid;
            }
            
            .suggestion-item.high {
                background: rgba(239, 68, 68, 0.05);
                border-left-color: var(--danger-color);
            }
            
            .suggestion-item.medium {
                background: rgba(245, 158, 11, 0.05);
                border-left-color: var(--warning-color);
            }
            
            .suggestion-item.low {
                background: rgba(79, 70, 229, 0.05);
                border-left-color: var(--primary-color);
            }
            
            .suggestion-icon {
                width: 32px;
                height: 32px;
                border-radius: var(--radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--white);
                font-size: 14px;
                flex-shrink: 0;
            }
            
            .suggestion-item.high .suggestion-icon {
                background: var(--danger-color);
            }
            
            .suggestion-item.medium .suggestion-icon {
                background: var(--warning-color);
            }
            
            .suggestion-item.low .suggestion-icon {
                background: var(--primary-color);
            }
            
            .suggestion-content {
                flex: 1;
            }
            
            .suggestion-title {
                font-size: 14px;
                font-weight: 600;
                color: var(--gray-900);
                margin-bottom: 4px;
            }
            
            .suggestion-text {
                font-size: 12px;
                color: var(--gray-600);
                line-height: 1.5;
            }
        `;
        document.head.appendChild(style);
    }
}

// 全局变量
let healthInfoPage;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    healthInfoPage = new HealthInfoPage();
});

// 导出供其他模块使用
window.healthInfoPage = healthInfoPage;
