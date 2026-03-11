/**
 * SSO 一次性令牌 nonce 存储
 * 用于防止 SSO Token 重放攻击，每个 nonce 只能使用一次
 * 过期的 nonce 每 10 分钟自动清理一次
 */

/** nonce -> 生成时间戳 的映射 */
const usedNonces = new Map<string, number>();

/** nonce 有效期（与 Token 有效期一致，10 分钟冗余窗口）*/
const NONCE_TTL_MS = 10 * 60 * 1000;

/**
 * 标记 nonce 已使用
 */
export function markNonceUsed(nonce: string, timestamp: number): void {
  usedNonces.set(nonce, timestamp);
}

/**
 * 检查 nonce 是否已被使用
 */
export function isNonceUsed(nonce: string): boolean {
  return usedNonces.has(nonce);
}

setInterval(() => {
  const expiresBefore = Date.now() - NONCE_TTL_MS;
  for (const [nonce, ts] of usedNonces) {
    if (ts < expiresBefore) {
      usedNonces.delete(nonce);
    }
  }
}, NONCE_TTL_MS);
