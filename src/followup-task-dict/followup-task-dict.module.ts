import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FollowupTaskDictService } from "./followup-task-dict.service";
import { FollowupTaskDictController } from "./followup-task-dict.controller";
import { FollowupTaskDict } from "./entities/followup-task-dict.entity";
import { FollowupTaskDictGuard } from "./guards/followup-task-dict.guard";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([FollowupTaskDict]),
    AuthModule,
  ],
  controllers: [FollowupTaskDictController],
  providers: [FollowupTaskDictService, FollowupTaskDictGuard],
  exports: [FollowupTaskDictService],
})
export class FollowupTaskDictModule {}
