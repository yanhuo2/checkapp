import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelStatusDictService } from './tel-status-dict.service';
import { TelStatusDict } from './entities/tel-status-dict.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TelStatusDict])],
  providers: [TelStatusDictService],
  exports: [TelStatusDictService],
})
export class TelStatusDictModule {}

