import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderCustomPromptService } from './order-custom-prompt.service';
import { OrderCustomPromptController } from './order-custom-prompt.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderCustomPrompt])],
  controllers: [OrderController, OrderCustomPromptController],
  providers: [OrderService, OrderCustomPromptService],
  exports: [TypeOrmModule],
})
export class OrderModule {}
