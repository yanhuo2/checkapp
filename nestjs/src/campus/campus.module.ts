import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campus } from './entities/campus.entity';
import { CampusService } from './campus.service';
import { CampusController } from './campus.controller';
import { CampusRepository } from './entities/campus.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Campus, CampusRepository])],
  providers: [CampusService, CampusRepository],
  controllers: [CampusController],
  exports: [CampusService, CampusRepository],
})
export class CampusModule {}
