import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    snapshot: true,
    abortOnError: false,
  });

  // 配置ejs模板引擎
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');

  // 配置静态文件服务
  app.use('/static', express.static(join(__dirname, '..', 'static')));
  app.use('/public', express.static(join(__dirname, '..', 'public')));

  // Swagger配置
  const config = new DocumentBuilder()
    .setTitle('Check-In App API')
    .setDescription('The Check-In App API description')
    .setVersion('1.0')
    .addTag('advice-module')
    .addTag('advice-type')
    .addTag('advice')
    .addTag('campus')
    .addTag('checkin-goal')
    .addTag('checkin-interval')
    .addTag('checkin-record')
    .addTag('checkin-type')
    .addTag('checkin-unit')
    .addTag('customer')
    .addTag('department')
    .addTag('exam')
    .addTag('groups')
    .addTag('order')
    .addTag('position')
    .addTag('prompt')
    .addTag('review')
    .addTag('review-summary')
    .addTag('summary')
    .addTag('summary-exam')
    .addTag('user')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // 启用CORS，允许所有跨域请求
  app.enableCors();

  await app.listen(3000);
}
bootstrap();
