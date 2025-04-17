import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { CustomerAuthService, AuthResultCode } from './customer-auth.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiProperty,
} from '@nestjs/swagger';

// 定义请求DTO
class CustomerAuthDto {
  @ApiProperty({ description: '手机号码' })
  username: string; // 用于匹配phone

  @ApiProperty({ description: '客户ID后六位' })
  password: string; // 用于匹配customer_id后六位
}

// 定义响应DTO
class CustomerAuthResponseDto {
  @ApiProperty({ description: '状态码', enum: AuthResultCode })
  code: AuthResultCode;

  @ApiProperty({ description: '状态信息' })
  message: string;

  @ApiProperty({ description: '用户数据', required: false })
  data?: any;
}

@ApiTags('customer-auth')
@Controller('api/customer-auth')
export class CustomerAuthController {
  constructor(private readonly customerAuthService: CustomerAuthService) {}

  @Post('verify')
  @ApiOperation({ summary: '客户认证接口' })
  @ApiResponse({
    status: 200,
    description: '认证成功',
    type: CustomerAuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: '密码错误',
    type: CustomerAuthResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: '用户不存在',
    type: CustomerAuthResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: '服务器错误',
    type: CustomerAuthResponseDto,
  })
  async verifyCustomer(
    @Body() authDto: CustomerAuthDto,
  ): Promise<CustomerAuthResponseDto> {
    try {
      const result = await this.customerAuthService.verifyCustomer(
        authDto.username,
        authDto.password,
      );

      // 根据不同的状态码设置 HTTP 状态
      switch (result.code) {
        case AuthResultCode.SUCCESS:
          return result;
        case AuthResultCode.PASSWORD_INCORRECT:
          throw new HttpException(result, HttpStatus.UNAUTHORIZED);
        case AuthResultCode.PHONE_NOT_FOUND:
          throw new HttpException(result, HttpStatus.NOT_FOUND);
        case AuthResultCode.SERVER_ERROR:
          throw new HttpException(result, HttpStatus.INTERNAL_SERVER_ERROR);
        default:
          throw new HttpException(
            { code: AuthResultCode.SERVER_ERROR, message: '未知错误' },
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
      }
    } catch (error) {
      // 如果是我们抛出的 HttpException，直接重新抛出
      if (error instanceof HttpException) {
        throw error;
      }

      // 其他未知错误
      throw new HttpException(
        {
          code: AuthResultCode.SERVER_ERROR,
          message: '服务器内部错误',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
