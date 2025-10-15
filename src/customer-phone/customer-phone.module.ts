import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerPhone } from './customer-phone.entity';
import { CustomerPhoneService } from './customer-phone.service';
import { CustomerPhoneController } from './customer-phone.controller';

/**
 * 客户手机号码管理模块
 */
@Module({
  imports: [TypeOrmModule.forFeature([CustomerPhone])],
  controllers: [CustomerPhoneController],
  providers: [CustomerPhoneService],
  exports: [CustomerPhoneService],
})
export class CustomerPhoneModule {}

