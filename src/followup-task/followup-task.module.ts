import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FollowupTaskService } from "./followup-task.service";
import { FollowupTaskController } from "./followup-task.controller";
import { FollowupTask } from "./entities/followup-task.entity";
import { FollowupTaskDictModule } from "../followup-task-dict/followup-task-dict.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([FollowupTask]),
    FollowupTaskDictModule,
  ],
  controllers: [FollowupTaskController],
  providers: [FollowupTaskService],
  exports: [FollowupTaskService],
})
export class FollowupTaskModule {}
