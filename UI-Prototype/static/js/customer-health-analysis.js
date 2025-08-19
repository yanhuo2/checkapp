/**
 * 客户健康分析功能
 */

// 填充风险评估数据
function fillRiskAssessment(customer) {
    const riskContainer = document.getElementById('print-risk-assessment');
    
    // 分析风险因素
    const riskFactors = [];
    
    // 年龄风险
    if (customer.age > 60) {
        riskFactors.push('年龄因素：60岁以上，需要特别关注心血管健康');
    } else if (customer.age > 40) {
        riskFactors.push('年龄因素：40岁以上，建议加强预防性体检');
    }
    
    // 基于体检结果的风险评估
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    if (latestExam && latestExam.abnormalResults) {
        const severeAbnormalities = latestExam.abnormalResults.filter(r => r.severity === '重度异常');
        const moderateAbnormalities = latestExam.abnormalResults.filter(r => r.severity === '中度异常');
        
        if (severeAbnormalities.length > 0) {
            riskFactors.push(`高风险项目：${severeAbnormalities.map(r => r.item).join('、')}存在重度异常`);
        }
        
        if (moderateAbnormalities.length > 0) {
            riskFactors.push(`中等风险项目：${moderateAbnormalities.map(r => r.item).join('、')}存在中度异常`);
        }
    }
    
    // 生活方式风险
    const lifestyle = customer.lifestyleInfo || {};
    if (lifestyle.smoking === '是' || lifestyle.smoking === '经常') {
        riskFactors.push('生活方式风险：吸烟习惯增加心血管和肺部疾病风险');
    }
    if (lifestyle.drinking === '过量' || lifestyle.drinking === '经常') {
        riskFactors.push('生活方式风险：饮酒过量可能影响肝功能');
    }
    if (lifestyle.exercise === '很少' || lifestyle.exercise === '从不') {
        riskFactors.push('生活方式风险：缺乏运动增加多种慢性病风险');
    }
    
    // 家族史风险
    const medicalHistory = customer.medicalHistory || {};
    if (medicalHistory.familyHistory && Array.isArray(medicalHistory.familyHistory) && medicalHistory.familyHistory.length > 0) {
        riskFactors.push(`遗传风险：家族有${medicalHistory.familyHistory.join('、')}病史`);
    }
    
    let riskText = '';
    if (riskFactors.length > 0) {
        riskText = riskFactors.map((factor, index) => `${index + 1}. ${factor}`).join('\n');
    } else {
        riskText = '目前未发现明显健康风险因素，请继续保持良好的生活习惯。';
    }
    
    if (riskContainer) {
        riskContainer.textContent = riskText;
    } else {
        console.warn('Element with ID "print-risk-assessment" not found');
    }
}

