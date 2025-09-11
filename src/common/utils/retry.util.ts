import { Logger } from "@nestjs/common";

export interface RetryOptions {
  maxAttempts: number;
  delay: number;
  exponentialBackoff?: boolean;
  shouldRetry?: (error: any) => boolean;
}

/**
 * 重试装饰器选项
 */
export interface RetryDecoratorOptions extends RetryOptions {
  name?: string;
}

/**
 * 通用重试函数
 * @param fn 要重试的异步函数
 * @param options 重试配置选项
 * @returns Promise
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions,
  logger?: Logger,
  context?: string
): Promise<T> {
  const {
    maxAttempts,
    delay,
    exponentialBackoff = true,
    shouldRetry,
  } = options;
  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await fn();
      if (attempt > 1) {
        logger?.log(`${context || "操作"} 在第${attempt}次尝试后成功`);
      }
      return result;
    } catch (error) {
      lastError = error;

      // 检查是否应该重试
      if (shouldRetry && !shouldRetry(error)) {
        logger?.error(
          `${context || "操作"} 失败，错误不可重试: ${error.message}`
        );
        throw error;
      }

      // 如果是最后一次尝试，直接抛出错误
      if (attempt === maxAttempts) {
        logger?.error(
          `${context || "操作"} 在${maxAttempts}次尝试后仍然失败: ${error.message}`
        );
        throw error;
      }

      // 计算延迟时间
      const currentDelay = exponentialBackoff
        ? delay * Math.pow(2, attempt - 1)
        : delay;

      logger?.warn(
        `${context || "操作"} 第${attempt}次尝试失败: ${error.message}，${currentDelay}ms后重试`
      );

      // 等待指定时间
      await sleep(currentDelay);
    }
  }

  // 这行代码理论上不会执行到，但为了类型安全
  throw lastError;
}

/**
 * 重试方法装饰器
 * @param options 重试配置选项
 */
export function Retry(options: RetryDecoratorOptions) {
  return function (
    target: any,
    propertyName: string,
    descriptor: PropertyDescriptor
  ) {
    const method = descriptor.value;
    const className = target.constructor.name;
    const methodName = options.name || `${className}.${propertyName}`;

    descriptor.value = async function (...args: any[]) {
      // 获取实例的logger（如果存在）
      const logger = this.logger as Logger;

      return retry(() => method.apply(this, args), options, logger, methodName);
    };
  };
}

/**
 * 延迟函数
 * @param ms 延迟毫秒数
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 预定义的重试配置
 */
export const RETRY_CONFIGS = {
  // API调用重试配置
  API_CALL: {
    maxAttempts: 3,
    delay: 1000,
    exponentialBackoff: true,
    shouldRetry: (error: any) => {
      // 网络错误、超时错误、5xx服务器错误等可以重试
      return (
        error.code === "ECONNRESET" ||
        error.code === "ECONNABORTED" ||
        error.code === "ENOTFOUND" ||
        error.code === "ECONNREFUSED" ||
        error.code === "ETIMEDOUT" ||
        (error.response && error.response.status >= 500)
      );
    },
  },

  // 文件上传重试配置
  FILE_UPLOAD: {
    maxAttempts: 3,
    delay: 2000,
    exponentialBackoff: true,
    shouldRetry: (error: any) => {
      // 文件上传失败的常见可重试错误
      return (
        error.code === "ECONNRESET" ||
        error.code === "ECONNABORTED" ||
        error.code === "ENOTFOUND" ||
        error.code === "ECONNREFUSED" ||
        error.code === "ETIMEDOUT" ||
        error.message?.includes("timeout") ||
        (error.response && error.response.status >= 500)
      );
    },
  },

  // 数据库操作重试配置
  DATABASE: {
    maxAttempts: 2,
    delay: 500,
    exponentialBackoff: false,
    shouldRetry: (error: any) => {
      // 数据库连接错误等可以重试
      return (
        error.code === "ER_LOCK_DEADLOCK" ||
        error.code === "ER_LOCK_WAIT_TIMEOUT" ||
        error.message?.includes("Connection lost")
      );
    },
  },
} as const;
