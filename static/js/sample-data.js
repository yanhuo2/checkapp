// 示例数据
const sampleData = {
    customers: [
        {
            id: 1646,
            name: '李凤姣',
            phone: '17764112051',
            gender: '女',
            age: 51,
            birthday: '1974-04-15',
            idCard: '422103197404150029',
            height: 156,
            weight: 58,
            maritalStatus: null,
            email: null,
            address: '湖北省团风县团风镇金锣港良种场二组9号',
            orderTime: '2024-01-15',
            orderType: '个检',
            organization: '',
            dataSource: '黄冈市中医院（体软）',
            diagnosisResult: ['双肾结石', '右下肺肺大泡', '甲状腺结节', '盆腔病灶', '窦性心律异常', '胆囊问题', '血压偏高', '血红蛋白偏低'],
            managementModule: ['围绝经期管理'],
            healthManager: '陈大宏',
            doctor: '姚俊',
            cooperationLevel: 4,
            // 客户关系
            familyMembers: [
                { name: '配偶姓名', relationship: '配偶', idCard: '422103197001010001', phone: '17764112052' }
            ],
            // 既往病史
            medicalHistory: {
                surgicalHistory: ['无重大手术史'],
                allergyHistory: ['无已知过敏'],
                chronicDiseases: ['高血压', '甲状腺结节'],
                hereditaryDiseases: ['无明显家族史']
            },
            // 用药信息
            medicationInfo: {
                longTermMedication: ['血压药物', '甲状腺药物'],
                vaccinationRecords: ['2023年流感疫苗']
            },
            // 生活质量
            lifestyleInfo: {
                exerciseFrequency: '每周2-3次',
                sleepQuality: '一般',
                smokingStatus: '不吸烟',
                drinkingStatus: '偶尔',
                stressLevel: '中等'
            }
        },
        {
            id: 1,
            name: '刘志强',
            phone: '13800138001',
            gender: '男',
            age: 55,
            birthday: '1969-03-15',
            idCard: '110101196903152816',
            height: 175,
            weight: 82,
            maritalStatus: '已婚',
            email: 'zhangsan@example.com',
            address: '北京市朝阳区建国路88号',
            orderTime: '2024-01-15',
            orderType: '全身体检',
            organization: '北京某科技公司',
            dataSource: '北京协和医院',
            diagnosisResult: ['高血压1级', '高胆固醇血症', '糖耐量异常', '动脉粥样硬化', '左心房扩大', '脂肪肝', '血尿酸高', '颈椎病', '甲状腺结节', 'TSH异常', 'ALT升高', '总胆红素升高'],
            managementModule: ['心脑血管健康管理', '代谢健康管理'],
            healthManager: '李医生',
            doctor: '王主任',
            cooperationLevel: 4,
            // 客户关系
            familyMembers: [
                { name: '李美丽', relationship: '配偶', idCard: '110101198205128234', phone: '13800138011' },
                { name: '刘小强', relationship: '儿子', idCard: '110101199812156789', phone: '13800138012' }
            ],
            // 既往病史
            medicalHistory: {
                surgicalHistory: ['无手术史'],
                allergyHistory: ['无已知过敏'],
                chronicDiseases: ['高血压1级', '高胆固醇血症', '糖耐量异常'],
                hereditaryDiseases: ['冠心病家族史']
            },
            // 用药信息
            medicationInfo: {
                longTermMedication: ['氨氯地平 5mg 每日一次', '阿托伐他汀 20mg 每晚一次', '阿司匹林 100mg 每日一次'],
                vaccinationRecords: ['2023年流感疫苗', '2024年新冠疫苗加强针']
            },
            // 生活质量
            lifestyleInfo: {
                exercise: '偶尔散步，运动量不足',
                diet: '饮食偏咸偏油，喜食肉类',
                sleep: '每日7-8小时，睡眠质量良好',
                mentalState: '工作压力较大，对健康有担忧',
                smoking: '吸烟史20年，正在尝试戒烟',
                drinking: '偶尔饮酒，应酬较多'
            },
            // 体检记录详情
            medicalExaminations: [
                {
                    id: 'exam001',
                    date: '2024-01-15',
                    type: '全身体检',
                    institution: '北京协和医院',
                    abnormalResults: [
                        { item: '血压', value: '158/95 mmHg', referenceRange: '<140/90', severity: 'moderate' },
                        { item: '总胆固醇', value: '6.8 mmol/L', referenceRange: '<5.2', severity: 'moderate' },
                        { item: '糖化血红蛋白', value: '6.2%', referenceRange: '<6.0%', severity: 'mild' },
                        { item: '尿酸', value: '458 μmol/L', referenceRange: '<420', severity: 'mild' },
                        { item: '肝脏B超', value: '轻度脂肪肝', referenceRange: '正常', severity: 'mild' },
                        { item: '颈动脉超声', value: '动脉粥样硬化斑块', referenceRange: '正常', severity: 'moderate' },
                        { item: '心电图', value: '左心房扩大', referenceRange: '正常', severity: 'mild' }
                    ]
                }
            ],
            
            // 健康问卷
            healthQuestionnaires: [
                {
                    id: 'q001',
                    title: '心血管风险评估问卷',
                    type: '心血管专项评估',
                    date: '2024-01-20',
                    status: '已完成',
                    totalScore: 85,
                    riskLevel: '高风险',
                    keyFindings: ['家族心脏病史', '高血压病史', '吸烟史>20年', '运动量不足', '工作压力大']
                },
                {
                    id: 'q002',
                    title: '生活方式健康评估',
                    type: '生活方式评估',
                    date: '2024-02-15',
                    status: '已完成',
                    totalScore: 68,
                    riskLevel: '低风险',
                    keyFindings: ['饮食偏咸偏油', '应酬饮酒较多', '睡眠质量尚可']
                },
                {
                    id: 'q003',
                    title: '糖尿病风险筛查',
                    type: '代谢疾病评估',
                    date: '2024-03-10',
                    status: '已完成',
                    totalScore: 72,
                    riskLevel: '中风险',
                    keyFindings: ['空腹血糖偏高', '餐后血糖异常', 'BMI超标', '腰围超标', '运动不足']
                }
            ]
        },
        {
            id: 2,
            name: '王美华',
            phone: '13800138002',
            gender: '女',
            age: 38,
            birthday: '1986-07-22',
            idCard: '110101198607222345',
            height: 162,
            weight: 55,
            maritalStatus: '已婚',
            email: 'lisi@example.com',
            address: '北京市海淀区中关村大街123号',
            orderTime: '2024-01-20',
            orderType: '妇科体检',
            organization: '某事业单位',
            dataSource: '北京协和医院',
            diagnosisResult: ['宫颈糜烂', '乳腺增生', '子宫肌瘤', '甲状腺结节', '骨密度低', 'HPV阳性'],
            managementModule: ['妇女健康管理', '更年期健康管理'],
            healthManager: '张医生',
            doctor: '赵主任',
            cooperationLevel: 5,
            familyMembers: [
                { name: '王建国', relationship: '配偶', idCard: '110101198503158765', phone: '13800138013' },
                { name: '王小红', relationship: '女儿', idCard: '110101201209123456', phone: '' }
            ],
            medicalHistory: {
                surgicalHistory: ['2020年阑尾炎手术'],
                allergyHistory: ['海鲜过敏'],
                chronicDiseases: ['甲状腺功能减退'],
                hereditaryDiseases: ['家族性乳腺癌']
            },
            medicationInfo: {
                longTermMedication: ['左甲状腺素钠片 50μg 每日一次'],
                vaccinationRecords: ['2023年HPV疫苗', '2024年流感疫苗']
            },
            lifestyleInfo: {
                exercise: '瑜伽，每周2次',
                diet: '素食为主，营养均衡',
                sleep: '每日6-7小时，偶尔失眠',
                mentalState: '情绪稳定，心态积极',
                smoking: '从不吸烟',
                drinking: '从不饮酒'
            },
            // 体检记录详情
            medicalExaminations: [
                {
                    id: 'exam002',
                    date: '2024-01-20',
                    type: '妇科专检',
                    institution: '北京协和医院',
                    abnormalResults: [
                        { item: '宫颈TCT', value: '炎症细胞+++', referenceRange: '正常', severity: 'mild' },
                        { item: 'HPV检测', value: 'HPV16阳性', referenceRange: '阴性', severity: 'severe' },
                        { item: '乳腺超声', value: '双乳增生，左乳结节', referenceRange: '正常', severity: 'moderate' },
                        { item: '子宫B超', value: '子宫肌瘤(3.2cm)', referenceRange: '正常', severity: 'moderate' },
                        { item: '甲状腺超声', value: '甲状腺结节(1.5cm)', referenceRange: '正常', severity: 'moderate' },
                        { item: '骨密度', value: 'T值-1.8', referenceRange: '>-1.0', severity: 'mild' }
                    ]
                }
            ],
            
            // 健康问卷
            healthQuestionnaires: [
                {
                    id: 'q011',
                    title: '妇科健康筛查问卷',
                    type: '妇科专项评估',
                    date: '2024-01-25',
                    status: '已完成',
                    totalScore: 82,
                    riskLevel: '低风险',
                    keyFindings: ['月经规律', '无家族妇科肿瘤史', '定期体检']
                },
                {
                    id: 'q012',
                    title: '更年期症状评估',
                    type: '内分泌评估',
                    date: '2024-02-20',
                    status: '已完成',
                    totalScore: 45,
                    riskLevel: '中风险',
                    keyFindings: ['月经周期不规律', '潮热盗汗', '情绪波动', '骨密度下降']
                }
            ]
        },
        {
            id: 3,
            name: '陈建国',
            phone: '13800138003',
            gender: '男',
            age: 52,
            birthday: '1972-11-08',
            idCard: '110101197211083456',
            height: 178,
            weight: 82,
            maritalStatus: '已婚',
            email: 'wangwu@example.com',
            address: '上海市浦东新区陆家嘴环路999号',
            orderTime: '2024-02-01',
            orderType: '心血管体检',
            organization: '某集团公司',
            dataSource: '上海华山医院',
            diagnosisResult: ['冠心病', '糖尿病前期', '高血压', '颈动脉斑块', '肺结节', '胆结石'],
            managementModule: ['心脑血管健康管理', '代谢健康管理'],
            healthManager: '李医生',
            doctor: '陈主任',
            cooperationLevel: 3,
            familyMembers: [
                { name: '赵丽华', relationship: '配偶', idCard: '110101197508234567', phone: '13800138014' }
            ],
            medicalHistory: {
                surgicalHistory: ['2019年心脏支架植入术'],
                allergyHistory: ['无已知过敏'],
                chronicDiseases: ['冠心病', '高血压', '糖尿病'],
                hereditaryDiseases: ['家族性心脏病']
            },
            medicationInfo: {
                longTermMedication: ['阿司匹林 100mg 每日一次', '氯吡格雷 75mg 每日一次', '阿托伐他汀 20mg 每晚一次'],
                vaccinationRecords: ['2023年流感疫苗', '2023年肺炎疫苗']
            },
            lifestyleInfo: {
                exercise: '快走，每日40分钟',
                diet: '低盐低脂饮食',
                sleep: '每日8小时，睡眠规律',
                mentalState: '对疾病担忧，需要心理支持',
                smoking: '吸烟20年，正在戒烟',
                drinking: '已戒酒'
            },
            // 体检记录详情
            medicalExaminations: [
                {
                    id: 'exam003',
                    date: '2024-02-01',
                    type: '心血管专检',
                    institution: '上海华山医院',
                    abnormalResults: [
                        { item: '冠脉CTA', value: '前降支70%狭窄', referenceRange: '正常', severity: 'severe' },
                        { item: '血压', value: '165/98 mmHg', referenceRange: '<140/90', severity: 'moderate' },
                        { item: '空腹血糖', value: '6.5 mmol/L', referenceRange: '<6.1', severity: 'mild' },
                        { item: '胸部CT', value: '右上肺结节(8mm)', referenceRange: '正常', severity: 'moderate' },
                        { item: '颈动脉超声', value: '双侧颈动脉斑块', referenceRange: '正常', severity: 'moderate' },
                        { item: '腹部超声', value: '胆囊结石(1.2cm)', referenceRange: '正常', severity: 'mild' }
                    ]
                }
            ],
            // 健康问卷
            healthQuestionnaires: [
                {
                    id: 'q021',
                    title: '心血管风险评估',
                    type: '心血管专项评估',
                    date: '2024-02-05',
                    status: '已完成',
                    totalScore: 92,
                    riskLevel: '高风险',
                    keyFindings: ['冠心病确诊', '支架术后', '高血压', '吸烟史', '家族心脏病史']
                },
                {
                    id: 'q022',
                    title: '糖尿病前期评估',
                    type: '代谢疾病评估',
                    date: '2024-02-10',
                    status: '已完成',
                    totalScore: 78,
                    riskLevel: '高风险',
                    keyFindings: ['空腹血糖升高', '糖化血红蛋白6.3%', '肥胖', '缺乏运动']
                }
            ]
        },
        {
            id: 4,
            name: '李晓敏',
            phone: '13800138004',
            gender: '女',
            age: 29,
            orderTime: '2024-02-10',
            orderType: '孕前检查',
            organization: '某互联网公司',
            dataSource: '广州中山医院',
            diagnosisResult: ['甲状腺功能减退', '贫血'],
            managementModule: ['妇女健康管理'],
            healthManager: '张医生',
            doctor: '李主任',
            cooperationLevel: 5
        },
        {
            id: 5,
            name: '孙国华',
            phone: '13800138005',
            gender: '男',
            age: 60,
            orderTime: '2024-02-15',
            orderType: '老年体检',
            organization: '某退休协会',
            dataSource: '深圳人民医院',
            diagnosisResult: ['前列腺增生', '骨质疏松', '白内障', 'PSA轻度升高', '肺功能异常', '颈动脉斑块', 'CEA升高'],
            managementModule: ['老年健康管理'],
            healthManager: '王医生',
            doctor: '张主任',
            cooperationLevel: 2
        },
        {
            id: 6,
            name: '周雅琳',
            phone: '13800138006',
            gender: '女',
            age: 34,
            orderTime: '2024-02-20',
            orderType: '入职体检',
            organization: '某金融公司',
            dataSource: '北京协和医院',
            diagnosisResult: ['胃炎', '颈椎病'],
            managementModule: ['骨肌健康管理'],
            healthManager: '李医生',
            doctor: '王主任',
            cooperationLevel: 4
        },
        {
            id: 7,
            name: '吴建伟',
            phone: '13800138007',
            gender: '男',
            age: 41,
            orderTime: '2024-02-25',
            orderType: '高端体检',
            organization: '某制造业集团',
            dataSource: '上海华山医院',
            diagnosisResult: ['肺结节', '血尿酸高', '脂肪肝', '胃炎', '肾结石', '乳腺结节'],
            managementModule: ['肿瘤健康管理'],
            healthManager: '王医生',
            doctor: '陈主任',
            cooperationLevel: 3
        },
        {
            id: 8,
            name: '郑思雨',
            phone: '13800138008',
            gender: '女',
            age: 26,
            orderTime: '2024-03-01',
            orderType: '常规体检',
            organization: '某教育机构',
            dataSource: '广州中山医院',
            diagnosisResult: ['HPV阳性', '卵巢囊肿'],
            managementModule: ['妇女健康管理'],
            healthManager: '张医生',
            doctor: '李主任',
            cooperationLevel: 1
        },
        {
            id: 9,
            name: '冯志军',
            phone: '13800138009',
            gender: '男',
            age: 55,
            orderTime: '2024-03-05',
            orderType: '专项体检',
            organization: '某建筑公司',
            dataSource: '深圳人民医院',
            diagnosisResult: ['肝囊肿', '胆结石', '高血脂'],
            managementModule: ['代谢健康管理'],
            healthManager: '王医生',
            doctor: '张主任',
            cooperationLevel: 2
        },
        {
            id: 10,
            name: '陈丽娜',
            phone: '13800138010',
            gender: '女',
            age: 47,
            orderTime: '2024-03-10',
            orderType: '妇科专检',
            organization: '某医药公司',
            dataSource: '北京协和医院',
            diagnosisResult: ['子宫内膜厚', '乳腺结节', '骨密度低'],
            managementModule: ['妇女健康管理'],
            healthManager: '张医生',
            doctor: '王主任',
            cooperationLevel: 4
        },
        {
            id: 11,
            name: '刘明',
            phone: '13800138011',
            gender: '男',
            age: 35,
            orderTime: '2024-03-12',
            orderType: '常规体检',
            organization: '某互联网公司',
            dataSource: '北京协和医院',
            diagnosisResult: ['血糖异常', '肾结石'],
            managementModule: ['代谢健康管理'],
            healthManager: '李医生',
            doctor: '王主任',
            cooperationLevel: 3
        },
        {
            id: 12,
            name: '张薇',
            phone: '13800138012',
            gender: '女',
            age: 42,
            orderTime: '2024-03-14',
            orderType: '妇科体检',
            organization: '某教育机构',
            dataSource: '上海华山医院',
            diagnosisResult: ['乳腺纤维瘤', '宫颈炎'],
            managementModule: ['妇女健康管理'],
            healthManager: '张医生',
            doctor: '陈主任',
            cooperationLevel: 5
        },
        {
            id: 13,
            name: '刘建军',
            phone: '13800138030',
            gender: '男',
            age: 76,
            birthday: '1948-03-15',
            idCard: '110101194803152816',
            height: 170,
            weight: 68,
            maritalStatus: '已婚',
            email: 'liujianjun@example.com',
            address: '北京市朝阳区建国路88号',
            orderTime: '2024-01-10',
            orderType: '老年体检',
            organization: '退休人员',
            dataSource: '北京协和医院',
            diagnosisResult: ['高血压2级', '冠心病', '前列腺增生', '骨质疏松'],
            managementModule: ['老年健康管理'],
            healthManager: '李医生',
            doctor: '王主任',
            cooperationLevel: 3,
            // 客户关系
            familyMembers: [
                { name: '刘王氏', relationship: '配偶', idCard: '110101195205108234', phone: '13800138031' },
                { name: '刘志强', relationship: '儿子', idCard: '110101196903152816', phone: '13800138001' }
            ],
            // 既往病史
            medicalHistory: {
                surgicalHistory: ['2015年前列腺手术', '2018年白内障手术'],
                allergyHistory: ['青霉素过敏'],
                chronicDiseases: ['高血压2级', '冠心病', '前列腺增生', '骨质疏松'],
                hereditaryDiseases: ['家族性高血压', '冠心病家族史']
            },
            // 用药信息
            medicationInfo: {
                longTermMedication: ['氨氯地平 10mg 每日一次', '美托洛尔 50mg 每日两次', '阿司匹林 100mg 每日一次', '阿托伐他汀 20mg 每晚一次'],
                vaccinationRecords: ['2023年流感疫苗', '2023年肺炎疫苗', '2024年新冠疫苗加强针']
            },
            // 生活质量
            lifestyleInfo: {
                exercise: '每日散步1小时，太极拳',
                diet: '清淡饮食，少盐少油',
                sleep: '每日9小时，睡眠质量尚可',
                mentalState: '退休生活较充实，心态平和',
                smoking: '已戒烟10年',
                drinking: '偶尔少量饮酒'
            },
            // 健康问卷
            healthQuestionnaires: [
                {
                    id: 'q021',
                    title: '老年综合健康评估',
                    type: '老年专项评估',
                    date: '2024-01-15',
                    status: '已完成',
                    totalScore: 78,
                    riskLevel: '中风险'
                },
                {
                    id: 'q022',
                    title: '心血管风险评估',
                    type: '心血管专项评估',
                    date: '2024-02-10',
                    status: '已完成',
                    totalScore: 88,
                    riskLevel: '高风险'
                }
            ]
        }
    ],
    
    followUpTasks: [
        // 今天的任务
        {
            id: 1,
            customerId: 1,
            customerName: '刘志强',
            customerPhone: '13800138001',
            taskType: '重大阳性检后随访',
            taskDate: formatDate(new Date()),
            status: 'pending',
            priority: 'high',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            customerId: 2,
            customerName: '王美华',
            customerPhone: '13800138002',
            taskType: '重大阳性复查提醒',
            taskDate: formatDate(new Date()),
            status: 'completed',
            priority: 'normal',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 3,
            customerId: 3,
            customerName: '陈建国',
            customerPhone: '13800138003',
            taskType: '体检预约确认',
            taskDate: formatDate(new Date()),
            status: 'pending',
            priority: 'high',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 4,
            customerId: 4,
            customerName: '李晓敏',
            customerPhone: '13800138004',
            taskType: '年度复查提醒',
            taskDate: formatDate(new Date()),
            status: 'failed',
            priority: 'normal',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 5,
            customerId: 5,
            customerName: '孙国华',
            customerPhone: '13800138005',
            taskType: '重大阳性检后随访',
            taskDate: formatDate(new Date()),
            status: 'pending',
            priority: 'high',
            assignedTo: '王医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 6,
            customerId: 6,
            customerName: '周雅琳',
            customerPhone: '13800138006',
            taskType: '体检预约确认',
            taskDate: formatDate(new Date()),
            status: 'completed',
            priority: 'low',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 7,
            customerId: 7,
            customerName: '吴建伟',
            customerPhone: '13800138007',
            taskType: '重大阳性复查提醒',
            taskDate: formatDate(new Date()),
            status: 'pending',
            priority: 'normal',
            assignedTo: '王医生',
            createdAt: new Date().toISOString()
        },
        
        // 明天的任务
        {
            id: 8,
            customerId: 8,
            customerName: '郑思雨',
            customerPhone: '13800138008',
            taskType: '年度复查提醒',
            taskDate: formatDate(addDays(new Date(), 1)),
            status: 'pending',
            priority: 'normal',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 9,
            customerId: 9,
            customerName: '冯志军',
            customerPhone: '13800138009',
            taskType: '重大阳性检后随访',
            taskDate: formatDate(addDays(new Date(), 1)),
            status: 'pending',
            priority: 'high',
            assignedTo: '王医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 10,
            customerId: 10,
            customerName: '陈丽娜',
            customerPhone: '13800138010',
            taskType: '体检预约确认',
            taskDate: formatDate(addDays(new Date(), 1)),
            status: 'pending',
            priority: 'normal',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        
        // 后天的任务
        {
            id: 11,
            customerId: 11,
            customerName: '刘明',
            customerPhone: '13800138011',
            taskType: '重大阳性检后随访',
            taskDate: formatDate(addDays(new Date(), 2)),
            status: 'pending',
            priority: 'normal',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 12,
            customerId: 12,
            customerName: '张薇',
            customerPhone: '13800138012',
            taskType: '重大阳性复查提醒',
            taskDate: formatDate(addDays(new Date(), 2)),
            status: 'pending',
            priority: 'high',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        
        // 昨天的任务
        {
            id: 13,
            customerId: 1,
            customerName: '刘志强',
            customerPhone: '13800138001',
            taskType: '体检预约确认',
            taskDate: formatDate(addDays(new Date(), -1)),
            status: 'completed',
            priority: 'normal',
            assignedTo: '李医生',
            createdAt: addDays(new Date(), -1).toISOString()
        },
        {
            id: 14,
            customerId: 3,
            customerName: '陈建国',
            customerPhone: '13800138003',
            taskType: '重大阳性检后随访',
            taskDate: formatDate(addDays(new Date(), -1)),
            status: 'completed',
            priority: 'high',
            assignedTo: '李医生',
            createdAt: addDays(new Date(), -1).toISOString()
        },
        
        // 一周后的任务
        {
            id: 15,
            customerId: 2,
            customerName: '王美华',
            customerPhone: '13800138002',
            taskType: '年度复查提醒',
            taskDate: formatDate(addDays(new Date(), 7)),
            status: 'pending',
            priority: 'low',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 16,
            customerId: 7,
            customerName: '吴建伟',
            customerPhone: '13800138007',
            taskType: 'VIP检后随访',
            taskDate: formatDate(new Date()),
            status: 'pending',
            priority: 'high',
            assignedTo: '王医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 17,
            customerId: 9,
            customerName: '冯志军',
            customerPhone: '13800138009',
            taskType: '重点公司检后随访',
            taskDate: formatDate(new Date()),
            status: 'completed',
            priority: 'normal',
            assignedTo: '王医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 18,
            customerId: 11,
            customerName: '刘明',
            customerPhone: '13800138011',
            taskType: '常规检后随访',
            taskDate: formatDate(new Date()),
            status: 'pending',
            priority: 'normal',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 19,
            customerId: 12,
            customerName: '张薇',
            customerPhone: '13800138012',
            taskType: '检前提醒',
            taskDate: formatDate(new Date()),
            status: 'pending',
            priority: 'low',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 20,
            customerId: 6,
            customerName: '周雅琳',
            customerPhone: '13800138006',
            taskType: '预约确认',
            taskDate: formatDate(new Date()),
            status: 'completed',
            priority: 'low',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        },
        
        // 明天的任务
        {
            id: 21,
            customerId: 8,
            customerName: '郑思雨',
            customerPhone: '13800138008',
            taskType: '重大阳性复查提醒',
            taskDate: formatDate(addDays(new Date(), 1)),
            status: 'pending',
            priority: 'high',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 22,
            customerId: 10,
            customerName: '陈丽娜',
            customerPhone: '13800138010',
            taskType: 'VIP检后随访',
            taskDate: formatDate(addDays(new Date(), 1)),
            status: 'pending',
            priority: 'high',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        },
        
        // 后天的任务
        {
            id: 23,
            customerId: 5,
            customerName: '孙国华',
            customerPhone: '13800138005',
            taskType: '常规检后随访',
            taskDate: formatDate(addDays(new Date(), 2)),
            status: 'pending',
            priority: 'normal',
            assignedTo: '王医生',
            createdAt: new Date().toISOString()
        },
        {
            id: 24,
            customerId: 4,
            customerName: '李晓敏',
            customerPhone: '13800138004',
            taskType: '检前提醒',
            taskDate: formatDate(addDays(new Date(), 2)),
            status: 'pending',
            priority: 'low',
            assignedTo: '张医生',
            createdAt: new Date().toISOString()
        },
        
        // 三天后的任务
        {
            id: 25,
            customerId: 1,
            customerName: '刘志强',
            customerPhone: '13800138001',
            taskType: '重点公司检后随访',
            taskDate: formatDate(addDays(new Date(), 3)),
            status: 'pending',
            priority: 'normal',
            assignedTo: '李医生',
            createdAt: new Date().toISOString()
        }
    ],
    
    // 新的任务数据结构（用于待办任务功能）
    tasks: [
        // 张女士（客户ID: 1）的待办任务
        {
            id: 'T001',
            customerId: 1,
            customerName: '张女士',
            type: '重大阳性检后随访',
            priority: 'high',
            status: 'pending',
            date: formatDate(new Date()),
            dueTime: '14:30',
            assignee: '李医生',
            taskDetails: {
                description: '血脂异常随访，需要了解客户饮食调整情况和用药依从性',
                requirements: '询问生活方式改变、用药情况、复查安排',
                expectedDuration: 15
            }
        },
        {
            id: 'T002',
            customerId: 1,
            customerName: '张女士',
            type: '重大阳性复查提醒',
            priority: 'high',
            status: 'pending',
            date: formatDate(addDays(new Date(), 1)),
            dueTime: '10:00',
            assignee: '李医生',
            taskDetails: {
                description: '提醒客户一个月后复查血脂，预约检查时间',
                requirements: '确认复查时间、提醒注意事项',
                expectedDuration: 10
            }
        },
        
        // 王美华（客户ID: 2）的待办任务
        {
            id: 'T003',
            customerId: 2,
            customerName: '王美华',
            type: 'VIP检后随访',
            priority: 'high',
            status: 'pending',
            date: formatDate(new Date()),
            dueTime: '15:00',
            assignee: '李医生',
            taskDetails: {
                description: 'VIP客户乳腺增生检后随访，关注客户心理状态',
                requirements: '了解客户对检查结果的理解程度，提供心理支持',
                expectedDuration: 20
            }
        },
        
        // 陈建国（客户ID: 3）的待办任务
        {
            id: 'T004',
            customerId: 3,
            customerName: '陈建国',
            type: '重点公司检后随访',
            priority: 'medium',
            status: 'pending',
            date: formatDate(new Date()),
            dueTime: '16:30',
            assignee: '张医生',
            taskDetails: {
                description: '重点企业客户心血管异常随访',
                requirements: '了解工作压力情况，建议生活方式调整',
                expectedDuration: 12
            }
        },
        
        // 李晓敏（客户ID: 4）的待办任务
        {
            id: 'T005',
            customerId: 4,
            customerName: '李晓敏',
            type: '常规检后随访',
            priority: 'medium',
            status: 'pending',
            date: formatDate(addDays(new Date(), 1)),
            dueTime: '09:30',
            assignee: '王医生',
            taskDetails: {
                description: '甲状腺结节检后随访，解答客户疑问',
                requirements: '解释检查结果，建议定期复查',
                expectedDuration: 8
            }
        },
        
        // 孙国华（客户ID: 5）的待办任务
        {
            id: 'T006',
            customerId: 5,
            customerName: '孙国华',
            type: '重大阳性检后随访',
            priority: 'high',
            status: 'pending',
            date: formatDate(new Date()),
            dueTime: '11:00',
            assignee: '李医生',
            taskDetails: {
                description: '前列腺异常随访，需要男科专科建议',
                requirements: '了解症状变化，建议专科就诊',
                expectedDuration: 18
            }
        },
        
        // 周雅琳（客户ID: 6）的待办任务
        {
            id: 'T007',
            customerId: 6,
            customerName: '周雅琳',
            type: '检前提醒',
            priority: 'low',
            status: 'pending',
            date: formatDate(addDays(new Date(), 2)),
            dueTime: '08:00',
            assignee: '张医生',
            taskDetails: {
                description: '孕前检查预约提醒，确认检查时间',
                requirements: '提醒注意事项，确认预约时间',
                expectedDuration: 5
            }
        },
        
        // 吴建伟（客户ID: 7）的待办任务
        {
            id: 'T008',
            customerId: 7,
            customerName: '吴建伟',
            type: '年度复查提醒',
            priority: 'medium',
            status: 'pending',
            date: formatDate(addDays(new Date(), 3)),
            dueTime: '14:00',
            assignee: '王医生',
            taskDetails: {
                description: '年度健康体检提醒，预约检查套餐',
                requirements: '推荐适合的体检套餐，安排检查时间',
                expectedDuration: 10
            }
        },
        
        // 郑思雨（客户ID: 8）的待办任务
        {
            id: 'T009',
            customerId: 8,
            customerName: '郑思雨',
            type: '重大阳性复查提醒',
            priority: 'high',
            status: 'pending',
            date: formatDate(addDays(new Date(), 1)),
            dueTime: '13:30',
            assignee: '李医生',
            taskDetails: {
                description: '肺部结节复查提醒，需要CT复查',
                requirements: '强调复查重要性，预约CT检查',
                expectedDuration: 12
            }
        },
        
        // 冯志军（客户ID: 9）的待办任务
        {
            id: 'T010',
            customerId: 9,
            customerName: '冯志军',
            type: '预约确认',
            priority: 'low',
            status: 'pending',
            date: formatDate(new Date()),
            dueTime: '17:00',
            assignee: '张医生',
            taskDetails: {
                description: '下周体检预约确认，提醒准备事项',
                requirements: '确认预约时间，发送准备清单',
                expectedDuration: 6
            }
        }
    ],
    
    followUpRecords: [
        {
            id: 1,
            customerId: 1,
            followUpDate: '2024-03-10 14:30:00',
            followUpType: '重大阳性检后随访',
            contactResult: 'success',
            content: '与客户沟通血脂异常问题，建议调整饮食结构，减少油腻食物摄入。客户表示愿意配合治疗，已预约下次复查时间。客户对健康管理建议接受度较高，承诺会按时服药和定期复查。',
            nextFollowUpDate: '2024-04-10',
            operator: '李医生'
        },
        {
            id: 2,
            customerId: 1,
            followUpDate: '2024-02-15 10:15:00',
            followUpType: '体检预约确认',
            contactResult: 'success',
            content: '确认客户体检预约时间，提醒注意事项：空腹12小时，禁烟酒。客户确认能够按时参加，已发送体检注意事项短信。',
            nextFollowUpDate: '2024-03-15',
            operator: '李医生'
        },
        {
            id: 3,
            customerId: 2,
            followUpDate: '2024-03-12 16:20:00',
            followUpType: '重大阳性复查提醒',
            contactResult: 'success',
            content: '提醒客户乳腺增生复查，建议定期自检。客户询问了相关注意事项，已详细解答。建议3个月后复查乳腺超声，客户表示理解并同意。',
            nextFollowUpDate: '2024-06-12',
            operator: '张医生'
        },
        {
            id: 4,
            customerId: 3,
            followUpDate: '2024-03-14 09:45:00',
            followUpType: '重大阳性检后随访',
            contactResult: 'no_answer',
            content: '客户未接听电话，已留言提醒关注心血管健康。将在明天再次联系。',
            nextFollowUpDate: '2024-03-16',
            operator: '李医生'
        },
        {
            id: 5,
            customerId: 4,
            followUpDate: '2024-03-13 11:10:00',
            followUpType: '年度复查提醒',
            contactResult: 'success',
            content: '提醒客户年度体检，建议增加甲状腺功能检查。客户同意预约下周体检，强调了甲状腺疾病对孕期的影响。',
            nextFollowUpDate: '2025-03-13',
            operator: '张医生'
        },
        {
            id: 6,
            customerId: 5,
            followUpDate: '2024-03-11 15:30:00',
            followUpType: '重大阳性检后随访',
            contactResult: 'success',
            content: '与老年客户详细沟通前列腺增生问题，建议定期复查PSA指标，注意生活方式调整。客户对用药依从性良好，生活习惯有所改善。',
            nextFollowUpDate: '2024-05-11',
            operator: '王医生'
        },
        {
            id: 7,
            customerId: 6,
            followUpDate: '2024-03-09 14:20:00',
            followUpType: '体检预约确认',
            contactResult: 'success',
            content: '确认入职体检时间，提醒客户带好身份证和一寸照片。客户表示已了解体检流程和注意事项。',
            nextFollowUpDate: null,
            operator: '李医生'
        },
        {
            id: 8,
            customerId: 7,
            followUpDate: '2024-03-08 10:30:00',
            followUpType: '重大阳性复查提醒',
            contactResult: 'success',
            content: '提醒客户肺结节复查，建议3个月后CT复查。详细解释了肺结节的性质和随访重要性，客户理解并同意定期复查。',
            nextFollowUpDate: '2024-06-08',
            operator: '王医生'
        },
        // 新增的详细随访记录数据
        {
            id: 9,
            customerId: 1,
            followUpDate: '2024-03-16 14:20:00',
            followUpType: '营养指导随访',
            contactResult: 'success',
            content: `【营养师随访记录】
与刘志强先生进行营养指导随访，历时约20分钟。

【本次随访重点】
1. 血脂管理饮食方案执行情况评估
2. 一周饮食记录分析
3. 营养补充建议调整

【客户反馈】
- 已按建议减少肥肉摄入，增加蔬菜比例
- 早餐改为燕麦粥+坚果，反馈良好
- 晚餐时间提前至19:00前
- 每周2次深海鱼类，已坚持3周

【饮食分析】
优点：
- 膳食纤维摄入显著增加
- 饱和脂肪摄入下降约30%
- 用餐时间规律性改善

需要改进：
- 零食选择仍需优化（坚果类替代饼干）
- 烹饪用油量需进一步控制
- 水果摄入量可适当增加

【具体指导建议】
1. 每日坚果摄入控制在30g以内
2. 推荐蒸煮烹饪方式，减少油炸
3. 增加富含Omega-3的食物
4. 建议每周制定详细食谱

【下次随访计划】
两周后电话随访，重点关注体重变化和血脂改善情况。`,
            nextFollowUpDate: '2024-03-30',
            operator: '营养师李莉',
            operatorType: 'nutritionist',
            duration: 20,
            satisfaction: 5
        },
        {
            id: 10,
            customerId: 2,
            followUpDate: '2024-03-17 10:15:00',
            followUpType: '心理健康关怀',
            contactResult: 'success',
            content: `【心理咨询师随访记录】
与王美华女士进行心理健康关怀随访，历时约30分钟。

【心理状态评估】
- 焦虑水平：轻度（GAD-7评分：8分）
- 抑郁筛查：正常范围（PHQ-9评分：4分）
- 睡眠质量：一般（PSQI评分：7分）
- 社会功能：良好

【主要关注点】
1. 对乳腺增生的健康焦虑
2. 工作压力管理
3. 更年期相关情绪波动
4. 家庭关系协调

【心理干预措施】
1. 认知重构技术：
   - 纠正对乳腺增生的灾难性思维
   - 建立正确的疾病认知
   - 强化积极应对策略

2. 放松训练：
   - 教授深呼吸放松技巧
   - 推荐正念冥想APP
   - 制定每日放松计划

3. 压力管理：
   - 识别压力源和应对方式
   - 建立工作-生活平衡
   - 发展社会支持网络

【客户反馈】
- 对心理咨询服务表示满意
- 愿意尝试放松训练技巧
- 希望获得更多健康教育资料
- 表示家人支持度较高

【后续计划】
1. 两周后电话随访
2. 推荐参加医院健康讲座
3. 必要时转介专业心理治疗`,
            nextFollowUpDate: '2024-03-31',
            operator: '心理咨询师张敏',
            operatorType: 'psychologist',
            duration: 30,
            satisfaction: 5
        },
        {
            id: 11,
            customerId: 3,
            followUpDate: '2024-03-18 16:45:00',
            followUpType: '用药指导随访',
            contactResult: 'success',
            content: `【药师随访记录】
与陈建国先生进行用药指导随访，历时约25分钟。

【当前用药情况】
1. 阿司匹林 100mg 每日一次（抗血小板）
2. 氯吡格雷 75mg 每日一次（抗血小板）
3. 阿托伐他汀 20mg 每晚一次（调脂）
4. 美托洛尔 25mg 每日两次（降压）
5. 培哚普利 4mg 每日一次（ACEI）

【用药依从性评估】
- 按时服药率：95%以上
- 漏服处理：能正确处理偶尔漏服
- 药物储存：方法正确
- 不良反应监测：有一定认知

【用药指导重点】
1. 双联抗血小板治疗注意事项：
   - 出血风险识别和预防
   - 手术前停药时机
   - 与其他药物相互作用

2. 他汀类药物使用：
   - 最佳服药时间（晚餐后）
   - 肌肉疼痛等不良反应监测
   - 定期肝功能检查重要性

3. 降压药物管理：
   - 血压监测频率和方法
   - 药物剂量调整原则
   - 低血压症状识别

【发现问题】
1. 对药物相互作用认识不足
2. 非处方药使用缺乏咨询习惯
3. 保健品与药物同服需要指导

【解决方案】
1. 提供药物相互作用清单
2. 建立用药日记
3. 强化药师咨询意识
4. 制定个人用药档案

【下次随访安排】
一个月后电话随访，重点关注血压控制和药物不良反应。`,
            nextFollowUpDate: '2024-04-18',
            operator: '药师王华',
            operatorType: 'pharmacist',
            duration: 25,
            satisfaction: 4.5
        },
        {
            id: 12,
            customerId: 4,
            followUpDate: '2024-03-19 09:30:00',
            followUpType: '孕前指导随访',
            contactResult: 'success',
            content: `【妇产科医生随访记录】
与李晓敏女士进行孕前指导随访，历时约35分钟。

【孕前检查结果回顾】
1. 甲状腺功能：TSH 4.2mIU/L（轻度升高）
2. 血红蛋白：98g/L（轻度贫血）
3. 叶酸水平：正常范围
4. 其他指标：基本正常

【孕前准备指导】
1. 甲状腺功能管理：
   - 已开始左甲状腺素治疗
   - 目标TSH控制在2.5以下
   - 每月监测甲功变化

2. 贫血纠正：
   - 口服铁剂治疗
   - 增加富铁食物摄入
   - 维生素C促进铁吸收

3. 营养补充：
   - 叶酸400μg/日，已服用3个月
   - 复合维生素补充
   - 钙质和维生素D补充

4. 生活方式调整：
   - 戒烟戒酒（已完成）
   - 规律运动（瑜伽、散步）
   - 体重管理（BMI控制在正常范围）

【心理准备】
- 讨论了怀孕期间的身体变化
- 提供了孕期保健知识
- 建议参加孕妇学校
- 强调配偶支持的重要性

【时间规划】
- 建议3个月后开始备孕
- 甲功稳定后再考虑怀孕
- 贫血纠正后再备孕

【后续安排】
1. 一个月后复查甲功和血常规
2. 继续孕前营养指导
3. 必要时转介生殖医学科`,
            nextFollowUpDate: '2024-04-19',
            operator: '妇产科医生赵主任',
            operatorType: 'doctor',
            duration: 35,
            satisfaction: 5
        },
        {
            id: 13,
            customerId: 5,
            followUpDate: '2024-03-20 15:20:00',
            followUpType: '老年健康管理',
            contactResult: 'success',
            content: `【老年医学科随访记录】
与孙国华先生进行老年健康管理随访，历时约40分钟。

【健康状况评估】
1. 前列腺增生：症状稳定，IPSS评分15分
2. 骨质疏松：T值-2.8，已开始治疗
3. 白内障：右眼视力0.4，左眼0.6
4. 血压控制：130/80mmHg，控制良好
5. 认知功能：MMSE评分28分，正常

【多重用药管理】
当前用药7种：
- 坦索罗辛（前列腺）
- 阿仑膦酸钠（骨质疏松）
- 钙尔奇D3（补钙）
- 氨氯地平（降压）
- 阿司匹林（抗血小板）
- 复合维生素B
- 鱼油软胶囊

【跌倒风险评估】
- Morse跌倒风险评分：35分（中等风险）
- 主要风险因素：夜间如厕、视力下降
- 已提供家庭环境改造建议

【营养状况】
- MNA评分：24分（营养良好）
- 体重稳定
- 建议增加蛋白质摄入

【功能状态】
- ADL评分：95分（基本自理）
- IADL评分：6分（轻度依赖）
- 步行能力：正常，但耐力下降

【社会支持】
- 与子女关系良好
- 参加社区活动
- 有固定的朋友圈

【健康教育】
1. 前列腺增生自我管理
2. 骨质疏松预防跌倒
3. 白内障手术时机
4. 老年人合理用药

【后续计划】
1. 三个月后全面复查
2. 安排白内障手术评估
3. 继续骨密度监测
4. 定期跌倒风险评估`,
            nextFollowUpDate: '2024-06-20',
            operator: '老年医学科李主任',
            operatorType: 'doctor',
            duration: 40,
            satisfaction: 4.8
        },
        {
            id: 14,
            customerId: 6,
            followUpDate: '2024-03-21 11:00:00',
            followUpType: '职业健康指导',
            contactResult: 'success',
            content: `【职业健康医师随访记录】
与赵强先生进行职业健康指导随访，历时约15分钟。

【职业暴露情况】
- 工作性质：化工厂技术员
- 接触化学物质：有机溶剂、重金属
- 防护措施：规范佩戴防护用品
- 工作年限：8年

【职业健康检查结果】
1. 肺功能：正常
2. 肝功能：轻度异常（ALT 65U/L）
3. 血常规：正常
4. 尿常规：正常
5. 胸片：无异常

【健康风险评估】
- 化学物质接触风险：中等
- 肝功能损害风险：需要关注
- 呼吸系统风险：目前正常

【职业防护指导】
1. 个人防护用品使用：
   - 正确佩戴防毒面具
   - 定期更换滤芯
   - 防护服的选择和使用

2. 工作环境改善：
   - 通风系统维护
   - 定期环境监测
   - 应急处理程序

3. 健康监护：
   - 定期职业健康检查
   - 异常指标及时处理
   - 建立健康档案

【生活方式建议】
1. 戒烟限酒（特别重要）
2. 增加抗氧化食物摄入
3. 规律运动增强体质
4. 充足睡眠促进肝脏修复

【后续安排】
1. 一个月后复查肝功能
2. 半年后职业健康复查
3. 必要时职业病科会诊`,
            nextFollowUpDate: '2024-04-21',
            operator: '职业健康医师陈医生',
            operatorType: 'doctor',
            duration: 15,
            satisfaction: 4.5
        },
        {
            id: 15,
            customerId: 1,
            followUpDate: '2024-03-22 19:30:00',
            followUpType: '客户主动咨询',
            contactResult: 'success',
            content: `【客户主动咨询记录】
刘志强先生主动致电咨询血脂管理相关问题。

【咨询背景】
客户在执行血脂管理方案2周后，对一些具体问题需要专业指导。

【主要咨询内容】
1. 他汀类药物使用疑问：
   - 何时需要开始药物治疗
   - 药物副作用的识别
   - 与保健品的相互作用

2. 饮食执行中的困惑：
   - 外出就餐如何选择
   - 坚果类食物的具体用量
   - 烹饪油的选择标准

3. 运动强度的把握：
   - 如何判断运动强度是否合适
   - 运动后的疲劳感是否正常
   - 运动时间的最佳安排

4. 监测指标的理解：
   - 家用血脂检测仪的准确性
   - 多久检测一次比较合适
   - 哪些症状需要及时就医

【专业解答】
1. 药物治疗时机：
   - 生活方式干预3个月后评估
   - LDL-C>4.9mmol/L考虑用药
   - 有心血管高危因素时标准更严

2. 饮食指导细节：
   - 提供外出就餐指南
   - 坚果每日30g（约一把）
   - 推荐橄榄油、菜籽油

3. 运动指导：
   - 目标心率=(220-年龄)×60%-70%
   - 运动后轻微疲劳属正常
   - 建议下午4-6点运动

4. 监测建议：
   - 医院检查更准确
   - 每3个月复查一次
   - 胸痛、气短等症状需就医

【客户反馈】
- 对解答表示满意
- 表示会按建议执行
- 希望定期获得健康资讯
- 询问是否有病友交流群

【后续服务】
- 提供健康教育资料
- 邀请参加健康讲座
- 建立微信群交流平台`,
            nextFollowUpDate: null,
            operator: '值班医生',
            operatorType: 'doctor',
            duration: 22,
            satisfaction: 5
        }
    ],
    
    // 体检记录数据
    medicalExams: [
        {
            customerId: 1646,
            examId: 'E20240815001',
            packageName: '女性专项体检套餐',
            hospital: '黄冈市中医院',
            orderNo: 'ORDER20240815001',
            examDate: '2024-08-15',
            reportUrl: 'https://example.com/reports/20240815001.pdf',
            status: '已完成',
            // 阳性指标详情
            positiveIndicators: [
                {
                    name: '甲状腺结节',
                    value: '双侧甲状腺结节，最大约0.8cm',
                    reference: '甲状腺形态正常',
                    status: '异常',
                    note: '双侧甲状腺结节，需定期随访',
                    interpretation: '甲状腺结节是常见的甲状腺疾病，多数为良性，但需要定期监测以排除恶性可能。',
                    dietAdvice: '适量摄入碘，避免过量，多食用海带、紫菜等海产品，避免辛辣刺激性食物。',
                    exerciseAdvice: '适度运动，避免剧烈运动，保持心情愉快，避免过度劳累。',
                    treatmentAdvice: '建议每6个月复查甲状腺超声，必要时行甲状腺功能检查，如结节增大或性质改变及时就诊。'
                },
                {
                    name: '血压偏高',
                    value: '收缩压 148 mmHg，舒张压 95 mmHg',
                    reference: '正常范围: <140/90 mmHg',
                    status: '异常',
                    note: '血压轻度升高，需要生活方式干预',
                    interpretation: '轻度高血压，长期高血压会增加心血管疾病风险，需要积极干预和管理。',
                    dietAdvice: '低盐低脂饮食，每日盐摄入量不超过6g，多食用新鲜蔬菜水果，限制高脂肪食物。',
                    exerciseAdvice: '建议每周进行至少150分钟的中等强度有氧运动，如快走、游泳等。',
                    treatmentAdvice: '建议生活方式干预3个月后复查，如血压仍高需考虑药物治疗，定期监测血压。'
                }
            ],
            // 体格测量
            physicalMeasurements: {
                height: { value: 156, unit: 'cm', status: '正常' },
                weight: { value: 58, unit: 'kg', status: '正常' },
                bmi: { value: 23.8, unit: 'kg/m²', status: '正常', reference: '18.5-23.9' },
                bloodPressure: { 
                    systolic: 148, 
                    diastolic: 95, 
                    unit: 'mmHg', 
                    status: '异常', 
                    reference: '<140/90',
                    note: '血压偏高'
                },
                waistCircumference: { value: 78, unit: 'cm', status: '正常', reference: '<80' },
                hipCircumference: { value: 88, unit: 'cm', status: '正常' }
            },
            // 检查项目详情
            examItems: [
                {
                    category: '血常规',
                    items: [
                        { name: '白细胞计数', value: 6.2, unit: '×10⁹/L', reference: '3.5-9.5', status: '正常' },
                        { name: '红细胞计数', value: 4.1, unit: '×10¹²/L', reference: '4.3-5.8', status: '偏低' },
                        { name: '血红蛋白', value: 118, unit: 'g/L', reference: '130-175', status: '偏低' },
                        { name: '血小板计数', value: 245, unit: '×10⁹/L', reference: '125-350', status: '正常' }
                    ]
                },
                {
                    category: '甲状腺功能',
                    items: [
                        { name: 'TSH', value: 3.2, unit: 'mIU/L', reference: '0.27-4.2', status: '正常' },
                        { name: 'FT3', value: 4.8, unit: 'pmol/L', reference: '3.1-6.8', status: '正常' },
                        { name: 'FT4', value: 16.5, unit: 'pmol/L', reference: '12-22', status: '正常' }
                    ]
                },
                {
                    category: '妇科检查',
                    items: [
                        { name: '宫颈检查', result: '宫颈光滑', status: '正常' },
                        { name: 'TCT检查', result: '未见异常', status: '正常' },
                        { name: '乳腺检查', result: '双乳未触及明显肿块', status: '正常' }
                    ]
                }
            ]
        },
        {
            customerId: 1,
            examId: 'E20240115001',
            packageName: '高端全身体检套餐',
            hospital: '北京协和医院',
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
                }
            ]
        }
    ],
    
    // 健康问卷数据
    healthQuestionnaires: [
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
                    question: '您的年龄？', 
                    options: ['<30岁', '30-40岁', '40-50岁', '>50岁'],
                    selectedOption: '40-50岁',
                    score: 15 
                },
                { 
                    id: 2,
                    question: '是否有高血压家族史？', 
                    options: ['无', '有（父母一方）', '有（父母双方）', '有（祖父母）'],
                    selectedOption: '有（父母一方）',
                    score: 20 
                },
                { 
                    id: 3,
                    question: '每周运动频率？', 
                    options: ['不运动', '1-2次', '3-4次', '>4次'],
                    selectedOption: '3-4次',
                    score: 10 
                },
                { 
                    id: 4,
                    question: '吸烟情况？', 
                    options: ['从不吸烟', '已戒烟', '偶尔吸烟', '经常吸烟'],
                    selectedOption: '已戒烟',
                    score: 5 
                },
                { 
                    id: 5,
                    question: '饮食习惯？', 
                    options: ['清淡饮食', '偶尔重口味', '偏咸偏油', '重口味'],
                    selectedOption: '偏咸偏油',
                    score: 25 
                }
            ]
        },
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
        }
    ]
};