// 分析健康分数（100分制，100分为完全健康，分数越低健康状况越差）
function analyzeHealthScores(customer) {
    let totalScore = 100;
    const scoreDetails = [];
    
    // 年龄评分（5分）
    let ageScore = 5;
    if (customer.age > 70) {
        ageScore = 2;
        scoreDetails.push('年龄因素：-3分（70岁以上）');
    } else if (customer.age > 60) {
        ageScore = 3;
        scoreDetails.push('年龄因素：-2分（60-70岁）');
    } else if (customer.age > 50) {
        ageScore = 4;
        scoreDetails.push('年龄因素：-1分（50-60岁）');
    }
    
    // 体检结果评分（40分）
    let examScore = 40;
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    if (latestExam && latestExam.abnormalResults) {
        const severeCount = latestExam.abnormalResults.filter(r => r.severity === '重度异常').length;
        const moderateCount = latestExam.abnormalResults.filter(r => r.severity === '中度异常').length;
        const mildCount = latestExam.abnormalResults.filter(r => r.severity === '轻度异常').length;
        
        examScore -= severeCount * 15 + moderateCount * 8 + mildCount * 3;
        
        if (severeCount > 0) scoreDetails.push(`重度异常：-${severeCount * 15}分`);
        if (moderateCount > 0) scoreDetails.push(`中度异常：-${moderateCount * 8}分`);
        if (mildCount > 0) scoreDetails.push(`轻度异常：-${mildCount * 3}分`);
    }
    
    // 生活方式评分（30分）
    let lifestyleScore = 30;
    const lifestyle = customer.lifestyleInfo || {};
    
    if (lifestyle.smoking === '是' || lifestyle.smoking === '经常') {
        lifestyleScore -= 10;
        scoreDetails.push('吸烟习惯：-10分');
    }
    if (lifestyle.drinking === '过量') {
        lifestyleScore -= 8;
        scoreDetails.push('过量饮酒：-8分');
    } else if (lifestyle.drinking === '经常') {
        lifestyleScore -= 4;
        scoreDetails.push('经常饮酒：-4分');
    }
    if (lifestyle.exercise === '从不') {
        lifestyleScore -= 10;
        scoreDetails.push('从不运动：-10分');
    } else if (lifestyle.exercise === '很少') {
        lifestyleScore -= 5;
        scoreDetails.push('很少运动：-5分');
    }
    if (lifestyle.sleep === '经常失眠' || lifestyle.sleep === '睡眠不足') {
        lifestyleScore -= 5;
        scoreDetails.push('睡眠问题：-5分');
    }
    
    // 慢性病历史评分（15分）
    let historyScore = 15;
    const medicalHistory = customer.medicalHistory || {};
    if (medicalHistory.chronicDiseases && Array.isArray(medicalHistory.chronicDiseases)) {
        const chronicCount = medicalHistory.chronicDiseases.length;
        if (chronicCount > 0) {
            historyScore -= Math.min(chronicCount * 5, 15);
            scoreDetails.push(`慢性病史：-${Math.min(chronicCount * 5, 15)}分`);
        }
    }
    
    // 家族病史评分（10分）
    let familyScore = 10;
    if (medicalHistory.familyHistory && Array.isArray(medicalHistory.familyHistory) && medicalHistory.familyHistory.length > 0) {
        familyScore -= 5;
        scoreDetails.push('家族病史：-5分');
    }
    
    totalScore = Math.max(ageScore + examScore + lifestyleScore + historyScore + familyScore, 0);
    
    // 健康等级评定
    let healthLevel = '';
    let healthLevelClass = '';
    if (totalScore >= 90) {
        healthLevel = '优秀';
        healthLevelClass = 'score-excellent';
    } else if (totalScore >= 80) {
        healthLevel = '良好';
        healthLevelClass = 'score-good';
    } else if (totalScore >= 70) {
        healthLevel = '一般';
        healthLevelClass = 'score-fair';
    } else if (totalScore >= 60) {
        healthLevel = '较差';
        healthLevelClass = 'score-poor';
    } else {
        healthLevel = '危险';
        healthLevelClass = 'score-critical';
    }
    
    return {
        totalScore,
        healthLevel,
        healthLevelClass,
        scoreDetails,
        ageScore,
        examScore,
        lifestyleScore,
        historyScore,
        familyScore
    };
}

// 填充健康管理方案
function fillHealthPlan(customer) {
    const planContainer = document.getElementById('print-health-plan');
    let planText = '';
    
    // 运动指导
    planText += '【运动指导】\n';
    planText += generateExercisePlan(customer) + '\n\n';
    
    // 营养膳食
    planText += '【营养膳食】\n';
    planText += generateNutritionPlan(customer) + '\n\n';
    
    // 用药指导
    planText += '【用药指导】\n';
    planText += generateMedicationPlan(customer) + '\n\n';
    
    // 复查计划
    planText += '【复查计划】\n';
    planText += generateFollowupPlan(customer);
    
    if (planContainer) {
        planContainer.textContent = planText;
    } else {
        console.warn('Element with ID "print-health-plan" not found');
    }
}

