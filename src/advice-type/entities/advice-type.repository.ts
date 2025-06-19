import { EntityRepository, Repository } from 'typeorm';
import { AdviceType } from './advice-type.entity';

@EntityRepository(AdviceType)
export class AdviceTypeRepository extends Repository<AdviceType> {}
