import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { SeriousReminderService } from "../followup-task/services/serious-reminder.service";
import { YearlyReminderService } from "../followup-task/services/yearly-reminder.service";

/**
 * 随访任务定时调度服务
 * 负责定时生成各种复查提醒任务
 */
@Injectable()
export class FollowupTaskTask {
  private readonly logger = new Logger(FollowupTaskTask.name);

  constructor(
    private readonly seriousReminderService: SeriousReminderService,
    private readonly yearlyReminderService: YearlyReminderService,
  ) {}

  /**
   * 生成重大阳性复查提醒任务
   * 执行时间：每天北京时间凌晨1点
   * 查找4个月前有重大阳性发现且未复查的客户
   */
  @Cron("0 0 1 * * *", {
    name: "serious-reminder-task",
    timeZone: "Asia/Shanghai",
  })
  async handleSeriousReminderTask() {
    const startTime = Date.now();
    const now = new Date();
    
    this.logger.log(
      `⏰ [定时任务] 开始执行重大阳性复查提醒任务 (北京时间: ${now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })})`
    );

    try {
      const count = await this.seriousReminderService.generateSeriousReminderTasks('scheduler');
      
      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ [定时任务] 重大阳性复查提醒任务执行完成: 成功生成${count}个任务 (耗时: ${duration}ms)`
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `❌ [定时任务] 重大阳性复查提醒任务执行失败 (耗时: ${duration}ms): ${error.message}`,
        error.stack
      );
    }
  }

  /**
   * 生成年度复查提醒任务
   * 执行时间：每天北京时间凌晨1点
   * 查找1年前（减去30天容差期）有年度体检且未复查的客户
   */
  @Cron("0 0 1 * * *", {
    name: "yearly-reminder-task",
    timeZone: "Asia/Shanghai",
  })
  async handleYearlyReminderTask() {
    const startTime = Date.now();
    const now = new Date();
    
    this.logger.log(
      `⏰ [定时任务] 开始执行年度复查提醒任务 (北京时间: ${now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })})`
    );

    try {
      const count = await this.yearlyReminderService.generateYearlyReminderTasks('scheduler');
      
      const duration = Date.now() - startTime;
      this.logger.log(
        `✅ [定时任务] 年度复查提醒任务执行完成: 成功生成${count}个任务 (耗时: ${duration}ms)`
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `❌ [定时任务] 年度复查提醒任务执行失败 (耗时: ${duration}ms): ${error.message}`,
        error.stack
      );
    }
  }
}
