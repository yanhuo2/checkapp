import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  ReferralRecord,
  ReferralDepartment,
  ReferralReasonAnalysis,
  ReferralAiSuggestion,
  ReferralOperationLog,
} from "./entities";
import {
  ReferralService,
  ReferralReasonService,
  ReferralAiService,
} from "./services";
import { ReferralController } from "./controllers";

/**
 * 转诊模块
 * 提供转诊管理的完整功能
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ReferralRecord,
      ReferralDepartment,
      ReferralReasonAnalysis,
      ReferralAiSuggestion,
      ReferralOperationLog,
    ]),
  ],
  controllers: [ReferralController],
  providers: [ReferralService, ReferralReasonService, ReferralAiService],
  exports: [ReferralService, ReferralReasonService, ReferralAiService],
})
export class ReferralModule {}
