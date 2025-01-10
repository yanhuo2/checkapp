import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { CustomerAuthService } from './customer-auth.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

// 定义请求DTO
class CustomerAuthDto {
  username: string;  // 用于匹配phone
  password: string;  // 用于匹配customer_id后六位
}

@ApiTags('customer-auth')
@Controller('api/customer-auth')
export class CustomerAuthController {
  constructor(private readonly customerAuthService: CustomerAuthService) {}

  @Post('verify')
  @ApiOperation({ summary: '客户认证接口' })
  @ApiResponse({ status: 200, description: '认证成功' })
  @ApiResponse({ status: 401, description: '认证失败' })
  async verifyCustomer(@Body() authDto: CustomerAuthDto) {
    try {
      const result = await this.customerAuthService.verifyCustomer(
        authDto.username,
        authDto.password
      );

      if (result) {
        return {
          status: 'success',
          data: result
        };
      } else {
        throw new HttpException('Authentication failed', HttpStatus.UNAUTHORIZED);
      }
    } catch (error) {
      throw new HttpException(
        error.message || 'Authentication failed',
        error.status || HttpStatus.UNAUTHORIZED
      );
    }
  }
} 