// 为客户数据添加归属管理字段
const customerAssignmentData = {
    // 客户归属管理扩展字段
    assignment: {
        assignedStaff: null,           // 归属客服ID
        assignedStaffName: null,       // 归属客服姓名
        assignedStaffRole: null,       // 归属客服角色
        assignmentTime: null,          // 归属时间
        assignmentMethod: 'unassigned', // 归属方式: auto, manual, unassigned
        assignmentHistory: []          // 归属历史记录
    },
    wechatStatus: {
        isAdded: false,               // 是否已添加微信
        addedTime: null,              // 微信添加时间
        wechatId: null,               // 微信号
        status: 'not_added',          // 状态: not_added, added, pending
        lastContact: null             // 最后微信联系时间
    },
    followupNotes: []                 // 随访备注记录
};

// 团队成员配置
const teamMembers = [
    {
        id: 'staff_001',
        name: '李医生',
        role: '健康管理师',
        avatar: '/avatars/staff_001.jpg',
        phone: '13800138001',
        wechat: 'dr_li_health',
        maxWorkload: 100,
        currentWorkload: 75,
        assignedCustomers: 45,
        department: '健康管理科'
    },
    {
        id: 'staff_002', 
        name: '张护士',
        role: '护理师',
        avatar: '/avatars/staff_002.jpg',
        phone: '13800138002',
        wechat: 'nurse_zhang',
        maxWorkload: 80,
        currentWorkload: 60,
        assignedCustomers: 32,
        department: '护理部'
    },
    {
        id: 'staff_003',
        name: '王客服',
        role: '客服专员',
        avatar: '/avatars/staff_003.jpg', 
        phone: '13800138003',
        wechat: 'service_wang',
        maxWorkload: 120,
        currentWorkload: 85,
        assignedCustomers: 68,
        department: '客服部'
    },
    {
        id: 'staff_004',
        name: '刘助理',
        role: '助理',
        avatar: '/avatars/staff_004.jpg',
        phone: '13800138004',
        wechat: 'assistant_liu',
        maxWorkload: 60,
        currentWorkload: 45,
        assignedCustomers: 25,
        department: '综合服务部'
    }
];

