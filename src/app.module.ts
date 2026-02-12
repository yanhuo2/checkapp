import { Module, MiddlewareConsumer } from "@nestjs/common";
import session from "express-session";
import { NestExpressApplication } from "@nestjs/platform-express";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { BullModule } from "@nestjs/bullmq";
import { ScheduleModule } from "@nestjs/schedule";
import { WinstonModule } from "nest-winston";
import { createLoggerConfig } from "./common/logger/logger.config";
import { createQueueConfig } from "./common/queue/queue.config";
import { HttpLoggingMiddleware } from "./common/logger/http-logging.middleware";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { WebController } from "./web/web.controller";
import { GroupsModule } from "./groups/groups.module";
import { CampusModule } from "./campus/campus.module";
import { DepartmentModule } from "./department/department.module";
import { AdviceModule } from "./advice/advice.module";
import { CheckinUnitModule } from "./checkin-unit/checkin-unit.module";
import { AuthModule } from "./auth/auth.module";
import { UserModule } from "./user/user.module";
import { SummaryModule } from "./summary/summary.module";
import { ReviewModule } from "./review/review.module";
import { PromptModule } from "./prompt/prompt.module";
import { PositionModule } from "./position/position.module";
import { OrderModule } from "./order/order.module";
import { CustomerModule } from "./customer/customer.module";
import { CheckinTypeModule } from "./checkin-type/checkin-type.module";
import { AdviceTypeModule } from "./advice-type/advice-type.module";
import { ReviewSummaryModule } from "./review-summary/review-summary.module";
import { CheckinGoalModule } from "./checkin-goal/checkin-goal.module";
import { CheckinRecordModule } from "./checkin-record/checkin_record.module";
import { AdviceModuleModule } from "./advice-module/advice-module.module";
import { AdviceModuleAdviceTypeModule } from "./advice-module-advice-type/advice-module-advice-type.module";
import { ServeStaticModule } from "@nestjs/serve-static";
import { join } from "path";
import { CheckinIntervalModule } from "./checkin-interval/checkin-interval.module";
import { WxBizDataCryptModule } from "./WXBizDataCrypt/wx-biz-data-crypt.module";
import { WebModule } from "./web/web.module";
import { DataSyncModule } from "./data-sync/data-sync.module";
import { WechatSessionModule } from "./wechat-session/wechat-session.module";
import { WechatMotionModule } from "./wechat-motion/wechat-motion.module";
import { AdviceGeneratorModule } from "./advice-generator/advice-generator.module";
import { AdviceEditLogModule } from "./advice-edit-log/advice-edit-log.module";
import { DietModule } from "./diet/diet.module";
import { BodyInfoModule } from "./body-info/body-info.module";
import { CustomerEditModule } from "./customer-edit/customer-edit.module";
import { databaseConfig } from "./config/database.config";
import { HealthSummaryModule } from "./health-summary/health-summary.module";
import { ExcelImportModule } from "./excel-import/excel-import.module";
import { ExcelImportV2Module } from "./excel-import-v2/excel-import-v2.module";
import { StatisticsModule } from "./statistics/statistics.module";
import { DataSourceModule } from "./data-source/data-source.module";
import { HospitalModule } from "./hospital/hospital.module";
import { DbTriggersService } from "./config/db-triggers.service";
import { DictionaryModule } from "./dictionary/dictionary.module";
import { MedicalHistoryModule } from "./medical-history/medical-history.module";
import { MedicationModule } from "./medication/medication.module";
import { LifestyleModule } from "./lifestyle/lifestyle.module";
import { PhysicalExamModule } from "./physical-exam/physical-exam.module";
import { ExamModule } from "./exam/exam.module";
import {
  ExamController,
  ExamDetailsController,
  OrderExamController,
} from "./exam/exam.controller";
import { ConsultationController } from "./consultation/consultation.controller";
import { ConsultationService } from "./consultation/consultation.service";
import {
  HospitalController,
  HospitalApiController,
} from "./hospital/hospital.controller";
import { SurveyResponseModule } from "./survey-response/survey-response.module";
import { CustomerRelationshipModule } from "./customer-relationship/customer-relationship.module";
import { AiScriptModule } from "./ai-script/ai-script.module";
import { HealthRecordModule } from "./health-record/health-record.module";
import { FollowupTaskModule } from "./followup-task/followup-task.module";
import { FollowupTaskDictModule } from "./followup-task-dict/followup-task-dict.module";
import { FollowupRecordModule } from "./followup-record/followup-record.module";
import { TcccModule } from "./tccc/tccc.module";
import { TelRecordModule } from "./tel-record/tel-record.module";
import { FileModule } from "./file/file.module";
import { OrderSyncModule } from "./order-sync/order-sync.module";
import { HealthPlanModule } from "./health-plan/health-plan.module";
import { QueueConfigModule } from "./queue-config/queue-config.module";
import { WorkflowModule } from "./workflow/workflow.module";
import { AiScriptConfigModule } from "./ai-script-config/ai-script-config.module";
import { TestApiModule } from "./test-api/test-api.module";
import { SystemConfigModule } from "./system-config/system-config.module";
import { AiAgentConfigModule } from "./ai-agent-config/ai-agent-config.module";
import { AutoCalloutTaskModule } from "./auto-callout-task/auto-callout-task.module";
import { TelStatusDictModule } from "./tel-status-dict/tel-status-dict.module";
import { TaskModule } from "./task/task.module";
import { CustomerPhoneModule } from "./customer-phone/customer-phone.module";
import { FollowupQuickOptionModule } from "./followup-quick-option/followup-quick-option.module";
import { ReferralModule } from "./referral/referral.module";
import { TcccGetRecordModule } from "./tccc-get-record/tccc-get-record.module";
import { ScriptPromptTemplateModule } from "./script-prompt-template/script-prompt-template.module";
import { PromptEditorAuthModule } from "./prompt-editor-auth/prompt-editor-auth.module";
import { PasswordModule } from "./common/password/password.module";
import { AbnormalClassificationModule } from "./abnormal-classification/abnormal-classification.module";
import { UserActivityLogModule } from "./user-activity-log/user-activity-log.module";
import { HealthCheckModule } from "./gzh";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", ".env.local"],
    }),
    ScheduleModule.forRoot(),
    WinstonModule.forRoot(createLoggerConfig()),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => createQueueConfig(),
      inject: [ConfigService],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: "mysql",
        host: configService.get("DB_HOST", "localhost"),
        port: +configService.get("DB_PORT", 3306),
        username: configService.get("DB_USERNAME", "root"),
        password: configService.get("DB_PASSWORD", "G3nt00567@"),
        database: configService.get("DB_DATABASE", "check_in_app"),
        entities: [join(__dirname, "**", "*.entity{.ts,.js}")],
        synchronize: configService.get<boolean>("DB_SYNC", false),
        logging: configService.get<boolean>("DB_LOGGING", false),
        extra: {
          charset: "utf8mb4_unicode_ci",
        },
        connectorPackage: "mysql2",
      }),
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), "static"),
      serveRoot: "/static/",
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), "uploads"),
      serveRoot: "/uploads",
      serveStaticOptions: {
        index: false,
        fallthrough: false,
        dotfiles: "allow",
        etag: true,
        maxAge: 0,
        lastModified: true,
        setHeaders: (res, path) => {
          res.set("Access-Control-Allow-Origin", "*");
          if (path.endsWith(".mp3")) {
            res.set("Content-Type", "audio/mpeg");
          }
        },
      },
      exclude: ["/api*", "/auth*"],
    }),
    WebModule,
    GroupsModule,
    DepartmentModule,
    CampusModule,
    AdviceModule,
    AdviceTypeModule,
    CheckinTypeModule,
    CheckinUnitModule,
    CustomerModule,
    OrderModule,
    PositionModule,
    PromptModule,
    ReviewModule,
    ReviewSummaryModule,
    SummaryModule,
    UserModule,
    AuthModule,
    CheckinGoalModule,
    CheckinRecordModule,
    AdviceModuleModule,
    AdviceModuleAdviceTypeModule,
    CheckinIntervalModule,
    WxBizDataCryptModule,
    DataSyncModule,
    WechatSessionModule,
    WechatMotionModule,
    AdviceGeneratorModule,
    AdviceEditLogModule,
    DietModule,
    BodyInfoModule,
    CustomerEditModule,
    HealthSummaryModule,
    ExcelImportModule,
    ExcelImportV2Module,
    StatisticsModule,
    DataSourceModule,
    HospitalModule,
    DictionaryModule,
    MedicalHistoryModule,
    MedicationModule,
    LifestyleModule,
    PhysicalExamModule,
    ExamModule,
    SurveyResponseModule,

    CustomerRelationshipModule,
    AiScriptModule,
    HealthRecordModule,
    FollowupTaskModule,
    FollowupTaskDictModule,
    FollowupRecordModule,
    TcccModule,
    TelRecordModule,
    FileModule,
    OrderSyncModule,
    HealthPlanModule,
    QueueConfigModule,
    WorkflowModule,
    AiScriptConfigModule,
    TestApiModule,
    SystemConfigModule,
    AiAgentConfigModule,
    AutoCalloutTaskModule,
    TelStatusDictModule,
    TaskModule,
    CustomerPhoneModule,
    FollowupQuickOptionModule,
    ReferralModule,
    TcccGetRecordModule,
    ScriptPromptTemplateModule,
    PromptEditorAuthModule,
    PasswordModule,
    AbnormalClassificationModule,
    UserActivityLogModule,
    HealthCheckModule,
  ],
  controllers: [
    AppController,
    WebController,
    ExamController,
    ExamDetailsController,
    OrderExamController,
    ConsultationController,
    HospitalController,
    HospitalApiController,
  ],
  providers: [AppService, DbTriggersService, ConsultationService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(HttpLoggingMiddleware).forRoutes("/api*");

    consumer
      .apply(
        session({
          secret: "your-secret-key",
          resave: false,
          saveUninitialized: false,
          cookie: {
            httpOnly: true,
            maxAge: 1000 * 60 * 60 * 24,
          },
        })
      )
      .forRoutes("*");
  }
}
