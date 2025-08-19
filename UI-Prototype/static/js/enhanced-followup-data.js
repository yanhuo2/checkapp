// 增强的随访话术和数据
const enhancedFollowupData = {
    // 增强的预设话术模板
    presetScripts: {
        '重大阳性检后随访': {
            templates: [
                {
                    id: 'major_positive_1',
                    name: '血脂异常详细随访话术',
                    category: '重大阳性检后随访',
                    content: `您好，{customerName}，我是{hospitalName}的健康管理师{doctorName}。

我详细查看了您在{examDate}的体检报告，发现您的血脂指标出现了一些异常情况，具体包括：{abnormalItems}。我想和您详细沟通一下这个问题以及后续的健康管理建议。

首先，请您不要过分担心和焦虑。血脂异常是一个非常常见的健康问题，在我国成年人中发病率约为40%，通过科学的生活方式调整和必要的医学干预，是完全可以得到有效控制和改善的。

关于您的检查结果，我来为您详细解释一下：
1. 总胆固醇{totalCholesterol}mmol/L（正常范围：3.1-5.2mmol/L）
2. 低密度脂蛋白胆固醇{ldlCholesterol}mmol/L（正常范围：2.1-3.4mmol/L）
3. 高密度脂蛋白胆固醇{hdlCholesterol}mmol/L（正常范围：1.04-1.55mmol/L）
4. 甘油三酯{triglycerides}mmol/L（正常范围：0.56-1.7mmol/L）

根据您的具体情况，我为您制定了以下详细的健康管理建议：

【饮食调整方案】
1. 减少饱和脂肪摄入：每日饱和脂肪摄入量应控制在总热量的7%以下，具体来说就是要减少肥肉、动物内脏、全脂奶制品的摄入
2. 增加膳食纤维：每日至少摄入25-35克膳食纤维，多吃燕麦、豆类、蔬菜、水果
3. 选择健康油脂：用橄榄油、菜籽油替代动物油，每周吃2-3次深海鱼类
4. 控制精制糖：减少甜食、饮料的摄入，选择复合碳水化合物

【运动锻炼计划】
1. 有氧运动：每周至少150分钟中等强度运动，如快走、游泳、骑自行车
2. 力量训练：每周2-3次抗阻运动，有助于提高肌肉量和基础代谢
3. 运动强度：心率控制在（220-年龄）×60%-70%的范围内
4. 运动时间：建议每次运动30-45分钟，可以分次进行

【生活方式调整】
1. 戒烟限酒：吸烟会显著增加心血管疾病风险，建议完全戒烟；饮酒要适量
2. 控制体重：如果您超重，减重5-10%就能显著改善血脂水平
3. 规律作息：保证充足睡眠，避免熬夜，减少精神压力
4. 定期监测：建议每3个月复查一次血脂，监测改善情况

{customAdvice}

关于复查时间，我建议您在{followupDate}来院复查血脂四项。如果通过3个月的生活方式调整，血脂水平仍未达到理想范围，我们可能需要考虑药物治疗。

您现在有什么疑问吗？比如对饮食调整、运动计划或者其他方面有什么不清楚的地方？我们的健康管理团队会持续为您提供支持和指导。`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'examDate', 'abnormalItems', 'totalCholesterol', 'ldlCholesterol', 'hdlCholesterol', 'triglycerides', 'customAdvice', 'followupDate']
                },
                {
                    id: 'major_positive_2', 
                    name: '高血压深度随访话术',
                    category: '重大阳性检后随访',
                    content: `{customerName}您好，我是{hospitalName}的健康管理师{doctorName}。

我仔细查看了您的体检报告，您的血压测量值为{bloodPressure}，根据《中国高血压防治指南》的标准，这属于{bpLevel}范围。我想和您详细沟通一下高血压的相关知识和管理方案。

【高血压的健康风险】
高血压被称为"无声的杀手"，因为它通常没有明显症状，但会对身体造成持续的损害：
1. 心脏：增加心肌梗死、心力衰竭的风险
2. 大脑：增加脑卒中（中风）的风险
3. 肾脏：可能导致慢性肾病
4. 眼睛：可能引起视网膜病变
5. 血管：加速动脉硬化进程

【个性化血压管理方案】
根据您的具体情况，我为您制定了以下管理方案：

1. 生活方式干预（这是基础，非常重要）：
   - 低盐饮食：每日盐摄入量控制在6克以下（约一啤酒瓶盖的量）
   - 戒烟限酒：完全戒烟，男性每日酒精摄入<25克，女性<15克
   - 减重：如果超重，减重5-10kg可使收缩压下降5-20mmHg
   - 规律运动：每周至少150分钟中等强度有氧运动
   - 心理平衡：学会减压，保持心情愉快

2. 饮食指导（DASH饮食模式）：
   - 多吃蔬菜水果：每日蔬菜400-500克，水果200-350克
   - 选择全谷物：用糙米、燕麦替代精白米面
   - 适量优质蛋白：鱼类、瘦肉、豆制品、低脂奶制品
   - 健康脂肪：坚果、橄榄油等不饱和脂肪

3. 运动处方：
   - 有氧运动：快走、慢跑、游泳、太极拳，每次30-45分钟
   - 强度控制：运动时能正常交谈，微微出汗为宜
   - 频率：每周5-7次
   - 注意事项：避免憋气用力的动作，运动前后要充分热身和放松

4. 血压监测：
   - 家庭血压监测：建议购买上臂式电子血压计
   - 测量时间：每日早晨和晚上各测一次
   - 测量方法：静坐5分钟后测量，连续测3次取平均值
   - 记录方式：建立血压日记，记录血压值和相关情况

{medicationAdvice}

【复查安排】
建议您{reexamTime}复查，届时我们会评估您的血压控制情况，并根据需要调整管理方案。

您现在有在服用任何药物吗？有没有感到头晕、头痛等不适症状？对于血压管理，您还有什么疑问或担心的地方吗？`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'bloodPressure', 'bpLevel', 'medicationAdvice', 'reexamTime']
                },
                {
                    id: 'major_positive_3',
                    name: '糖尿病前期综合管理话术',
                    category: '重大阳性检后随访',
                    content: `{customerName}您好，我是{hospitalName}的健康管理师{doctorName}。

我看到您的检查结果显示空腹血糖为{fastingGlucose}mmol/L，糖化血红蛋白为{hba1c}%，这些指标提示您目前处于糖尿病前期状态。我想和您详细讲解一下这个情况以及我们的干预方案。

【什么是糖尿病前期】
糖尿病前期是介于正常血糖和糖尿病之间的一种状态，具体标准是：
- 空腹血糖：6.1-6.9mmol/L
- 糖化血红蛋白：6.0%-6.4%
- 餐后2小时血糖：7.8-11.0mmol/L

这个阶段非常关键，因为：
1. 可逆性：通过积极干预，有很大机会逆转为正常血糖
2. 预防性：可以显著延缓或预防2型糖尿病的发生
3. 并发症预防：减少心血管疾病、肾病等并发症风险

【个性化干预方案】
根据您的具体情况，我为您制定了详细的生活方式干预方案：

1. 营养管理：
   - 总热量控制：根据您的身高体重，建议每日热量摄入{dailyCalories}千卡
   - 碳水化合物：占总热量的45-60%，选择低升糖指数食物
   - 蛋白质：占总热量的15-20%，优选优质蛋白
   - 脂肪：占总热量的20-35%，减少饱和脂肪
   - 膳食纤维：每日25-35克，有助于控制血糖

2. 具体饮食建议：
   - 主食：选择全谷物，如糙米、燕麦、荞麦等
   - 蔬菜：每餐至少一半是蔬菜，优选绿叶蔬菜
   - 蛋白质：鱼类、瘦肉、豆制品、蛋类
   - 水果：选择低糖水果，控制在200-350克/日
   - 坚果：每日一小把（约30克）

3. 运动计划：
   - 有氧运动：每周至少150分钟，如快走、游泳、骑车
   - 抗阻运动：每周2-3次，增加肌肉量，改善胰岛素敏感性
   - 运动时机：餐后1-2小时运动效果最佳
   - 强度控制：中等强度，运动时微微出汗但能正常交谈

4. 体重管理：
   - 目标：如果超重，减重5-10%
   - 方法：合理饮食+规律运动
   - 进度：每周减重0.5-1kg为宜
   - 监测：每周测量体重和腰围

5. 血糖监测：
   - 频率：每周2-3次空腹血糖和餐后2小时血糖
   - 记录：建立血糖日记，记录饮食、运动和血糖变化
   - 目标：空腹血糖<6.1mmol/L，餐后2小时血糖<7.8mmol/L

【生活方式要点】
1. 规律作息：保证7-8小时充足睡眠
2. 压力管理：学会放松技巧，避免长期精神紧张
3. 戒烟限酒：完全戒烟，限制饮酒
4. 定期体检：每3个月复查血糖、糖化血红蛋白

【复查安排】
建议您{nextVisit}复查，包括：
- 空腹血糖、糖化血红蛋白
- 血脂、肾功能、肝功能
- 体重、血压、腰围测量

通过这些综合干预措施，研究显示可以将糖尿病发病风险降低58%。您对这个管理方案有什么疑问吗？在饮食调整或运动计划方面需要更详细的指导吗？`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'fastingGlucose', 'hba1c', 'dailyCalories', 'nextVisit']
                }
            ]
        },
        '重大阳性复查提醒': {
            templates: [
                {
                    id: 'recheck_1',
                    name: '结节复查详细提醒话术',
                    category: '重大阳性复查提醒',
                    content: `{customerName}您好，我是{hospitalName}的健康管理师{doctorName}。

我查看了您的健康档案，发现您在{initialExamDate}的检查中发现{noduleLocation}有{noduleSize}的结节，当时医生建议{followupInterval}复查。现在距离上次检查已经{timePassed}，是时候安排复查了。

【关于结节的基本知识】
首先，我想和您分享一些关于结节的基本知识，帮助您正确认识这个问题：

1. 结节的普遍性：
   - 甲状腺结节：在成年人中发现率约为20-76%
   - 肺结节：在健康人群中发现率约为8-51%
   - 乳腺结节：在女性中发现率约为40-60%
   - 肝脏结节：在成年人中发现率约为10-20%

2. 良恶性比例：
   - 绝大多数结节（95%以上）都是良性的
   - 恶性结节通常有特定的影像学特征
   - 定期复查是最重要的监测手段

【复查的重要意义】
定期复查对于结节管理具有重要意义：

1. 动态监测：
   - 观察结节大小、形态、回声等变化
   - 评估结节的生长速度和特征
   - 及时发现可疑变化

2. 风险评估：
   - 根据结节变化调整风险分级
   - 确定下一步的管理策略
   - 必要时进行进一步检查

3. 心理安慰：
   - 大多数结节复查结果都是稳定的
   - 定期检查可以让您更安心
   - 及时解答您的疑问和担忧

【您的具体情况分析】
根据您的检查结果：
- 结节位置：{noduleLocation}
- 结节大小：{noduleSize}
- 结节性质：{noduleCharacteristics}
- 初次评估：{initialAssessment}

按照医学指南，像您这种情况的结节：
- 恶性风险评估：{riskLevel}
- 推荐随访间隔：{followupInterval}
- 需要关注的变化：大小增长>20%，形态改变，回声异常等

【建议复查项目】
根据您的具体情况，建议复查以下项目：
{examItems}

【复查准备事项】
为了确保检查质量，请您注意以下事项：
1. 检查前准备：{prepInstructions}
2. 携带资料：身份证、既往检查报告、影像资料
3. 时间安排：建议上午检查，避免排队等候时间过长
4. 心理准备：保持平和心态，大多数复查结果都是好的

【预约安排】
我们可以为您预约{availableDate}的检查，您看这个时间方便吗？如果不方便，我们还有{alternativeDate}的时间可以选择。

预约成功后，我们会：
1. 发送短信提醒您检查时间和注意事项
2. 检查当天为您提供绿色通道服务
3. 检查结果出来后第一时间联系您
4. 安排专家为您解读报告

您对复查有什么疑问或担心吗？比如对检查过程、费用、或者结果的担忧？我们都可以为您详细解答。`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'initialExamDate', 'noduleLocation', 'noduleSize', 'followupInterval', 'timePassed', 'noduleCharacteristics', 'initialAssessment', 'riskLevel', 'examItems', 'prepInstructions', 'availableDate', 'alternativeDate']
                }
            ]
        },
        'VIP检后随访': {
            templates: [
                {
                    id: 'vip_1',
                    name: 'VIP客户专属深度服务话术',
                    category: 'VIP检后随访',
                    content: `尊敬的{customerName}，您好！我是{hospitalName}VIP健康管理中心的专属健康管理师{doctorName}。

非常感谢您选择我们的VIP体检服务，您的体检报告已经经过我们专家团队的详细分析和解读。我想为您提供一个全面的健康状况分析和个性化的健康管理方案。

【体检结果综合分析】
经过我们多学科专家团队的会诊分析，您的整体健康状况{overallStatus}。具体分析如下：

1. 优势健康指标：
{positiveFindings}

2. 需要关注的指标：
{concerningFindings}

3. 潜在风险因素：
{riskFactors}

【专家解读服务】
作为我们的VIP客户，您享有以下专属服务：

1. 多学科专家会诊：
   - 心内科专家：{cardiologistRecommendation}
   - 内分泌专家：{endocrinologistRecommendation}
   - 营养师：{nutritionistRecommendation}
   - 运动康复师：{exerciseSpecialistRecommendation}

2. 个性化健康管理方案：
{personalizedPlan}

【VIP专属增值服务】
1. 绿色通道服务：
   - 如需进一步检查，我们为您提供专家门诊绿色通道
   - 预约挂号、检查安排优先处理
   - 专人陪同就诊，全程贴心服务

2. 24小时健康咨询热线：
   - 专属健康管理师：{doctorName}（手机：{doctorPhone}）
   - VIP客服热线：{vipHotline}
   - 微信健康顾问：{wechatConsultant}

3. 定制化随访服务：
   - 每月健康状况电话随访
   - 季度健康指标监测
   - 年度健康体检优先预约

4. 健康教育资源：
   - 专属健康管理APP账号
   - 定期健康讲座邀请
   - 个性化健康资料推送

【具体健康指导】
根据您的检查结果，我为您制定了以下具体的健康指导：

1. 饮食营养指导：
{detailedNutritionPlan}

2. 运动康复计划：
{detailedExercisePlan}

3. 生活方式优化：
{lifestyleOptimization}

4. 医学监测方案：
{medicalMonitoringPlan}

【后续服务安排】
1. 近期安排：
   - {nearTermPlan}

2. 中期规划：
   - {mediumTermPlan}

3. 长期健康管理：
   - {longTermPlan}

【专家门诊预约】
根据您的检查结果，我建议您在{recommendedTimeframe}内到以下科室进行专家咨询：
{specialistReferrals}

我们已经为您预留了专家门诊的绿色通道，您只需要提前一天告知我们，我们就可以为您安排。

【健康管理方案交付】
我们已经为您制定了详细的个性化健康管理方案，包括：
- 30页详细健康分析报告
- 个性化营养配餐方案
- 科学运动处方
- 定期监测时间表
- 专家联系方式

这份方案将在今天下午通过邮件发送到您的邮箱{customerEmail}，同时我们也会邮寄纸质版本到您的地址。

请问您希望什么时候来院进行面对面的详细沟通？我们可以安排在{suggestedAppointmentTimes}，届时我将为您详细解读报告并回答您的所有疑问。

您现在有什么问题需要我立即为您解答吗？`,
                    variables: ['customerName', 'hospitalName', 'doctorName', 'overallStatus', 'positiveFindings', 'concerningFindings', 'riskFactors', 'cardiologistRecommendation', 'endocrinologistRecommendation', 'nutritionistRecommendation', 'exerciseSpecialistRecommendation', 'personalizedPlan', 'doctorPhone', 'vipHotline', 'wechatConsultant', 'detailedNutritionPlan', 'detailedExercisePlan', 'lifestyleOptimization', 'medicalMonitoringPlan', 'nearTermPlan', 'mediumTermPlan', 'longTermPlan', 'recommendedTimeframe', 'specialistReferrals', 'customerEmail', 'suggestedAppointmentTimes']
                }
            ]
        }
    },

    // 增强的短信模板
    smsTemplates: {
        '体检提醒': [
            {
                id: 'exam_reminder_1',
                name: '体检前一天详细提醒',
                content: '【{hospitalName}】{customerName}您好！您预约明日{examTime}体检({examPackage})。重要提醒：①空腹12小时(晚8点后禁食禁水)②穿宽松衣物③携带身份证④如有慢性病正常服药。地址：{address}，咨询：{phone}。祝您体检顺利！'
            },
            {
                id: 'exam_reminder_2', 
                name: '体检当日温馨提醒',
                content: '【{hospitalName}】{customerName}您好！今日体检温馨提醒：①7:30前到达避免排队②空腹状态勿进食③如有不适及时告知医生④检查过程请配合医护人员。体检中心地址：{address}，服务热线：{phone}。'
            },
            {
                id: 'exam_reminder_3',
                name: '特殊检查项目提醒',
                content: '【{hospitalName}】{customerName}您好！您的体检包含{specialExams}，特别提醒：{specialInstructions}。如有疑问请致电{phone}咨询。感谢您的配合！'
            }
        ],
        '报告提醒': [
            {
                id: 'report_ready_1',
                name: '报告已出详细通知',
                content: '【{hospitalName}】{customerName}您好！您的体检报告已出炉。{reportSummary}。获取方式：①官网下载②APP查看③到院领取。如有异常建议及时就医。健康咨询：{phone}。'
            },
            {
                id: 'report_ready_2',
                name: '异常结果重点提醒',
                content: '【{hospitalName}】{customerName}您好！您的体检发现{abnormalItems}，建议{urgencyLevel}。我们的健康管理师将在2个工作日内与您联系，详细解读报告。咨询热线：{phone}。'
            }
        ],
        '随访提醒': [
            {
                id: 'followup_1',
                name: '复查预约详细提醒',
                content: '【{hospitalName}】{customerName}您好！根据您{lastExamDate}的体检结果，建议{followupTime}复查{examItems}。复查意义：{purpose}。预约方式：回复Y确认或致电{phone}。我们将为您提供专业指导。'
            },
            {
                id: 'followup_2',
                name: '健康指导详细提醒',
                content: '【{hospitalName}】{customerName}您好！根据体检结果为您定制健康方案：{healthAdvice}。详细方案已发送至您的邮箱，也可登录APP查看。如需专业指导请致电{phone}。健康路上我们与您同行！'
            },
            {
                id: 'followup_3',
                name: '用药提醒服务',
                content: '【{hospitalName}】{customerName}您好！用药提醒：{medicationReminder}。注意事项：{precautions}。如有不适请及时联系我们。健康热线：{phone}。'
            }
        ],
        '健康管理': [
            {
                id: 'health_mgmt_1',
                name: '慢病管理详细指导',
                content: '【{hospitalName}】{customerName}您好！您的{condition}管理要点：{managementPoints}。监测指标：{monitoringItems}。下次复查：{nextExam}。健康贴士：{healthTips}。专线咨询：{phone}。'
            },
            {
                id: 'health_mgmt_2',
                name: '生活方式详细指导',
                content: '【{hospitalName}】{customerName}您好！健康生活建议：{lifestyleAdvice}。本周目标：{weeklyGoals}。记录方式：{trackingMethod}。我们会定期关注您的进展。加油！咨询：{phone}。'
            },
            {
                id: 'health_mgmt_3',
                name: '营养指导专项提醒',
                content: '【{hospitalName}】{customerName}您好！营养师为您推荐：{nutritionAdvice}。本周食谱：{weeklyMenu}。注意事项：{nutritionNotes}。营养咨询热线：{phone}。'
            }
        ],
        '心理健康': [
            {
                id: 'mental_health_1',
                name: '心理关怀温馨提醒',
                content: '【{hospitalName}】{customerName}您好！关注您的心理健康：{mentalHealthTips}。如感到焦虑或压力，我们提供专业心理咨询服务。预约热线：{phone}。您的健康，我们共同守护！'
            }
        ]
    },

    // 随访记录数据示例
    followUpRecords: [
        // 完整治疗场景：从首次沟通到治疗完成
        {
            id: 'scenario_1_1',
            customerId: 1,
            followUpDate: '2024-01-15 09:00:00',
            followUpType: '首次沟通',
            contactResult: 'success',
            content: `【首次体检异常沟通记录】
与李先生进行首次沟通，告知体检发现血脂异常，建议进一步检查和治疗。

【异常指标】
- 总胆固醇：6.8mmol/L（正常<5.2）
- 甘油三酯：3.2mmol/L（正常<1.7）
- 低密度脂蛋白：4.1mmol/L（正常<3.4）
- 高密度脂蛋白：0.9mmol/L（正常>1.0）

【沟通要点】
1. 详细解释血脂异常的意义和风险
2. 强调及时治疗的重要性
3. 安排专科检查和评估
4. 建议生活方式初步调整

【客户反应】
客户表示理解，态度积极，愿意配合治疗。询问了治疗方案和预期效果。

【下一步安排】
安排心血管内科专家门诊，进行全面心血管风险评估。`,
            nextFollowUpDate: '2024-01-20',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 20,
            satisfaction: 5,
            hasRecording: true,
            transcription: '医生：李先生您好，这次主要和您沟通一下体检发现的血脂异常问题。\n客户：好的医生，我确实有点担心，这个严重吗？\n医生：您的总胆固醇6.8，甘油三酯3.2，都超出了正常范围。我们需要进一步检查评估心血管风险。\n客户：那我需要怎么做呢？\n医生：首先安排心血管内科专家门诊，同时开始调整生活方式，饮食要清淡一些。\n客户：好的，我会配合治疗的。谢谢医生！',
            taskId: 'T001',
            priority: 'high',
            taskWeight: 15,
            expectedDuration: 20,
            communicationRating: 5,
            qualityRating: 4,
            notes: '客户配合度很高，对治疗建议接受度良好'
        },
        {
            id: 'scenario_1_2',
            customerId: 1,
            followUpDate: '2024-01-20 14:30:00',
            followUpType: '专科检查安排',
            contactResult: 'success',
            content: `【心血管专科检查记录】
为李先生安排心血管内科专家门诊，完成详细的心血管风险评估。

【检查项目】
- 心电图：正常窦性心律
- 心脏彩超：轻度左室肥厚
- 颈动脉彩超：内膜增厚
- 血管弹性检测：动脉硬化指数升高

【专家评估】
心血管风险评估：中高危
建议：开始药物治疗+生活方式干预

【治疗方案】
1. 药物治疗：阿托伐他汀20mg，每晚睡前服用
2. 生活方式：低脂饮食+规律运动
3. 定期监测：2周后随访，3个月后复查

【客户配合度】
客户对治疗方案表示理解和接受，承诺严格按医嘱执行。`,
            nextFollowUpDate: '2024-01-25',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 45,
            satisfaction: 5,
            hasRecording: true,
            transcription: '医生：李先生，专科检查结果出来了，我们来详细讲解一下。\n客户：好的医生，情况怎么样？\n医生：心电图基本正常，但心脏彩超显示轻度左室肥厚，颈动脉有内膜增厚。\n客户：这严重吗？需要怎么治疗？\n医生：属于中高危，需要开始药物治疗。我给您开阿托伐他汀，每晚睡前服用。\n客户：好的，还有其他需要注意的吗？\n医生：生活方式也很重要，低脂饮食，适量运动，2周后我们再随访。\n客户：明白了，我会严格按医嘱执行的。',
            taskId: 'T002',
            priority: 'high',
            taskWeight: 18,
            expectedDuration: 45,
            communicationRating: 5,
            qualityRating: 5,
            notes: '专科检查安排顺利，客户对治疗方案接受度高'
        },
        {
            id: 'scenario_1_3',
            customerId: 1,
            followUpDate: '2024-01-25 10:00:00',
            followUpType: '药物治疗指导',
            contactResult: 'success',
            content: `【降脂药物使用指导记录】
药师详细指导李先生正确使用降脂药物，说明注意事项和副作用。

【用药指导】
1. 服药时间：每晚睡前服用，固定时间
2. 服药方法：整片吞服，不可咀嚼
3. 注意事项：避免与柚子汁同服
4. 副作用监测：注意肌肉疼痛、肝功能异常

【重点强调】
- 不可自行停药或调整剂量
- 定期监测肝功能和肌酸激酶
- 如有不适及时联系医生
- 配合饮食控制和运动

【客户反馈】
客户表示理解，询问了一些具体问题，承诺按时服药。`,
            nextFollowUpDate: '2024-02-10',
            operator: '药师小王',
            operatorType: 'pharmacist',
            duration: 25,
            satisfaction: 5
        },
        {
            id: 'scenario_1_4',
            customerId: 1,
            followUpDate: '2024-02-10 15:20:00',
            followUpType: '用药随访',
            contactResult: 'success',
            content: `【药物治疗2周随访记录】
了解李先生用药情况，评估药物反应和治疗依从性。

【用药情况】
- 按时服药：✓ 无漏服
- 副作用：无明显不适
- 饮食控制：已减少油腻食物
- 体重变化：下降2kg

【生活方式改善】
- 饮食：开始低脂饮食，增加蔬菜水果
- 运动：每天散步30分钟
- 作息：规律作息，减少熬夜

【评估结果】
依从性良好，初步效果显现，建议继续现有治疗方案。

【下一步计划】
继续药物治疗，加强生活方式指导，2周后再次随访。`,
            nextFollowUpDate: '2024-02-25',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 15,
            satisfaction: 5
        },
        {
            id: 'scenario_1_5',
            customerId: 1,
            followUpDate: '2024-02-25 11:15:00',
            followUpType: '生活方式指导',
            contactResult: 'success',
            content: `【营养运动综合指导记录】
营养师和运动康复师联合为李先生制定个性化生活方式方案。

【营养指导】
1. 每日热量控制：1800kcal
2. 饮食结构：地中海饮食模式
3. 食物选择：增加深海鱼类、坚果、橄榄油
4. 烹饪方式：蒸、煮、烤，减少油炸

【运动处方】
1. 有氧运动：每周5次，每次30-45分钟
2. 运动强度：中等强度，心率120-140次/分
3. 运动类型：快走、游泳、骑车
4. 力量训练：每周2次，大肌群训练

【监测指标】
- 体重：每周测量
- 血压：每天测量
- 运动心率：运动时监测
- 饮食记录：前期每日记录

【客户反馈】
客户学习积极，详细询问了饮食搭配和运动技巧。`,
            nextFollowUpDate: '2024-03-10',
            operator: '营养师小张',
            operatorType: 'nutritionist',
            duration: 40,
            satisfaction: 5
        },
        {
            id: 'scenario_1_6',
            customerId: 1,
            followUpDate: '2024-03-10 16:45:00',
            followUpType: '中期效果评估',
            contactResult: 'success',
            content: `【治疗6周效果评估记录】
李先生治疗6周复查，评估治疗效果和指标改善情况。

【复查结果】
- 总胆固醇：6.8→5.1mmol/L ↓25%
- 甘油三酯：3.2→2.1mmol/L ↓34%
- 低密度脂蛋白：4.1→3.0mmol/L ↓27%
- 高密度脂蛋白：0.9→1.1mmol/L ↑22%

【其他指标】
- 体重：减轻5kg
- 血压：稳定在正常范围
- 肝功能：正常
- 肌酸激酶：正常

【治疗评估】
治疗效果显著，各项指标明显改善，客户满意度高。

【调整方案】
继续现有治疗方案，3个月后再次全面评估。`,
            nextFollowUpDate: '2024-04-25',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 30,
            satisfaction: 5
        },
        {
            id: 'scenario_1_7',
            customerId: 1,
            followUpDate: '2024-04-25 09:30:00',
            followUpType: '治疗调整',
            contactResult: 'success',
            content: `【药物剂量优化调整记录】
李先生3个月治疗效果评估，根据结果调整药物剂量。

【治疗效果】
- 血脂指标：已达到目标值
- 心血管风险：显著降低
- 生活质量：明显改善
- 依从性：优秀

【剂量调整】
阿托伐他汀：20mg→10mg/日
理由：血脂已达标，减少药物负担

【注意事项】
- 不可自行停药
- 继续生活方式干预
- 定期监测血脂
- 如有不适及时联系

【客户反应】
对治疗效果非常满意，同意剂量调整方案。`,
            nextFollowUpDate: '2024-05-25',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 20,
            satisfaction: 5
        },
        {
            id: 'scenario_1_8',
            customerId: 1,
            followUpDate: '2024-05-25 14:00:00',
            followUpType: '长期随访',
            contactResult: 'success',
            content: `【长期维持治疗随访记录】
李先生进入长期维持治疗阶段，确保治疗效果持续。

【当前状况】
- 血脂水平：维持在正常范围
- 生活方式：改善良好且持续
- 体重控制：理想状态
- 药物反应：无不良反应

【维持方案】
- 药物：阿托伐他汀10mg/日
- 饮食：继续低脂饮食
- 运动：规律有氧运动
- 监测：6个月复查一次

【预防策略】
- 定期体检
- 健康教育
- 心理支持
- 家庭配合

【展望】
如指标持续稳定，6个月后可考虑进一步减量。`,
            nextFollowUpDate: '2024-08-25',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 15,
            satisfaction: 5
        },
        {
            id: 'scenario_1_9',
            customerId: 1,
            followUpDate: '2024-08-25 10:45:00',
            followUpType: '治疗完成评估',
            contactResult: 'success',
            content: `【治疗目标达成评估记录】
李先生治疗7个月，进行全面治疗效果评估。

【治疗成果】
- 血脂指标：完全正常且稳定
- 心血管风险：显著降低
- 生活质量：明显改善
- 治疗依从性：优秀
- 不良反应：无

【达成目标】
✓ 血脂达标
✓ 心血管风险控制
✓ 生活方式改善
✓ 体重控制理想
✓ 无药物不良反应

【转入维持期】
治疗目标完全达成，转入长期维持阶段。

【维持方案】
- 每6个月复查一次
- 继续健康生活方式
- 必要时调整治疗方案
- 定期健康教育

【客户反馈】
对治疗效果非常满意，表示会继续坚持健康生活方式。`,
            nextFollowUpDate: '2025-02-25',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 25,
            satisfaction: 5
        },
        {
            id: 'scenario_1_10',
            customerId: 1,
            followUpDate: '2025-02-25 11:20:00',
            followUpType: '康复随访',
            contactResult: 'success',
            content: `【康复期长期随访记录】
李先生进入康复期，进行长期健康维护随访。

【健康状况】
- 血脂指标：持续正常
- 心血管健康：良好状态
- 生活方式：维持良好
- 定期体检：各项正常
- 健康意识：显著提高

【康复评估】
治疗非常成功，客户已完全康复，健康状况稳定。

【长期维护】
- 年度体检
- 健康生活方式
- 定期健康咨询
- 预防性管理

【成功要素】
- 早期发现和干预
- 规范化治疗
- 良好的依从性
- 持续的生活方式改善
- 定期的随访管理

【总结】
这是一个非常成功的健康管理案例，从发现问题到完全康复，体现了规范化健康管理的重要性。`,
            nextFollowUpDate: '2026-01-10',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 20,
            satisfaction: 5
        },
        {
            id: 1,
            customerId: 1,
            followUpDate: '2024-03-15 14:30:00',
            followUpType: '重大阳性检后随访',
            contactResult: 'success',
            content: `【血脂异常随访记录】
与刘志强先生进行了详细的血脂异常随访沟通，历时约25分钟。

【检查结果回顾】
- 总胆固醇：6.8mmol/L（↑）
- LDL-C：4.2mmol/L（↑）  
- HDL-C：0.9mmol/L（↓）
- 甘油三酯：2.8mmol/L（↑）

【沟通内容】
1. 详细解释了血脂异常的健康风险，包括心血管疾病、动脉硬化等
2. 制定了个性化的饮食调整方案：
   - 减少饱和脂肪摄入（肥肉、动物内脏）
   - 增加膳食纤维（燕麦、豆类、蔬菜）
   - 选择健康油脂（橄榄油、深海鱼）
   - 控制精制糖摄入

3. 运动指导：
   - 每周150分钟中等强度有氧运动
   - 推荐快走、游泳、骑自行车
   - 每周2-3次力量训练

4. 生活方式调整：
   - 戒烟计划（患者表示愿意尝试）
   - 控制体重（目标减重5kg）
   - 规律作息，减少压力

【客户反馈】
- 对检查结果表示担忧，但态度积极
- 愿意配合饮食和运动调整
- 询问了关于他汀类药物的问题
- 希望了解复查时间安排

【后续计划】
- 3个月后复查血脂四项
- 每月电话随访一次
- 提供营养师咨询服务
- 如生活方式干预效果不佳，考虑药物治疗

【评估】
客户配合度高，理解能力强，预期干预效果良好。`,
            nextFollowUpDate: '2024-04-15',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 25,
            satisfaction: 5
        },
        {
            id: 2,
            customerId: 2,
            followUpDate: '2024-03-12 16:20:00',
            followUpType: '重大阳性复查提醒',
            contactResult: 'success',
            content: `【乳腺增生复查提醒记录】
与王美华女士进行乳腺增生复查提醒沟通，历时约15分钟。

【病史回顾】
- 初次发现时间：2023年12月体检
- 病理性质：双侧乳腺增生，BI-RADS 2级
- 上次检查：2024年1月，建议6个月复查

【沟通要点】
1. 解释乳腺增生的性质：
   - 属于良性病变，恶变风险极低
   - 与内分泌周期变化相关
   - 定期监测是最好的管理方式

2. 复查的重要性：
   - 监测病变变化情况
   - 及时发现异常征象
   - 消除心理担忧

3. 自检指导：
   - 每月月经后7-10天进行自检
   - 检查手法和注意事项
   - 异常情况及时就医

4. 生活方式建议：
   - 保持心情愉快，减少精神压力
   - 规律作息，避免熬夜
   - 适量运动，如瑜伽、散步
   - 饮食均衡，减少咖啡因摄入

【客户反馈】
- 对复查表示理解和配合
- 询问了自检的具体方法
- 担心病变会不会恶化
- 希望了解饮食注意事项

【预约安排】
- 已预约3月20日上午乳腺超声检查
- 提醒检查前注意事项
- 承诺检查结果出来后第一时间联系

【客服备注】
客户情绪稳定，配合度高，已发送检查注意事项短信。`,
            nextFollowUpDate: '2024-09-12',
            operator: '张医生',
            operatorType: 'doctor',
            duration: 15,
            satisfaction: 5
        },
        {
            id: 3,
            customerId: 3,
            followUpDate: '2024-03-14 09:45:00',
            followUpType: '重大阳性检后随访',
            contactResult: 'no_answer',
            content: `【心血管疾病随访未接通记录】
尝试联系陈建国先生进行心血管疾病随访，未能接通。

【联系尝试】
- 第一次拨打：09:45，提示关机
- 第二次拨打：09:50，无人接听
- 第三次拨打：10:00，转入语音信箱

【语音留言内容】
"您好，陈先生，我是北京协和医院的健康管理师李医生。您的体检报告显示有心血管方面的异常，包括冠心病和高血压，需要及时关注和管理。请您方便时回电13800138888，我将为您详细解读报告并制定健康管理方案。谢谢！"

【短信发送】
已发送短信提醒："陈先生您好，我是协和医院李医生，您的体检发现心血管异常，需要及时沟通。请回电13800138888或回复方便时间。"

【后续安排】
- 明日上午再次联系
- 如仍未联系上，考虑邮件或家属联系
- 记录为高优先级随访对象

【风险评估】
考虑到客户的心血管疾病风险较高，需要尽快建立联系并提供专业指导。`,
            nextFollowUpDate: '2024-03-15',
            operator: '李医生',
            operatorType: 'doctor',
            duration: 0,
            satisfaction: null
        },
        {
            id: 4,
            customerId: 1,
            followUpDate: '2024-03-10 10:30:00',
            followUpType: '健康教育随访',
            contactResult: 'success',
            content: `【健康教育随访记录】
客服小王与刘志强先生进行健康教育随访，历时12分钟。

【教育内容】
1. 血脂管理知识普及：
   - 解释了好胆固醇和坏胆固醇的区别
   - 介绍了DASH饮食的基本原则
   - 推荐了适合的运动方式

2. 用药指导：
   - 如需服用他汀类药物的注意事项
   - 可能的副作用和监测指标
   - 服药时间和饮食搭配

3. 生活方式强化：
   - 戒烟的重要性和方法
   - 压力管理技巧
   - 睡眠质量改善建议

【客户互动】
- 询问了关于运动强度的问题
- 对戒烟表示有一定困难
- 希望获得更多营养食谱

【资料推送】
- 发送了《血脂管理手册》电子版
- 推荐了健康管理APP
- 提供了戒烟热线电话

【满意度调查】
客户对服务表示满意，评分4.5/5分。`,
            nextFollowUpDate: '2024-04-10',
            operator: '客服小王',
            operatorType: 'customer_service',
            duration: 12,
            satisfaction: 4.5
        },
        {
            id: 5,
            customerId: 2,
            followUpDate: '2024-03-08 19:30:00',
            followUpType: '客户主动咨询',
            contactResult: 'success',
            content: `【客户主动咨询记录】
王美华女士主动致电咨询乳腺健康相关问题。

【咨询内容】
1. 乳腺增生与月经周期的关系：
   - 解释了激素水平变化对乳腺的影响
   - 说明了月经前乳房胀痛的正常性
   - 建议记录症状与月经周期的关系

2. 饮食调整咨询：
   - 询问是否需要完全避免豆制品
   - 解释了植物雌激素的安全性
   - 推荐了有益乳腺健康的食物

3. 运动选择：
   - 推荐了适合的运动类型（瑜伽、游泳）
   - 避免剧烈的胸部运动
   - 选择合适的运动内衣

【专业建议】
- 保持规律的生活作息
- 定期自检，但不要过度焦虑
- 如有异常及时就医

【客户反馈】
客户表示咨询很有帮助，消除了一些担忧，对医院的专业服务表示赞赏。

【后续安排】
提醒按时复查，如有疑问随时联系。`,
            nextFollowUpDate: null,
            operator: '值班医生',
            operatorType: 'doctor',
            duration: 18,
            satisfaction: 5
        }
    ]
};

