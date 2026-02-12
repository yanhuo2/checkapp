import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UnifiedWorkflowParams } from './dto/unified-workflow-params.dto';
import { UnifiedWorkflowResult } from './dto/unified-workflow-result.dto';
import { WorkflowResponse, ProcessResult, ReferralReason } from './interfaces/workflow-response.interface';
import { DifyApiService } from '../dify/dify-api.service';
import { HealthRecordService } from '../health-record/health-record.service';
import { OrderService } from '../order/order.service';
import { AiScriptService } from '../ai-script/services/ai-script.service';
import { ExamService } from '../exam/exam.service';
import { ScriptPromptTemplateService } from '../script-prompt-template/script-prompt-template.service';
import { SummaryAiDify } from '../order/entities/summary_aidify.entity';
import { SummaryRecheck } from '../summary/entities/summary_recheck.entity';
import { AiScriptRecord } from '../ai-script/entities/ai-script-record.entity';
import { RuleExecutorService } from 'src/followup-task-rule/services/rule-executor.service';
import { FollowupTaskDictService } from 'src/followup-task-dict/followup-task-dict.service';
import { ReferralReasonService } from '../referral/services/referral-reason.service';
import { CreateReferralReasonDto } from '../referral/dto';
import { AbnormalClassificationService } from '../abnormal-classification/abnormal-classification.service';

/**
 * 统一工作流处理服务
 */
@Injectable()
export class WorkflowService {
    private readonly logger = new Logger(WorkflowService.name);

    constructor(
        private readonly difyApiService: DifyApiService,
        private readonly healthRecordService: HealthRecordService,
        private readonly examService: ExamService,
        @Inject(forwardRef(() => OrderService))
        private readonly orderService: OrderService,
        @Inject(forwardRef(() => AiScriptService))
        private readonly aiScriptService: AiScriptService,
        private readonly configService: ConfigService,
        private readonly ruleExecutor: RuleExecutorService,
        private readonly followupTaskDictService: FollowupTaskDictService,
        private readonly scriptPromptTemplateService: ScriptPromptTemplateService,
        @InjectRepository(SummaryAiDify)
        private readonly summaryAiDifyRepository: Repository<SummaryAiDify>,
        @InjectRepository(SummaryRecheck)
        private readonly summaryRecheckRepository: Repository<SummaryRecheck>,
        @InjectRepository(AiScriptRecord)
        private readonly aiScriptRecordRepository: Repository<AiScriptRecord>,
        private readonly referralReasonService: ReferralReasonService,
        private readonly abnormalClassificationService: AbnormalClassificationService,
    ) { }

    /**
     * 处理AB类异常分类结果
     */
    private async processAbnormalClassifications(
        results: WorkflowResponse,
        orderId: number,
        customerId: number,
    ): Promise<void> {
        try {
            const categories = [
                { key: 'abnormal_a_lab', type: 'A' as const, category: 'lab' as const },
                { key: 'abnormal_a_imaging', type: 'A' as const, category: 'imaging' as const },
                { key: 'abnormal_b_lab', type: 'B' as const, category: 'lab' as const },
                { key: 'abnormal_b_imaging', type: 'B' as const, category: 'imaging' as const },
            ];

            for (const { key, type, category } of categories) {
                const data = results[key];
                if (!data) continue;

                this.logger.log(`处理${type}类${category === 'lab' ? '检验' : '影像'}异常数据`);

                try {
                    // 解析JSON数据(可能是字符串或对象)
                    const parsed = typeof data === 'string' ? JSON.parse(data) : data;

                    // 提取思考过程(支持中英文字段名)
                    const thinkingProcess = parsed.thinking_process || parsed.思考过程 || '';

                    // 提取项目列表(支持中英文字段名)
                    const items = parsed.items || parsed.检查项目 || [];

                    if (!Array.isArray(items) || items.length === 0) {
                        this.logger.warn(`${type}类${category}异常数据中没有项目列表`);
                        continue;
                    }

                    // 格式化项目数据
                    const formattedItems = items.map(item => ({
                        itemName: item.Item || item.检查名称 || item.item_name || '',
                        result: item.result || item.检查结果 || '',
                        reason: item.reason || item.原因 || '',
                    }));

                    // 保存到数据库
                    await this.abnormalClassificationService.saveBatchWithItems(
                        orderId,
                        customerId,
                        type,
                        category,
                        thinkingProcess,
                        formattedItems,
                    );

                    this.logger.log(
                        `成功保存${type}类${category === 'lab' ? '检验' : '影像'}异常 ` +
                        `${formattedItems.length}条记录`,
                    );
                } catch (error) {
                    this.logger.error(
                        `处理${type}类${category}异常失败: ${error.message}`,
                        error.stack,
                    );
                    // 继续处理其他类型,不抛出异常
                }
            }
        } catch (error) {
            this.logger.error(`处理AB类异常分类失败: ${error.message}`, error.stack);
            throw error;
        }
    }
}
