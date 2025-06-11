import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Advice } from '../advice/entities/advice.entity';
import { Review } from '../review/entities/review.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { OpenAI } from 'openai';
import { REQUEST } from '@nestjs/core';
import { Inject, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class AdviceGeneratorService {
  constructor(
    @InjectRepository(Advice)
    private adviceRepository: Repository<Advice>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(SummaryEntity)
    private summaryRepository: Repository<SummaryEntity>,
    private connection: Connection,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  private async logAdviceGeneration(
    adviceId: number,
    adviceText: string,
    adviceTypeId: number,
  ): Promise<void> {
    try {
      await this.connection.query(
        `INSERT INTO Advice_Edit_Log (
          Advice_ID,
          Advice_Text,
          Advice_Type_ID,
          Submit_User_ID,
          Is_AI_Generated
        ) VALUES (?, ?, ?, ?, ?)`,
        [adviceId, adviceText, adviceTypeId, 0, 1], // Submit_User_ID 设为0表示AI，Is_AI_Generated 设为1
      );
    } catch (error) {
      console.error('Error logging AI advice generation:', error);
      throw error;
    }
  }

  async generateAIAdvice(orderID: string): Promise<any> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      console.log('Starting AI advice generation for order:', orderID);

      // 获取当前登录用户的ID
      const currentUserId = this.request?.session ? this.request.session['userId'] : null;
      console.log('Current user ID:', currentUserId);

      // 首先根据订单ID获取客户ID
      const orderInfo = await this.connection.query(
        `SELECT Customer_ID FROM Orders WHERE ID = ?`,
        [orderID],
      );

      if (!orderInfo || orderInfo.length === 0) {
        return {
          code: 200,
          message: 'Order not found',
          data: [],
        };
      }

      const customerId = orderInfo[0].Customer_ID;

      // Get advice prompts from the database using Customer_ID
      const advicePrompts = await this.connection.query(
        `
        SELECT
          a.ID as AdviceID,
          a.Advice_Module_ID,
          a.Advice_Type_ID,
          a.Advice_User_ID,
          a.Advice_Text,
          a.datetime,
          a.Enable,
          a.AI_Created,
          a.Customer_ID,
          a.Prompt_ID,
          a.Assign_User_ID
        FROM Advice a
        WHERE a.Customer_ID = ?
      `,
        [customerId],
      );

      console.log('Found advice records:', advicePrompts);

      if (!advicePrompts || advicePrompts.length === 0) {
        return {
          code: 200,
          message: 'No pending advice found for this order',
          data: [],
        };
      }

      // Get review and summaries in a single query
      const summaryData = await this.connection.query(`
        SELECT DISTINCT 
          GROUP_CONCAT(s.diagnosisName SEPARATOR ', ') as diagnosisNames,
          GROUP_CONCAT(s.summaryAdvise SEPARATOR ', ') as summaryAdvises,
          GROUP_CONCAT(s.consultAdvise SEPARATOR ', ') as consultAdvises
        FROM Order_Summary os
        JOIN Summary s ON os.SummaryID = s.ID
        WHERE os.OrderID = ?
      `, [orderID]);

      console.log('Summary data:', summaryData);

      const openai = new OpenAI({
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        timeout: 150000, // 设置超时时间为 150 秒（2.5 分钟）
      });

      const results = [];

      // Generate advice for each prompt
      for (const advice of advicePrompts) {
        try {
          console.log('Generating advice for:', advice.AdviceID);

          // 为每个建议获取提示词
          let promptText = '';
          
          // 首先尝试获取当前登录用户的提示词
          if (currentUserId) {
            const userPrompt = await this.connection.query(
              `
              SELECT p.Prompt
              FROM Prompt p
              WHERE p.UserID = ?
                AND p.Advice_Module_ID = ?
                AND p.Advice_Type_ID = ?
                AND p.isActive = 1
              LIMIT 1
            `,
              [currentUserId, advice.Advice_Module_ID, advice.Advice_Type_ID],
            );
            
            if (userPrompt && userPrompt.length > 0) {
              promptText = userPrompt[0].Prompt;
              console.log(`Using prompt from user ${currentUserId} for advice ${advice.AdviceID}`);
              console.log(`Prompt content: ${promptText.substring(0, 50)}...`);
            } else {
              console.log(`No prompt found for user ${currentUserId}, module ${advice.Advice_Module_ID}, type ${advice.Advice_Type_ID}`);
            }
          }
          
          // 如果没有找到当前用户的提示词，则使用客服提示词（UserID=4）
          if (!promptText) {
            console.log(`User prompt not found for advice ${advice.AdviceID}, using customer service prompt (UserID=4)`);
            const customerServicePrompt = await this.connection.query(
              `
              SELECT p.Prompt
              FROM Prompt p
              WHERE p.UserID = 4
                AND p.Advice_Module_ID = ?
                AND p.Advice_Type_ID = ?
                AND p.isActive = 1
              LIMIT 1
            `,
              [advice.Advice_Module_ID, advice.Advice_Type_ID],
            );

            if (customerServicePrompt && customerServicePrompt.length > 0) {
              promptText = customerServicePrompt[0].Prompt;
            } else {
              console.warn(`No customer service prompt found for advice type ${advice.Advice_Type_ID}, skipping`);
              continue; // 如果没有找到提示词，跳过这个建议
            }
          }

          const userContent = `
诊断结果：${summaryData && summaryData.length > 0 && summaryData[0].diagnosisNames ? summaryData[0].diagnosisNames : '无诊断信息'}
总检建议：${summaryData && summaryData.length > 0 && summaryData[0].summaryAdvises ? summaryData[0].summaryAdvises : '无总检建议'}
就医建议：${summaryData && summaryData.length > 0 && summaryData[0].consultAdvises ? summaryData[0].consultAdvises : '无就医建议'}
`;

          const response = await openai.chat.completions.create({
            model: 'qwen-plus',
            temperature: 0.1,
            messages: [
              { role: 'system', content: promptText },
              { role: 'user', content: userContent },
            ],
          });

          const adviceText = response.choices[0].message.content;
          console.log('Generated advice text:', adviceText);

          // Update the advice in the database
          await this.adviceRepository.update(advice.AdviceID, {
            adviceText: adviceText,
            aiCreated: true,
          });

          // Log the AI-generated advice
          await this.logAdviceGeneration(
            advice.AdviceID,
            adviceText,
            advice.Advice_Type_ID,
          );

          results.push({
            adviceID: advice.AdviceID,
            adviceText,
            moduleID: advice.Advice_Module_ID,
            typeID: advice.Advice_Type_ID,
          });
        } catch (error) {
          console.error(
            `Error generating advice for prompt ${advice.AdviceID}:`,
            error,
          );
          throw error;
        }
      }

      await queryRunner.commitTransaction();
      return {
        code: 200,
        message: 'AI advice generated successfully',
        data: results,
      };
    } catch (error) {
      console.error('Error in generateAIAdvice:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async generateAllPendingAdvice(): Promise<any> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      console.log('Starting generateAllPendingAdvice...');
      
      // 获取当前登录用户的ID
      const currentUserId = this.request?.session ? this.request.session['userId'] : null;
      console.log('Current user ID:', currentUserId);

      // 获取所有未生成建议的客户ID，添加更多调试信息
      const pendingCustomers = await this.connection.query(`
        SELECT 
          a.Customer_ID, 
          COUNT(*) as advice_count,
          GROUP_CONCAT(a.ID) as advice_ids,
          GROUP_CONCAT(a.AI_Created) as ai_created_status,
          GROUP_CONCAT(CASE 
            WHEN a.Advice_Text IS NULL THEN 'NULL'
            WHEN a.Advice_Text = '' THEN 'EMPTY'
            ELSE 'HAS_TEXT'
          END) as text_status,
          GROUP_CONCAT(a.Advice_User_ID) as advice_user_ids
        FROM Advice a
        WHERE (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
        GROUP BY a.Customer_ID
      `);

      console.log('SQL Query completed. Found pending customers:', pendingCustomers);

      if (!pendingCustomers || pendingCustomers.length === 0) {
        // 添加更详细的诊断查询
        console.log('No pending orders found, running diagnostic queries...');

        const totalAdvice = await this.connection.query(`
          SELECT COUNT(*) as total FROM Advice
        `);
        console.log('Total advice records:', totalAdvice);

        const pendingAdvice = await this.connection.query(`
          SELECT COUNT(*) as pending 
          FROM Advice 
          WHERE AI_Created = 0 OR Advice_Text = '' OR Advice_Text IS NULL
        `);
        console.log('Total pending advice records:', pendingAdvice);

        const sampleAdvice = await this.connection.query(`
          SELECT ID, OrderID, AI_Created, Advice_Text, Advice_User_ID,
                 CASE 
                   WHEN Advice_Text IS NULL THEN 'NULL'
                   WHEN Advice_Text = '' THEN 'EMPTY'
                   ELSE 'HAS_TEXT'
                 END as text_status
          FROM Advice 
          LIMIT 5
        `);
        console.log('Sample of Advice records:', sampleAdvice);

        return {
          code: 200,
          message: 'No pending advice found',
          data: {
            totalAdvice,
            pendingAdvice,
            sampleAdvice,
          },
        };
      }

      const results = [];
      let successCount = 0;
      let failureCount = 0;

      // 为每个客户生成建议
      for (const customer of pendingCustomers) {
        try {
          console.log(`Processing customer ${customer.Customer_ID}:`, {
            adviceCount: customer.advice_count,
            adviceIds: customer.advice_ids,
            aiCreatedStatus: customer.ai_created_status,
            textStatus: customer.text_status,
            adviceUserIds: customer.advice_user_ids,
          });

          // 获取该客户最新的订单ID以获取Summary数据
          const customerOrderInfo = await this.connection.query(
            `SELECT ID FROM Orders WHERE Customer_ID = ? ORDER BY ID DESC LIMIT 1`,
            [customer.Customer_ID],
          );

          let summaryData = [];
          if (customerOrderInfo && customerOrderInfo.length > 0) {
            const latestOrderId = customerOrderInfo[0].ID;
            // 获取该订单的Review和Summary数据
            summaryData = await this.connection.query(`
              SELECT DISTINCT 
                GROUP_CONCAT(s.diagnosisName SEPARATOR ', ') as diagnosisNames,
                GROUP_CONCAT(s.summaryAdvise SEPARATOR ', ') as summaryAdvises,
                GROUP_CONCAT(s.consultAdvise SEPARATOR ', ') as consultAdvises
              FROM Order_Summary os
              JOIN Summary s ON os.SummaryID = s.ID
              WHERE os.OrderID = ?
            `, [latestOrderId]);
          }

          // 即使没有摘要数据也继续处理，不要跳过
          const shouldProceed = true;
          let diagnosisSummary = {
            diagnosisNames: '无诊断信息',
            summaryAdvises: '无总检建议',
            consultAdvises: '无就医建议',
          };

          // 如果有摘要数据，则使用它
          if (
            summaryData &&
            summaryData.length > 0 &&
            summaryData[0].diagnosisNames
          ) {
            diagnosisSummary = {
              diagnosisNames: summaryData[0].diagnosisNames,
              summaryAdvises: summaryData[0].summaryAdvises,
              consultAdvises: summaryData[0].consultAdvises,
            };
          } else {
            console.log(
              `缺少摘要数据 for customer ${customer.Customer_ID}, 将使用默认值继续处理`,
            );
          }

          // 获取每个建议的基本信息
          const adviceRecords = await this.connection.query(
            `
            SELECT
              a.ID as AdviceID,
              a.Advice_Module_ID,
              a.Advice_Type_ID,
              a.Advice_User_ID,
              a.AI_Created,
              a.Customer_ID
            FROM Advice a
            WHERE a.Customer_ID = ?
              AND (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
          `,
            [customer.Customer_ID],
          );

          const openai = new OpenAI({
            apiKey: process.env.DASHSCOPE_API_KEY,
            baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
            timeout: 150000, // 设置超时时间为 150 秒（2.5 分钟）
          });

          // 为每个建议生成内容
          for (const advice of adviceRecords) {
            try {
              console.log('Generating advice for:', advice.AdviceID);

              // 获取提示词
              let promptText = '';
              
              // 首先尝试获取当前登录用户的提示词
              if (currentUserId) {
                const userPrompt = await this.connection.query(
                  `
                  SELECT p.Prompt
                  FROM Prompt p
                  WHERE p.UserID = ?
                    AND p.Advice_Module_ID = ?
                    AND p.Advice_Type_ID = ?
                    AND p.isActive = 1
                  LIMIT 1
                `,
                  [currentUserId, advice.Advice_Module_ID, advice.Advice_Type_ID],
                );
                
                if (userPrompt && userPrompt.length > 0) {
                  promptText = userPrompt[0].Prompt;
                  console.log(`Using prompt from user ${currentUserId} for advice ${advice.AdviceID}`);
                  console.log(`Prompt content: ${promptText.substring(0, 50)}...`);
                } else {
                  console.log(`No prompt found for user ${currentUserId}, module ${advice.Advice_Module_ID}, type ${advice.Advice_Type_ID}`);
                }
              }
              
              // 如果没有找到当前用户的提示词，则使用客服提示词（UserID=4）
              if (!promptText) {
                console.log(`User prompt not found for advice ${advice.AdviceID}, using customer service prompt (UserID=4)`);
                const customerServicePrompt = await this.connection.query(
                  `
                  SELECT p.Prompt
                  FROM Prompt p
                  WHERE p.UserID = 4
                    AND p.Advice_Module_ID = ?
                    AND p.Advice_Type_ID = ?
                    AND p.isActive = 1
                  LIMIT 1
                `,
                  [advice.Advice_Module_ID, advice.Advice_Type_ID],
                );

                if (customerServicePrompt && customerServicePrompt.length > 0) {
                  promptText = customerServicePrompt[0].Prompt;
                } else {
                  console.warn(`No customer service prompt found for advice type ${advice.Advice_Type_ID}, skipping`);
                  continue; // 如果没有找到提示词，跳过这个建议
                }
              }

              const userContent = `
诊断结果：${diagnosisSummary.diagnosisNames}
总检建议：${diagnosisSummary.summaryAdvises}
就医建议：${diagnosisSummary.consultAdvises}
`;

              const response = await openai.chat.completions.create({
                model: 'qwen-plus',
                temperature: 0.1,
                messages: [
                  { role: 'system', content: promptText },
                  { role: 'user', content: userContent },
                ],
              });

              const adviceText = response.choices[0].message.content;
              console.log('Generated advice text:', adviceText);

              // Update the advice in the database
              await this.adviceRepository.update(advice.AdviceID, {
                adviceText: adviceText,
                aiCreated: true,
              });

              successCount++;
            } catch (error) {
              console.error(
                `Error generating advice for advice ${advice.AdviceID}:`,
                error,
              );
              failureCount++;
            }
          }

          results.push({
            customerID: customer.Customer_ID,
            status: 'success',
            processedAdviceIds: customer.advice_ids,
          });
        } catch (error) {
          console.error(`Error processing customer ${customer.Customer_ID}:`, error);
          failureCount++;
          results.push({
            customerID: customer.Customer_ID,
            status: 'failed',
            error: error.message,
            adviceCount: customer.advice_count,
            adviceIds: customer.advice_ids,
          });
        }
      }

      await queryRunner.commitTransaction();
      return {
        code: 200,
        message: `Generated ${successCount} advice(s) successfully, ${failureCount} advice(s) failed`,
        data: results,
      };
    } catch (error) {
      console.error('Error in generateAllPendingAdvice:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 获取订单客户信息
  async getCustomerInfo(orderID: string): Promise<any> {
    try {
      console.log(`开始获取订单客户信息，订单ID: ${orderID}`);
      
      // 获取订单信息
      const orderInfo = await this.connection.query(
        `
        SELECT o.ID, o.Customer_ID, o.Order_Code
        FROM Orders o
        WHERE o.ID = ?
      `,
        [orderID],
      );

      console.log(`订单查询结果:`, orderInfo);
      
      if (!orderInfo || orderInfo.length === 0) {
        throw new Error(`Order not found with ID: ${orderID}`);
      }

      // 获取客户基本信息
      const customerInfo = await this.connection.query(
        `
        SELECT 
          c.ID as customerID,
          c.Name as name,
          c.Gender as gender,
          c.Birthday as birthday,
          TIMESTAMPDIFF(YEAR, c.Birthday, CURDATE()) as age
        FROM Customer c
        WHERE c.ID = ?
      `,
        [orderInfo[0].Customer_ID],
      );

      console.log(`客户信息查询结果:`, customerInfo);
      
      if (!customerInfo || customerInfo.length === 0) {
        throw new Error(`Customer not found for order ID: ${orderID}`);
      }

      // 获取体检记录，首先尝试通过Order_ID查询
      let physicalExamRecord = await this.connection.query(
        `
        SELECT 
          p.height,
          p.weight,
          p.bmi,
          p.waist,
          p.hip,
          p.systolic_pressure,
          p.diastolic_pressure
        FROM Physical_Exam_Record p
        WHERE p.Order_ID = ?
        ORDER BY p.exam_date DESC
        LIMIT 1
      `,
        [orderInfo[0].ID],
      );
      
      console.log(`通过Order_ID查询体检记录结果:`, physicalExamRecord);
      
      // 如果通过订单ID没有找到记录，则尝试通过Customer_ID查询
      if (!physicalExamRecord || physicalExamRecord.length === 0) {
        console.log(`通过Order_ID未找到体检记录，尝试使用Customer_ID查询`);
        physicalExamRecord = await this.connection.query(
          `
          SELECT 
            p.height,
            p.weight,
            p.bmi,
            p.waist,
            p.hip,
            p.systolic_pressure,
            p.diastolic_pressure
          FROM Physical_Exam_Record p
          WHERE p.Customer_ID = ?
          ORDER BY p.exam_date DESC
          LIMIT 1
        `,
          [orderInfo[0].Customer_ID],
        );
        
        console.log(`通过Customer_ID查询体检记录结果:`, physicalExamRecord);
      }

      // 构建客户信息描述
      let customerDescription = '';
      if (customerInfo && customerInfo.length > 0) {
        const customer = customerInfo[0];

        // 处理姓名和性别
        const namePart = customer.name ? customer.name : '未知姓名';

        // 修改性别判断逻辑，确保正确显示
        let genderPart = '未知性别';
        if (customer.gender) {
          // 数据库中可能存储为 'male'/'female' 或 '男'/'女'，需要处理所有可能情况
          if (
            customer.gender.toLowerCase() === 'male' ||
            customer.gender === '男'
          ) {
            genderPart = '男';
          } else if (
            customer.gender.toLowerCase() === 'female' ||
            customer.gender === '女'
          ) {
            genderPart = '女';
          }
        }

        // 处理年龄
        let agePart = '';
        if (customer.age && customer.age !== null) {
          agePart = `${customer.age}岁`;
        } else {
          agePart = '年龄未知';
        }

        customerDescription = `${namePart}，${genderPart}，${agePart}`;

        if (physicalExamRecord && physicalExamRecord.length > 0) {
          const exam = physicalExamRecord[0];

          const details = [];
          if (exam.height) details.push(`身高${exam.height}cm`);
          if (exam.weight) details.push(`体重${exam.weight}kg`);
          if (exam.bmi) details.push(`BMI${exam.bmi}`);
          if (exam.waist) details.push(`腰围${exam.waist}cm`);
          if (exam.hip) details.push(`臀围${exam.hip}cm`);
          if (exam.systolic_pressure && exam.diastolic_pressure) {
            details.push(
              `血压${exam.systolic_pressure}/${exam.diastolic_pressure}mmHg`,
            );
          }

          if (details.length > 0) {
            customerDescription += '，' + details.join('，');
          }
        }
      }

      return {
        code: 200,
        data: {
          customerInfo: customerInfo[0],
          physicalExamRecord:
            physicalExamRecord && physicalExamRecord.length > 0
              ? physicalExamRecord[0]
              : null,
          customerDescription: customerDescription,
        },
      };
    } catch (error) {
      console.error('Error getting customer info:', error);
      throw error;
    }
  }

  // 获取AI模型列表
  async getAIModels(): Promise<any> {
    try {
      const aiModels = await this.connection.query(`
        SELECT id, ai_name, ai_tag, ai_desc
        FROM AI_Model
        WHERE is_enable = 1
        ORDER BY id
      `);

      return {
        code: 200,
        data: aiModels,
      };
    } catch (error) {
      console.error('Error getting AI models:', error);
      throw error;
    }
  }

  // 使用自定义提示词生成建议
  async generateWithPrompt(
    orderID: string,
    adviceID: number,
    customPrompt: string,
    aiModel: string,
    customerInfo?: string,
  ): Promise<any> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      console.log(
        '开始生成AI建议，参数信息:',
        {
          orderID,
          adviceID,
          customPrompt: customPrompt ? '已提供' : '未提供',
          aiModel,
          customerInfo: customerInfo ? '已提供' : '未提供'
        }
      );

      // 从数据库中获取订单ID和建议ID映射关系
      const ordersQuery = await this.connection.query(
        `
        SELECT ID, Customer_ID 
        FROM Orders 
        WHERE ID = ?
        `,
        [orderID]
      );
      
      console.log('订单ID查询结果:', ordersQuery);

      if (!ordersQuery || ordersQuery.length === 0) {
        throw new Error(`Order not found with ID: ${orderID}`);
      }
      
      const numericOrderId = ordersQuery[0].ID;
      const customerId = ordersQuery[0].Customer_ID;
      console.log('获取到订单ID:', numericOrderId);
      console.log('获取到客户ID:', customerId);

      // 获取建议信息
      const adviceInfo = await this.connection.query(
        `
        SELECT 
          a.ID as AdviceID,
          a.Advice_Module_ID,
          a.Advice_Type_ID,
          a.Advice_User_ID,
          a.Advice_Text,
          a.Customer_ID
        FROM Advice a
        WHERE a.ID = ? AND a.Customer_ID = ?
      `,
        [adviceID, customerId],
      );
      
      console.log('建议信息查询结果:', adviceInfo);

      if (!adviceInfo || adviceInfo.length === 0) {
        throw new Error(
          `Advice not found with ID: ${adviceID} for order: ${orderID}`,
        );
      }

      const advice = adviceInfo[0];
      console.log('Found advice:', advice);

      // 获取提示词
      let promptText = '';
      const promptInfo = await this.connection.query(
        `
        SELECT p.Prompt
        FROM Prompt p
        WHERE p.UserID = ? AND p.Advice_Module_ID = ? AND p.Advice_Type_ID = ?
        LIMIT 1
      `,
        [
          advice.Advice_User_ID,
          advice.Advice_Module_ID,
          advice.Advice_Type_ID,
        ],
      );

      // 如果找不到用户特定的提示词，尝试使用系统默认提示词（UserID = 1）
      if (!promptInfo || promptInfo.length === 0) {
        const defaultPromptInfo = await this.connection.query(
          `
          SELECT p.Prompt
          FROM Prompt p
          WHERE p.UserID = 1 AND p.Advice_Module_ID = ? AND p.Advice_Type_ID = ?
          LIMIT 1
        `,
          [advice.Advice_Module_ID, advice.Advice_Type_ID],
        );

        if (defaultPromptInfo && defaultPromptInfo.length > 0) {
          promptText = defaultPromptInfo[0].Prompt;
        } else {
          // 如果既没有用户特定的提示词也没有系统默认提示词，使用默认提示文本
          promptText =
            '你是一位专业的医疗健康顾问，请根据客户信息和检查结果，提供专业、个性化的健康建议。';
        }
      } else {
        promptText = promptInfo[0].Prompt;
      }

      console.log('Using prompt text:', promptText);

      // 获取诊断结果和建议
      const diagnosticInfo = await this.connection.query(
        `
        SELECT DISTINCT 
          GROUP_CONCAT(s.diagnosisName SEPARATOR ', ') as diagnosisNames,
          GROUP_CONCAT(s.summaryAdvise SEPARATOR ', ') as summaryAdvises,
          GROUP_CONCAT(s.consultAdvise SEPARATOR ', ') as consultAdvises
        FROM Order_Summary os
        JOIN Summary s ON os.SummaryID = s.ID
        WHERE os.OrderID = ?
        GROUP BY os.OrderID
      `,
        [orderID],
      );

      console.log('Diagnostic info:', diagnosticInfo);

      // 构建最终的提示词
      let finalPrompt = promptText;

      // 添加客户信息（如果提供了）
      if (customerInfo && customerInfo.trim()) {
        finalPrompt += '\n\n客户信息：' + customerInfo.trim();
      } else {
        // 如果没有提供客户信息，尝试从数据库获取
        try {
          const autoCustomerInfo = await this.getCustomerInfo(orderID);
          if (
            autoCustomerInfo &&
            autoCustomerInfo.data &&
            autoCustomerInfo.data.customerDescription
          ) {
            finalPrompt +=
              '\n\n客户信息：' + autoCustomerInfo.data.customerDescription;
          }
        } catch (error) {
          console.error('Error getting automatic customer info:', error);
          // 如果无法获取客户信息，继续执行，不添加客户信息部分
        }
      }

      // 添加自定义提示词（如果有）
      if (customPrompt && customPrompt.trim()) {
        finalPrompt += '\n\n补充提示：' + customPrompt.trim();
      }

      // 添加检查结果信息
      let diagnosticText = '';
      if (diagnosticInfo && diagnosticInfo.length > 0) {
        const diagInfo = diagnosticInfo[0];
        
        if (diagInfo.diagnosisNames) {
          diagnosticText += `诊断结果：${diagInfo.diagnosisNames}\n`;
        } else {
          diagnosticText += '诊断结果：无\n';
        }
        
        if (diagInfo.summaryAdvises) {
          diagnosticText += `总检建议：${diagInfo.summaryAdvises}\n`;
        } else {
          diagnosticText += '总检建议：无\n';
        }
        
        if (diagInfo.consultAdvises) {
          diagnosticText += `就医建议：${diagInfo.consultAdvises}\n`;
        } else {
          diagnosticText += '就医建议：无\n';
        }
      } else {
        diagnosticText = '检查诊断：无诊断信息\n总检建议：无建议信息\n就医建议：无建议信息\n';
      }

      console.log('Using diagnostic text:', diagnosticText);

      // 使用 OpenAI 生成建议
      const openai = new OpenAI({
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        timeout: 150000, // 设置超时时间为 150 秒（2.5 分钟）
      });

      // 请求AI模型
      const model = aiModel || 'qwen-plus'; // 默认使用通义千问增强版
      console.log(`Using AI model: ${model}`);

      // 发送请求到 AI 模型
      const response = await openai.chat.completions.create({
        model: model,
        temperature: 0.1,
        messages: [
          { role: 'system', content: finalPrompt },
          { role: 'user', content: diagnosticText },
        ],
      });

      const adviceText = response.choices[0].message.content;
      console.log('Generated advice text:', adviceText);

      // 更新数据库中的建议
      await this.adviceRepository.update(adviceID, {
        adviceText: adviceText,
        aiCreated: true,
      });

      // 记录 AI 生成的建议
      await this.logAdviceGeneration(
        adviceID,
        adviceText,
        advice.Advice_Type_ID,
      );

      // 保存补充提示词
      if (customPrompt && customPrompt.trim()) {
        try {
          await this.connection.query(
            `
            INSERT INTO Order_Custom_Prompt (Order_ID, Custom_Prompt)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE Custom_Prompt = ?
          `,
            [numericOrderId, customPrompt.trim(), customPrompt.trim()],
          );
        } catch (error) {
          console.error('Error saving custom prompt:', error);
          // 继续执行，不阻止返回生成的建议
        }
      }

      await queryRunner.commitTransaction();

      return {
        code: 200,
        message: 'AI advice generated successfully',
        data: {
          adviceID,
          adviceText,
          moduleID: advice.Advice_Module_ID,
          typeID: advice.Advice_Type_ID,
        },
      };
    } catch (error) {
      console.error('Error in generateWithPrompt:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
