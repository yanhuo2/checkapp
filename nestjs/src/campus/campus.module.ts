import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campus } from './entities/campus.entity';
import { CampusService } from './campus.service';
import { CampusController } from './campus.controller';
import { GroupsModule } from '../groups/groups.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Campus]),
    GroupsModule
  ],
  providers: [CampusService],
  controllers: [CampusController],
  exports: [CampusService],
})
export class CampusModule {}
