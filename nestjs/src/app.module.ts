import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GroupsModule } from './groups/groups.module';
import { CampusModule } from './campus/campus.module';
import { DepartmentModule } from './department/department.module';
import { AdviceModule } from './advice/advice.module';
import { CheckinUnitModule } from './checkin-unit/checkin-unit.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { SummaryModule } from './summary/summary.module';
import { ReviewModule } from './review/review.module';
import { PromptModule } from './prompt/prompt.module';
import { PositionModule } from './position/position.module';
import { OrderModule } from './order/order.module';
import { CustomerModule } from './customer/customer.module';
import { CheckinTypeModule } from './checkin-type/checkin-type.module';
import { AdviceTypeModule } from './advice-type/advice-type.module';
import { ReviewSummaryModule } from './review-summary/review-summary.module';
import { SummaryExamModule } from './summary-exam/summary-exam.module';
import { CheckinGoalModule } from './checkin-goal/checkin-goal.module';
import { CheckinRecordModule } from './checkin-record/checkin_record.module';
import { AdviceModuleModule } from './advice-module/advice-module.module';
import { AdviceModuleAdviceTypeModule } from './advice-module-advice-type/advice-module-advice-type.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'my_app.sqlite',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
    }),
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
    SummaryExamModule,
    UserModule,
    AuthModule,
    CheckinGoalModule,
    CheckinRecordModule,
    AdviceModuleModule,
    AdviceModuleAdviceTypeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
