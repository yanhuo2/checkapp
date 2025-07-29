// 健康问卷数据模块
const questionnaireData = {
    // 详细问卷数据
    healthQuestionnaires: [
        // 高血压风险评估问卷
        {
            customerId: 1,
            questionnaireId: 'Q20240201001',
            title: '高血压风险评估问卷',
            type: '慢性病风险评估',
            submitDate: '2024-02-01',
            status: '已完成',
            score: 75,
            riskLevel: '中等风险',
            questions: [
                { 
                    id: 1,
                    question: '您最近3次测量的血压平均值是多少？', 
                    options: ['<120/80 mmHg', '120-129/<80 mmHg', '130-139/80-89 mmHg', '≥140/90 mmHg'],
                    selectedOption: '130-139/80-89 mmHg',
                    score: 20 
                },
                { 
                    id: 2,
                    question: '您是否有高血压、冠心病或脑卒中的家族史？', 
                    options: ['无家族史', '三代内有1人患病', '二代内有1人患病', '父母双方或多人患病'],
                    selectedOption: '二代内有1人患病',
                    score: 15 
                },
                { 
                    id: 3,
                    question: '您的体重指数（BMI）是多少？', 
                    options: ['<24 kg/m²', '24-27.9 kg/m²', '28-31.9 kg/m²', '≥32 kg/m²'],
                    selectedOption: '24-27.9 kg/m²',
                    score: 10 
                },
                { 
                    id: 4,
                    question: '您每日钠盐摄入量大约是多少？', 
                    options: ['<3g/日（清淡饮食）', '3-6g/日（适中）', '6-10g/日（偏咸）', '>10g/日（重口味）'],
                    selectedOption: '6-10g/日（偏咸）',
                    score: 15 
                },
                { 
                    id: 5,
                    question: '您是否经常感到工作或生活压力大？', 
                    options: ['很少有压力', '偶尔有压力', '经常有压力', '持续高压力状态'],
                    selectedOption: '经常有压力',
                    score: 10 
                },
                { 
                    id: 6,
                    question: '您每周进行中等强度运动的时间是多少？', 
                    options: ['≥150分钟', '90-149分钟', '30-89分钟', '<30分钟'],
                    selectedOption: '90-149分钟',
                    score: 5 
                }
            ]
        },
        
        // 围绝经期症状评估问卷
        {
            customerId: 2,
            questionnaireId: 'Q20240205001',
            title: '围绝经期症状评估问卷',
            type: '内分泌评估',
            submitDate: '2024-02-05',
            status: '已完成',
            score: 45,
            riskLevel: '轻度症状',
            questions: [
                { 
                    id: 1,
                    question: '月经变化情况？', 
                    options: ['规律正常', '周期延长', '周期不规律', '已停经'],
                    selectedOption: '周期不规律',
                    score: 15 
                },
                { 
                    id: 2,
                    question: '潮热症状频率？', 
                    options: ['无', '偶尔出现', '经常出现', '严重影响生活'],
                    selectedOption: '偶尔出现',
                    score: 10 
                },
                { 
                    id: 3,
                    question: '睡眠质量？', 
                    options: ['良好', '偶尔失眠', '经常失眠', '严重失眠'],
                    selectedOption: '偶尔失眠',
                    score: 10 
                },
                { 
                    id: 4,
                    question: '情绪变化？', 
                    options: ['稳定', '偶尔波动', '经常波动', '严重波动'],
                    selectedOption: '稳定',
                    score: 5 
                },
                { 
                    id: 5,
                    question: '骨关节疼痛？', 
                    options: ['无', '偶尔疼痛', '经常疼痛', '严重疼痛'],
                    selectedOption: '无',
                    score: 5 
                }
            ]
        },
        
        // 生活方式健康评估
        {
            customerId: 1,
            questionnaireId: 'Q20240210001',
            title: '生活方式健康评估',
            type: '生活方式评估',
            submitDate: '2024-02-10',
            status: '已完成',
            score: 68,
            riskLevel: '低风险',
            questions: [
                { 
                    id: 1,
                    question: '每日睡眠时间？', 
                    options: ['<6小时', '6-7小时', '7-8小时', '>8小时'],
                    selectedOption: '7-8小时',
                    score: 10 
                },
                { 
                    id: 2,
                    question: '工作压力程度？', 
                    options: ['无压力', '轻度压力', '中度压力', '重度压力'],
                    selectedOption: '中度压力',
                    score: 15 
                },
                { 
                    id: 3,
                    question: '饮酒频率？', 
                    options: ['不饮酒', '偶尔饮酒', '经常饮酒', '每日饮酒'],
                    selectedOption: '偶尔饮酒',
                    score: 8 
                },
                { 
                    id: 4,
                    question: '蔬菜水果摄入？', 
                    options: ['充足', '基本够', '不够', '很少'],
                    selectedOption: '基本够',
                    score: 12 
                },
                { 
                    id: 5,
                    question: '体重控制情况？', 
                    options: ['理想', '略超重', '超重', '肥胖'],
                    selectedOption: '理想',
                    score: 5 
                }
            ]
        },
        
        // PHQ-9抑郁症筛查问卷
        {
            customerId: 1,
            questionnaireId: 'Q20240315001',
            title: 'PHQ-9抑郁症筛查问卷',
            type: '心理健康评估',
            submitDate: '2024-03-15',
            status: '已完成',
            score: 12,
            riskLevel: '轻度抑郁',
            questions: [
                { 
                    id: 1,
                    question: '在过去的2个星期里，您有多少时间因为做事情提不起兴趣或无愉快感而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '几天',
                    score: 1 
                },
                { 
                    id: 2,
                    question: '在过去的2个星期里，您有多少时间因为情绪低落、沮丧或绝望而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '几天',
                    score: 1 
                },
                { 
                    id: 3,
                    question: '在过去的2个星期里，您有多少时间因为难以入睡、睡不安稳或睡眠过多而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '一半以上的天数',
                    score: 2 
                },
                { 
                    id: 4,
                    question: '在过去的2个星期里，您有多少时间因为疲劳或没有活力而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '一半以上的天数',
                    score: 2 
                },
                { 
                    id: 5,
                    question: '在过去的2个星期里，您有多少时间因为食欲不振或进食过多而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '几天',
                    score: 1 
                },
                { 
                    id: 6,
                    question: '在过去的2个星期里，您有多少时间因为觉得自己很糟糕或觉得自己很失败而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '几天',
                    score: 1 
                },
                { 
                    id: 7,
                    question: '在过去的2个星期里，您有多少时间因为对事物专注困难而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '一半以上的天数',
                    score: 2 
                },
                { 
                    id: 8,
                    question: '在过去的2个星期里，您有多少时间因为行动或说话速度缓慢而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '几天',
                    score: 1 
                },
                { 
                    id: 9,
                    question: '在过去的2个星期里，您有多少时间因为有不如死掉或用某种方式伤害自己的念头而烦恼？', 
                    options: ['完全没有', '几天', '一半以上的天数', '几乎每天'],
                    selectedOption: '几天',
                    score: 1 
                }
            ]
        },
        
        // 糖尿病风险评估问卷
        {
            customerId: 3,
            questionnaireId: 'Q20240220001',
            title: '糖尿病风险评估问卷',
            type: '慢性病风险评估',
            submitDate: '2024-02-20',
            status: '已完成',
            score: 65,
            riskLevel: '中等风险',
            questions: [
                { 
                    id: 1,
                    question: '您的年龄？', 
                    options: ['<40岁', '40-49岁', '50-59岁', '≥60岁'],
                    selectedOption: '50-59岁',
                    score: 20 
                },
                { 
                    id: 2,
                    question: '您的BMI指数？', 
                    options: ['<24', '24-27.9', '≥28', '不清楚'],
                    selectedOption: '24-27.9',
                    score: 15 
                },
                { 
                    id: 3,
                    question: '腰围情况？', 
                    options: ['正常', '略粗', '明显粗', '不清楚'],
                    selectedOption: '略粗',
                    score: 10 
                },
                { 
                    id: 4,
                    question: '是否有糖尿病家族史？', 
                    options: ['无', '父母一方', '父母双方', '祖父母'],
                    selectedOption: '父母一方',
                    score: 15 
                },
                { 
                    id: 5,
                    question: '是否有高血压？', 
                    options: ['无', '偶尔血压高', '已确诊高血压', '正在服药'],
                    selectedOption: '正在服药',
                    score: 5 
                }
            ]
        },
        
        // 心理压力评估问卷
        {
            customerId: 2,
            questionnaireId: 'Q20240225001',
            title: '心理压力评估问卷',
            type: '心理健康评估',
            submitDate: '2024-02-25',
            status: '已完成',
            score: 42,
            riskLevel: '中度压力',
            questions: [
                { 
                    id: 1,
                    question: '最近一个月，您经常感到紧张或焦虑吗？', 
                    options: ['从不', '很少', '有时', '经常', '总是'],
                    selectedOption: '有时',
                    score: 8 
                },
                { 
                    id: 2,
                    question: '最近一个月，您是否难以控制担心的情绪？', 
                    options: ['从不', '很少', '有时', '经常', '总是'],
                    selectedOption: '有时',
                    score: 8 
                },
                { 
                    id: 3,
                    question: '最近一个月，您是否经常感到烦躁或易怒？', 
                    options: ['从不', '很少', '有时', '经常', '总是'],
                    selectedOption: '很少',
                    score: 4 
                },
                { 
                    id: 4,
                    question: '最近一个月，您的睡眠质量如何？', 
                    options: ['很好', '较好', '一般', '较差', '很差'],
                    selectedOption: '一般',
                    score: 6 
                },
                { 
                    id: 5,
                    question: '最近一个月，您是否感到工作或生活压力过大？', 
                    options: ['从不', '很少', '有时', '经常', '总是'],
                    selectedOption: '有时',
                    score: 8 
                },
                { 
                    id: 6,
                    question: '最近一个月，您是否感到难以放松？', 
                    options: ['从不', '很少', '有时', '经常', '总是'],
                    selectedOption: '有时',
                    score: 8 
                }
            ]
        },
        
        // 营养状况评估问卷
        {
            customerId: 1,
            questionnaireId: 'Q20240301001',
            title: '营养状况评估问卷',
            type: '营养评估',
            submitDate: '2024-03-01',
            status: '已完成',
            score: 78,
            riskLevel: '营养良好',
            questions: [
                { 
                    id: 1,
                    question: '您每天吃几餐？', 
                    options: ['1餐', '2餐', '3餐', '4餐或以上'],
                    selectedOption: '3餐',
                    score: 15 
                },
                { 
                    id: 2,
                    question: '您每天食用蔬菜水果的量？', 
                    options: ['很少', '偶尔', '适量', '充足'],
                    selectedOption: '适量',
                    score: 12 
                },
                { 
                    id: 3,
                    question: '您每周食用鱼类的频率？', 
                    options: ['从不', '1次', '2-3次', '4次以上'],
                    selectedOption: '2-3次',
                    score: 15 
                },
                { 
                    id: 4,
                    question: '您经常食用油炸食品吗？', 
                    options: ['经常', '偶尔', '很少', '从不'],
                    selectedOption: '偶尔',
                    score: 12 
                },
                { 
                    id: 5,
                    question: '您每天的饮水量？', 
                    options: ['<1L', '1-1.5L', '1.5-2L', '>2L'],
                    selectedOption: '1.5-2L',
                    score: 15 
                },
                { 
                    id: 6,
                    question: '您是否有定期补充维生素？', 
                    options: ['从不', '偶尔', '经常', '每天'],
                    selectedOption: '偶尔',
                    score: 9 
                }
            ]
        },
        
        // 睡眠质量评估问卷
        {
            customerId: 3,
            questionnaireId: 'Q20240305001',
            title: '睡眠质量评估问卷',
            type: '睡眠评估',
            submitDate: '2024-03-05',
            status: '已完成',
            score: 52,
            riskLevel: '睡眠一般',
            questions: [
                { 
                    id: 1,
                    question: '您通常几点上床睡觉？', 
                    options: ['21:00前', '21:00-22:00', '22:00-23:00', '23:00后'],
                    selectedOption: '22:00-23:00',
                    score: 10 
                },
                { 
                    id: 2,
                    question: '您通常需要多长时间入睡？', 
                    options: ['<15分钟', '15-30分钟', '30-60分钟', '>60分钟'],
                    selectedOption: '15-30分钟',
                    score: 8 
                },
                { 
                    id: 3,
                    question: '您的睡眠时间？', 
                    options: ['<6小时', '6-7小时', '7-8小时', '>8小时'],
                    selectedOption: '7-8小时',
                    score: 12 
                },
                { 
                    id: 4,
                    question: '您夜间醒来的频率？', 
                    options: ['从不', '很少(1次)', '有时(2-3次)', '经常(>3次)'],
                    selectedOption: '有时(2-3次)',
                    score: 6 
                },
                { 
                    id: 5,
                    question: '早晨醒来时的感觉？', 
                    options: ['很精神', '比较精神', '一般', '疲倦'],
                    selectedOption: '一般',
                    score: 8 
                },
                { 
                    id: 6,
                    question: '白天是否感到困倦？', 
                    options: ['从不', '很少', '有时', '经常'],
                    selectedOption: '有时',
                    score: 8 
                }
            ]
        },
        
        // 骨质疏松风险评估问卷
        {
            customerId: 2,
            questionnaireId: 'Q20240310001',
            title: '骨质疏松风险评估问卷',
            type: '骨骼健康评估',
            submitDate: '2024-03-10',
            status: '已完成',
            score: 38,
            riskLevel: '低风险',
            questions: [
                { 
                    id: 1,
                    question: '您的年龄？', 
                    options: ['<40岁', '40-49岁', '50-59岁', '≥60岁'],
                    selectedOption: '40-49岁',
                    score: 5 
                },
                { 
                    id: 2,
                    question: '您是否已经绝经？', 
                    options: ['未绝经', '绝经<5年', '绝经5-10年', '绝经>10年'],
                    selectedOption: '未绝经',
                    score: 0 
                },
                { 
                    id: 3,
                    question: '您每天的钙摄入量？', 
                    options: ['充足', '基本够', '不够', '很少'],
                    selectedOption: '基本够',
                    score: 8 
                },
                { 
                    id: 4,
                    question: '您的运动频率？', 
                    options: ['每天', '3-4次/周', '1-2次/周', '很少运动'],
                    selectedOption: '3-4次/周',
                    score: 10 
                },
                { 
                    id: 5,
                    question: '您是否有骨折史？', 
                    options: ['无', '轻微骨折', '严重骨折', '多次骨折'],
                    selectedOption: '无',
                    score: 15 
                }
            ]
        }
    ]
};

// 导出问卷数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = questionnaireData;
} 