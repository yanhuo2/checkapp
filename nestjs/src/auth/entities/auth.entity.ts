import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import axios from 'axios';

@Entity()
export class Auth {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  tenantId: string;

  @Column()
  userName: string;

  @Column()
  password: string;

  @Column()
  scope: string;

  @Column({ nullable: true })
  token: string;

  @Column({ nullable: true })
  refreshToken: string;

  @Column({ nullable: true })
  expirationTime: number;

  async getToken(): Promise<string> {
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

  async refreshAuthToken(): Promise<void> {
    // Implement refresh token logic if needed
  }
}
