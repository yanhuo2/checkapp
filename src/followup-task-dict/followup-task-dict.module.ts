import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FollowupTaskDictService } from "./followup-task-dict.service";
import { FollowupTaskDictController } from "./followup-task-dict.controller";
import { FollowupTaskDict } from "./entities/followup-task-dict.entity";

@Module({
  imports: [TypeOrmModule.forFeature([FollowupTaskDict])],
  controllers: [FollowupTaskDictController],
  providers: [FollowupTaskDictService],
  exports: [FollowupTaskDictService],
})
export class FollowupTaskDictModule {}
