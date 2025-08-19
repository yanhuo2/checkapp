/**
 * 客户健康档案打印功能
 */

// 打印客户健康档案报告
function printCustomerHealthReport() {
    try {
        console.log('开始打印流程...');
        
        // 获取当前客户数据
        const urlParams = new URLSearchParams(window.location.search);
        const customerId = parseInt(urlParams.get('customerId'));
        let customer = sampleData.customers.find(c => c.id === customerId);
        
        console.log('客户ID:', customerId);
        console.log('找到客户:', customer ? customer.name : '未找到');
        
        if (!customer) {
            alert('未找到客户信息，无法打印');
            return;
        }
        
        // 检查打印区域是否存在
        const printContent = document.getElementById('print-content');
        console.log('打印区域存在:', !!printContent);
        
        if (!printContent) {
            alert('打印区域未找到，请刷新页面重试');
            return;
        }
        
        // 填充打印区域的数据
        fillPrintData(customer);
        
        // 检查是否有数据被填充
        const nameElement = document.getElementById('print-name');
        console.log('姓名填充:', nameElement ? nameElement.textContent : '未找到元素');
        
        // 触发打印
        setTimeout(() => {
            console.log('触发打印...');
            window.print();
        }, 100);
        
    } catch (error) {
        console.error('打印失败:', error);
        alert('打印功能出现错误：' + error.message);
    }
}

// 填充打印数据
function fillPrintData(customer) {
    // 安全设置元素内容的辅助函数
    function safeSetTextContent(elementId, content) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = content || '';
        } else {
            console.warn(`Element with ID '${elementId}' not found`);
        }
    }
    
    // 基本信息
    safeSetTextContent('print-name', customer.name);
    safeSetTextContent('print-gender', customer.gender);
    safeSetTextContent('print-age', customer.age ? customer.age + '岁' : '');
    safeSetTextContent('print-idcard', customer.idCard);
    safeSetTextContent('print-phone', customer.phone);
    safeSetTextContent('print-address', customer.address);
    
    // 报告信息
    const today = new Date().toLocaleDateString('zh-CN');
    safeSetTextContent('print-date', today);
    safeSetTextContent('print-doctor-name', '李医生');
    safeSetTextContent('print-report-number', generateReportNumber());
    
    // 最新体检信息
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    if (latestExam) {
        safeSetTextContent('print-exam-hospital', latestExam.hospital);
        safeSetTextContent('print-exam-date', latestExam.examDate);
        safeSetTextContent('print-exam-package', latestExam.examPackage);
        
        // 填充体检结果表格
        fillExamResultsTable(latestExam);
    } else {
        safeSetTextContent('print-exam-hospital', '暂无体检记录');
        safeSetTextContent('print-exam-date', '');
        safeSetTextContent('print-exam-package', '');
    }
    
    // 健康信息
    const medicalHistory = customer.medicalHistory || {};
    safeSetTextContent('print-surgery-history', 
        Array.isArray(medicalHistory.surgeries) ? medicalHistory.surgeries.join('、') : (medicalHistory.surgeries || '无'));
    safeSetTextContent('print-allergy-history', 
        Array.isArray(medicalHistory.allergies) ? medicalHistory.allergies.join('、') : (medicalHistory.allergies || '无'));
    safeSetTextContent('print-chronic-disease', 
        Array.isArray(medicalHistory.chronicDiseases) ? medicalHistory.chronicDiseases.join('、') : (medicalHistory.chronicDiseases || '无'));
    safeSetTextContent('print-family-history', 
        Array.isArray(medicalHistory.familyHistory) ? medicalHistory.familyHistory.join('、') : (medicalHistory.familyHistory || '无'));
    
    // 用药信息
    const medicationInfo = customer.medicationInfo || {};
    safeSetTextContent('print-medications', 
        Array.isArray(medicationInfo.longTermMedications) ? medicationInfo.longTermMedications.join('、') : (medicationInfo.longTermMedications || '无'));
    
    // 生活习惯
    const lifestyle = customer.lifestyleInfo || {};
    const lifestyleText = [
        lifestyle.exercise ? `运动：${lifestyle.exercise}` : '',
        lifestyle.diet ? `饮食：${lifestyle.diet}` : '',
        lifestyle.sleep ? `睡眠：${lifestyle.sleep}` : '',
        lifestyle.smoking ? `吸烟：${lifestyle.smoking}` : '',
        lifestyle.drinking ? `饮酒：${lifestyle.drinking}` : ''
    ].filter(item => item).join('；') || '暂无记录';
    safeSetTextContent('print-lifestyle', lifestyleText);
    
    // 填充风险评估
    fillRiskAssessment(customer);
    
    // 填充健康管理方案
    fillHealthPlan(customer);
    
    // 填充健康趋势分析
    fillTrendAnalysis(customer);
    
    // 填充健康档案总结
    fillHealthSummary(customer);
    
    // 健康建议
    fillHealthAdvice(customer);
}

