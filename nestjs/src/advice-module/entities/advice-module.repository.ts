import { EntityRepository, Repository } from 'typeorm';
import { AdviceModule } from './advice-module.entity';

@EntityRepository(AdviceModule)
export class AdviceModuleRepository extends Repository<AdviceModule> {}
