// 随访话术和短信模板数据
const followupScriptData = {
    // 预设话术模板
    presetScripts: {
        '重大阳性检后随访': {
            templates: [
                {
                    id: 'major_positive_1',
                    name: '血脂异常随访话术',
                    category: '重大阳性检后随访',
                    content: `您好，{customerName}，我是{hospitalName}健康管理中心的健康管理师{doctorName}。

我仔细查看了您在{examDate}进行的体检报告，发现您的血脂检查结果显示{abnormalItems}，这个情况需要我们共同重视和管理。我想和您详细沟通一下血脂异常的相关知识和后续的健康管理方案。

首先，请您不要过分担心。血脂异常是一种常见的慢性疾病，通过科学的生活方式调整和必要时的医学干预，完全可以得到有效控制和改善。

【血脂异常的健康影响】
血脂异常会增加心血管疾病的风险，包括：
1. 冠心病：血脂在血管壁沉积，形成动脉粥样硬化斑块
2. 脑卒中：影响脑血管健康，增加中风风险
3. 外周血管病：影响四肢血液循环
4. 胰腺炎：极高的甘油三酯可能引发急性胰腺炎

【个性化生活方式干预方案】
根据您的具体情况，我为您制定了详细的管理方案：

1. 饮食调整（TLC治疗性生活方式改变）：
   - 总热量控制：根据您的体重和活动量，建议每日热量摄入{dailyCalories}千卡
   - 脂肪摄入：饱和脂肪<总热量7%，胆固醇<200mg/天
   - 推荐食物：燕麦、豆类、深海鱼、坚果、橄榄油、新鲜蔬果
   - 限制食物：肥肉、动物内脏、蛋黄、黄油、油炸食品、高糖食品
   - 烹饪方式：蒸、煮、炖、烤，减少煎炸

2. 运动指导：
   - 有氧运动：每周至少150分钟中等强度运动（如快走、游泳、骑行）
   - 运动强度：心率达到（220-年龄）×60-70%
   - 运动频率：每周至少5天，每次30-45分钟
   - 力量训练：每周2-3次，增强肌肉力量和基础代谢

3. 体重管理：
   - 目标BMI：18.5-23.9 kg/m²（亚洲人群标准）
   - 减重目标：如果超重，建议6个月内减重5-10%
   - 腰围控制：男性<90cm，女性<85cm

4. 生活方式调整：
   - 戒烟限酒：吸烟会显著增加心血管疾病风险，建议完全戒烟；饮酒要适量
   - 控制压力：学会放松技巧，如深呼吸、冥想、瑜伽
   - 规律作息：保证充足睡眠7-8小时，避免熬夜
   - 定期监测：建议每月自测体重、腰围，记录饮食和运动日记

{customAdvice}

【复查建议】
建议您在{followupDate}进行血脂复查，包括：
- 总胆固醇、低密度脂蛋白、高密度脂蛋白、甘油三酯
- 肝功能（如需要药物治疗）
- 血糖、血压同步监测

【专业支持】
我们的健康管理团队将为您提供：
1. 营养师一对一饮食指导
2. 运动康复师制定个性化运动方案
3. 定期随访监测和方案调整
4. 24小时健康咨询热线支持

请问您对血脂管理还有什么疑问？在饮食调整或运动计划方面需要更详细的指导吗？我们也可以安排营养师为您制定具体的一周食谱。`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'examDate', 'abnormalItems', 'customAdvice', 'followupDate']
                },
                {
                    id: 'major_positive_2', 
                    name: '高血压随访话术',
                    category: '重大阳性检后随访',
                    content: `{customerName}您好，我是{hospitalName}健康管理中心的健康管理师{doctorName}。

我仔细查看了您的体检报告，您的血压测量值为{bloodPressure}，根据《中国高血压防治指南》的标准，这属于{bpLevel}范围。我想和您详细沟通一下高血压的相关知识和管理方案。

【高血压的健康风险】
高血压被称为"无声的杀手"，因为它通常没有明显症状，但会对身体造成持续的损害：
1. 心脏：增加心肌梗死、心力衰竭的风险
2. 大脑：增加脑卒中（中风）的风险
3. 肾脏：可能导致慢性肾病
4. 眼睛：可能引起视网膜病变
5. 血管：加速动脉硬化进程

【个性化血压管理方案】
根据您的具体情况，我为您制定了详细的血压管理计划：

1. 饮食干预（DASH饮食模式）：
   - 低盐饮食：每日盐摄入量控制在6克以下（约一茶匙）
   - 增加钾摄入：多吃香蕉、橙子、菠菜、土豆等富钾食物
   - 限制钠摄入：避免腌制品、咸菜、方便面、咸饼干
   - 控制饱和脂肪：选择瘦肉、去皮禽肉、低脂奶制品
   - 增加膳食纤维：全谷物、豆类、蔬菜、水果
   - 适量坚果：每天一小把无盐坚果

2. 运动指导：
   - 有氧运动：每周至少150分钟中等强度运动
   - 推荐活动：快走、慢跑、游泳、骑自行车、太极拳
   - 运动强度：运动时能说话但不能唱歌的强度
   - 运动时间：建议每次30-45分钟，可分次进行
   - 力量训练：每周2次，增强肌肉力量
   - 注意事项：运动前后要做好热身和放松

3. 体重管理：
   - 目标BMI：18.5-23.9 kg/m²
   - 腰围控制：男性<90cm，女性<85cm
   - 减重策略：每月减重1-2公斤为宜
   - 监测方法：每周同一时间测量体重

4. 生活方式调整：
   - 戒烟限酒：戒烟可显著降低心血管风险；饮酒男性≤25g/天，女性≤15g/天
   - 规律作息：保证7-8小时优质睡眠
   - 压力管理：学习放松技巧，如深呼吸、冥想、音乐疗法
   - 限制咖啡因：每天咖啡因摄入不超过400mg

5. 血压监测：
   - 监测频率：初期每天早晚各测一次
   - 测量方法：安静坐位休息5分钟后测量
   - 记录方式：建立血压日记，记录测量时间、数值、用药情况
   - 目标值：一般成年人<140/90mmHg，老年人<150/90mmHg

{medicationAdvice}

【定期复查计划】
建议您{reexamTime}到医院复查，检查项目包括：
- 血压测量（24小时动态血压监测）
- 心电图检查
- 血生化：血糖、血脂、肌酐、尿酸
- 尿常规
- 眼底检查（评估靶器官损害）

【紧急情况处理】
如出现以下症状，请立即就医：
- 血压突然升高>180/110mmHg
- 剧烈头痛、胸痛、呼吸困难
- 视力模糊、言语不清
- 恶心呕吐、意识改变

【长期管理目标】
通过3-6个月的规范管理，我们期望达到：
1. 血压控制在目标范围内
2. 减少心血管并发症风险
3. 提高生活质量
4. 建立健康的生活方式

请问您现在有在服用任何药物吗？对于血压管理还有什么疑问？我们也可以安排营养师为您制定具体的低盐食谱。`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'bloodPressure', 'bpLevel', 'medicationAdvice', 'reexamTime']
                }
            ]
        },
        '重大阳性复查提醒': {
            templates: [
                {
                    id: 'recheck_1',
                    name: '结节复查提醒话术',
                    category: '重大阳性复查提醒',
                    content: `{customerName}您好，我是{hospitalName}的健康管理师{doctorName}。
                    
根据您之前的检查结果，发现{noduleLocation}有{noduleSize}的结节，医生建议{followupInterval}复查。

现在距离上次检查已经{timePassed}，是时候安排复查了。

复查的重要性：
1. 监测结节变化：了解大小、形态是否有变化
2. 及早发现问题：如有异常可及时处理
3. 心理安慰：大多数结节是良性的，定期检查可以放心

建议复查项目：{examItems}

我们可以为您预约{availableDate}的检查，您看方便吗？`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'noduleLocation', 'noduleSize', 'followupInterval', 'timePassed', 'examItems', 'availableDate']
                }
            ]
        },
        'VIP检后随访': {
            templates: [
                {
                    id: 'vip_1',
                    name: 'VIP客户专属话术',
                    category: 'VIP检后随访',
                    content: `尊敬的{customerName}，您好！我是{hospitalName}VIP健康管理中心的高级健康管理师{doctorName}。

非常感谢您选择我们的VIP尊享体检服务。我已经详细审阅了您的体检报告，整体健康状况{overallStatus}。作为您的专属健康管理师，我将为您提供最专业、最个性化的健康管理服务。

【VIP专属体检报告解读】
您的体检结果经过我们的专家团队仔细分析，主要发现如下：

{specificFindings}

【专家团队解读】
{expertInterpretation}

【VIP尊享服务体系】
作为我们的VIP客户，您将享受以下专属服务：

1. **首席专家团队**：
   - 由科室主任级别专家亲自解读报告
   - 多学科专家会诊（MDT）服务
   - 院士级顾问专家远程会诊
   - 知名医院专家绿色转诊通道

2. **个性化健康管理**：
   - 专属健康管理师一对一服务
   - 基于基因检测的精准医疗方案
   - 个性化营养师饮食指导
   - 私人运动康复师训练计划
   - 心理健康专家咨询服务

3. **VIP绿色通道服务**：
   - 专家门诊优先预约（当日预约当日就诊）
   - 检查检验绿色通道（无需排队）
   - 住院VIP病房优先安排
   - 手术绿色通道服务
   - 合作医院转诊绿色通道

4. **24/7贴心服务**：
   - 24小时专属健康热线
   - 专属健康管理师微信服务
   - 紧急情况上门服务
   - 健康档案云端管理
   - 家庭医生上门服务

5. **健康增值服务**：
   - 每季度健康报告更新
   - 年度健康趋势分析
   - 家庭成员健康咨询
   - 健康讲座和沙龙活动
   - 高端体检中心参观体验

【专属健康管理方案】
{personalizedPlan}

基于您的体检结果和健康需求，我们特别制定了以下专属方案：

1. **即时关注项目**：
   - 需要立即处理的健康问题
   - 专家门诊绿色通道安排
   - 进一步检查项目推荐

2. **中期管理目标**（3-6个月）：
   - 生活方式调整计划
   - 定期监测指标
   - 药物治疗方案（如需要）

3. **长期健康规划**（1-3年）：
   - 慢性病预防策略
   - 抗衰老管理方案
   - 家族遗传疾病筛查

【下一步服务安排】
我建议我们尽快安排一次面对面的详细沟通，时间大约需要60-90分钟，包括：

1. **专家详细解读**（30分钟）：
   - 逐项解释检查结果
   - 分析健康风险因素
   - 回答您的所有疑问

2. **个性化方案制定**（30分钟）：
   - 根据您的生活习惯定制方案
   - 制定可执行的健康目标
   - 安排后续服务计划

3. **VIP服务介绍**（30分钟）：
   - 详细介绍专属服务内容
   - 建立健康管理档案
   - 设置服务提醒和监测

我们的VIP会客厅环境优雅舒适，提供高品质茶饮和轻食。您可以选择以下时间：
- 工作日上午：9:00-11:30
- 工作日下午：14:00-17:00
- 周末时间：按您的方便安排

另外，我们已经为您准备了详细的健康管理手册和检查报告电子版，稍后会发送到您的专属邮箱。如果您需要纸质版精装报告，我们也可以安排专人送达。

请问您希望什么时候来院详细沟通？或者您希望我安排专家团队上门服务吗？`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'overallStatus', 'expertInterpretation', 'personalizedPlan', 'specificFindings']
                }
            ]
        },
        '体检预约确认': {
            templates: [
                {
                    id: 'appointment_1',
                    name: '体检预约确认话术',
                    category: '体检预约确认',
                    content: `您好{customerName}，我是{hospitalName}的预约专员{staffName}。
                    
您预约了{appointmentDate}的{examPackage}，我来确认一下相关事宜。

体检前准备：
1. 空腹要求：体检前晚10点后禁食禁水，保持12小时空腹
2. 着装要求：穿着宽松、易穿脱的衣物，避免佩戴金属饰品
3. 带齐资料：身份证原件、体检通知单{additionalRequirements}

体检当日流程：
- 7:30-8:30：抽血高峰期，建议早到
- 预计用时：{estimatedDuration}
- 报告时间：{reportTime}

体检地址：{hospitalAddress}
联系电话：{contactPhone}

请问您还有什么疑问吗？`,
                    variables: ['customerName', 'hospitalName', 'staffName', 'appointmentDate', 'examPackage', 'additionalRequirements', 'estimatedDuration', 'reportTime', 'hospitalAddress', 'contactPhone']
                }
            ]
        }
    },

    // 短信模板
    smsTemplates: {
        '体检提醒': [
            {
                id: 'exam_reminder_1',
                name: '体检前一天提醒',
                content: '【{hospitalName}】{customerName}您好！您预约明日{examTime}体检，请空腹12小时，禁烟酒。地址：{address}。如有疑问请致电{phone}。'
            },
            {
                id: 'exam_reminder_2', 
                name: '体检当日提醒',
                content: '【{hospitalName}】{customerName}您好！今日体检请带身份证，建议7:30前到达。体检中心地址：{address}，咨询电话：{phone}。'
            }
        ],
        '报告提醒': [
            {
                id: 'report_ready_1',
                name: '报告已出提醒',
                content: '【{hospitalName}】{customerName}您好！您的体检报告已出，可通过官网、APP或到院领取。如有异常建议及时就医。咨询电话：{phone}。'
            }
        ],
        '随访提醒': [
            {
                id: 'followup_1',
                name: '随访预约提醒',
                content: '【{hospitalName}】{customerName}您好！根据您的体检结果，建议{followupTime}复查{examItems}。请回复Y确认预约或致电{phone}。'
            },
            {
                id: 'followup_2',
                name: '健康指导提醒',
                content: '【{hospitalName}】{customerName}您好！根据体检结果为您制定健康方案：{healthAdvice}。详情请登录APP查看或致电{phone}咨询。'
            }
        ],
        '健康管理': [
            {
                id: 'health_mgmt_1',
                name: '慢病管理提醒',
                content: '【{hospitalName}】{customerName}您好！您的{condition}需定期监测，请按时服药，注意{lifestyle}。下次复查：{nextExam}。咨询{phone}。'
            },
            {
                id: 'health_mgmt_2',
                name: '生活方式指导',
                content: '【{hospitalName}】{customerName}您好！建议您：{dietAdvice}；{exerciseAdvice}；{sleepAdvice}。坚持健康生活方式，定期体检。'
            }
        ]
    },

    // AI生成选项配置
    aiGenerationOptions: {
        scriptOptions: {
            tone: [
                { value: 'professional', label: '专业医学', description: '使用标准医学术语，正式专业' },
                { value: 'friendly', label: '亲切友好', description: '温暖亲切的语调，拉近距离' },
                { value: 'simple', label: '通俗易懂', description: '避免医学术语，简单明了' },
                { value: 'reassuring', label: '安抚鼓励', description: '重点安抚客户情绪，积极鼓励' }
            ],
            length: [
                { value: 'short', label: '简短（1-2分钟）', description: '要点明确，快速沟通' },
                { value: 'medium', label: '中等（3-5分钟）', description: '详细说明，适中篇幅' },
                { value: 'long', label: '详细（5-8分钟）', description: '全面解释，深入沟通' }
            ],
            focus: [
                { value: 'medical', label: '医学重点', description: '重点说明医学问题和治疗' },
                { value: 'lifestyle', label: '生活方式', description: '重点指导生活方式调整' },
                { value: 'emotional', label: '情绪关怀', description: '重点关注客户心理状态' },
                { value: 'practical', label: '实用建议', description: '重点提供实际可行的建议' }
            ]
        },
        smsOptions: {
            type: [
                { value: 'reminder', label: '提醒类', description: '体检、复查、用药提醒' },
                { value: 'education', label: '科普类', description: '健康知识、注意事项' },
                { value: 'care', label: '关怀类', description: '问候、关心、鼓励' },
                { value: 'emergency', label: '紧急类', description: '异常结果、紧急通知' }
            ],
            length: [
                { value: 'short', label: '短信（60字内）', description: '简洁明了，一目了然' },
                { value: 'long', label: '长信息（60-200字）', description: '详细说明，信息完整' }
            ]
        }
    },

    // 常用变量和替换规则
    variableReplacements: {
        'customerName': '客户姓名',
        'hospitalName': '医院名称', 
        'doctorName': '医生姓名',
        'examDate': '体检日期',
        'reportDate': '报告日期',
        'followupDate': '随访日期',
        'abnormalItems': '异常项目',
        'bloodPressure': '血压值',
        'examPackage': '体检套餐',
        'contactPhone': '联系电话',
        'hospitalAddress': '医院地址'
    },

    // SMS短信模板数据
    smsTemplates: {
        '体检异常提醒': [
            {
                id: 'abnormal_sms_1',
                name: '血脂异常短信提醒',
                category: '体检异常提醒',
                content: `【{hospitalName}】尊敬的{customerName}，您的体检发现血脂异常({abnormalItems})。血脂异常是心血管疾病的重要危险因素，会增加冠心病、脑卒中的风险。

建议立即调整：
🍎饮食：减少油腻食物，多吃蔬果、燕麦、深海鱼
🏃运动：每周150分钟中等强度运动(快走、游泳)
⚖️体重：如超重建议减重5-10%
🚭戒烟：吸烟会加重血管损害
📅复查：建议{followupDate}复查血脂

健康管理师{doctorName}为您制定了详细的血脂管理方案，包含个性化饮食指导和运动计划。请回复"血脂"获取完整方案，或拨打{phone}咨询。

【温馨提示】血脂异常可通过生活方式干预有效改善，研究显示规范管理可降低心血管风险30-50%。我们将全程陪伴您的健康管理之路！`,
                variables: ['hospitalName', 'customerName', 'abnormalItems', 'followupDate', 'doctorName', 'phone'],
                length: 'long'
            }
        ]
    }
};

