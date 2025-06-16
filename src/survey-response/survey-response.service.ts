import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SurveyResponse } from './entities/survey-response.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class SurveyResponseService {
  constructor(
    @InjectRepository(SurveyResponse)
    private readonly surveyResponseRepository: Repository<SurveyResponse>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 根据客户ID查询问卷响应
   * 查询路径: customer_id -> 获取customer手机号 -> 查找survey_users表中相同手机号用户 -> 查询问卷
   * @param customerId 客户ID或身份证号
   * @returns 包含问卷题目和回答的完整问卷数据
   */
  async findByCustomerId(customerId: string | number): Promise<any> {
    try {
      // 1. 根据customer_id从Customer表中查询用户手机号
      let customerQuery;
      
      if (typeof customerId === 'number') {
        // 如果是数字ID，按ID查询
        console.log(`尝试通过ID=${customerId}查询客户信息`);
        customerQuery = await this.userRepository.query(
          `SELECT * FROM \`Customer\` WHERE \`ID\` = ?`,
          [customerId]
        );
      } else {
        // 如果是字符串，可能是身份证号，尝试按Customer_Number查询
        console.log(`尝试通过Customer_Number=${customerId}查询客户信息`);
        customerQuery = await this.userRepository.query(
          `SELECT * FROM \`Customer\` WHERE \`Customer_Number\` = ?`,
          [customerId]
        );
        
        // 如果没找到，尝试使用ID字段查询（以防传入的是字符串形式的数字）
        if (!customerQuery || customerQuery.length === 0) {
          console.log(`未通过Customer_Number找到客户，尝试通过ID=${customerId}查询`);
          customerQuery = await this.userRepository.query(
            `SELECT * FROM \`Customer\` WHERE \`ID\` = ?`,
            [customerId]
          );
        }
      }
      
      if (!customerQuery || customerQuery.length === 0) {
        console.log(`未找到客户信息，查询参数=${customerId}`);
        throw new NotFoundException(`未找到客户信息，查询参数=${customerId}`);
      }
      
      const customer = customerQuery[0];
      console.log(`找到客户: ID=${customer.ID}, 姓名=${customer.name || customer.Name}`);
      
      // 2. 检查Customer是否有phone字段，如果没有，尝试从Customer_Phone表获取
      let customerPhone = customer.Phone || customer.phone;
      
      // 如果Customer表没有电话字段，则尝试从Customer_Phone表获取
      if (!customerPhone) {
        const phoneQuery = await this.userRepository.query(
          `SELECT Phone FROM \`Customer_Phone\` WHERE \`Customer_ID\` = ? LIMIT 1`,
          [customerId]
        );
        
        if (!phoneQuery || phoneQuery.length === 0) {
          throw new NotFoundException(`未找到客户电话信息，Customer_ID=${customerId}`);
        }
        
        customerPhone = phoneQuery[0].Phone;
      }
      
      console.log(`客户 ${customer.name || '未知'} (ID=${customerId}) 的电话: ${customerPhone}`);
      
      // 3. 根据手机号查询survey_users表获取相应的user_id
      const surveyUserQuery = await this.userRepository.query(
        `SELECT id FROM \`survey_users\` WHERE \`phone\` = ? LIMIT 1`,
        [customerPhone]
      );
      
      if (!surveyUserQuery || surveyUserQuery.length === 0) {
        throw new NotFoundException(`未找到对应的问卷用户，电话=${customerPhone}`);
      }
      
      const surveyUserId = surveyUserQuery[0].id;
      console.log(`找到对应的survey_users记录, ID=${surveyUserId}`);
      
      // 4. 根据survey_user_id查询问卷回答
      const surveyResponse = await this.surveyResponseRepository.findOne({ 
        where: { user_id: surveyUserId } 
      });
      
      if (!surveyResponse) {
        throw new NotFoundException(`未找到该用户的问卷信息，survey_users_id=${surveyUserId}`);
      }
      
      // 5. 获取问卷题目内容
      const questions = await this.getQuestionsTemplate();
      
      // 6. 查询survey_users表获取用户信息
      const surveyUserInfo = await this.userRepository.query(
        `SELECT * FROM \`survey_users\` WHERE \`id\` = ?`,
        [surveyUserId]
      );
      
      // 7. 合并问卷题目和用户回答
      return {
        userInfo: {
          name: surveyUserInfo[0]?.name || customer.name || customer.Name || '未知',
          phone: surveyUserInfo[0]?.phone || customerPhone || '未知',
        },
        questions: questions,
        answers: surveyResponse,
      };
    } catch (error) {
      console.error('获取问卷数据失败:', error);
      throw error;
    }
  }

  /**
   * 获取问卷题目模板
   * 注意：实际环境中应该从数据库或配置文件中获取
   * @returns 问卷题目模板
   */
  private async getQuestionsTemplate(): Promise<any> {
    // 实际环境中，这里应该从数据库或配置文件中获取问卷题目
    // 这里提供一个模拟的问卷题目结构，完全按照小程序内容
    return {
      basicInfo: [
        { id: 'birth_date', title: '出生日期', type: 'date' },
        { id: 'height', title: '身高(cm)', type: 'number' },
        { id: 'weight', title: '体重(kg)', type: 'number' },
        { id: 'waist', title: '腰围(cm)', type: 'number' },
        { id: 'menarche_age', title: '初潮年龄', type: 'number' },
        { id: 'parity', title: '生产次数', type: 'number' },
        { 
          id: 'has_mirena', 
          title: '是否放置曼月乐环', 
          type: 'radio',
          options: [
            { value: 'A', label: '是' },
            { value: 'B', label: '否' }
          ]
        },
      ],
      menstrualInfo: [
        { 
          id: 'is_menopause', 
          title: '月经情况', 
          type: 'radio',
          options: [
            { value: 'A', label: 'A: 已经停经。' },
            { value: 'B', label: 'B: 还有月经。' }
          ]
        },
      ],
      kuppermanScore: [
        { 
          id: 'hot_flash_sweating', 
          title: '潮热及出汗', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: < 3次/日' },
            { value: 2, text: '2分: 3-9次/日' },
            { value: 3, text: '3分: ≥10次/日' }
          ]
        },
        { 
          id: 'sensory_disturbance', 
          title: '感觉障碍(如麻木、刺痛)', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 与天气有关' },
            { value: 2, text: '2分: 平常有冷、热、痛感' },
            { value: 3, text: '3分: 冷、热、痛感丧失' }
          ]
        },
        { 
          id: 'insomnia', 
          title: '失眠', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常，服药有效' },
            { value: 3, text: '3分: 严重，影响工作。' }
          ]
        },
        { 
          id: 'palpitation', 
          title: '心悸', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常，不影响生活' },
            { value: 3, text: '3分: 需治疗' }
          ]
        },
        { 
          id: 'depression_suspicion', 
          title: '抑郁及疑心', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常，能控制' },
            { value: 3, text: '3分: 失去生活信念' }
          ]
        },
        { 
          id: 'irritability', 
          title: '易激动', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常，能克制' },
            { value: 3, text: '3分: 经常，不能克制' }
          ]
        },
        { 
          id: 'headache', 
          title: '头痛', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常、能忍受' },
            { value: 3, text: '3分: 需治疗' }
          ]
        },
        { 
          id: 'vertigo', 
          title: '眩晕', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常，不影响生活' },
            { value: 3, text: '3分: 影响日常生活' }
          ]
        },
        { 
          id: 'fatigue', 
          title: '疲乏', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 上四楼困难' },
            { value: 3, text: '3分: 日常活动受限' }
          ]
        },
        { 
          id: 'bone_joint_pain', 
          title: '骨关节痛', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常，不影响功能' },
            { value: 3, text: '3分: 功能障碍' }
          ]
        },
        { 
          id: 'formication', 
          title: '皮肤蚁走感', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: 经常，能忍受' },
            { value: 3, text: '3分: 需治疗' }
          ]
        },
        { 
          id: 'urinary_tract_infection', 
          title: '泌尿系感染(如尿频、尿急、尿痛)', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无' },
            { value: 1, text: '1分: 偶尔' },
            { value: 2, text: '2分: > 3次/年，能自愈' },
            { value: 3, text: '3分: > 1次/月，需服药' }
          ]
        },
        { 
          id: 'sexual_quality_change', 
          title: '性生活质量改变', 
          type: 'score',
          options: [
            { value: 0, text: '0分: 无改变/满意' },
            { value: 1, text: '1分: 性欲下降' },
            { value: 2, text: '2分: 性交痛' },
            { value: 3, text: '3分: 性欲丧失' }
          ]
        },
      ],
      uterusInfo: [
        { id: 'uterus_removed', title: '子宫切除', type: 'checkbox' },
        { id: 'endometrial_cancer', title: '子宫内膜癌', type: 'checkbox' },
        { id: 'uterine_fibroids', title: '子宫肌瘤', type: 'checkbox' },
        { id: 'uterine_adenomyosis', title: '子宫腺肌病', type: 'checkbox' },
        { id: 'endometriosis', title: '子宫内膜异位症及子宫腺肌病', type: 'checkbox' },
        { id: 'endometrial_hyperplasia', title: '子宫内膜增生', type: 'checkbox' },
      ],
      ovaryInfo: [
        { id: 'ovarian_removed', title: '卵巢切除', type: 'checkbox' },
        { id: 'ovarian_cancer', title: '卵巢癌', type: 'checkbox' },
      ],
      breastInfo: [
        { id: 'breast_cancer', title: '乳腺癌', type: 'checkbox' },
        { id: 'breast_benign_lesions', title: '乳腺结节/囊肿', type: 'checkbox' },
        { id: 'breast_cancer_family_history', title: '乳腺癌家族史', type: 'checkbox' },
      ],
      otherDisease: [
        { id: 'gallstones', title: '胆结石', type: 'checkbox' },
        { id: 'lupus', title: '免疫系统疾病（如系统性红斑狼疮）', type: 'checkbox' },
        { id: 'rheumatoid_arthritis', title: '类风湿性关节炎', type: 'checkbox' },
        { id: 'epilepsy', title: '癫痫', type: 'checkbox' },
        { id: 'migraine', title: '偏头痛', type: 'checkbox' },
        { id: 'asthma', title: '哮喘', type: 'checkbox' },
        { id: 'porphyria', title: '血卟啉症', type: 'checkbox' },
        { id: 'otosclerosis', title: '耳硬化症', type: 'checkbox' },
        { id: 'meningioma', title: '脑膜瘤', type: 'checkbox' },
        { id: 'thrombosis', title: '血栓（如心梗/脑梗/动静脉血栓）', type: 'checkbox' },
        { id: 'hypertension', title: '高血压', type: 'checkbox' },
        { id: 'hyperlipidemia', title: '高血脂', type: 'checkbox' },
        { id: 'diabetes', title: '糖尿病', type: 'checkbox' },
        { id: 'fragility_fracture', title: '脆性骨折（轻微外力导致的骨折）', type: 'checkbox' },
        { id: 'unexplained_vaginal_bleeding', title: '不明原因的阴道出血', type: 'checkbox' },
        { id: 'other_disease', title: '其他已经确诊或正在治疗的疾病', type: 'checkbox' },
        { id: 'other_disease_value', title: '请注明具体疾病', type: 'text' },
        { id: 'current_medication', title: '现在正在服用的药物名称', type: 'text' },
      ],
      urogenitalSymptoms: [
        { 
          id: 'genital_symptoms', 
          title: '生殖道:', 
          type: 'multicheckbox',
          options: [
            { value: 'dryness', label: '干燥' },
            { value: 'burning', label: '灼灼' },
            { value: 'irritation', label: '刺激' }
          ]
        },
        { 
          id: 'urinary_symptoms', 
          title: '泌尿:', 
          type: 'multicheckbox',
          options: [
            { value: 'frequency', label: '尿频' },
            { value: 'urgency', label: '尿急' },
            { value: 'pain', label: '尿痛' }
          ]
        },
      ]
    };
  }
} 