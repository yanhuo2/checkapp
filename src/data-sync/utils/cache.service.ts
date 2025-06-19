import { Injectable, Logger } from '@nestjs/common';

interface CacheOptions {
  ttl?: number; // 过期时间，单位为毫秒
}

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private cache: Map<string, { value: any; expires: number }> = new Map();

  /**
   * 获取缓存项
   * @param key 缓存键
   * @returns 缓存值，如果不存在或已过期则返回null
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) {
      return null;
    }

    const now = Date.now();
    if (item.expires && item.expires < now) {
      this.cache.delete(key);
      return null;
    }

    return item.value as T;
  }

  /**
   * 设置缓存项
   * @param key 缓存键
   * @param value 缓存值
   * @param options 缓存选项
   */
  set(key: string, value: any, options?: CacheOptions): void {
    const ttl = options?.ttl || 0;
    const expires = ttl > 0 ? Date.now() + ttl : 0;
    this.cache.set(key, { value, expires });
  }

  /**
   * 删除缓存项
   * @param key 缓存键
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 获取或计算缓存值
   * @param key 缓存键
   * @param factory 如果缓存不存在，用于生成值的工厂函数
   * @param options 缓存选项
   * @returns 缓存值或工厂函数计算的新值
   */
  async getOrCompute<T>(
    key: string,
    factory: () => Promise<T>,
    options?: CacheOptions,
  ): Promise<T> {
    const cachedValue = this.get<T>(key);
    if (cachedValue !== null) {
      return cachedValue;
    }

    try {
      const value = await factory();
      this.set(key, value, options);
      return value;
    } catch (error) {
      this.logger.error(`缓存计算失败: ${error.message}`);
      throw error;
    }
  }
} 