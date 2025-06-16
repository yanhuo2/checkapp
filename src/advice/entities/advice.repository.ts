import { EntityRepository, Repository } from 'typeorm';
import { Advice } from './advice.entity';

@EntityRepository(Advice)
export class AdviceRepository extends Repository<Advice> {}
