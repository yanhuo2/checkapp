import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupService } from './followup.service';
import { FollowupController } from './followup.controller';
import { Followup } from './followup.entity';
import { FollowupDictionary } from './followup-dictionary.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Followup, FollowupDictionary])],
  controllers: [FollowupController],
  providers: [FollowupService],
  exports: [FollowupService],
})
export class FollowupModule {} 