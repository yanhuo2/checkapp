import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerEditController } from './customer-edit.controller';
import { CustomerEditService } from './customer-edit.service';
import { Customer } from '../customer/entities/customer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Customer])],
  controllers: [CustomerEditController],
  providers: [CustomerEditService],
  exports: [CustomerEditService],
})
export class CustomerEditModule {}