// 话术生成助手
class ScriptGenerator {
    constructor() {
        this.templates = followupScriptData.presetScripts;
        this.smsTemplates = followupScriptData.smsTemplates;
    }

    // 根据客户信息替换变量
    replaceVariables(template, customerData, additionalData = {}) {
        let content = template.content;
        const allData = { ...customerData, ...additionalData };
        
        // 替换所有变量
        Object.keys(allData).forEach(key => {
            const regex = new RegExp(`{${key}}`, 'g');
            content = content.replace(regex, allData[key] || `{${key}}`);
        });
        
        return content;
    }

    // 获取适用的话术模板
    getTemplatesForType(followupType) {
        return this.templates[followupType] || { templates: [] };
    }

    // 模拟AI生成话术
    async generateAIScript(customerData, options) {
        // 模拟AI生成过程
        return new Promise((resolve) => {
            setTimeout(() => {
                const aiScript = this.createAIScript(customerData, options);
                resolve(aiScript);
            }, 2000); // 模拟2秒生成时间
        });
    }

    // 创建AI话术内容
    createAIScript(customerData, options) {
        const { tone, length, focus, followupType } = options;
        
        // 根据客户健康状况生成个性化话术
        let greeting = this.generateGreeting(customerData, tone);
        let mainContent = this.generateMainContent(customerData, focus, followupType);
        let closing = this.generateClosing(customerData, tone);
        
        // 根据长度调整内容
        if (length === 'short') {
            mainContent = this.shortenContent(mainContent);
        } else if (length === 'long') {
            mainContent = this.expandContent(mainContent, customerData);
        }
        
        return `${greeting}\n\n${mainContent}\n\n${closing}`;
    }