// 录音文件数据结构
const callRecordingData = {
    "REC001": {
        id: "REC001",
        callId: "CALL001", 
        recordingUrl: "/recordings/call_001.mp3",
        duration: 480, // 秒
        fileSize: "2.3MB",
        uploadTime: "2024-03-20 14:35:00",
        quality: "HD", // HD/SD
        transcriptionStatus: "completed", // processing/completed/failed
        transcriptionText: "医生：张女士您好，这边是康宁医院的健康管理师...\n客户：您好，我是张丽...\n医生：您的血脂检查结果显示有些异常...\n客户：我需要怎么注意饮食呢？...",
        transcriptionAccuracy: 0.95, // 转文字准确率
        speakerSeparation: true, // 是否支持说话人分离
        highlights: [ // 关键词高亮
            { keyword: "血脂异常", timestamp: 45, importance: "high" },
            { keyword: "饮食控制", timestamp: 120, importance: "medium" },
            { keyword: "复查时间", timestamp: 380, importance: "high" }
        ]
    },
    "REC002": {
        id: "REC002", 
        callId: "CALL002",
        recordingUrl: "/recordings/call_002.mp3",
        duration: 320,
        fileSize: "1.8MB", 
        uploadTime: "2024-03-22 10:15:00",
        quality: "HD",
        transcriptionStatus: "completed",
        transcriptionText: "医生：李先生您好，这是您体检后的随访电话...\n客户：好的，我刚收到报告...\n医生：我们来详细分析一下您的检查结果...",
        transcriptionAccuracy: 0.92,
        speakerSeparation: true,
        highlights: [
            { keyword: "体检报告", timestamp: 15, importance: "high" },
            { keyword: "血压偏高", timestamp: 80, importance: "high" },
            { keyword: "运动建议", timestamp: 200, importance: "medium" }
        ]
    },
    "REC003": {
        id: "REC003",
        callId: "CALL003", 
        recordingUrl: "/recordings/call_003.mp3",
        duration: 600,
        fileSize: "3.1MB",
        uploadTime: "2024-03-21 16:30:00", 
        quality: "SD",
        transcriptionStatus: "processing",
        transcriptionText: "",
        transcriptionAccuracy: 0,
        speakerSeparation: false,
        highlights: []
    }
};

