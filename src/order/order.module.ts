import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import { Customer, CustomerPhone } from '../customer/entities/customer.entity';
import { Advice } from '../advice/entities/advice.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';
import { User } from '../user/entities/user.entity';
import { HospitalSystemApi } from '../hospital/entities/hospital-system-api.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderCustomPromptService } from './order-custom-prompt.service';
import { OrderCustomPromptController } from './order-custom-prompt.controller';
import { FollowupModule } from '../followup/followup.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order, 
      OrderCustomPrompt, 
      Customer, 
      CustomerPhone,
      Advice, 
      AdviceModuleEntity, 
      User, 
      HospitalSystemApi
    ]),
    FollowupModule,
  ],
  controllers: [OrderController, OrderCustomPromptController],
  providers: [OrderService, OrderCustomPromptService],
  exports: [TypeOrmModule],
})
export class OrderModule {}