    generateGreeting(customerData, tone) {
        const name = customerData.name || '客户';
        const hospital = customerData.dataSource || '我们医院';
        
        switch (tone) {
            case 'professional':
                return `${name}您好，我是${hospital}的健康管理师。`;
            case 'friendly':
                return `${name}您好！我是${hospital}的健康管理师，很高兴为您服务。`;
            case 'simple':
                return `${name}您好，我是医院的健康管理师。`;
            case 'reassuring':
                return `${name}您好，我是${hospital}的健康管理师，请不要担心，我们一起来关注您的健康。`;
            default:
                return `${name}您好，我是${hospital}的健康管理师。`;
        }
    }

    generateMainContent(customerData, focus, followupType) {
        const diagnosis = customerData.diagnosisResult || [];
        const hasAbnormal = diagnosis.length > 0;
        
        let content = '';
        
        if (hasAbnormal) {
            content += `您的体检报告中发现了${diagnosis.join('、')}的情况。`;
        }
        
        switch (focus) {
            case 'medical':
                content += this.generateMedicalContent(diagnosis);
                break;
            case 'lifestyle': 
                content += this.generateLifestyleContent(diagnosis);
                break;
            case 'emotional':
                content += this.generateEmotionalContent();
                break;
            case 'practical':
                content += this.generatePracticalContent(diagnosis);
                break;
        }
        
        return content;
    }

