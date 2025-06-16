import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  private token: string = null;
  private tokenExpiry: Date = null;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async getToken(): Promise<string> {
    if (this.token && this.tokenExpiry && this.tokenExpiry > new Date()) {
      return this.token;
    }

    const baseUrl = this.configService.get<string>('MEDICHECK_BASE_URL');
    const tenant = this.configService.get<string>('MEDICHECK_TENANT');
    const username = this.configService.get<string>('MEDICHECK_USERNAME');
    const password = this.configService.get<string>('MEDICHECK_PASSWORD');

    if (!baseUrl || !tenant || !username || !password) {
      throw new Error('Missing required environment variables');
    }

    const url = `${baseUrl}/authserver/api/account/password-login?__tenant=${tenant}`;

    const response = await firstValueFrom(
      this.httpService.post(
        url,
        {
          userName: username,
          password: password,
          scope: 'AccountService InstitutionService offline_access',
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Cookie: `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${tenant}`,
          },
        },
      ),
    );

    this.token = response.data.token.accessToken;
    // Set token expiry to 50 minutes (token usually expires in 1 hour)
    this.tokenExpiry = new Date(Date.now() + 50 * 60 * 1000);

    return this.token;
  }

  getAuthHeaders(tenant: string) {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.token}`,
      Cookie: `.AspNetCore.Culture=c%3Dzh-Hans%7Cuic%3Dzh-Hans; __tenant=${tenant}`,
    };
  }
}
