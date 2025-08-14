import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FollowupTaskNewService } from "./followup-task-new.service";
import { FollowupTaskNewController } from "./followup-task-new.controller";
import { FollowupTaskNew } from "./entities/followup-task-new.entity";
import { FollowupTaskDictModule } from "../followup-task-dict/followup-task-dict.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([FollowupTaskNew]),
    FollowupTaskDictModule,
  ],
  controllers: [FollowupTaskNewController],
  providers: [FollowupTaskNewService],
  exports: [FollowupTaskNewService],
})
export class FollowupTaskNewModule {}
