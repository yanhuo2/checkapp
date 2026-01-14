import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HttpModule } from "@nestjs/axios";
import { ConfigModule } from "@nestjs/config";
import { AiScriptController } from "./controllers/ai-script.controller";
import { ContentFormatConversionController } from "./controllers/content-format-conversion.controller";
import { ScriptAuditController } from "./controllers/script-audit.controller";
import { AiScriptService } from "./services/ai-script.service";
import { ContentFormatConversionService } from "./services/content-format-conversion.service";
import { ScriptAuditService } from "./services/script-audit.service";
import { AiScriptRecord } from "./entities/ai-script-record.entity";
import { FollowupTaskDict } from "./entities/followup-task-dict.entity";
import { ScriptAuditRecord } from "./entities/script-audit-record.entity";
import { FollowupTask } from "../followup-task/entities/followup-task.entity";
import { Customer, CustomerPhone } from "../customer/entities/customer.entity";
import { DifyModule } from "../dify/dify.module";
import { HealthRecordModule } from "../health-record/health-record.module";
import { OrderModule } from "../order/order.module";

/**
 * AI话术模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      AiScriptRecord,
      FollowupTaskDict,
      ScriptAuditRecord,
      FollowupTask,
      Customer,
      CustomerPhone,
    ]),
    HttpModule,
    ConfigModule,
    forwardRef(() => HealthRecordModule), // 使用 forwardRef 避免循环依赖
    forwardRef(() => OrderModule), // 使用 forwardRef 避免循环依赖
    DifyModule,
  ],
  controllers: [
    AiScriptController,
    ContentFormatConversionController,
    ScriptAuditController,
  ],
  providers: [
    AiScriptService,
    ContentFormatConversionService,
    ScriptAuditService,
  ],
  exports: [
    AiScriptService,
    ContentFormatConversionService,
    ScriptAuditService,
  ],
})
export class AiScriptModule {}
