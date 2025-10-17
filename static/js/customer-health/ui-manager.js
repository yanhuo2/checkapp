/**
 * 客户健康管理页面 - UI管理模块
 */

(function() {
    'use strict';

    // UI填充函数
    window.fillCustomerBasicInfo = function(customer) {
        if (!customer) return;

        console.log('fillCustomerBasicInfo被调用，客户数据:', customer);

        // 填充基本信息 - 兼容API数据格式和sample数据格式
        // 只在元素为空或显示"加载中"、"未知"时才更新
        const elements = {
            'customer-name': customer.name || '未知',
            'customer-gender': customer.gender || '未知',
            'customer-age': customer.age ? (customer.age.toString().includes('岁') ? customer.age : `${customer.age}岁`) : '未知',
            'customer-birthday': customer.birthday || '未知',
            'customer-idcard': customer.customerNumber || customer.idCard || '未知', // API返回customerNumber，sample数据是idCard
            'customer-phone': (customer.phone && customer.phone !== '-') ? customer.phone : '未知',
            'customer-height': customer.height ? (customer.height.toString().includes('cm') ? customer.height : `${customer.height}cm`) : '未知',
            'customer-weight': customer.weight ? (customer.weight.toString().includes('kg') ? customer.weight : `${customer.weight}kg`) : '未知',
            'customer-marital': (customer.maritalStatus && customer.maritalStatus !== '-') ? customer.maritalStatus : '未知',
            'customer-email': (customer.email && customer.email !== '-') ? customer.email : '未知',
            'customer-address': (customer.address && customer.address !== '-') ? customer.address : '未知',
            'customer-occupation': (customer.occupation && customer.occupation !== '-') ? customer.occupation : '-',
            'customer-blood-type': (customer.bloodType && customer.bloodType !== '-') ? customer.bloodType : '-',
            'customer-insurance-type': (customer.insuranceType && customer.insuranceType !== '-' && customer.insuranceType !== '未知') ? customer.insuranceType : '未知',
            'customer-emergency-contact': (customer.emergencyContact && customer.emergencyContact !== '-') ? customer.emergencyContact : '-',
            'customer-emergency-phone': (customer.emergencyPhone && customer.emergencyPhone !== '-') ? customer.emergencyPhone : '-',
            'customer-check-group': (customer.checkGroupName && customer.checkGroupName !== '-') ? customer.checkGroupName : '-'
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                const currentText = element.textContent.trim();
                // 只在当前为空、"加载中"、"未知"或明显错误的情况下才更新
                if (!currentText || 
                    currentText === '' || 
                    currentText === '加载中...' || 
                    currentText === '加载中' ||
                    (currentText === '未知' && value !== '未知') ||
                    (currentText === '-' && value !== '-')) {
                    console.log(`更新${id}: "${currentText}" -> "${value}"`);
                    element.textContent = value;
                } else {
                    console.log(`保持${id}现有值: "${currentText}"`);
                }
            }
        });

        // 填充联系客户信息
        const contactNameElement = document.getElementById('contact-customer-name');
        const contactPhoneElement = document.getElementById('contact-customer-phone');
        
        if (contactNameElement) {
            contactNameElement.textContent = customer.name || '未知客户';
        }
        if (contactPhoneElement) {
            contactPhoneElement.textContent = customer.phone || '未知号码';
        }

        // 填充客户关系信息
        if (window.CustomerRelations && customer.id) {
            // 确保全局变量currentCustomerId和currentCustomer被正确设置
            window.currentCustomerId = customer.id;
            window.currentCustomer = customer; // 存储完整的客户对象
            
            console.log('UI Manager: 设置客户ID为', customer.id);
            console.log('UI Manager: 设置客户对象为', customer);
            console.log('UI Manager: 准备刷新客户关系');
            
            // 调用后端接口获取客户关系数据
            CustomerRelations.refreshCustomerRelations();
        } else if (customer.id) {
            // 如果CustomerRelations还没加载，先显示loading状态
            console.log('UI Manager: CustomerRelations尚未加载，显示loading状态');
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
            
            // 设置全局客户ID，等待CustomerRelations加载完成后使用
            window.currentCustomerId = customer.id;
            window.currentCustomer = customer;
        }
    };

    // 填充健康信息
    window.fillHealthInfo = function(customer) {
        if (!customer || !customer.healthInfo) return;

        const healthInfo = customer.healthInfo;
        
        // 填充生活质量信息
        const lifestyleElements = {
            'exercise-info': healthInfo.exercise || '无记录',
            'diet-info': healthInfo.diet || '无记录',
            'sleep-info': healthInfo.sleep || '无记录',
            'mental-info': healthInfo.mental || '无记录',
            'smoking-info': healthInfo.smoking || '无记录',
            'drinking-info': healthInfo.drinking || '无记录'
        };

        Object.entries(lifestyleElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });

        // 填充健康列表
        fillHealthList('surgical-history', healthInfo.surgicalHistory || []);
        fillHealthList('allergy-history', healthInfo.allergyHistory || []);
        fillHealthList('chronic-diseases', healthInfo.chronicDiseases || []);
        fillHealthList('hereditary-diseases', healthInfo.hereditaryDiseases || []);
        fillHealthList('long-term-medication', healthInfo.longTermMedication || []);
        fillHealthList('vaccination-records', healthInfo.vaccinationRecords || []);
    };

    // 填充健康列表
    function fillHealthList(listId, items) {
        const listElement = document.getElementById(listId);
        if (!listElement) return;

        listElement.innerHTML = '';
        
        if (items.length === 0) {
            listElement.innerHTML = '<li style="text-align: center; color: #6b7280; font-style: italic;">暂无记录</li>';
            return;
        }

        items.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="health-item-content">
                    <div>${item.name || item}</div>
                    ${item.date ? `<div class="health-item-date">${item.date}</div>` : ''}
                </div>
                <div class="health-item-actions">
                    <button class="btn-icon-only btn-xs" onclick="editHealthItem('${listId}', '${item.id || item}')" title="编辑">
                        <i class="fas fa-edit text-primary"></i>
                    </button>
                    <button class="btn-icon-only btn-xs" onclick="deleteHealthItem('${listId}', '${item.id || item}')" title="删除">
                        <i class="fas fa-trash text-danger"></i>
                    </button>
                </div>
            `;
            listElement.appendChild(li);
        });
    }

    // 填充客户关系列表
    window.fillCustomerRelations = function(relations) {
        const container = document.getElementById('customer-relations-list');
        if (!container) return;

        container.innerHTML = '';

        if (!relations || relations.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: #6b7280; font-style: italic; padding: 20px;">暂无客户关系记录</div>';
            return;
        }

        relations.forEach(relation => {
            const relationDiv = document.createElement('div');
            relationDiv.className = 'relation-item';
            relationDiv.innerHTML = `
                <div class="relation-info">
                    <div class="relation-name">${relation.name}</div>
                    <div class="relation-details">${relation.relationship} • ${relation.phone}</div>
                </div>
                <div class="relation-actions">
                    <button class="btn-icon-only btn-xs" onclick="editRelation('${relation.id}')" title="编辑">
                        <i class="fas fa-edit text-primary"></i>
                    </button>
                    <button class="btn-icon-only btn-xs" onclick="deleteRelation('${relation.id}')" title="删除">
                        <i class="fas fa-trash text-danger"></i>
                    </button>
                </div>
            `;
            container.appendChild(relationDiv);
        });
    };

    // 填充体检记录
    window.fillExamRecords = function(examRecords) {
        const container = document.getElementById('exam-records-list');
        if (!container) return;

        container.innerHTML = '';

        if (!examRecords || examRecords.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: #6b7280; font-style: italic; padding: 20px;">暂无体检记录</div>';
            return;
        }

        examRecords.forEach(record => {
            const recordDiv = document.createElement('div');
            recordDiv.className = 'record-item exam-record-item';
            recordDiv.innerHTML = `
                <div class="record-header">
                    <h6>${record.examType}</h6>
                    <span class="record-date">${record.date}</span>
                </div>
                <div class="record-content">
                    <div class="record-summary">${record.summary}</div>
                    <div class="record-actions mt-2">
                        <button class="btn btn-sm btn-outline-primary" onclick="viewExamDetail('${record.id}')">
                            <i class="fas fa-eye me-1"></i>查看详情
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(recordDiv);
        });
    };

    // 填充问卷记录
    window.fillQuestionnaires = function(questionnaires) {
        const container = document.getElementById('questionnaires-list');
        if (!container) return;

        container.innerHTML = '';

        if (!questionnaires || questionnaires.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: #6b7280; font-style: italic; padding: 20px;">暂无问卷记录</div>';
            return;
        }

        questionnaires.forEach(questionnaire => {
            const questionnaireDiv = document.createElement('div');
            questionnaireDiv.className = 'record-item questionnaire-item';
            questionnaireDiv.innerHTML = `
                <div class="record-header">
                    <h6>${questionnaire.title}</h6>
                    <span class="record-date">${questionnaire.date}</span>
                </div>
                <div class="record-content">
                    <div class="questionnaire-status">
                        <span class="badge ${questionnaire.status === 'completed' ? 'bg-success' : 'bg-warning'}">${questionnaire.statusText}</span>
                    </div>
                    <div class="record-actions mt-2">
                        <button class="btn btn-sm btn-outline-primary" onclick="viewQuestionnaireDetail('${questionnaire.id}')">
                            <i class="fas fa-eye me-1"></i>查看结果
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(questionnaireDiv);
        });
    };

})();