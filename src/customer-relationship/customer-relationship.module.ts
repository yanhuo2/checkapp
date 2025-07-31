import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerRelationshipController } from './customer-relationship.controller';
import { CustomerRelationshipService } from './customer-relationship.service';
import { RelationshipTypeService } from './relationship-type.service';
import { CustomerModule } from '../customer/customer.module';
import { UserModule } from '../user/user.module';
import { CustomerRelationship } from './entities/customer-relationship.entity';
import { RelationshipType } from './entities/relationship-type.entity';
import { RelationshipOperationLog } from './entities/relationship-operation-log.entity';

/**
 * 客户关系管理模块
 * 负责处理客户之间的家庭关系管理功能
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomerRelationship,
      RelationshipType,
      RelationshipOperationLog,
    ]),
    CustomerModule,
    UserModule,
  ],
  controllers: [CustomerRelationshipController],
  providers: [CustomerRelationshipService, RelationshipTypeService],
  exports: [CustomerRelationshipService, RelationshipTypeService],
})
export class CustomerRelationshipModule {} 