// 生成运动指导方案
function generateExercisePlan(customer) {
    const age = customer.age || 30;
    const lifestyle = customer.lifestyleInfo || {};
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    let plan = '';
    
    // 基于年龄的运动建议
    if (age < 40) {
        plan += '• 建议每周进行3-5次中等强度运动，每次30-45分钟\n';
        plan += '• 可选择跑步、游泳、球类运动等\n';
    } else if (age < 60) {
        plan += '• 建议每周进行3-4次中等强度运动，每次25-40分钟\n';
        plan += '• 推荐快走、慢跑、太极拳、瑜伽等\n';
    } else {
        plan += '• 建议每周进行3次低强度运动，每次20-30分钟\n';
        plan += '• 推荐散步、太极拳、八段锦等温和运动\n';
    }
    
    // 基于体检结果的特殊建议
    if (latestExam && latestExam.abnormalResults) {
        const hasCardiovascular = latestExam.abnormalResults.some(r => 
            r.item.includes('血压') || r.item.includes('心电图') || r.item.includes('血脂')
        );
        
        if (hasCardiovascular) {
            plan += '• 心血管异常：优先选择有氧运动，避免剧烈运动\n';
        }
        
        const hasDiabetes = latestExam.abnormalResults.some(r => r.item.includes('血糖'));
        if (hasDiabetes) {
            plan += '• 血糖异常：餐后1-2小时进行轻度运动有助于血糖控制\n';
        }
    }
    
    return plan;
}

// 生成营养膳食建议
function generateNutritionPlan(customer) {
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    let plan = '';
    
    // 基础营养建议
    plan += '• 均衡膳食，每日摄入蔬菜400-500g，水果200-350g\n';
    plan += '• 控制总热量，少油少盐少糖\n';
    plan += '• 适量摄入优质蛋白质（鱼肉、禽肉、蛋类、豆类）\n';
    
    // 基于体检结果的特殊建议
    if (latestExam && latestExam.abnormalResults) {
        const hasHypertension = latestExam.abnormalResults.some(r => r.item.includes('血压'));
        if (hasHypertension) {
            plan += '• 血压异常：每日食盐摄入量控制在6g以下\n';
        }
        
        const hasDiabetes = latestExam.abnormalResults.some(r => r.item.includes('血糖'));
        if (hasDiabetes) {
            plan += '• 血糖异常：控制碳水化合物摄入，选择低GI食物\n';
        }
        
        const hasHyperlipidemia = latestExam.abnormalResults.some(r => r.item.includes('血脂'));
        if (hasHyperlipidemia) {
            plan += '• 血脂异常：减少饱和脂肪酸摄入，增加ω-3脂肪酸\n';
        }
    }
    
    return plan;
}

// 生成用药指导
function generateMedicationPlan(customer) {
    const medicationInfo = customer.medicationInfo || {};
    let plan = '';
    
    if (medicationInfo.longTermMedications && Array.isArray(medicationInfo.longTermMedications) && medicationInfo.longTermMedications.length > 0) {
        plan += '• 请按医嘱规律服用以下药物：\n';
        medicationInfo.longTermMedications.forEach(med => {
            plan += `  - ${med}\n`;
        });
        plan += '• 如有不适，及时联系医生，不可自行停药\n';
    } else {
        plan += '• 目前无需长期用药\n';
        plan += '• 如出现不适症状，请及时就医\n';
    }
    
    plan += '• 避免自行购买和使用未经医生指导的药物\n';
    
    return plan;
}

// 生成复查计划
function generateFollowupPlan(customer) {
    const age = customer.age || 30;
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    let plan = '';
    
    // 基于年龄的常规复查建议
    if (age < 40) {
        plan += '• 建议每年进行一次全面体检\n';
    } else if (age < 60) {
        plan += '• 建议每年进行一次全面体检\n';
        plan += '• 每半年检查一次血压、血糖、血脂\n';
    } else {
        plan += '• 建议每半年进行一次全面体检\n';
        plan += '• 每3个月检查一次血压、血糖、血脂\n';
    }
    
    // 基于异常结果的专项复查
    if (latestExam && latestExam.abnormalResults && latestExam.abnormalResults.length > 0) {
        plan += '• 针对异常项目的专项复查：\n';
        
        latestExam.abnormalResults.forEach(result => {
            if (result.severity === '重度异常') {
                plan += `  - ${result.item}：建议1个月内复查\n`;
            } else if (result.severity === '中度异常') {
                plan += `  - ${result.item}：建议3个月内复查\n`;
            } else {
                plan += `  - ${result.item}：建议6个月内复查\n`;
            }
        });
    }
    
    return plan;
}