// 填充体检结果表格
function fillExamResultsTable(exam) {
    const tbody = document.getElementById('print-exam-tbody');
    tbody.innerHTML = '';
    
    if (exam.abnormalResults && exam.abnormalResults.length > 0) {
        exam.abnormalResults.forEach(result => {
            const row = document.createElement('tr');
            
            // 获取异常程度的CSS类
            let severityClass = 'status-normal';
            let severityText = result.severity || '正常';
            
            switch (result.severity) {
                case '轻度异常':
                    severityClass = 'status-mild';
                    break;
                case '中度异常':
                    severityClass = 'status-moderate';
                    break;
                case '重度异常':
                    severityClass = 'status-severe';
                    break;
                default:
                    severityClass = 'status-normal';
                    severityText = '正常';
            }
            
            row.innerHTML = `
                <td class="text-center">${result.item || ''}</td>
                <td class="text-center">${result.value || ''}</td>
                <td class="text-center">${result.reference || ''}</td>
                <td class="text-center"><span class="${severityClass}">${severityText}</span></td>
                <td>${generateHealthSuggestion(result.item, result.severity) || '暂无建议'}</td>
            `;
            tbody.appendChild(row);
        });
    } else {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="5" class="text-center text-muted">本次体检未发现异常项目</td>';
        tbody.appendChild(row);
    }
}

// 生成健康建议
function generateHealthSuggestion(item, severity) {
    const suggestions = {
        '血压': {
            '轻度异常': '建议控制饮食，减少盐分摄入，适量运动',
            '中度异常': '建议及时就医，可能需要药物控制',
            '重度异常': '立即就医，需要专业治疗'
        },
        '血糖': {
            '轻度异常': '控制饮食，减少糖分摄入，规律运动',
            '中度异常': '建议内分泌科就诊，可能需要药物干预',
            '重度异常': '立即就医，需要专业糖尿病管理'
        },
        '血脂': {
            '轻度异常': '低脂饮食，增加有氧运动',
            '中度异常': '建议心内科就诊，考虑药物治疗',
            '重度异常': '立即就医，需要专业治疗'
        },
        '肝功能': {
            '轻度异常': '注意休息，避免饮酒，清淡饮食',
            '中度异常': '建议消化科就诊，进一步检查',
            '重度异常': '立即就医，需要专业肝科治疗'
        }
    };
    
    if (suggestions[item] && suggestions[item][severity]) {
        return suggestions[item][severity];
    }
    
    // 默认建议
    switch (severity) {
        case '轻度异常':
            return '建议注意观察，保持健康生活方式';
        case '中度异常':
            return '建议及时就医咨询专科医生';
        case '重度异常':
            return '建议立即就医，需要专业治疗';
        default:
            return '继续保持良好状态';
    }
}

// 填充健康建议
function fillHealthAdvice(customer) {
    const adviceContainer = document.getElementById('print-health-advice');
    let adviceText = '';
    
    // 基于最新体检结果生成建议
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    if (latestExam && latestExam.abnormalResults && latestExam.abnormalResults.length > 0) {
        adviceText += '根据您的体检结果，我们建议：\n\n';
        
        latestExam.abnormalResults.forEach((result, index) => {
            const suggestion = generateHealthSuggestion(result.item, result.severity);
            adviceText += `${index + 1}. ${result.item}异常：${suggestion}\n`;
        });
    } else {
        adviceText = '恭喜！您的体检结果正常。建议继续保持健康的生活方式，定期体检。';
    }
    
    // 添加通用健康建议
    adviceText += '\n\n通用健康建议：\n';
    adviceText += '• 保持规律作息，充足睡眠\n';
    adviceText += '• 均衡饮食，适量运动\n';
    adviceText += '• 定期体检，预防疾病\n';
    adviceText += '• 保持良好心态，减少压力';
    
    if (adviceContainer) {
        adviceContainer.textContent = adviceText;
    } else {
        console.warn('Element with ID "print-health-advice" not found');
    }
}

// 生成报告编号
function generateReportNumber() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return `HM${year}${month}${day}${random}`;
}