// 更新现有的通话记录数据，添加录音信息
// 延迟执行以确保 callRecordsData 已经定义
setTimeout(() => {
    if (typeof callRecordsData !== 'undefined' && callRecordsData.length > 0) {
        console.log('正在为通话记录添加录音信息...');
        // 为已有的通话记录添加录音信息
        callRecordsData.forEach((record, index) => {
            if (index < 3) {
                const recordingId = `REC00${index + 1}`;
                record.recordingId = recordingId;
                record.hasRecording = true;
                record.recordingData = callRecordingData[recordingId];
                console.log(`为记录 ${record.id} 添加录音 ${recordingId}`);
            } else {
                record.hasRecording = false;
            }
        });
        
        // 重新渲染通话记录以显示录音按钮
        if (typeof refreshCallRecords === 'function') {
            refreshCallRecords();
        }
    } else {
        console.log('callRecordsData 尚未定义，将稍后重试...');
        // 如果数据还没加载，再等一下
        setTimeout(() => {
            if (typeof callRecordsData !== 'undefined' && callRecordsData.length > 0) {
                callRecordsData.forEach((record, index) => {
                    if (index < 3) {
                        const recordingId = `REC00${index + 1}`;
                        record.recordingId = recordingId;
                        record.hasRecording = true;
                        record.recordingData = callRecordingData[recordingId];
                    } else {
                        record.hasRecording = false;
                    }
                });
                if (typeof refreshCallRecords === 'function') {
                    refreshCallRecords();
                }
            }
        }, 2000);
    }
}, 1000);

// 导出数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = enhancedFollowupData;
}

// 注意：随访操作面板所需的全局变量 followupMethods、callRecordsData、followupPlansData 
// 已在 customer-health.html 中定义，此处不再重复定义以避免冲突 