import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    snapshot: true,
    abortOnError: false, // <--- THIS
  });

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

  await app.listen(3000);
}
bootstrap();
