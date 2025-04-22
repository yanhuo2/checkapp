import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Advice } from '../advice/entities/advice.entity';
import { Review } from '../review/entities/review.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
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
    @InjectRepository(ReviewSummary)
    private reviewSummaryRepository: Repository<ReviewSummary>,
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

      // Get advice prompts from the database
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
          a.OrderID,
          a.Prompt_ID,
          a.Assign_User_ID
        FROM Advice a
        WHERE a.OrderID = ?
      `,
        [orderID],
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
      const summaryData = await this.connection.query(
        `
        WITH ReviewData AS (
          SELECT r.reviewId, r.OrderID
          FROM Review r
          WHERE r.OrderID = ?
        ),
        SummaryData AS (
          SELECT DISTINCT s.diagnosisName, s.summaryAdvise, s.consultAdvise
          FROM ReviewData rd
          JOIN Review_Summary rs ON rd.reviewId = rs.ReviewID
          JOIN Summary s ON rs.SummaryID = s.summaryID
        )
        SELECT 
          GROUP_CONCAT(diagnosisName SEPARATOR ', ') as diagnosisNames,
          GROUP_CONCAT(summaryAdvise SEPARATOR ', ') as summaryAdvises,
          GROUP_CONCAT(consultAdvise SEPARATOR ', ') as consultAdvises
        FROM SummaryData
      `,
        [orderID],
      );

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

      // 获取所有未生成建议的订单ID，添加更多调试信息
      const pendingOrders = await this.connection.query(`
        SELECT 
          a.OrderID, 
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
        GROUP BY a.OrderID
      `);

      console.log('SQL Query completed. Found pending orders:', pendingOrders);

      if (!pendingOrders || pendingOrders.length === 0) {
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

      // 为每个订单生成建议
      for (const order of pendingOrders) {
        try {
          console.log(`Processing order ${order.OrderID}:`, {
            adviceCount: order.advice_count,
            adviceIds: order.advice_ids,
            aiCreatedStatus: order.ai_created_status,
            textStatus: order.text_status,
            adviceUserIds: order.advice_user_ids,
          });

          // 获取该订单的Review和Summary数据
          const summaryData = await this.connection.query(
            `
            WITH ReviewData AS (
              SELECT r.reviewId, r.OrderID
              FROM Review r
              WHERE r.OrderID = ?
            ),
            SummaryData AS (
              SELECT DISTINCT s.diagnosisName, s.summaryAdvise, s.consultAdvise
              FROM ReviewData rd
              JOIN Review_Summary rs ON rd.reviewId = rs.ReviewID
              JOIN Summary s ON rs.SummaryID = s.summaryID
            )
            SELECT 
              GROUP_CONCAT(diagnosisName SEPARATOR ', ') as diagnosisNames,
              GROUP_CONCAT(summaryAdvise SEPARATOR ', ') as summaryAdvises,
              GROUP_CONCAT(consultAdvise SEPARATOR ', ') as consultAdvises
            FROM SummaryData
          `,
            [order.OrderID],
          );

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
              `缺少摘要数据 for order ${order.OrderID}, 将使用默认值继续处理`,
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
              a.OrderID
            FROM Advice a
            WHERE a.OrderID = ?
              AND (a.AI_Created = 0 OR a.Advice_Text = '' OR a.Advice_Text IS NULL)
          `,
            [order.OrderID],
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
            orderID: order.OrderID,
            status: 'success',
            processedAdviceIds: order.advice_ids,
          });
        } catch (error) {
          console.error(`Error processing order ${order.OrderID}:`, error);
          failureCount++;
          results.push({
            orderID: order.OrderID,
            status: 'failed',
            error: error.message,
            adviceCount: order.advice_count,
            adviceIds: order.advice_ids,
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
      // 获取订单信息
      const orderInfo = await this.connection.query(
        `
        SELECT o.OrderID, o.UserID, o.Order_Code
        FROM Orders o
        WHERE o.OrderID = ?
      `,
        [orderID],
      );

      if (!orderInfo || orderInfo.length === 0) {
        throw new Error(`Order not found with ID: ${orderID}`);
      }

      // 获取客户基本信息
      const customerInfo = await this.connection.query(
        `
        SELECT 
          c.ID as customerID,
          c.name,
          c.gender,
          c.birthday,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) as age
        FROM Customer c
        JOIN Orders o ON c.customer_id = o.UserID
        WHERE o.OrderID = ?
      `,
        [orderID],
      );

      if (!customerInfo || customerInfo.length === 0) {
        throw new Error(`Customer not found for order ID: ${orderID}`);
      }

      // 获取体检记录
      const physicalExamRecord = await this.connection.query(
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
        JOIN Orders o ON p.order_code = o.Order_Code
        WHERE o.OrderID = ?
        ORDER BY p.exam_date DESC
        LIMIT 1
      `,
        [orderID],
      );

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
        'Starting AI advice generation with custom prompt for order:',
        orderID,
      );

      // 获取建议信息
      const adviceInfo = await this.connection.query(
        `
        SELECT 
          a.ID as AdviceID,
          a.Advice_Module_ID,
          a.Advice_Type_ID,
          a.Advice_User_ID,
          a.Advice_Text
        FROM Advice a
        WHERE a.ID = ? AND a.OrderID = ?
      `,
        [adviceID, orderID],
      );

      if (!adviceInfo || adviceInfo.length === 0) {
        throw new Error(
          `Advice not found with ID: ${adviceID} for order: ${orderID}`,
        );
      }

      // 获取当前登录用户的ID
      const currentUserId = this.request?.session ? this.request.session['userId'] : null;
      console.log('Current user ID:', currentUserId);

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
          [currentUserId, adviceInfo[0].Advice_Module_ID, adviceInfo[0].Advice_Type_ID],
        );
        
        if (userPrompt && userPrompt.length > 0) {
          promptText = userPrompt[0].Prompt;
          console.log(`Using prompt from user ${currentUserId} for advice ${adviceInfo[0].AdviceID}`);
          console.log(`Prompt content: ${promptText.substring(0, 50)}...`);
        } else {
          console.log(`No prompt found for user ${currentUserId}, module ${adviceInfo[0].Advice_Module_ID}, type ${adviceInfo[0].Advice_Type_ID}`);
        }
      }
      
      // 如果没有找到当前用户的提示词，则使用客服提示词（UserID=4）
      if (!promptText) {
        console.log('User prompt not found, using customer service prompt (UserID=4)');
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
          [adviceInfo[0].Advice_Module_ID, adviceInfo[0].Advice_Type_ID],
        );

        if (customerServicePrompt && customerServicePrompt.length > 0) {
          promptText = customerServicePrompt[0].Prompt;
        } else {
          throw new Error('No customer service prompt found for this advice type');
        }
      }

      // 构建完整提示词
      let fullPrompt = promptText;

      // 如果有自定义提示词，添加到提示词中
      if (customPrompt && customPrompt.trim()) {
        fullPrompt += '\n\n补充提示：' + customPrompt.trim();

        // 保存补充提示词到数据库
        await this.connection.query(
          `
          INSERT INTO Order_Custom_Prompt (OrderID, Custom_Prompt)
          VALUES (?, ?)
          ON DUPLICATE KEY UPDATE Custom_Prompt = ?
        `,
          [orderID, customPrompt.trim(), customPrompt.trim()],
        );
      } else {
        // 尝试从数据库获取之前保存的补充提示词
        const savedCustomPrompt = await this.connection.query(
          `
          SELECT Custom_Prompt
          FROM Order_Custom_Prompt
          WHERE OrderID = ?
          LIMIT 1
        `,
          [orderID],
        );

        if (
          savedCustomPrompt &&
          savedCustomPrompt.length > 0 &&
          savedCustomPrompt[0].Custom_Prompt
        ) {
          fullPrompt += '\n\n补充提示：' + savedCustomPrompt[0].Custom_Prompt;
        }
      }

      // 创建OpenAI实例
      const openai = new OpenAI({
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        timeout: 150000, // 设置超时时间为 150 秒（2.5 分钟）
      });

      // 构建用户内容
      let userContent = '';

      // 使用传入的客户信息或从数据库获取
      if (customerInfo) {
        userContent = `
客户信息：${customerInfo}
`;
      } else {
        // 获取客户信息
        const customerInfoData = await this.getCustomerInfo(orderID);
        userContent = `
客户信息：${customerInfoData.data.customerDescription}
`;
      }

      // 获取诊断和建议信息
      const summaryData = await this.connection.query(
        `
        WITH ReviewData AS (
          SELECT r.reviewId, r.OrderID
          FROM Review r
          WHERE r.OrderID = ?
        ),
        SummaryData AS (
          SELECT DISTINCT s.diagnosisName, s.summaryAdvise, s.consultAdvise
          FROM ReviewData rd
          JOIN Review_Summary rs ON rd.reviewId = rs.ReviewID
          JOIN Summary s ON rs.SummaryID = s.summaryID
        )
        SELECT 
          GROUP_CONCAT(diagnosisName SEPARATOR ', ') as diagnosisNames,
          GROUP_CONCAT(summaryAdvise SEPARATOR ', ') as summaryAdvises,
          GROUP_CONCAT(consultAdvise SEPARATOR ', ') as consultAdvises
        FROM SummaryData
      `,
        [orderID],
      );

      // 添加诊断和建议信息到用户内容
      userContent += `
诊断结果：${summaryData && summaryData.length > 0 && summaryData[0].diagnosisNames ? summaryData[0].diagnosisNames : '无诊断信息'}
总检建议：${summaryData && summaryData.length > 0 && summaryData[0].summaryAdvises ? summaryData[0].summaryAdvises : '无总检建议'}
就医建议：${summaryData && summaryData.length > 0 && summaryData[0].consultAdvises ? summaryData[0].consultAdvises : '无就医建议'}
`;

      // 调用AI生成建议
      const response = await openai.chat.completions.create({
        model: aiModel || 'qwen-plus', // 使用指定的AI模型，默认为qwen-plus
        temperature: 0.1,
        messages: [
          { role: 'system', content: fullPrompt },
          { role: 'user', content: userContent },
        ],
      });

      const adviceText = response.choices[0].message.content;
      console.log('Generated advice text:', adviceText);

      // 返回生成的建议内容，但不更新数据库
      return {
        code: 200,
        data: {
          adviceID: adviceID,
          adviceText: adviceText,
        },
      };
    } catch (error) {
      console.error('Error generating advice with custom prompt:', error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
