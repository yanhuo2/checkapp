import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { FollowupTaskTask } from "./followup-task.task";
import { PendingPdfTask } from "./pending-pdf.task";
import { FollowupTaskModule } from "../followup-task/followup-task.module";
import { FileModule } from "../file/file.module";

/**
 * 定时任务模块
 * 管理所有后台定时调度任务
 */
@Module({
  imports: [
    ScheduleModule.forRoot(), // 启用定时任务调度
    FollowupTaskModule, // 导入随访任务模块以使用其服务
    FileModule, // 导入文件模块以使用待处理PDF处理服务
  ],
  providers: [
    FollowupTaskTask, // 注册随访任务调度服务
    PendingPdfTask, // 注册待处理PDF处理任务
  ],
  exports: [FollowupTaskTask, PendingPdfTask],
})
export class TaskModule {}
