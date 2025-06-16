import { DataSource, Repository } from 'typeorm';
import { Campus } from './campus.entity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CampusRepository extends Repository<Campus> {
  constructor(private dataSource: DataSource) {
    super(Campus, dataSource.createEntityManager());
  }
}