// 填充健康趋势分析
function fillTrendAnalysis(customer) {
    const trendContainer = document.getElementById('print-trend-analysis');
    let trendText = '';
    
    if (customer.medicalExaminations && customer.medicalExaminations.length > 1) {
        trendText += '【健康趋势变化】\n';
        
        const exams = customer.medicalExaminations.sort((a, b) => new Date(a.examDate) - new Date(b.examDate));
        const latestExam = exams[exams.length - 1];
        const previousExam = exams[exams.length - 2];
        
        // 比较异常项目数量变化
        const latestAbnormalCount = latestExam.abnormalResults ? latestExam.abnormalResults.length : 0;
        const previousAbnormalCount = previousExam.abnormalResults ? previousExam.abnormalResults.length : 0;
        
        if (latestAbnormalCount < previousAbnormalCount) {
            trendText += '✓ 异常项目数量减少，健康状况有所改善\n';
        } else if (latestAbnormalCount > previousAbnormalCount) {
            trendText += '⚠ 异常项目数量增加，需要加强健康管理\n';
        } else {
            trendText += '→ 异常项目数量保持稳定\n';
        }
        
        // 具体项目对比
        if (latestExam.abnormalResults && previousExam.abnormalResults) {
            const currentItems = latestExam.abnormalResults.map(r => r.item);
            const previousItems = previousExam.abnormalResults.map(r => r.item);
            
            const newAbnormal = currentItems.filter(item => !previousItems.includes(item));
            const resolved = previousItems.filter(item => !currentItems.includes(item));
            
            if (newAbnormal.length > 0) {
                trendText += `新增异常：${newAbnormal.join('、')}\n`;
            }
            if (resolved.length > 0) {
                trendText += `已改善：${resolved.join('、')}\n`;
            }
        }
    } else {
        trendText = '首次体检，暂无趋势数据。建议定期体检以便跟踪健康变化。';
    }
    
    if (trendContainer) {
        trendContainer.textContent = trendText;
    } else {
        console.warn('Element with ID "print-trend-analysis" not found');
    }
}

// 填充健康档案总结
function fillHealthSummary(customer) {
    const summaryContainer = document.getElementById('print-health-summary');
    
    // 计算健康分数
    const healthScore = analyzeHealthScores(customer);
    
    let summaryText = `【健康评估总结】\n\n`;
    summaryText += `整体健康得分：${healthScore.totalScore}分 (${healthScore.healthLevel})\n\n`;
    
    // 主要健康问题
    const latestExam = customer.medicalExaminations && customer.medicalExaminations.length > 0 
        ? customer.medicalExaminations[customer.medicalExaminations.length - 1] 
        : null;
    
    if (latestExam && latestExam.abnormalResults && latestExam.abnormalResults.length > 0) {
        summaryText += '主要健康问题：\n';
        const severeIssues = latestExam.abnormalResults.filter(r => r.severity === '重度异常');
        const moderateIssues = latestExam.abnormalResults.filter(r => r.severity === '中度异常');
        
        if (severeIssues.length > 0) {
            summaryText += `• 重点关注：${severeIssues.map(r => r.item).join('、')}\n`;
        }
        if (moderateIssues.length > 0) {
            summaryText += `• 需要注意：${moderateIssues.map(r => r.item).join('、')}\n`;
        }
    } else {
        summaryText += '主要健康问题：暂无明显异常\n';
    }
    
    summaryText += '\n健康管理重点：\n';
    
    // 基于评分生成重点建议
    if (healthScore.lifestyleScore < 20) {
        summaryText += '• 优先改善生活方式（运动、饮食、作息）\n';
    }
    if (healthScore.examScore < 25) {
        summaryText += '• 积极治疗和管理现有健康问题\n';
    }
    if (customer.age > 50) {
        summaryText += '• 加强预防性体检和慢性病筛查\n';
    }
    
    summaryText += '• 定期随访，监测健康指标变化\n';
    summaryText += '• 建立健康生活方式，预防疾病发生';
    
    if (summaryContainer) {
        summaryContainer.textContent = summaryText;
    } else {
        console.warn('Element with ID "print-health-summary" not found');
    }
}
