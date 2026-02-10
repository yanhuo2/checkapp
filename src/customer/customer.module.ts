import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { CustomerPhone } from './entities/customer.entity';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { UserActivityLogModule } from '../user-activity-log/user-activity-log.module';
import { AdviceModule } from '../advice/advice.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Customer, CustomerPhone]),
    UserActivityLogModule,
    forwardRef(() => AdviceModule),
  ],
  controllers: [CustomerController],
  providers: [CustomerService],
  exports: [CustomerService],
})
export class CustomerModule { }