// 随访备注类型配置
const followupNoteTypes = [
    { id: 'cooperation', name: '客户配合度', color: '#28a745' },
    { id: 'health_status', name: '健康状况', color: '#007bff' },
    { id: 'special_case', name: '特殊情况', color: '#ffc107' },
    { id: 'follow_plan', name: '后续计划', color: '#6f42c1' },
    { id: 'other', name: '其他', color: '#6c757d' }
];

// 随访备注优先级配置
const followupNotePriorities = [
    { id: 'normal', name: '一般', color: '#6c757d', icon: 'fas fa-circle' },
    { id: 'important', name: '重要', color: '#ffc107', icon: 'fas fa-exclamation-circle' },
    { id: 'urgent', name: '紧急', color: '#dc3545', icon: 'fas fa-exclamation-triangle' }
];

// 更新现有客户数据结构，添加归属信息
// 为前几个客户添加归属信息示例
if (sampleData && sampleData.customers) {
    // 张女士 - 已归属给李医生
    if (sampleData.customers[0]) {
        sampleData.customers[0].assignment = {
            assignedStaff: 'staff_001',
            assignedStaffName: '李医生',
            assignedStaffRole: '健康管理师',
            assignmentTime: '2024-03-15 14:30:00',
            assignmentMethod: 'auto',
            assignmentHistory: [
                {
                    action: 'assign',
                    staffId: 'staff_001',
                    staffName: '李医生',
                    time: '2024-03-15 14:30:00',
                    method: 'auto',
                    reason: '首次拨打电话自动归属'
                }
            ]
        };
        sampleData.customers[0].wechatStatus = {
            isAdded: true,
            addedTime: '2024-03-16 09:20:00',
            wechatId: 'zhang_health_2024',
            status: 'added',
            lastContact: '2024-03-22 10:30:00'
        };
        sampleData.customers[0].followupNotes = [
            {
                id: Date.now() + 1,
                type: 'cooperation',
                priority: 'normal',
                content: '客户配合度很高，积极询问健康管理相关问题',
                createTime: '2024-03-20 15:30:00',
                operator: '李医生',
                operatorId: 'staff_001'
            },
            {
                id: Date.now() + 2,
                type: 'health_status',
                priority: 'important', 
                content: '血脂指标有改善趋势，建议继续当前饮食控制方案',
                createTime: '2024-03-22 14:45:00',
                operator: '李医生',
                operatorId: 'staff_001'
            }
        ];
    }

    // 李先生 - 已归属给张护士
    if (sampleData.customers[1]) {
        sampleData.customers[1].assignment = {
            assignedStaff: 'staff_002',
            assignedStaffName: '张护士', 
            assignedStaffRole: '护理师',
            assignmentTime: '2024-03-18 11:15:00',
            assignmentMethod: 'manual',
            assignmentHistory: [
                {
                    action: 'assign',
                    staffId: 'staff_002',
                    staffName: '张护士',
                    time: '2024-03-18 11:15:00',
                    method: 'manual',
                    reason: '手动分配 - 护理专业背景适合'
                }
            ]
        };
        sampleData.customers[1].wechatStatus = {
            isAdded: false,
            addedTime: null,
            wechatId: null,
            status: 'not_added',
            lastContact: null
        };
        sampleData.customers[1].followupNotes = [
            {
                id: Date.now() + 3,
                type: 'special_case',
                priority: 'urgent',
                content: '客户有高血压家族史，需要重点关注血压监测',
                createTime: '2024-03-18 16:20:00',
                operator: '张护士',
                operatorId: 'staff_002'
            }
        ];
    }

    // 王先生 - 未归属
    if (sampleData.customers[2]) {
        sampleData.customers[2].assignment = {
            assignedStaff: null,
            assignedStaffName: null,
            assignedStaffRole: null,
            assignmentTime: null,
            assignmentMethod: 'unassigned',
            assignmentHistory: []
        };
        sampleData.customers[2].wechatStatus = {
            isAdded: false,
            addedTime: null,
            wechatId: null,
            status: 'pending',
            lastContact: null
        };
        sampleData.customers[2].followupNotes = [];
    }
}

// 暴露数据到全局
window.sampleData = sampleData; 