    generateMedicalContent(diagnosis) {
        if (diagnosis.includes('血脂异常')) {
            return '血脂异常可能增加心血管疾病风险，建议进行血脂谱检查，评估是否需要药物治疗。';
        }
        if (diagnosis.includes('高血压')) {
            return '高血压需要长期管理，建议定期监测血压，必要时配合药物治疗。';
        }
        return '建议您根据体检结果，及时到专科进行进一步检查和治疗。';
    }

    generateLifestyleContent(diagnosis) {
        return '建议您调整生活方式：1）饮食清淡，减少高盐高脂食物；2）规律运动，每周至少150分钟；3）充足睡眠，保持良好作息；4）戒烟限酒，保持心情愉快。';
    }

    generateEmotionalContent() {
        return '请不要过分担心，大多数体检异常通过积极的生活方式调整和适当治疗都能得到很好的改善。我们会陪伴您一起管理健康，有任何疑问随时联系我们。';
    }

    generatePracticalContent(diagnosis) {
        return '建议您：1）保存好体检报告；2）3个月后复查相关项目；3）如有不适症状及时就医；4）我们会定期跟进您的健康状况。';
    }

    generateClosing(customerData, tone) {
        switch (tone) {
            case 'professional':
                return '如有疑问，请及时联系我们。祝您身体健康！';
            case 'friendly':
                return '希望我的建议对您有帮助，有任何问题都可以随时联系我。祝您健康快乐！';
            case 'simple':
                return '有问题可以随时打电话问我们。';
            case 'reassuring':
                return '请相信，通过我们的共同努力，您的健康一定会越来越好。有任何担心都可以联系我们。';
            default:
                return '如有疑问，请及时联系我们。';
        }
    }

