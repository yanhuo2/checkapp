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
  Patch,
  Req,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { AdviceService } from '../advice/advice.service';
import { Request } from 'express';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('users')
@Controller('api/users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly adviceService: AdviceService,
  ) {}

  @Get('current')
  @ApiOperation({ summary: 'Get current logged in user' })
  @ApiResponse({ status: 200, description: 'Return current user', type: User })
  @ApiResponse({ status: 401, description: 'Not logged in' })
  async getCurrentUser(@Req() req: Request): Promise<User> {
    console.log('Session data:', req.session);
    if (!(req.session as any)?.userId) {
      throw new HttpException('Not logged in', HttpStatus.UNAUTHORIZED);
    }
    const user = await this.userService.findOne((req.session as any).userId);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    return user;
  }

  @Get('current/tccc-user-id')
  @ApiOperation({ summary: '获取当前用户的座席ID' })
  @ApiResponse({ 
    status: 200, 
    description: '返回当前用户的座席ID',
    schema: {
      type: 'object',
      properties: {
        tcccUserId: { type: 'string', nullable: true },
      },
    },
  })
  @ApiResponse({ status: 401, description: '未登录' })
  @ApiResponse({ status: 404, description: '用户未找到' })
  async getCurrentUserTcccId(@Req() req: Request): Promise<{ tcccUserId: string | null }> {
    if (!(req.session as any)?.userId) {
      throw new HttpException('未登录', HttpStatus.UNAUTHORIZED);
    }
    const tcccUserId = await this.userService.getTcccUserIdByUserId((req.session as any).userId);
    return { tcccUserId };
  }

  @Get('health-managers')
  @ApiOperation({ summary: 'Get all health managers' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of health managers',
    type: [User],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getHealthManagers(): Promise<User[]> {
    try {
      return this.userService.findHealthManagers();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post()
  @ApiOperation({ summary: '创建新用户' })
  @ApiBody({
    description: 'User object to create',
    type: CreateUserDto,
    examples: {
      'Example 1': {
        value: {
          username: 'setup',
          password: 'g3nt00567',
          name: '管理员',
          phone: '0000',
          groupId: 1,
          campusId: 1,
          departmentId: 1,
          positionId: 1,
          enable: 1,
        },
      },
      'Example 2': {
        value: {
          username: 'yang',
          password: '123',
          name: '杨军',
          phone: '0000',
          groupId: 1,
          campusId: 1,
          departmentId: 1,
          positionId: 2,
          enable: 1,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: User,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    try {
      return await this.userService.create(createUserDto);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new HttpException('用户名已存在', HttpStatus.CONFLICT);
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: '获取所有用户列表' })
  @ApiResponse({ status: 200, description: '返回用户列表' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<User[]> {
    try {
      return await this.userService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('order-doctors')
  @ApiOperation({ summary: 'Get all doctors for order assignment' })
  @ApiResponse({ status: 200, description: 'Return an array of doctors' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getOrderDoctors() {
    try {
      console.log('Getting doctors for order assignment');
      const doctors = await this.userService.findDoctors();
      console.log('Found doctors:', doctors);
      return doctors;
    } catch (error) {
      console.error('Error getting doctors:', error);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取用户信息' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Return a single user', type: User })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<User> {
    console.log('Here is api/users/:id : ', id);
    try {
      const user = await this.userService.findOne(+id);
      if (!user) {
        throw new HttpException('用户不存在', HttpStatus.NOT_FOUND);
      }
      return user;
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新用户信息' })
  @ApiParam({ name: 'id', description: '用户ID', required: true, example: 1 })
  @ApiBody({
    description: '用户更新对象',
    type: UpdateUserDto,
    examples: {
      'Example 1': {
        value: {
          name: '管理员',
          phone: '13800138000',
          enable: true,
        },
      },
      'Example 2': {
        value: {
          name: '杨军',
          phone: '13900139000',
          enable: false,
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '用户信息更新成功' })
  @ApiResponse({ status: 404, description: '用户未找到' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    try {
      const user = await this.userService.update(+id, updateUserDto);
      if (!user) {
        throw new HttpException('用户不存在', HttpStatus.NOT_FOUND);
      }
      return user;
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除用户' })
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
      await this.userService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }



  @Get('search')
  @ApiOperation({ summary: 'Search users by query' })
  @ApiParam({
    name: 'query',
    description: 'Search query for users',
    required: true,
    example: 'name=管理员',
  })
  @ApiResponse({
    status: 200,
    description: 'Return an array of users matching the query',
    type: [User],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async search(@Param('query') query: string): Promise<User[]> {
    try {
      return this.userService.search(query);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id/advice')
  @ApiOperation({ summary: 'Get advice for a user' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user',
    required: true,
    example: 1,
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'Start date for filtering advice',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'End date for filtering advice',
  })
  @ApiResponse({ status: 200, description: 'Return advice for the user' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getAdvice(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<any> {
    try {
      const adviceList = await this.adviceService.getByAdviceUserID(
        +id,
        startDate,
        endDate,
      );
      return {
        status: 'success',
        data: adviceList,
        message: 'Advice retrieved successfully',
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id/enable')
  @ApiOperation({ summary: '启用用户' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user to toggle',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'User enable status toggled successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async enable(@Param('id') id: string): Promise<User> {
    try {
      const user = await this.userService.toggleEnable(+id);
      return user;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id/disable')
  @ApiOperation({ summary: '禁用用户' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user to toggle',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'User enable status toggled successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async disable(@Param('id') id: string): Promise<User> {
    try {
      const user = await this.userService.toggleEnable(+id);
      return user;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id/password')
  @ApiOperation({ summary: '修改用户密码' })
  @ApiParam({
    name: 'id',
    description: 'ID of the user to change password',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'New password',
    schema: {
      type: 'object',
      properties: {
        password: {
          type: 'string',
          description: 'New password',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async changePassword(
    @Param('id') id: string,
    @Body('password') password: string,
  ): Promise<void> {
    try {
      await this.userService.changePassword(+id, password);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
