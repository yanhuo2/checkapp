import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  HttpException,
  HttpStatus,
  Req,
  Res,
  Query,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Auth } from './entities/auth.entity';

@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private getUserRoleByPosition(positionId: number): string {
    switch (positionId) {
      case 1:
        return '系统管理员';
      case 2:
        return '总检医生';
      case 3:
        return '健管师';
      case 4:
        return '健康管家';
      default:
        return '普通用户';
    }
  }

  @Get('sso')
  @ApiOperation({ summary: 'SSO 免登录入口（由项目管理系统携带签名令牌跳转）' })
  @ApiResponse({ status: 302, description: '验证通过，重定向到首页' })
  @ApiResponse({ status: 401, description: '令牌无效、已过期或已使用' })
  async ssoLogin(
    @Query('username') username: string,
    @Query('timestamp') timestamp: string,
    @Query('nonce') nonce: string,
    @Query('token') token: string,
    @Req() req,
    @Res() res,
  ): Promise<void> {
    try {
      const user = await this.authService.validateSsoToken({
        username,
        timestamp,
        nonce,
        token,
      });
      req.session.userId = user.ID;
      req.session.positionId = user.PositionID;
      req.session.userName = user.Name;
      req.session.userRole = this.getUserRoleByPosition(user.PositionID);
      res.redirect('/followup-tasks');
    } catch (error) {
      res
        .status(error.status || HttpStatus.UNAUTHORIZED)
        .json({ message: error.message || 'SSO 登录失败' });
    }
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    description: 'User registration object',
    type: Auth,
    examples: {
      'Example 1': {
        value: {
          userName: 'user1',
          password: 'password1',
          tenantId: 'tenant1',
          scope: 'scope1',
        },
      },
      'Example 2': {
        value: {
          userName: 'user2',
          password: 'password2',
          tenantId: 'tenant2',
          scope: 'scope2',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: Auth,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async register(@Body() auth: Partial<Auth>): Promise<Auth> {
    try {
      return this.authService.register(auth);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('login')
  @ApiOperation({ summary: 'Login a user' })
  @ApiBody({
    description: 'User login object',
    type: Auth,
    examples: {
      'Example 1': {
        value: { userName: 'user1', password: 'password1' },
      },
      'Example 2': {
        value: { userName: 'user2', password: 'password2' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully',
    type: Auth,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async login(@Body() auth: Partial<Auth>, @Req() req): Promise<Auth> {
    try {
      const loggedInUser = await this.authService.login(auth);

      // Set user info in session
      req.session.userId = loggedInUser.ID;
      req.session.positionId = loggedInUser.PositionID;
      req.session.userName = loggedInUser.Name; // 使用真实姓名而不是用户名
      req.session.userRole = this.getUserRoleByPosition(loggedInUser.PositionID);

      // 检查是否需要强制修改密码
      if (loggedInUser.forceChangePassword) {
        return {
          ...loggedInUser,
          userName: loggedInUser.Username,
          password: loggedInUser.Password,
          redirect: '/change-password',
          forceChangePassword: true,
          message: '检测到您使用的密码过于简单，请立即修改密码',
        };
      }

      // v1.0版本统一重定向到随访任务页面
      let redirectUrl = '/followup-tasks';

      return {
        ...loggedInUser,
        userName: loggedInUser.Username,
        password: loggedInUser.Password,
        redirect: redirectUrl,
        PositionID: loggedInUser.PositionID, // 添加职位ID，用于前端判断
      };
    } catch (error) {
      if (error.status === 401) {
        throw error; // 直接抛出 UnauthorizedException
      }
      throw new HttpException(
        error.message || '登录失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('current-user')
  @ApiOperation({ summary: 'Get current logged in user' })
  @ApiResponse({ status: 200, description: 'Current user information' })
  @ApiResponse({ status: 401, description: 'Not logged in' })
  async getCurrentUser(@Req() req): Promise<any> {
    if (!req.session?.userId) {
      throw new HttpException('未登录', HttpStatus.UNAUTHORIZED);
    }

    try {
      const user = await this.authService.findOne(req.session.userId);
      if (!user) {
        throw new HttpException('用户不存在', HttpStatus.NOT_FOUND);
      }
      
      // 不返回密码
      const { Password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw new HttpException(
        error.message || '获取用户信息失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout current user' })
  @ApiResponse({ status: 200, description: 'User logged out successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async logout(@Req() req, @Res() res): Promise<void> {
    try {
      req.session.destroy((err) => {
        if (err) {
          throw new HttpException(
            err.message,
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
        }
        res.clearCookie('connect.sid');
        res.status(HttpStatus.OK).send();
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all users' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of users',
    type: [Auth],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Auth[]> {
    try {
      return this.authService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a user by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Return a single user', type: Auth })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Auth> {
    try {
      const user = await this.authService.findOne(+id);
      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }
      return user;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a user by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'User object to update',
    type: Auth,
    examples: {
      'Example 1': {
        value: {
          userName: 'user1',
          password: 'newpassword1',
          tenantId: 'tenant1',
          scope: 'scope1',
        },
      },
      'Example 2': {
        value: {
          userName: 'user2',
          password: 'newpassword2',
          tenantId: 'tenant2',
          scope: 'scope2',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() auth: Partial<Auth>,
  ): Promise<Auth> {
    try {
      return this.authService.update(+id, auth);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.authService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('validate-password')
  @ApiOperation({ summary: '验证用户密码' })
  @ApiBody({
    description: '用户ID和密码',
    schema: {
      type: 'object',
      properties: {
        userId: { type: 'number' },
        password: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, description: '密码验证成功' })
  @ApiResponse({ status: 401, description: '密码错误' })
  async validatePassword(
    @Body() body: { userId: number; password: string },
  ): Promise<{ valid: boolean }> {
    const isValid = await this.authService.validateUserPassword(
      body.userId,
      body.password,
    );
    if (!isValid) {
      throw new UnauthorizedException('密码错误');
    }
    return { valid: true };
  }

  @Post('force-change-password')
  @ApiOperation({ summary: '强制修改密码' })
  @ApiBody({
    description: '用户ID和新密码',
    schema: {
      type: 'object',
      properties: {
        userId: { type: 'number' },
        newPassword: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, description: '密码修改成功' })
  @ApiResponse({ status: 400, description: '密码不符合策略要求' })
  async forceChangePassword(
    @Body() body: { userId: number; newPassword: string },
    @Req() req,
  ): Promise<{ message: string }> {
    try {
      await this.authService.forceChangePassword(body.userId, body.newPassword);
      
      // 清除会话，要求重新登录
      req.session.destroy();
      
      return { message: '密码修改成功，请重新登录' };
    } catch (error) {
      throw new HttpException(
        error.message || '修改密码失败',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
