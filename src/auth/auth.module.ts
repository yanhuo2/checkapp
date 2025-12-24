import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
import { Auth } from './entities/auth.entity';
import { PasswordModule } from '../common/password/password.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Auth]),
    PasswordModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthRepository],
  exports: [AuthService],
})
export class AuthModule {}
