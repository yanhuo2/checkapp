#!/usr/bin/env bash
# SSO 接口测试脚本
# 用法：bash src/auth/sso.test.sh [用户名] [基础URL] [共享密钥]
#
# 示例：
#   bash src/auth/sso.test.sh setup http://localhost:3000 hm-sso-secret-change-in-production
#
# 依赖：curl、openssl（macOS/Linux 均已内置）

set -e

USERNAME="${1:-setup}"
BASE_URL="${2:-http://localhost:3000}"
SSO_SECRET="${3:-hm-sso-secret-change-in-production}"

echo "=========================================="
echo "  SSO 免登录接口测试"
echo "=========================================="
echo "目标用户名 : $USERNAME"
echo "服务地址   : $BASE_URL"
echo ""

# -----------------------------------------------
# 生成 SSO Token（模拟项目管理系统端的逻辑）
# -----------------------------------------------
TIMESTAMP=$(date +%s)000   # 毫秒时间戳
NONCE=$(openssl rand -hex 8)
PAYLOAD="${USERNAME}:${TIMESTAMP}:${NONCE}"
TOKEN=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$SSO_SECRET" | awk '{print $2}')

echo "【生成 Token】"
echo "  timestamp : $TIMESTAMP"
echo "  nonce     : $NONCE"
echo "  payload   : $PAYLOAD"
echo "  token     : $TOKEN"
echo ""

SSO_URL="${BASE_URL}/api/auth/sso?username=${USERNAME}&timestamp=${TIMESTAMP}&nonce=${NONCE}&token=${TOKEN}"
echo "【SSO 跳转 URL】"
echo "  $SSO_URL"
echo ""

# -----------------------------------------------
# 测试 1：正常 SSO 登录（期望 302 重定向并建立 Session）
# -----------------------------------------------
echo "=========================================="
echo "测试 1：正常 SSO 登录"
echo "=========================================="
RESPONSE=$(curl -s -w "\n__STATUS_CODE__:%{http_code}\n__LOCATION__:%{redirect_url}" \
  -c /tmp/sso_test_cookies.txt \
  --max-redirs 0 \
  "$SSO_URL" 2>&1)

STATUS=$(echo "$RESPONSE" | grep "__STATUS_CODE__:" | cut -d: -f2)
LOCATION=$(echo "$RESPONSE" | grep "__LOCATION__:" | cut -d: -f2-)

echo "HTTP 状态码 : $STATUS"
echo "重定向地址 : $LOCATION"

if [ "$STATUS" = "302" ]; then
  echo "✅ PASS：SSO 登录成功，已重定向"
else
  echo "❌ FAIL：期望 302，实际 $STATUS"
  echo "响应内容：$RESPONSE"
fi
echo ""

# -----------------------------------------------
# 测试 2：验证 Session 已建立（访问 current-user 接口）
# -----------------------------------------------
echo "=========================================="
echo "测试 2：验证 Session 已建立"
echo "=========================================="
CURRENT_USER=$(curl -s -b /tmp/sso_test_cookies.txt \
  "${BASE_URL}/api/auth/current-user")

echo "当前用户信息："
echo "$CURRENT_USER" | python3 -m json.tool 2>/dev/null || echo "$CURRENT_USER"

if echo "$CURRENT_USER" | grep -q "\"Username\""; then
  echo "✅ PASS：Session 有效，已获取到用户信息"
else
  echo "❌ FAIL：Session 未建立或用户信息获取失败"
fi
echo ""

# -----------------------------------------------
# 测试 3：重放攻击（复用同一个 Token，期望 401）
# -----------------------------------------------
echo "=========================================="
echo "测试 3：重放攻击防御（复用同一 Token）"
echo "=========================================="
REPLAY_RESPONSE=$(curl -s -w "\n__STATUS_CODE__:%{http_code}" \
  --max-redirs 0 \
  "$SSO_URL" 2>&1)

REPLAY_STATUS=$(echo "$REPLAY_RESPONSE" | grep "__STATUS_CODE__:" | cut -d: -f2)
echo "HTTP 状态码 : $REPLAY_STATUS"

if [ "$REPLAY_STATUS" = "401" ]; then
  echo "✅ PASS：重放攻击被拦截"
else
  echo "❌ FAIL：期望 401，实际 $REPLAY_STATUS"
fi
echo ""

# -----------------------------------------------
# 测试 4：签名篡改（修改 token 最后一位，期望 401）
# -----------------------------------------------
echo "=========================================="
echo "测试 4：签名篡改防御"
echo "=========================================="
TIMESTAMP2=$(date +%s)000
NONCE2=$(openssl rand -hex 8)
PAYLOAD2="${USERNAME}:${TIMESTAMP2}:${NONCE2}"
TOKEN2=$(echo -n "$PAYLOAD2" | openssl dgst -sha256 -hmac "$SSO_SECRET" | awk '{print $2}')
# 篡改 token 最后一个字符
TAMPERED_TOKEN="${TOKEN2::-1}x"

TAMPER_RESPONSE=$(curl -s -w "\n__STATUS_CODE__:%{http_code}" \
  --max-redirs 0 \
  "${BASE_URL}/api/auth/sso?username=${USERNAME}&timestamp=${TIMESTAMP2}&nonce=${NONCE2}&token=${TAMPERED_TOKEN}" 2>&1)

TAMPER_STATUS=$(echo "$TAMPER_RESPONSE" | grep "__STATUS_CODE__:" | cut -d: -f2)
echo "HTTP 状态码 : $TAMPER_STATUS"

if [ "$TAMPER_STATUS" = "401" ]; then
  echo "✅ PASS：签名篡改被拦截"
else
  echo "❌ FAIL：期望 401，实际 $TAMPER_STATUS"
fi
echo ""

# -----------------------------------------------
# 测试 5：过期 Token（时间戳回拨 10 分钟，期望 401）
# -----------------------------------------------
echo "=========================================="
echo "测试 5：过期 Token 防御"
echo "=========================================="
OLD_TIMESTAMP=$(( $(date +%s) - 600 ))000   # 10 分钟前
NONCE3=$(openssl rand -hex 8)
PAYLOAD3="${USERNAME}:${OLD_TIMESTAMP}:${NONCE3}"
TOKEN3=$(echo -n "$PAYLOAD3" | openssl dgst -sha256 -hmac "$SSO_SECRET" | awk '{print $2}')

EXPIRED_RESPONSE=$(curl -s -w "\n__STATUS_CODE__:%{http_code}" \
  --max-redirs 0 \
  "${BASE_URL}/api/auth/sso?username=${USERNAME}&timestamp=${OLD_TIMESTAMP}&nonce=${NONCE3}&token=${TOKEN3}" 2>&1)

EXPIRED_STATUS=$(echo "$EXPIRED_RESPONSE" | grep "__STATUS_CODE__:" | cut -d: -f2)
echo "HTTP 状态码 : $EXPIRED_STATUS"

if [ "$EXPIRED_STATUS" = "401" ]; then
  echo "✅ PASS：过期 Token 被拦截"
else
  echo "❌ FAIL：期望 401，实际 $EXPIRED_STATUS"
fi
echo ""

# -----------------------------------------------
# 清理
# -----------------------------------------------
rm -f /tmp/sso_test_cookies.txt
echo "=========================================="
echo "  测试完成"
echo "=========================================="
