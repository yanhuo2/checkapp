// tasks.service.ts
import { Injectable } from "@nestjs/common";
import { Cron, Interval, Timeout } from "@nestjs/schedule";

@Injectable()
export class FollowupTaskTask {
  @Cron("0 0 1 * * *", {
    timeZone: "Asia/Shanghai",
  }) // 北京时间，每天凌晨1点
  handleCron() {
    console.log("Cron job executed at:", new Date().toISOString());
  }
}