    shortenContent(content) {
        // 简化内容，保留要点
        return content.split('。').slice(0, 2).join('。') + '。';
    }

    expandContent(content, customerData) {
        // 扩展内容，添加更多细节
        const age = customerData.age;
        const gender = customerData.gender;
        
        let expansion = '';
        if (age >= 50) {
            expansion += '考虑到您的年龄，建议特别关注心血管和骨骼健康。';
        }
        if (gender === '女') {
            expansion += '女性需要特别关注乳腺和子宫卵巢健康。';
        }
        
        return content + expansion;
    }

    // 模拟AI生成短信
    async generateAISMS(customerData, options) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const smsContent = this.createAISMS(customerData, options);
                resolve(smsContent);
            }, 1500);
        });
    }

    createAISMS(customerData, options) {
        const { type, length, purpose, requirements } = options;
        const name = customerData.name || '客户';
        const hospital = customerData.dataSource || '康宁医院';
        const diagnosis = customerData.diagnosisResult || [];
        const age = customerData.age;
        const gender = customerData.gender;
        
        let content = '';
        let contactInfo = '如有疑问请致电400-8888-000咨询。';
        
        // 根据类型生成不同的短信内容
        switch (type) {
            case 'reminder':
                content = this.generateReminderSMS(name, hospital, diagnosis, age, purpose);
                break;
            case 'education':
                content = this.generateEducationSMS(name, hospital, diagnosis, age, gender, purpose);
                break;
            case 'care':
                content = this.generateCareSMS(name, hospital, diagnosis, purpose);
                break;
            case 'emergency':
                content = this.generateEmergencySMS(name, hospital, diagnosis, purpose);
                contactInfo = '请立即致电400-8888-000或到院咨询。';
                break;
        }
        
        // 根据长度要求调整内容
        if (length === 'short') {
            // 短信版本：简洁明了
            content = this.shortenSMSContent(content);
        } else {
            // 长信息版本：添加联系方式和更多细节
            content += contactInfo;
        }
        
        // 应用特殊要求
        if (requirements) {
            content = this.applySMSRequirements(content, requirements);
        }
        
        return content;
    }

    generateReminderSMS(name, hospital, diagnosis, age, purpose) {
        const timeBase = this.getSMSTimeExpression();
        const healthFocus = this.getHealthFocusByAge(age);
        
        if (purpose && purpose.includes('复查')) {
            return `【${hospital}】${name}您好！根据您的体检结果${diagnosis.length > 0 ? `(${diagnosis.slice(0,2).join('、')}等)` : ''}，建议您${timeBase}复查相关项目。${healthFocus}定期监测有助于及早发现和预防疾病。`;
        } else if (purpose && purpose.includes('体检')) {
            return `【${hospital}】${name}您好！您的年度健康体检即将到期，建议${timeBase}预约体检。${healthFocus}早检查早发现早治疗，让健康更有保障。`;
        } else {
            return `【${hospital}】${name}您好！提醒您关注健康，定期体检。${healthFocus}建议每年进行全面健康检查，及时了解身体状况。`;
        }
    }

    generateEducationSMS(name, hospital, diagnosis, age, gender, purpose) {
        const healthTips = this.getHealthTipsByProfile(diagnosis, age, gender);
        const seasonalAdvice = this.getSeasonalHealthAdvice();
        
        if (purpose && purpose.includes('血脂')) {
            return `【${hospital}】${name}您好！血脂管理小贴士：①饮食控制：少油少盐，多吃蔬果；②适量运动：每周至少150分钟有氧运动；③规律作息：充足睡眠7-8小时；④定期监测：3-6个月复查血脂。${seasonalAdvice}`;
        } else if (purpose && purpose.includes('血压')) {
            return `【${hospital}】${name}您好！血压管理要点：①低盐饮食：每日钠摄入<2300mg；②控制体重：BMI保持在18.5-24；③戒烟限酒：避免血压波动；④情绪管理：保持心情平和。坚持测量记录血压变化。`;
        } else {
            return `【${hospital}】${name}您好！健康生活小贴士：${healthTips}${seasonalAdvice}养成良好的生活习惯，是健康长寿的基础。`;
        }
    }

    generateCareSMS(name, hospital, diagnosis, purpose) {
        const careMessage = this.getCareMessageByDiagnosis(diagnosis);
        const encouragement = this.getEncouragementMessage();
        
        if (purpose && purpose.includes('节日')) {
            return `【${hospital}】${name}您好！在这个特殊的日子里，${hospital}全体医护人员向您致以诚挚的问候！${careMessage}愿您身体健康，阖家幸福！我们始终关注您的健康，有任何需要请随时联系我们。`;
        } else {
            return `【${hospital}】${name}您好！我们一直关心着您的健康状况。${careMessage}${encouragement}请记住，健康路上您不是一个人在战斗，我们的医护团队随时为您提供专业支持和贴心服务。`;
        }
    }

    generateEmergencySMS(name, hospital, diagnosis, purpose) {
        const urgency = this.getUrgencyLevel(diagnosis);
        const actionRequired = this.getRequiredAction(diagnosis);
        
        if (purpose && purpose.includes('异常结果')) {
            return `【${hospital}】${name}您好！您的体检报告显示${diagnosis.slice(0,2).join('、')}等项目${urgency}，需要您的重视。${actionRequired}请务必重视，及时采取行动。您的健康是我们最关心的事！`;
        } else {
            return `【${hospital}】${name}您好！根据您的健康状况，建议您${actionRequired}这对您的健康非常重要，请不要延误。我们的专家团队随时为您提供专业指导。`;
        }
    }

    // 辅助方法
    getSMSTimeExpression() {
        const expressions = ['近期', '本月内', '1-2周内', '尽快'];
        return expressions[Math.floor(Math.random() * expressions.length)];
    }

    getHealthFocusByAge(age) {
        if (age >= 60) return '随着年龄增长，更需要关注心脑血管和骨骼健康。';
        if (age >= 40) return '中年阶段是疾病高发期，预防胜于治疗。';
        if (age >= 25) return '年轻时打好健康基础，受益终生。';
        return '养成良好的健康习惯，从年轻开始。';
    }

    getHealthTipsByProfile(diagnosis, age, gender) {
        let tips = '①均衡饮食：多蔬果少油腻；②适量运动：每日30分钟；③充足睡眠：7-8小时；④心情愉悦：减少压力。';
        
        if (diagnosis.includes('血脂异常')) {
            tips = '①控制饮食：减少饱和脂肪；②增加运动：有氧+力量训练；③定期监测：血脂变化。';
        } else if (diagnosis.includes('高血压')) {
            tips = '①低盐饮食：日摄盐<6g；②控制体重：BMI<24；③规律作息：避免熬夜。';
        }
        
        return tips;
    }

    getSeasonalHealthAdvice() {
        const month = new Date().getMonth() + 1;
        if (month >= 3 && month <= 5) return '春季养生：注意保暖，预防感冒。';
        if (month >= 6 && month <= 8) return '夏季保健：防暑降温，多补水分。';
        if (month >= 9 && month <= 11) return '秋季调养：滋阴润燥，增强免疫。';
        return '冬季保健：温补为主，防寒保暖。';
    }

    getCareMessageByDiagnosis(diagnosis) {
        if (diagnosis.length > 0) {
            return `虽然您的体检发现了${diagnosis[0]}等情况，但请相信，通过科学的管理和治疗，大多数健康问题都能得到很好的控制。`;
        }
        return '您的健康状况总体良好，继续保持健康的生活方式非常重要。';
    }

    getEncouragementMessage() {
        const messages = [
            '健康管理是一个持续的过程，您的每一个积极行动都值得赞赏。',
            '相信通过我们的共同努力，您的健康会越来越好。',
            '每一次的坚持都是对健康最好的投资。',
            '您的健康意识很强，这是迈向健康生活的重要一步。'
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    getUrgencyLevel(diagnosis) {
        if (diagnosis.some(d => d.includes('重度') || d.includes('严重'))) {
            return '存在重要异常';
        } else if (diagnosis.some(d => d.includes('中度') || d.includes('明显'))) {
            return '发现明显异常';
        }
        return '有异常指标';
    }

    getRequiredAction(diagnosis) {
        if (diagnosis.some(d => d.includes('血压') || d.includes('血糖'))) {
            return '尽快到心内科或内分泌科就诊，制定个性化治疗方案。';
        } else if (diagnosis.some(d => d.includes('肿瘤') || d.includes('结节'))) {
            return '建议立即到相关专科进行进一步检查和评估。';
        }
        return '建议及时到相关科室就诊，进行详细检查和专业评估。';
    }

    shortenSMSContent(content) {
        // 短信版本，保留核心信息，控制在60字以内
        const parts = content.split('。');
        let shortContent = parts[0] + '。';
        
        // 如果第一句话太长，进一步简化
        if (shortContent.length > 55) {
            // 提取关键信息
            const match = shortContent.match(/【(.+?)】(.+?)您好！(.+)/);
            if (match) {
                const hospital = match[1];
                const name = match[2];
                const message = match[3].substring(0, 35);
                shortContent = `【${hospital}】${name}您好！${message}`;
            }
        }
        
        return shortContent;
    }

    applySMSRequirements(content, requirements) {
        // 根据特殊要求调整内容
        if (requirements.includes('温和')) {
            content = content.replace(/需要您的重视/g, '希望您关注');
            content = content.replace(/请务必/g, '建议您');
        }
        
        if (requirements.includes('联系方式')) {
            if (!content.includes('电话') && !content.includes('咨询')) {
                content += '咨询热线：400-8888-000。';
            }
        }
        
        if (requirements.includes('紧急')) {
            content = content.replace(/建议/g, '请立即').replace(/尽快/g, '马上');
        }
        
        return content;
    }
}

// 导出数据和类
window.followupScriptData = followupScriptData;
window.ScriptGenerator = ScriptGenerator; 