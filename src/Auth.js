const axios = require('axios');

class Auth {
  constructor(tenantId, userName, password, scope) {
    this.tenantId = tenantId;
    this.userName = userName;
    this.password = password;
    this.scope = scope;
    this.token = null;
    this.refreshToken = null;
    this.expirationTime = null;
  }

  async getToken() {
    if (!this.token || Date.now() >= this.expirationTime) {
      try {
        const response = await axios.post(
          `https://wx-agent.medicheck.com.cn/ygxrmyy/authserver/api/account/password-login?__tenant=${this.tenantId}`,
          {
            userName: this.userName,
            password: this.password,
            scope: this.scope
          }
        );
        this.token = response.data.token.accessToken;
        this.refreshToken = response.data.token.refreshToken;
        this.expirationTime = Date.now() + (response.data.token.expiresIn * 1000);
      } catch (error) {
        console.error('Failed to get token:', error);
        throw error;
      }
    }
    return this.token;
  }

  async refreshToken() {
    // Implement refresh token logic if needed
  }
}

module.exports = Auth;
