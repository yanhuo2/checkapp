import { WinstonModuleOptions } from 'nest-winston';
import * as winston from 'winston';
import { join } from 'path';

/**
 * Winston日志配置
 */
export const createLoggerConfig = (): WinstonModuleOptions => {
  const logDir = join(process.cwd(), 'logs');

  // 定义日志格式
  const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ timestamp, level, message, context, stack }) => {
      const logMessage = `[${timestamp}] [${level.toUpperCase()}]${context ? ` [${context}]` : ''} ${message}`;
      return stack ? `${logMessage}\n${stack}` : logMessage;
    })
  );

  // 定义简单格式（用于控制台输出）
  const simpleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, context }) => {
      return `[${timestamp}] ${level}${context ? ` [${context}]` : ''} ${message}`;
    })
  );

  return {
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    transports: [
      // 控制台输出
      new winston.transports.Console({
        format: simpleFormat,
        level: process.env.NODE_ENV === 'production' ? 'warn' : 'debug',
      }),

      // 错误日志文件
      new winston.transports.File({
        filename: join(logDir, 'error.log'),
        level: 'error',
        maxsize: 50 * 1024 * 1024, // 50MB
        maxFiles: 5,
        tailable: true,
      }),

      // 警告日志文件
      new winston.transports.File({
        filename: join(logDir, 'warn.log'),
        level: 'warn',
        maxsize: 50 * 1024 * 1024, // 50MB
        maxFiles: 5,
        tailable: true,
      }),

      // 所有日志文件
      new winston.transports.File({
        filename: join(logDir, 'combined.log'),
        maxsize: 100 * 1024 * 1024, // 100MB
        maxFiles: 10,
        tailable: true,
      }),

      // 应用日志文件
      new winston.transports.File({
        filename: join(logDir, 'application.log'),
        level: 'info',
        maxsize: 100 * 1024 * 1024, // 100MB
        maxFiles: 10,
        tailable: true,
      }),

      // 队列相关的日志
      new winston.transports.File({
        filename: join(logDir, 'queue.log'),
        level: 'info',
        maxsize: 50 * 1024 * 1024, // 50MB
        maxFiles: 5,
        tailable: true,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.printf(({ timestamp, level, message, context }) => {
            return `${timestamp} [${level}] ${context ? `[${context}] ` : ''}${message}`;
          })
        ),
      }),

      // API请求日志
      new winston.transports.File({
        filename: join(logDir, 'api.log'),
        level: 'info',
        maxsize: 50 * 1024 * 1024, // 50MB
        maxFiles: 5,
        tailable: true,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.printf(({ timestamp, level, message, context }) => {
            return `${timestamp} [${level}] ${context ? `[${context}] ` : ''}${message}`;
          })
        ),
      }),
    ],
  };
};
