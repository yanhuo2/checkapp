import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as express from 'express';
import session from 'express-session';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    snapshot: true,
    abortOnError: false,
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const logger = new Logger('Bootstrap');
  logger.log('Application starting...');

  // 配置ejs模板引擎
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');

  // 配置静态文件服务
  app.use('/static', express.static(join(__dirname, '..', 'static')));
  app.use('/public', express.static(join(__dirname, '..', 'public')));

  // 配置跨域
  app.enableCors({
    origin: true, // 在生产环境中应该设置为具体的域名
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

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
    .addTag('statistics')
    .addTag('summary')
    .addTag('summary-exam')
    .addTag('user')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Session配置
  app.use(
    session({
      secret: 'your-secret-key',
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 24小时
      },
    }),
  );

  await app.listen(3000);
  logger.log('Application is running on: http://localhost:3000');
}
bootstrap();
