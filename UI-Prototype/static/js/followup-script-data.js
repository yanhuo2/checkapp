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
                    content: `您好，{customerName}，我是{hospitalName}的健康管理师{doctorName}。
                    
我看到您在{examDate}的体检中发现了血脂异常的情况，{abnormalItems}，想和您沟通一下后续的健康管理建议。

首先，请不要过分担心，血脂异常是可以通过生活方式调整和医学干预来改善的。

具体建议：
1. 饮食调整：减少高脂肪、高胆固醇食物摄入，增加蔬菜、水果和粗粮
2. 运动锻炼：建议每周至少150分钟中等强度运动
3. 体重控制：如果超重，建议减重5-10%

{customAdvice}

建议您在{followupDate}复查血脂，请问您有什么疑问吗？`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'examDate', 'abnormalItems', 'customAdvice', 'followupDate']
                },
                {
                    id: 'major_positive_2', 
                    name: '高血压随访话术',
                    category: '重大阳性检后随访',
                    content: `{customerName}您好，我是{hospitalName}的{doctorName}。
                    
您的体检报告显示血压为{bloodPressure}，属于{bpLevel}范围，需要我们共同关注和管理。

血压管理建议：
1. 生活方式：低盐饮食（每日盐摄入<6克）、戒烟限酒、规律作息
2. 运动指导：适量有氧运动，如快走、游泳，每次30分钟
3. 体重管理：BMI控制在18.5-24之间
4. 情绪管理：保持心情愉快，避免过度紧张

{medicationAdvice}

请您坚持每日监测血压，建议{reexamTime}复查。您现在有在服用任何药物吗？`,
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
                    content: `尊敬的{customerName}，您好！我是{hospitalName}VIP健康管理中心的{doctorName}。
                    
感谢您选择我们的VIP体检服务。您的体检报告已经出来了，整体情况{overallStatus}。

VIP专属服务：
1. 专家解读：{expertInterpretation}
2. 个性化方案：{personalizedPlan}
3. 绿色通道：如需进一步检查，我们为您提供专家门诊绿色通道
4. 24小时咨询：您可以随时致电我们的VIP热线

{specificFindings}

我们已为您制定了详细的健康管理方案，稍后会发送到您的邮箱。请问您希望什么时候来院详细沟通？`,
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