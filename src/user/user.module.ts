import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserService } from './user.service';
import { UserRepository } from './entities/user.repository';
import { UserController } from './user.controller';
import { AdviceModule } from '../advice/advice.module';
import { PasswordModule } from '../common/password/password.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    forwardRef(() => AdviceModule),
    PasswordModule,
  ],
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserService, TypeOrmModule, UserRepository],
})
export class UserModule {}
