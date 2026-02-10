import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Patch,
  Delete,
  HttpException,
  HttpStatus,
  Query,
  NotFoundException,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { Customer } from './entities/customer.entity';
import { UpdateCustomerBasicInfoDto } from './dto/update-customer-basic-info.dto';

@ApiTags('customer')
@Controller()
export class CustomerController {
  constructor(private readonly customerService: CustomerService) { }

  @Post('api/customer')
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiBody({
    description: 'Customer object to create',
    type: Customer,
    examples: {
      'Example 1': {
        value: {
          name: '客户1',
          email: 'customer1@example.com',
          phone: '1234567890',
        },
      },
      'Example 2': {
        value: {
          name: '客户2',
          email: 'customer2@example.com',
          phone: '0987654321',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Customer created successfully',
    type: Customer,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() customer: Partial<Customer>): Promise<Customer> {
    try {
      return this.customerService.create(customer);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('api/customer')
  @ApiOperation({ summary: 'Retrieve all customers' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of customers',
    type: [Customer],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Customer[]> {
    try {
      return this.customerService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('api/customer/checkin-data')
  @ApiOperation({ summary: 'Retrieve checkin goal and advice ID by customer ID or phone' })
  @ApiParam({
    name: 'phone',
    description: 'Phone number of the customer',
    required: false,
    example: '1234567890',
  })
  @ApiParam({
    name: 'customerId',
    description: 'ID of the customer',
    required: false,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return checkin goal and advice ID',
    type: Object,
  })
  @ApiResponse({ status: 400, description: 'Missing customerId or phone' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getCheckinGoalAndAdviceId(
    @Query('phone') phone?: string,
    @Query('customerId') customerId?: string,
  ): Promise<any> {
    try {
      if (customerId) {
        return this.customerService.getCheckinGoalAndAdviceIdByCustomer(+customerId);
      } else if (phone) {
        return this.customerService.getCheckinGoalAndAdviceIdByPhone(phone);
      } else {
        throw new HttpException(
          'customerId or phone is required',
          HttpStatus.BAD_REQUEST,
        );
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('api/customer/:id')
  @ApiOperation({ summary: 'Retrieve a customer by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the customer to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single customer',
    type: Customer,
  })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Customer> {
    try {
      const customer = await this.customerService.findOne(+id);
      if (!customer) {
        throw new HttpException('Customer not found', HttpStatus.NOT_FOUND);
      }
      return customer;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put('api/customer/:id')
  @ApiOperation({ summary: 'Update a customer by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the customer to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'Customer object to update',
    type: Customer,
    examples: {
      'Example 1': {
        value: {
          name: '客户1',
          email: 'customer1@example.com',
          phone: '1234567890',
        },
      },
      'Example 2': {
        value: {
          name: '客户2',
          email: 'customer2@example.com',
          phone: '0987654321',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Customer updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() customer: Partial<Customer>,
  ): Promise<Customer> {
    try {
      return this.customerService.update(+id, customer);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete('api/customer/:id')
  @ApiOperation({ summary: 'Delete a customer by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the customer to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Customer deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.customerService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('api/customer-auth/verify')
  @ApiOperation({ summary: '验证客户登录状态（使用手机号和身份证后6位）' })
  @ApiResponse({ status: 200, description: '验证成功' })
  @ApiResponse({ status: 401, description: '身份证后6位不正确' })
  @ApiResponse({ status: 403, description: '账户未获得邀请' })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async verifyCustomer(
    @Body('phone') phone: string,
    @Body('username') username: string,
    @Body('password') password: string,
    @Body('name') name?: string,
  ) {
    // 兼容逻辑：优先使用 phone 作为手机号；如果没有 phone，则使用 username 作为手机号
    const phoneNumber = phone || username;
    // 兼容逻辑：优先使用 name 作为姓名；如果没有 name，且 phone 存在（说明 username 可能被用作姓名），则尝试使用 username 作为姓名
    const verifyName = name || (phone ? username : undefined);

    try {
      if (!phoneNumber) {
        throw new HttpException(
          {
            code: 400,
            message: '手机号不能为空',
            data: null,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!password) {
        throw new HttpException(
          {
            code: 400,
            message: '密码不能为空（请输入身份证后6位）',
            data: null,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      const customer = await this.customerService.verifyCustomer(
        phoneNumber,
        password,
        verifyName,
      );

      return {
        code: 200,
        message: '认证成功',
        data: {
          ID: customer.ID,
          name: customer.name,
          phone: customer.phone,
          gender: customer.gender,
          status: customer.status,
          articleUrl: customer.articleUrl,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('by-customer-number/:customerNumber')
  @ApiOperation({ summary: '根据客户编号获取客户ID' })
  @ApiResponse({
    status: 200,
    description: '返回客户ID',
    schema: {
      properties: {
        ID: { type: 'number' },
        customerId: { type: 'string' }
      }
    }
  })
  async findByCustomerNumber(@Param('customerNumber') customerNumber: string) {
    try {
      const customer = await this.customerService.findByCustomerNumber(customerNumber);
      if (!customer) {
        throw new NotFoundException(`客户编号 ${customerNumber} 不存在`);
      }
      return customer;
    } catch (error) {
      throw new NotFoundException(`客户编号 ${customerNumber} 不存在`);
    }
  }

  @Get('api/customer-profile/:customerNumber')
  @ApiOperation({ summary: '根据客户编号获取客户档案基本信息' })
  @ApiResponse({
    status: 200,
    description: '返回客户档案基本信息',
    schema: {
      properties: {
        customerNumber: { type: 'string' },
        name: { type: 'string' },
        gender: { type: 'string' },
        age: { type: 'number' },
        birthday: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string' },
        address: { type: 'string' },
        occupation: { type: 'string' },
        maritalStatus: { type: 'string' },
        insuranceType: { type: 'string' },
        bloodType: { type: 'string' },
        emergencyContact: { type: 'string' },
        emergencyPhone: { type: 'string' },
        height: { type: 'number' },
        weight: { type: 'number' }
      }
    }
  })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async getCustomerProfile(@Param('customerNumber') customerNumber: string) {
    try {
      const profile = await this.customerService.getCustomerProfile(customerNumber);
      if (!profile) {
        throw new NotFoundException(`客户编号 ${customerNumber} 不存在`);
      }
      return profile;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        `获取客户档案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('api/customer-profile-by-id/:customerId')
  @ApiOperation({ summary: '根据客户ID获取客户档案基本信息' })
  @ApiResponse({
    status: 200,
    description: '返回客户档案基本信息',
    schema: {
      properties: {
        customerNumber: { type: 'string' },
        name: { type: 'string' },
        gender: { type: 'string' },
        age: { type: 'number' },
        birthday: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string' },
        address: { type: 'string' },
        occupation: { type: 'string' },
        maritalStatus: { type: 'string' },
        insuranceType: { type: 'string' },
        bloodType: { type: 'string' },
        emergencyContact: { type: 'string' },
        emergencyPhone: { type: 'string' },
        height: { type: 'number' },
        weight: { type: 'number' }
      }
    }
  })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async getCustomerProfileById(@Param('customerId') customerId: string) {
    try {
      const profile = await this.customerService.getCustomerProfileById(parseInt(customerId));
      if (!profile) {
        throw new NotFoundException(`客户ID ${customerId} 不存在`);
      }
      return profile;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        `获取客户档案失败: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('api/customers/past-day')
  @ApiOperation({ summary: '获取客户列表（以客户为维度，每个客户只显示最近一次体检记录）' })
  @ApiResponse({ status: 200, description: '返回客户列表数据' })
  async getCustomersByDate(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('moduleId') moduleId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('customerName') customerName?: string,
    @Query('customerPhone') customerPhone?: string,
    @Query('orderType') orderType?: string,
    @Query('groupName') groupName?: string,
    @Query('bizType') bizType?: string,
    @Query('subBizType') subBizType?: string,
    @Query('diagnosisName') diagnosisName?: string,
    @Query('gender') gender?: string,
    @Query('minAge') minAge?: string,
    @Query('maxAge') maxAge?: string,
    @Query('hospitalName') hospitalName?: string,
    @Query('followupStatus') followupStatus?: string,
    @Query('examCountMin') examCountMin?: string,
    @Query('examCountMax') examCountMax?: string,
    @Query('followupTaskType') followupTaskType?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    try {
      return await this.customerService.getCustomersByDate(
        startDate,
        endDate,
        moduleId,
        doctorId,
        customerName,
        customerPhone,
        orderType,
        groupName,
        bizType,
        subBizType,
        diagnosisName,
        gender,
        minAge,
        maxAge,
        hospitalName,
        followupStatus,
        examCountMin,
        examCountMax,
        followupTaskType,
        parseInt(page),
        parseInt(limit),
      );
    } catch (error) {
      throw new HttpException(
        error.message || '获取客户列表失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('api/customers/export')
  @ApiOperation({ summary: '导出客户列表Excel文件' })
  @ApiResponse({ status: 200, description: '成功导出Excel文件' })
  async exportCustomersToExcel(
    @Res() res: Response,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('moduleId') moduleId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('customerName') customerName?: string,
    @Query('customerPhone') customerPhone?: string,
    @Query('orderType') orderType?: string,
    @Query('groupName') groupName?: string,
    @Query('bizType') bizType?: string,
    @Query('subBizType') subBizType?: string,
    @Query('diagnosisName') diagnosisName?: string,
    @Query('gender') gender?: string,
    @Query('minAge') minAge?: string,
    @Query('maxAge') maxAge?: string,
    @Query('hospitalName') hospitalName?: string,
    @Query('followupStatus') followupStatus?: string,
    @Query('examCountMin') examCountMin?: string,
    @Query('examCountMax') examCountMax?: string,
    @Query('followupTaskType') followupTaskType?: string,
  ) {
    try {
      const excelBuffer = await this.customerService.exportCustomersToExcel({
        startDate,
        endDate,
        moduleId,
        doctorId,
        customerName,
        customerPhone,
        orderType,
        groupName,
        bizType,
        subBizType,
        diagnosisName,
        gender,
        minAge,
        maxAge,
        hospitalName,
        followupStatus,
        examCountMin,
        examCountMax,
        followupTaskType,
      });

      // 生成文件名
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
      const fileName = `customer_list_${timestamp}.xlsx`;
      const encodedFileName = encodeURIComponent(`客户列表_${timestamp}.xlsx`);

      // 设置响应头
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"; filename*=UTF-8''${encodedFileName}`);
      res.setHeader('Content-Length', Buffer.byteLength(excelBuffer));

      // 发送文件
      res.send(excelBuffer);
    } catch (error) {
      throw new HttpException(
        error.message || '导出Excel文件失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 搜索客户 - 用于客户关系管理
   * 路径: GET /api/customers/search
   * 避免与其他 customer 相关接口冲突
   */
  @Get('api/customers/search')
  @ApiOperation({ summary: '搜索客户（按姓名或手机号）' })
  async searchCustomers(
    @Query('keyword') keyword: string,
    @Query('limit') limit: number = 10
  ) {
    console.log('搜索客户接口被调用，参数:');
    try {
      console.log('搜索客户接口被调用，参数:', { keyword, limit });

      if (!keyword || keyword.trim().length === 0) {
        return {
          success: true,
          message: '搜索成功',
          data: []
        };
      }

      // 更严格的参数验证
      const numericLimit = Number(limit);
      const parsedLimit = isNaN(numericLimit) ? 10 : Math.max(1, Math.min(numericLimit, 100));

      console.log('处理后的参数:', { keyword: keyword.trim(), parsedLimit });

      const result = await this.customerService.searchCustomers(keyword.trim(), parsedLimit);

      return {
        success: true,
        message: '搜索成功',
        data: result
      };
    } catch (error) {
      console.error('搜索客户控制器错误:', error);
      throw new HttpException(
        error.message || '搜索客户失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 测试接口 - 简单的客户搜索
   */
  @Get('api/customer/test-search')
  async testSearchCustomers(
    @Query('keyword') keyword: string = 'test',
    @Query('limit') limit: string = '5'
  ) {
    try {
      console.log('测试搜索接口被调用');

      return {
        success: true,
        message: '测试成功',
        data: [
          {
            id: 1,
            name: '测试用户',
            phone: '13800138000',
            idCard: '123456789012345678',
            gender: '男',
            age: 30
          }
        ]
      };
    } catch (error) {
      console.error('测试搜索接口错误:', error);
      return {
        success: false,
        message: error.message,
        data: []
      };
    }
  }

  @Get('api/customer/:id/exam-history')
  @ApiOperation({ summary: '获取客户完整体检记录' })
  @ApiParam({ name: 'id', description: '客户ID' })
  @ApiResponse({ status: 200, description: '返回客户体检记录' })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async getCustomerExamHistory(@Param('id') id: string) {
    try {
      const customerId = parseInt(id);
      const examHistory = await this.customerService.getCustomerExamHistory(customerId);
      return { exam_history: examHistory };
    } catch (error) {
      console.error('获取客户体检记录失败:', error);
      throw new HttpException(
        '获取客户体检记录失败: ' + error.message,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Patch('api/customer/:id/enterprise-wechat')
  @ApiOperation({ summary: '更新客户企业微信设置' })
  @ApiParam({ name: 'id', description: '客户ID' })
  @ApiBody({
    description: '企业微信设置',
    schema: {
      type: 'object',
      properties: {
        hasEnterpriseWechat: { type: 'boolean', description: '是否添加企业微信' }
      }
    }
  })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '客户不存在' })
  async updateEnterpriseWechatSetting(
    @Param('id') id: string,
    @Body() updateData: { hasEnterpriseWechat: boolean }
  ) {
    try {
      const customerId = parseInt(id);
      const result = await this.customerService.updateEnterpriseWechatSetting(
        customerId,
        updateData.hasEnterpriseWechat
      );
      return result;
    } catch (error) {
      console.error('更新企业微信设置失败:', error);
      throw new HttpException(
        '更新企业微信设置失败: ' + error.message,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Patch('api/customer/:id/basic-info')
  @ApiOperation({ summary: '更新客户基本信息' })
  @ApiParam({ name: 'id', description: '客户ID' })
  @ApiBody({
    description: '客户基本信息更新数据',
    type: UpdateCustomerBasicInfoDto,
    examples: {
      'Example 1': {
        value: {
          name: '张三',
          gender: '男',
          birthday: '1990-01-01',
          customerNumber: '110101199001011234',
          phone: '13800138000',
          email: 'zhangsan@example.com',
          height: 175,
          weight: 70,
          maritalStatus: '已婚',
          address: '北京市朝阳区建国路88号',
          occupation: '软件工程师',
          bloodType: 'A型',
          emergencyContact: '李四',
          emergencyPhone: '13900139000'
        }
      }
    }
  })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    schema: {
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        data: {
          type: 'object',
          properties: {
            customerNumber: { type: 'string' },
            name: { type: 'string' },
            gender: { type: 'string' },
            age: { type: 'number' },
            birthday: { type: 'string' },
            phone: { type: 'string' },
            email: { type: 'string' },
            address: { type: 'string' },
            occupation: { type: 'string' },
            maritalStatus: { type: 'string' },
            insuranceType: { type: 'string' },
            bloodType: { type: 'string' },
            emergencyContact: { type: 'string' },
            emergencyPhone: { type: 'string' },
            height: { type: 'number' },
            weight: { type: 'number' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 404, description: '客户不存在' })
  @ApiResponse({ status: 409, description: '身份证号或手机号已存在' })
  async updateCustomerBasicInfo(
    @Param('id') id: string,
    @Body() updateData: UpdateCustomerBasicInfoDto
  ) {
    try {
      const customerId = parseInt(id);

      if (isNaN(customerId)) {
        throw new HttpException('无效的客户ID', HttpStatus.BAD_REQUEST);
      }

      const result = await this.customerService.updateCustomerBasicInfo(customerId, updateData);
      return result;
    } catch (error) {
      console.error('更新客户基本信息失败:', error);

      if (error.message.includes('身份证号已存在') || error.message.includes('手机号已存在')) {
        throw new HttpException(error.message, HttpStatus.CONFLICT);
      }

      if (error.message.includes('客户不存在')) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(
        '更新客户基本信息失败: ' + error.message,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

}
