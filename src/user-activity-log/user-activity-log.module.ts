import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserActivityLogService } from './user-activity-log.service';
import { UserActivityLog } from './entities/user-activity-log.entity';

@Module({
    imports: [TypeOrmModule.forFeature([UserActivityLog])],
    providers: [UserActivityLogService],
    exports: [UserActivityLogService],
})
export class UserActivityLogModule { }
