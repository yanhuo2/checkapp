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
    // 这里提供一个模拟的问卷题目结构
    return {
      basicInfo: [
        { id: 'birth_date', title: '出生日期', type: 'date' },
        { id: 'height', title: '身高(cm)', type: 'number' },
        { id: 'weight', title: '体重(kg)', type: 'number' },
        { id: 'waist', title: '腰围(cm)', type: 'number' },
      ],
      menstrualInfo: [
        { id: 'is_menopause', title: '是否绝经', type: 'boolean' },
        { id: 'last_period_date', title: '末次月经日期', type: 'date' },
        { id: 'cycle_disorder', title: '月经周期紊乱情况', type: 'text' },
        { id: 'disorder_frequency', title: '紊乱频率', type: 'text' },
        { id: 'cycle_length', title: '周期长度', type: 'text' },
        { id: 'period_length', title: '经期长度', type: 'text' },
        { id: 'menstrual_volume', title: '月经量', type: 'text' },
      ],
      kuppermanScore: [
        { id: 'hot_flash_sweating', title: '潮热出汗', type: 'score' },
        { id: 'sensory_disturbance', title: '感觉障碍', type: 'score' },
        { id: 'insomnia', title: '失眠', type: 'score' },
        { id: 'irritability', title: '易怒', type: 'score' },
        { id: 'depression_suspicion', title: '抑郁', type: 'score' },
        { id: 'vertigo', title: '头晕', type: 'score' },
        { id: 'fatigue', title: '疲乏', type: 'score' },
        { id: 'bone_joint_pain', title: '关节肌肉疼痛', type: 'score' },
        { id: 'headache', title: '头痛', type: 'score' },
        { id: 'palpitation', title: '心悸', type: 'score' },
        { id: 'formication', title: '皮肤蚁行感', type: 'score' },
      ],
      diseaseInfo: [
        { id: 'disease_type', title: '疾病类型', type: 'text' },
        { id: 'disease_name', title: '疾病名称', type: 'text' },
        { id: 'uterus_removed', title: '子宫切除', type: 'boolean' },
        { id: 'breast_benign_lesions', title: '乳腺良性病变', type: 'boolean' },
        { id: 'uterine_fibroids', title: '子宫肌瘤', type: 'boolean' },
        { id: 'endometriosis', title: '子宫内膜异位症', type: 'boolean' },
        { id: 'endometrial_hyperplasia', title: '子宫内膜增生', type: 'boolean' },
        { id: 'gallstones', title: '胆结石', type: 'boolean' },
        { id: 'hypertension', title: '高血压', type: 'boolean' },
        { id: 'diabetes', title: '糖尿病', type: 'boolean' },
      ],
      otherInfo: [
        { id: 'menarche_age', title: '初潮年龄', type: 'number' },
        { id: 'parity', title: '生产次数', type: 'number' },
        { id: 'has_mirena', title: '是否放置曼月乐环', type: 'boolean' },
        { id: 'mirena_placement_date', title: '曼月乐环放置日期', type: 'date' },
        { id: 'menopause_duration', title: '停经时间', type: 'text' },
        { id: 'menstrual_notes', title: '月经备注', type: 'text' },
      ],
    };
  }
} 