import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as express from 'express';
import session from 'express-session';
import { Logger, ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { isProduction } from '../utils/environment';
import { AllExceptionsFilter } from './common/logger/all-exceptions.filter';

// 加载环境变量
dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    snapshot: true,
    abortOnError: false,
    bufferLogs: true,
    bodyParser: true,
  });

  // 配置请求体大小限制（100MB）
  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  let logger: Logger;

  if (isProduction()) {
    // 使用Winston日志
    logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
    app.useLogger(logger);
    app.flushLogs();
    logger.log("应用程序启动中...", "Bootstrap");

    app.useGlobalFilters(new AllExceptionsFilter(logger));

    process.on("unhandledRejection", (reason: any) => {
      const msg = reason instanceof Error ? reason.message : String(reason);
      const stack = reason instanceof Error ? reason.stack : undefined;
      logger.error(`UnhandledRejection: ${msg}`, stack, "Process");
    });

    process.on("uncaughtException", (err: Error) => {
      logger.error(`UncaughtException: ${err.message}`, err.stack, "Process");
    });
  }

  // 全局管道，启用类型转换
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // 启用自动类型转换
      whitelist: true, // 只接受DTO中定义的属性
      forbidNonWhitelisted: true, // 拒绝未在DTO中定义的属性
      transformOptions: {
        enableImplicitConversion: true, // 启用隐式类型转换
      },
    }),
  );

  // 配置ejs模板引擎
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');

  // 配置静态文件服务
  app.use('/static', express.static(join(__dirname, '..', 'static')));
  app.use('/public', express.static(join(__dirname, '..', 'public')));
  // 为富文本编辑器添加CSS文件的直接访问路由
  app.use('/css', express.static(join(__dirname, '..', 'public', 'css')));
  // 为JavaScript文件添加直接访问路由
  app.use('/js', express.static(join(__dirname, '..', 'public', 'js')));

  // 删除自定义 favicon 路由，使用 /public 静态映射

  // 配置跨域
  app.enableCors({
    origin: true, // 在生产环境中应该设置为具体的域名
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // 添加会话检查脚本注入中间件
  app.use((req, res, next) => {
    // 保存原始的 send 方法
    const originalSend = res.send;

    // 重写 send 方法
    res.send = function (body) {
      // 只处理HTML响应
      if (typeof body === 'string' && res.getHeader('content-type')?.toString().includes('text/html')) {
        // 在</body>标签前注入脚本
        const scriptTag = '<script src="/public/js/auto-session-check.js"></script>';
        body = body.replace('</body>', `${scriptTag}</body>`);
      }

      // 调用原始的 send 方法
      return originalSend.call(this, body);
    };

    next();
  });

  // Swagger配置
  const config = new DocumentBuilder()
    .setTitle('Check-In App API')
    .setDescription('健康管理系统API文档')
    .setVersion('1.0')
    .addBearerAuth() // 添加Bearer认证
    .addBasicAuth() // 添加Basic认证选项
    .addCookieAuth('connect.sid') // 添加Cookie认证，用于会话认证
    .addSecurity('Token', { // 自定义的Token认证
      type: 'apiKey',
      in: 'header',
      name: 'Authorization',
    })
    // 移除手动添加的标签，使用控制器上的@ApiTags进行自动扫描
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    deepScanRoutes: true, // 启用深度扫描路由
    extraModels: [], // 如果有额外的模型需要添加到Swagger文档
  });

  // 优化Swagger UI配置
  SwaggerModule.setup('swagger', app, document, {
    swaggerOptions: {
      docExpansion: 'none', // 默认折叠所有接口
      filter: true, // 启用过滤功能
      showExtensions: true, // 显示扩展信息
      showCommonExtensions: true,
      persistAuthorization: true, // 保持授权信息
      tagsSorter: 'alpha', // 标签按字母排序
      operationsSorter: 'alpha', // 操作按字母排序
    },
    customCssUrl: '/public/swagger-custom.css', // 可以添加自定义CSS（可选）
  });

  // 添加一个重定向，保持向后兼容
  app.use('/api-docs', (req, res) => {
    return res.redirect(302, '/swagger');
  });

  // 添加日志记录Swagger访问情况
  if (isProduction()) {
    logger && logger.log('Swagger API文档已启用：http://localhost:3000/swagger', 'Bootstrap');
  }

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
  console.log('应用程序已启动：http://localhost:3000')
}
bootstrap();
// Force reload for new module registration
