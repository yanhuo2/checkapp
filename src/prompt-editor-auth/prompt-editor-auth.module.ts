import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PromptEditorAuthController } from './prompt-editor-auth.controller';
import { PromptEditorAuthService } from './prompt-editor-auth.service';

@Module({
  imports: [ConfigModule],
  controllers: [PromptEditorAuthController],
  providers: [PromptEditorAuthService],
  exports: [PromptEditorAuthService],
})
export class PromptEditorAuthModule {}
