import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { TcccController } from './tccc.controller';
import { TcccService } from './tccc.service';
import { TcccSeatPoolController } from './tccc-seat-pool.controller';
import { TcccSeatPoolService } from './tccc-seat-pool.service';
import { TcccSeatPool } from './entities/tccc-seat-pool.entity';
import { User } from '../user/entities/user.entity';
import { UserModule } from '../user/user.module';
import { SystemConfigModule } from '../system-config/system-config.module';

/**
 * 腾讯云呼叫中心模块
 * 提供外呼系统的后端支持和座席池管理
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([TcccSeatPool, User]),
    ScheduleModule.forRoot(),
    UserModule,
    SystemConfigModule,
  ],
  controllers: [TcccController, TcccSeatPoolController],
  providers: [TcccService, TcccSeatPoolService],
  exports: [TcccService, TcccSeatPoolService],
})
export class TcccModule {}
