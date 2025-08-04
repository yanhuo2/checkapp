// 体检记录数据模块
const medicalExamData = {
    // 体检记录数据
    medicalExams: [
        {
            customerId: 1646,
            examId: 'E20240815001',
            packageName: '女性专项体检套餐',
            hospital: '黄冈市中医院',
            orderNo: 'ORDER20240115001',
            examDate: '2024-01-15',
            reportUrl: 'https://example.com/reports/20240115001.pdf',
            status: '已完成',
            // 阳性指标详情
            positiveIndicators: [
                {
                    name: '血脂异常',
                    value: '总胆固醇 5.8 mmol/L',
                    reference: '正常范围: 3.1-5.2 mmol/L',
                    status: '异常',
                    note: '总胆固醇偏高，存在心血管疾病风险',
                    interpretation: '总胆固醇是评估心血管疾病风险的重要指标。当总胆固醇水平超过5.2mmol/L时，被认为是高胆固醇血症，会增加动脉粥样硬化和冠心病的风险。',
                    dietAdvice: '减少饱和脂肪和胆固醇摄入，多食用富含纤维的食物如燕麦、豆类、蔬菜和水果。避免油炸食品和高脂肪肉类。',
                    exerciseAdvice: '建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳或骑自行车。运动可以提高HDL胆固醇，改善血脂代谢。',
                    treatmentAdvice: '建议3个月后复查血脂，如生活方式干预后仍异常，可考虑他汀类药物治疗。定期监测肝功能。'
                },
                {
                    name: '肝功能异常',
                    value: 'ALT 52 U/L',
                    reference: '正常范围: 7-40 U/L',
                    status: '异常',
                    note: '丙氨酸氨基转移酶轻度升高',
                    interpretation: 'ALT是肝细胞损伤的敏感指标。轻度升高可能与脂肪肝、药物、饮酒或其他肝脏疾病有关。',
                    dietAdvice: '避免高脂、高糖食物，减少酒精摄入，多食用新鲜蔬菜水果，保持营养均衡。',
                    exerciseAdvice: '适量运动有助于改善脂肪肝，建议每周3-4次中等强度运动，每次30-45分钟。',
                    treatmentAdvice: '建议1个月后复查肝功能，排除药物性肝损伤，必要时进行肝脏超声检查。'
                }
            ],
            // 体格测量
            physicalMeasurements: {
                height: { value: 175, unit: 'cm', status: '正常' },
                weight: { value: 70, unit: 'kg', status: '正常' },
                bmi: { value: 22.9, unit: 'kg/m²', status: '正常', reference: '18.5-23.9' },
                bloodPressure: { 
                    systolic: 145, 
                    diastolic: 92, 
                    unit: 'mmHg', 
                    status: '异常', 
                    reference: '<140/90',
                    note: '血压偏高'
                },
                waistCircumference: { value: 85, unit: 'cm', status: '正常', reference: '<90' },
                hipCircumference: { value: 95, unit: 'cm', status: '正常' },
                chestCircumference: { value: 98, unit: 'cm', status: '正常' }
            },
            // 检查项目详情
            examItems: [
                {
                    category: '血常规',
                    items: [
                        { name: '白细胞计数', value: 6.8, unit: '×10⁹/L', reference: '3.5-9.5', status: '正常' },
                        { name: '红细胞计数', value: 4.5, unit: '×10¹²/L', reference: '4.3-5.8', status: '正常' },
                        { name: '血红蛋白', value: 145, unit: 'g/L', reference: '130-175', status: '正常' },
                        { name: '血小板计数', value: 280, unit: '×10⁹/L', reference: '125-350', status: '正常' }
                    ]
                },
                {
                    category: '肝功能',
                    items: [
                        { name: 'ALT', value: 52, unit: 'U/L', reference: '7-40', status: '异常' },
                        { name: 'AST', value: 38, unit: 'U/L', reference: '13-35', status: '正常' },
                        { name: '总胆红素', value: 18, unit: 'μmol/L', reference: '5-21', status: '正常' },
                        { name: '直接胆红素', value: 5, unit: 'μmol/L', reference: '0-6.8', status: '正常' }
                    ]
                },
                {
                    category: '血脂检查',
                    items: [
                        { name: '总胆固醇', value: 5.8, unit: 'mmol/L', reference: '3.1-5.2', status: '异常' },
                        { name: '甘油三酯', value: 2.1, unit: 'mmol/L', reference: '0.56-1.70', status: '异常' },
                        { name: 'HDL胆固醇', value: 1.2, unit: 'mmol/L', reference: '>1.04', status: '正常' },
                        { name: 'LDL胆固醇', value: 3.8, unit: 'mmol/L', reference: '<3.37', status: '异常' }
                    ]
                },
                {
                    category: '外科检查',
                    items: [
                        { name: '甲状腺', result: '未触及肿大', status: '正常' },
                        { name: '四肢', result: '四肢活动正常，无畸形', status: '正常' },
                        { name: '淋巴结', result: '浅表淋巴结未触及肿大', status: '正常' },
                        { name: '腹部', result: '腹软，无压痛，肝脾未触及', status: '正常' },
                        { name: '胸部', result: '胸廓对称，呼吸音清晰', status: '正常' }
                    ]
                }
            ]
        },
        {
            customerId: 2,
            examId: 'E20240120001',
            packageName: '女性专项体检套餐',
            hospital: '北京妇产医院',
            orderNo: 'ORDER20240120001',
            examDate: '2024-01-20',
            reportUrl: 'https://example.com/reports/20240120001.pdf',
            status: '已完成',
            // 阳性指标详情
            positiveIndicators: [
                {
                    name: '宫颈糜烂',
                    value: 'II度糜烂',
                    reference: '正常宫颈光滑',
                    status: '异常',
                    note: '中度宫颈糜烂，需要进一步治疗',
                    interpretation: '宫颈糜烂是宫颈柱状上皮外移的表现，II度糜烂占宫颈面积的1/3-2/3，虽然多数为生理性改变，但需要排除病理性病变。',
                    dietAdvice: '增加维生素C和E的摄入，多食用新鲜蔬菜水果，避免辛辣刺激性食物。',
                    exerciseAdvice: '避免剧烈运动，可进行适度的有氧运动如散步、瑜伽等，注意个人卫生。',
                    treatmentAdvice: '建议进行HPV和TCT检查排除恶性病变，必要时可考虑物理治疗如激光或冷冻治疗。'
                },
                {
                    name: '乳腺增生',
                    value: '双侧乳腺增生',
                    reference: '乳腺组织正常',
                    status: '异常',
                    note: '双侧乳腺小叶增生，多发囊性结节',
                    interpretation: '乳腺增生是女性最常见的乳房疾病，与内分泌失调有关，大多数为良性病变，但需要定期监测。',
                    dietAdvice: '减少咖啡因摄入，避免高脂肪食物，增加豆制品和富含纤维的食物摄入。',
                    exerciseAdvice: '规律运动有助于调节激素水平，建议每周进行3-4次中等强度运动。',
                    treatmentAdvice: '建议每6个月复查乳腺超声，注意乳房自检，如有肿块增大或质地改变及时就诊。'
                }
            ],
            // 体格测量
            physicalMeasurements: {
                height: { value: 162, unit: 'cm', status: '正常' },
                weight: { value: 55, unit: 'kg', status: '正常' },
                bmi: { value: 20.9, unit: 'kg/m²', status: '正常', reference: '18.5-23.9' },
                bloodPressure: { 
                    systolic: 118, 
                    diastolic: 75, 
                    unit: 'mmHg', 
                    status: '正常', 
                    reference: '<140/90'
                },
                waistCircumference: { value: 68, unit: 'cm', status: '正常', reference: '<80' },
                hipCircumference: { value: 88, unit: 'cm', status: '正常' },
                chestCircumference: { value: 85, unit: 'cm', status: '正常' }
            },
            // 检查项目详情
            examItems: [
                {
                    category: '妇科检查',
                    items: [
                        { name: '外阴', result: '外阴发育正常', status: '正常' },
                        { name: '阴道', result: '阴道通畅，分泌物正常', status: '正常' },
                        { name: '宫颈', result: 'II度糜烂', status: '异常' },
                        { name: '子宫', result: '子宫大小正常，质地中等', status: '正常' },
                        { name: '附件', result: '双侧附件未触及异常', status: '正常' }
                    ]
                },
                {
                    category: '乳腺检查',
                    items: [
                        { name: '乳房形态', result: '双侧乳房对称', status: '正常' },
                        { name: '乳头', result: '乳头无凹陷，无分泌物', status: '正常' },
                        { name: '乳腺组织', result: '双侧乳腺小叶增生', status: '异常' },
                        { name: '淋巴结', result: '腋窝淋巴结未触及', status: '正常' }
                    ]
                },
                {
                    category: '血常规',
                    items: [
                        { name: '白细胞计数', value: 5.8, unit: '×10⁹/L', reference: '3.5-9.5', status: '正常' },
                        { name: '红细胞计数', value: 4.2, unit: '×10¹²/L', reference: '3.8-5.1', status: '正常' },
                        { name: '血红蛋白', value: 125, unit: 'g/L', reference: '115-150', status: '正常' },
                        { name: '血小板计数', value: 310, unit: '×10⁹/L', reference: '125-350', status: '正常' }
                    ]
                }
            ]
        },
        {
            customerId: 3,
            examId: 'E20240201001',
            packageName: '心血管专项体检套餐',
            hospital: '上海华山医院',
            orderNo: 'ORDER20240201001',
            examDate: '2024-02-01',
            reportUrl: 'https://example.com/reports/20240201001.pdf',
            status: '已完成',
            // 阳性指标详情
            positiveIndicators: [
                {
                    name: '冠状动脉狭窄',
                    value: '左前降支中度狭窄60%',
                    reference: '冠状动脉管腔正常',
                    status: '异常',
                    note: '存在冠心病，需要积极治疗',
                    interpretation: '冠状动脉狭窄是冠心病的主要表现，狭窄程度>50%被认为是有意义的狭窄，会影响心肌供血，增加心绞痛和心肌梗死风险。',
                    dietAdvice: '严格控制饮食，低盐低脂低糖饮食，增加富含ω-3脂肪酸的食物如深海鱼类。',
                    exerciseAdvice: '在医生指导下进行适量运动，避免剧烈运动，可进行散步、太极拳等低强度运动。',
                    treatmentAdvice: '需要长期服用抗血小板药物和他汀类药物，定期复查，必要时考虑介入治疗。'
                },
                {
                    name: '血糖异常',
                    value: '空腹血糖 7.2 mmol/L',
                    reference: '正常范围: 3.9-6.1 mmol/L',
                    status: '异常',
                    note: '空腹血糖升高，糖尿病前期',
                    interpretation: '空腹血糖>7.0mmol/L提示糖尿病，需要进一步检查糖化血红蛋白和餐后血糖来确诊。',
                    dietAdvice: '控制碳水化合物摄入，选择低血糖指数食物，定时定量进餐，避免高糖食品。',
                    exerciseAdvice: '规律运动有助于控制血糖，建议每周至少150分钟中等强度有氧运动。',
                    treatmentAdvice: '建议内分泌科就诊，完善相关检查，必要时启动降糖治疗，定期监测血糖。'
                }
            ],
            // 体格测量
            physicalMeasurements: {
                height: { value: 178, unit: 'cm', status: '正常' },
                weight: { value: 82, unit: 'kg', status: '正常' },
                bmi: { value: 25.9, unit: 'kg/m²', status: '异常', reference: '18.5-23.9' },
                bloodPressure: { 
                    systolic: 152, 
                    diastolic: 95, 
                    unit: 'mmHg', 
                    status: '异常', 
                    reference: '<140/90',
                    note: '高血压2级'
                },
                waistCircumference: { value: 92, unit: 'cm', status: '异常', reference: '<90' },
                hipCircumference: { value: 98, unit: 'cm', status: '正常' },
                chestCircumference: { value: 105, unit: 'cm', status: '正常' }
            },
            // 检查项目详情
            examItems: [
                {
                    category: '心电图',
                    items: [
                        { name: '心律', result: '窦性心律', status: '正常' },
                        { name: '心率', result: '78次/分', status: '正常' },
                        { name: 'ST段', result: 'V4-V6导联ST段压低', status: '异常' },
                        { name: 'T波', result: 'T波倒置', status: '异常' }
                    ]
                },
                {
                    category: '心脏超声',
                    items: [
                        { name: '左心室', result: '轻度肥厚', status: '异常' },
                        { name: '射血分数', result: '58%', status: '正常' },
                        { name: '主动脉瓣', result: '轻度反流', status: '异常' },
                        { name: '二尖瓣', result: '结构正常', status: '正常' }
                    ]
                },
                {
                    category: '血生化',
                    items: [
                        { name: '空腹血糖', value: 7.2, unit: 'mmol/L', reference: '3.9-6.1', status: '异常' },
                        { name: '总胆固醇', value: 6.1, unit: 'mmol/L', reference: '3.1-5.2', status: '异常' },
                        { name: '甘油三酯', value: 2.8, unit: 'mmol/L', reference: '0.56-1.70', status: '异常' },
                        { name: '肌酐', value: 88, unit: 'μmol/L', reference: '57-111', status: '正常' }
                    ]
                }
            ]
        },
        {
            customerId: 1,
            examId: 'E20240315001',
            packageName: '复查体检套餐',
            hospital: '北京协和医院',
            orderNo: 'ORDER20240315001',
            examDate: '2024-03-15',
            reportUrl: 'https://example.com/reports/20240315001.pdf',
            status: '已完成',
            // 阳性指标详情
            positiveIndicators: [
                {
                    name: '血压仍偏高',
                    value: '140/88 mmHg',
                    reference: '正常范围: <140/90 mmHg',
                    status: '异常',
                    note: '经过治疗后血压有所改善但仍未达标',
                    interpretation: '高血压是心血管疾病的重要危险因素，需要长期管理和治疗。',
                    dietAdvice: '继续坚持低盐饮食，每日食盐摄入<6g，增加富钾食物摄入。',
                    exerciseAdvice: '坚持规律运动，每周至少150分钟中等强度有氧运动。',
                    treatmentAdvice: '调整降压药物剂量，定期监测血压，目标血压<140/90mmHg。'
                }
            ],
            // 体格测量
            physicalMeasurements: {
                height: { value: 175, unit: 'cm', status: '正常' },
                weight: { value: 68, unit: 'kg', status: '正常' },
                bmi: { value: 22.2, unit: 'kg/m²', status: '正常', reference: '18.5-23.9' },
                bloodPressure: { 
                    systolic: 140, 
                    diastolic: 88, 
                    unit: 'mmHg', 
                    status: '异常', 
                    reference: '<140/90',
                    note: '血压边界值'
                },
                waistCircumference: { value: 83, unit: 'cm', status: '正常', reference: '<90' },
                hipCircumference: { value: 94, unit: 'cm', status: '正常' },
                chestCircumference: { value: 97, unit: 'cm', status: '正常' }
            },
            // 检查项目详情
            examItems: [
                {
                    category: '血脂检查',
                    items: [
                        { name: '总胆固醇', value: 5.1, unit: 'mmol/L', reference: '3.1-5.2', status: '正常' },
                        { name: '甘油三酯', value: 1.6, unit: 'mmol/L', reference: '0.56-1.70', status: '正常' },
                        { name: 'HDL胆固醇', value: 1.3, unit: 'mmol/L', reference: '>1.04', status: '正常' },
                        { name: 'LDL胆固醇', value: 3.2, unit: 'mmol/L', reference: '<3.37', status: '正常' }
                    ]
                },
                {
                    category: '肝功能',
                    items: [
                        { name: 'ALT', value: 35, unit: 'U/L', reference: '7-40', status: '正常' },
                        { name: 'AST', value: 32, unit: 'U/L', reference: '13-35', status: '正常' },
                        { name: '总胆红素', value: 16, unit: 'μmol/L', reference: '5-21', status: '正常' },
                        { name: '直接胆红素', value: 4, unit: 'μmol/L', reference: '0-6.8', status: '正常' }
                    ]
                }
            ]
        }
    ]
};

// 导出体检数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = medicalExamData;
} 