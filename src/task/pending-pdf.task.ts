import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { PendingPdfProcessorService } from "../file/services/pending-pdf-processor.service";

/**
 * 待处理PDF定时任务
 */
@Injectable()
export class PendingPdfTask {
  private readonly logger = new Logger(PendingPdfTask.name);

  constructor(
    private readonly pendingPdfProcessorService: PendingPdfProcessorService
  ) {}

  /**
   * 处理待处理的PDF记录
   * 执行时间：每天北京时间凌晨4点
   * 在订单同步（凌晨3点）之后执行，处理昨天上传但订单尚未同步的PDF
   */
  @Cron("0 0 4 * * *", {
    name: "pending-pdf-processor-task",
    timeZone: "Asia/Shanghai",
  })
  async handlePendingPdfProcessorTask() {
    const now = new Date();

    this.logger.log(
      `⏰ [定时任务] 开始执行待处理PDF处理任务 (北京时间: ${now.toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })})`
    );

    try {
      // 调用 Service 的统一处理方法
      const result = await this.pendingPdfProcessorService.processAll();

      if (result.success) {
        this.logger.log(
          `✅ [定时任务] ${result.message} - 总计${result.data.processed.total}条, 成功${result.data.processed.success}条, 失败${result.data.processed.failed}条, 过期${result.data.expired}条`
        );
      } else {
        this.logger.error(`❌ [定时任务] ${result.message}`);
      }
    } catch (error) {
      this.logger.error(
        `❌ [定时任务] 待处理PDF处理任务执行失败: ${error.message}`,
        error.stack
      );
    }
  }
}
