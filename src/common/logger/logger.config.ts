import { WinstonModuleOptions } from "nest-winston";
import * as winston from "winston";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";
import { isProduction } from "../../../utils/environment";

const DailyRotateFile = require("winston-daily-rotate-file");

/**
 * Winston日志配置
 * 使用日期轮转日志文件，避免单个日志文件过大
 */
export const createLoggerConfig = (): WinstonModuleOptions => {
  const isProd = isProduction();
  const logDir = join(process.cwd(), "logs");

  // 仅在生产环境创建日志目录
  if (isProd && !existsSync(logDir)) {
    mkdirSync(logDir, { recursive: true });
  }

  const filterByContext = (pattern: RegExp) =>
    winston.format((info) => {
      const ctx = typeof info?.context === "string" ? info.context : "";
      return pattern.test(ctx) ? info : false;
    })();

  const excludeByContext = (pattern: RegExp) =>
    winston.format((info) => {
      const ctx = typeof info?.context === "string" ? info.context : "";
      return pattern.test(ctx) ? false : info;
    })();

  // 定义日志格式
  const logFormat = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ timestamp, level, message, context, stack }) => {
      const logMessage = `[${timestamp}] [${level.toUpperCase()}]${context ? ` [${context}]` : ""} ${message}`;
      return stack ? `${logMessage}\n${stack}` : logMessage;
    })
  );

  // 定义简单格式（用于控制台输出）
  const simpleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: "HH:mm:ss" }),
    winston.format.printf(({ timestamp, level, message, context }) => {
      return `[${timestamp}] ${level}${context ? ` [${context}]` : ""} ${message}`;
    })
  );

  // 基础传输器（始终包含控制台）
  const transports: winston.transport[] = [
    // 控制台输出
    new winston.transports.Console({
      format: simpleFormat,
      level: isProd ? "warn" : "debug",
    }),
  ];

  // 仅非生产环境添加文件日志传输器
  if (isProd) {
    transports.push(
      // 错误日志文件 - 按日期轮转
      new DailyRotateFile({
        filename: join(logDir, "error-%DATE%.log"),
        datePattern: "YYYY-MM-DD",
        level: "error",
        maxSize: "20m",
        maxFiles: "30d",
        zippedArchive: true,
      }),

      // 警告日志文件 - 按日期轮转
      new DailyRotateFile({
        filename: join(logDir, "warn-%DATE%.log"),
        datePattern: "YYYY-MM-DD",
        level: "warn",
        maxSize: "20m",
        maxFiles: "30d",
        zippedArchive: true,
      }),

      // 所有日志文件 - 按日期轮转
      new DailyRotateFile({
        filename: join(logDir, "combined-%DATE%.log"),
        datePattern: "YYYY-MM-DD",
        maxSize: "50m",
        maxFiles: "30d",
        zippedArchive: true,
      }),

      // 应用日志文件 - 按日期轮转
      new DailyRotateFile({
        filename: join(logDir, "application-%DATE%.log"),
        datePattern: "YYYY-MM-DD",
        level: "info",
        maxSize: "50m",
        maxFiles: "30d",
        zippedArchive: true,
        format: winston.format.combine(
          excludeByContext(/(queue|bull|bullmq|processor|scheduled|api|http|request|response|controller|interceptor|middleware)/i),
          winston.format.timestamp(),
          winston.format.printf(({ timestamp, level, message, context }) => {
            return `${timestamp} [${level}] ${context ? `[${context}] ` : ""}${message}`;
          })
        ),
      }),

      // 队列相关的日志 - 按日期轮转
      new DailyRotateFile({
        filename: join(logDir, "queue-%DATE%.log"),
        datePattern: "YYYY-MM-DD",
        level: "info",
        maxSize: "20m",
        maxFiles: "30d",
        zippedArchive: true,
        format: winston.format.combine(
          filterByContext(/(queue|bull|bullmq|processor|scheduled)/i),
          winston.format.timestamp(),
          winston.format.printf(({ timestamp, level, message, context }) => {
            return `${timestamp} [${level}] ${context ? `[${context}] ` : ""}${message}`;
          })
        ),
      }),

      // API请求日志 - 按日期轮转
      new DailyRotateFile({
        filename: join(logDir, "api-%DATE%.log"),
        datePattern: "YYYY-MM-DD",
        level: "info",
        maxSize: "20m",
        maxFiles: "30d",
        zippedArchive: true,
        format: winston.format.combine(
          filterByContext(/(api|http|request|response|controller|interceptor|middleware)/i),
          winston.format.timestamp(),
          winston.format.printf(({ timestamp, level, message, context }) => {
            return `${timestamp} [${level}] ${context ? `[${context}] ` : ""}${message}`;
          })
        ),
      })
    );
  }

  return {
    level: process.env.LOG_LEVEL || "info",
    format: logFormat,
    transports,
  };
};
