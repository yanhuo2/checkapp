import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Order } from './entities/order.entity';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import { SummaryAiDify } from './entities/summary-aidify.entity';
import { Customer, CustomerPhone } from '../customer/entities/customer.entity';
import { Advice } from '../advice/entities/advice.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';
import { User } from '../user/entities/user.entity';
import { HospitalSystemApi } from '../hospital/entities/hospital-system-api.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderCustomPromptService } from './order-custom-prompt.service';
import { OrderCustomPromptController } from './order-custom-prompt.controller';
import { DifyApiService } from './dify-api.service';
import { FollowupModule } from '../followup/followup.module';
import { HealthRecordModule } from '../health-record/health-record.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order, 
      OrderCustomPrompt,
      SummaryAiDify,
      Customer, 
      CustomerPhone,
      Advice, 
      AdviceModuleEntity, 
      User, 
      HospitalSystemApi
    ]),
    ConfigModule,
    FollowupModule,
    forwardRef(() => HealthRecordModule),
  ],
  controllers: [OrderController, OrderCustomPromptController],
  providers: [OrderService, OrderCustomPromptService, DifyApiService],
  exports: [TypeOrmModule, OrderService],
})
export class OrderModule {}
