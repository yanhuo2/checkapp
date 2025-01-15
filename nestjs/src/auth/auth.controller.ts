import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus, Req, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Auth } from './entities/auth.entity';

@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    description: 'User registration object',
    type: Auth,
    examples: {
      'Example 1': {
        value: { userName: 'user1', password: 'password1', tenantId: 'tenant1', scope: 'scope1' },
      },
      'Example 2': {
        value: { userName: 'user2', password: 'password2', tenantId: 'tenant2', scope: 'scope2' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'User registered successfully', type: Auth })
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
  @ApiResponse({ status: 200, description: 'User logged in successfully', type: Auth })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async login(@Body() auth: Partial<Auth>, @Req() req): Promise<Auth> {
    try {
      const loggedInUser = await this.authService.login(auth);
      if (!loggedInUser) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }
      
      // Set user info in session
      req.session.user = {
        id: loggedInUser.ID,
        userName: loggedInUser.Username
      };
      req.session.positionId = loggedInUser.PositionID;
      
      let redirectUrl;
      console.log('User position:', loggedInUser.PositionID);
      console.log('User ID:', loggedInUser.ID);
      switch (loggedInUser.PositionID) {
        case 1:
          redirectUrl = '/Setup';
          break;
        case 2:
          redirectUrl = `/AdviceList`;
          console.log('Redirecting to:', redirectUrl);
          break;
        case 3:
          redirectUrl = '/OrderList';
          break;
        default:
          redirectUrl = '/';
      }
      console.log('Final redirect URL:', redirectUrl);
      
      return { 
        ...loggedInUser,
        userName: loggedInUser.Username,
        password: loggedInUser.Password,
        redirect: redirectUrl 
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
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
          throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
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
  @ApiResponse({ status: 200, description: 'Return an array of users', type: [Auth] })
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
  @ApiParam({ name: 'id', description: 'ID of the user to retrieve', required: true, example: 1 })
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
  @ApiParam({ name: 'id', description: 'ID of the user to update', required: true, example: 1 })
  @ApiBody({
    description: 'User object to update',
    type: Auth,
    examples: {
      'Example 1': {
        value: { userName: 'user1', password: 'newpassword1', tenantId: 'tenant1', scope: 'scope1' },
      },
      'Example 2': {
        value: { userName: 'user2', password: 'newpassword2', tenantId: 'tenant2', scope: 'scope2' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() auth: Partial<Auth>): Promise<Auth> {
    try {
      return this.authService.update(+id, auth);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user by ID' })
  @ApiParam({ name: 'id', description: 'ID of the user to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.authService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
