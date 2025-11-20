import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  ReferralRecord,
  ReferralReasonAnalysis,
  ReferralOperationLog,
} from "./entities";
import { ReferralService, ReferralReasonService } from "./services";
import { ReferralController } from "./controllers";

/**
 * 转诊模块
 * 提供转诊管理的完整功能
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ReferralRecord,
      ReferralReasonAnalysis,
      ReferralOperationLog,
    ]),
  ],
  controllers: [ReferralController],
  providers: [ReferralService, ReferralReasonService],
  exports: [ReferralService, ReferralReasonService],
})
export class ReferralModule {}
