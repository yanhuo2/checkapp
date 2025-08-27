/**
 * 判断当前是否为开发环境
 * 只有当 IS_DEV 环境变量存在且值为 'true' 时才返回 true
 * @returns {boolean} 如果是开发环境返回 true，否则返回 false
 */
export function isDevelopment(): boolean {
  const isDevEnv = process.env.IS_DEV;
  return isDevEnv === 'true';
}

/**
 * 判断当前是否为生产环境
 * @returns {boolean} 如果是生产环境返回 true，否则返回 false
 */
export function isProduction(): boolean {
  return !isDevelopment();
}

/**
 * 获取当前环境名称
 * @returns {string} 环境名称：'development' 或 'production'
 */
export function getEnvironmentName(): string {
  return isDevelopment() ? 'development' : 'production';
}
