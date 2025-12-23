import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PasswordValidationService } from './password-validation.service';
import { PasswordController } from './password.controller';
import { SystemConfigModule } from '../../system-config/system-config.module';

/**
 * 密码验证模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([], 'default'),
    SystemConfigModule,
  ],
  controllers: [PasswordController],
  providers: [PasswordValidationService],
  exports: [PasswordValidationService],
})
export class PasswordModule {}
