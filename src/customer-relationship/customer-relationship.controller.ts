import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
  Logger,
  ParseIntPipe,
} from '@nestjs/common';
import { Request } from 'express';
import { CustomerRelationshipService } from './customer-relationship.service';
import { RelationshipTypeService } from './relationship-type.service';
import { UserService } from '../user/user.service';
import { CreateCustomerRelationshipDto } from './dto/create-customer-relationship.dto';
import { UpdateCustomerRelationshipDto } from './dto/update-customer-relationship.dto';
import { QueryCustomerRelationshipDto } from './dto/query-customer-relationship.dto';
import { AuthGuard } from '../auth/auth.guard';

/**
 * 客户关系管理控制器
 * 处理客户关系相关的HTTP请求
 */
@Controller('customer-relationship')
// @UseGuards(AuthGuard) // 暂时注释以便测试
export class CustomerRelationshipController {
  private readonly logger = new Logger(CustomerRelationshipController.name);

  constructor(
    private readonly customerRelationshipService: CustomerRelationshipService,
    private readonly relationshipTypeService: RelationshipTypeService,
    private readonly userService: UserService,
  ) {}

  /**
   * 创建客户关系
   */
  @Post()
  async create(@Body() createDto: CreateCustomerRelationshipDto, @Req() req: Request) {
    try {
      // 从请求中获取操作员信息
      const operatorInfo = await this.extractOperatorInfo(req);
      
      const result = await this.customerRelationshipService.create(createDto, operatorInfo);
      
      this.logger.log(
        `客户关系创建成功: ${createDto.customerId} -> ${createDto.relatedCustomerId}`,
      );

      return {
        success: true,
        message: '客户关系创建成功',
        data: result,
      };
    } catch (error) {
      this.logger.error('创建客户关系失败', error);
      throw error;
    }
  }

  /**
   * 查询客户关系列表
   */
  @Get()
  async findMany(@Query() queryDto: QueryCustomerRelationshipDto) {
    try {
      const result = await this.customerRelationshipService.findMany(queryDto);

      return {
        success: true,
        message: '查询成功',
        data: result.data,
        pagination: {
          total: result.total,
          page: result.page,
          pageSize: result.pageSize,
          totalPages: Math.ceil(result.total / result.pageSize),
        },
      };
    } catch (error) {
      this.logger.error('查询客户关系列表失败', error);
      throw error;
    }
  }

  /**
   * 根据ID获取客户关系详情
   */
  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.customerRelationshipService.findById(id);

      if (!result) {
        return {
          success: false,
          message: '客户关系不存在',
          data: null,
        };
      }

      return {
        success: true,
        message: '查询成功',
        data: result,
      };
    } catch (error) {
      this.logger.error(`获取客户关系详情失败: ID ${id}`, error);
      throw error;
    }
  }

  /**
   * 获取指定客户的所有关系（去重显示，推荐使用）
   */
  @Get('customer/:customerId')
  async findCustomerRelationships(@Param('customerId', ParseIntPipe) customerId: number) {
    try {
      const result = await this.customerRelationshipService.findCustomerRelationships(customerId);

      return {
        success: true,
        message: '查询成功',
        data: result,
        count: result.length,
        description: '已去重的客户关系列表，每对关系只显示一次'
      };
    } catch (error) {
      this.logger.error(`获取客户关系失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 获取指定客户主动发起的关系（仅发起方关系）
   */
  @Get('customer/:customerId/initiated')
  async findCustomerInitiatedRelationships(@Param('customerId', ParseIntPipe) customerId: number) {
    try {
      const result = await this.customerRelationshipService.findCustomerInitiatedRelationships(customerId);

      return {
        success: true,
        message: '查询成功',
        data: result,
        count: result.length,
        description: '客户作为发起方的关系列表'
      };
    } catch (error) {
      this.logger.error(`获取客户发起关系失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 获取指定客户的紧急联系人
   */
  @Get('customer/:customerId/emergency-contacts')
  async findEmergencyContacts(@Param('customerId', ParseIntPipe) customerId: number) {
    try {
      const result = await this.customerRelationshipService.findEmergencyContacts(customerId);

      return {
        success: true,
        message: '查询成功',
        data: result,
      };
    } catch (error) {
      this.logger.error(`获取紧急联系人失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 更新客户关系
   */
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateCustomerRelationshipDto,
    @Req() req: Request,
  ) {
    try {
      const operatorInfo = await this.extractOperatorInfo(req);
      
      const result = await this.customerRelationshipService.update(id, updateDto, operatorInfo);

      this.logger.log(`客户关系更新成功: ID ${id}`);

      return {
        success: true,
        message: '客户关系更新成功',
        data: result,
      };
    } catch (error) {
      this.logger.error(`更新客户关系失败: ID ${id}`, error);
      throw error;
    }
  }

  /**
   * 删除客户关系
   */
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Body('operationReason') operationReason: string,
    @Req() req: Request,
  ) {
    try {
      const operatorInfo = await this.extractOperatorInfo(req);
      
      await this.customerRelationshipService.remove(id, operatorInfo, operationReason);

      this.logger.log(`客户关系删除成功: ID ${id}`);

      return {
        success: true,
        message: '客户关系删除成功',
      };
    } catch (error) {
      this.logger.error(`删除客户关系失败: ID ${id}`, error);
      throw error;
    }
  }

  /**
   * 获取关系操作日志
   */
  @Get(':id/logs')
  async findOperationLogs(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.customerRelationshipService.findOperationLogs(id);

      return {
        success: true,
        message: '查询成功',
        data: result,
      };
    } catch (error) {
      this.logger.error(`获取操作日志失败: 关系ID ${id}`, error);
      throw error;
    }
  }

  /**
   * 获取指定客户相关的所有操作日志（包括已删除关系的记录）
   */
  @Get('logs/customer/:customerId')
  async findCustomerOperationLogs(@Param('customerId', ParseIntPipe) customerId: number) {
    try {
      const result = await this.customerRelationshipService.findCustomerOperationLogs(customerId);

      return {
        success: true,
        message: '查询成功',
        data: result,
      };
    } catch (error) {
      this.logger.error(`获取客户操作日志失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 获取所有启用的关系类型
   */
  @Get('types/all')
  async findAllRelationshipTypes() {
    try {
      const result = await this.relationshipTypeService.findAllActive();

      return {
        success: true,
        message: '查询成功',
        data: result,
      };
    } catch (error) {
      this.logger.error('获取关系类型失败', error);
      throw error;
    }
  }

  /**
   * 根据编码获取关系类型
   */
  @Get('types/:code')
  async findRelationshipTypeByCode(@Param('code') code: string) {
    try {
      const result = await this.relationshipTypeService.findByCode(code);

      if (!result) {
        return {
          success: false,
          message: '关系类型不存在',
          data: null,
        };
      }

      return {
        success: true,
        message: '查询成功',
        data: result,
      };
    } catch (error) {
      this.logger.error(`获取关系类型失败: 编码 ${code}`, error);
      throw error;
    }
  }

  /**
   * 系统管理员专用：初始化关系类型数据
   */
  @Post('admin/init-relationship-types')
  async initializeRelationshipTypes(@Req() req: Request) {
    try {
      // 检查管理员权限（这里简化处理，实际应该检查用户角色）
      const operatorInfo = await this.extractOperatorInfo(req);
      if (operatorInfo.role !== 'admin') {
        return {
          success: false,
          message: '权限不足',
        };
      }

      await this.relationshipTypeService.initializeRelationshipTypes();

      this.logger.log('关系类型数据初始化完成');

      return {
        success: true,
        message: '关系类型数据初始化完成',
      };
    } catch (error) {
      this.logger.error('初始化关系类型数据失败', error);
      throw error;
    }
  }

  /**
   * 健康检查接口
   */
  @Get('admin/test')
  async healthCheck() {
    return {
      success: true,
      message: '客户关系管理模块运行正常',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * 测试创建关系端点（简化版本）
   */
  @Post('admin/test-create')
  async testCreate(@Body() createDto: CreateCustomerRelationshipDto) {
    try {
      this.logger.log('收到创建关系请求:', JSON.stringify(createDto));
      
      // 使用固定的操作员信息进行测试
      const operatorInfo = {
        id: 1,
        name: '测试用户',
        role: 'admin',
        ip: '127.0.0.1'
      };
      
      const result = await this.customerRelationshipService.create(createDto, operatorInfo);
      
      return {
        success: true,
        message: '测试创建成功',
        data: result,
      };
    } catch (error) {
      this.logger.error('测试创建失败', error);
      return {
        success: false,
        message: '测试创建失败',
        error: error.message,
        stack: error.stack
      };
    }
  }

  /**
   * 测试关系类型接口（无需权限）
   */
  @Get('test/types')
  async testGetTypes() {
    try {
      const types = await this.relationshipTypeService.findAllActive();
      return { 
        success: true,
        message: '获取关系类型成功', 
        data: types,
        count: types.length 
      };
    } catch (error) {
      this.logger.error('获取关系类型失败', error);
      return {
        success: false,
        message: '获取关系类型失败',
        error: error.message
      };
    }
  }

  /**
   * 从请求中提取操作员信息
   */
  private async extractOperatorInfo(req: Request): Promise<{ id: number; name: string; role: string; ip?: string }> {
    try {
      // 从session中获取用户ID
      const userId = (req.session as any)?.userId;
      
      if (userId) {
        // 从数据库获取用户详细信息，包括关联的职位信息
        const user = await this.userService.findOneWithPosition(userId);
        
        if (user) {
          return {
            id: user.ID,
            name: user.name,
            role: user.position?.name || '未知角色',
            ip: req.ip || req.connection.remoteAddress,
          };
        }
      }
      
      // 如果无法获取用户信息，使用session中的信息作为备选
      const sessionUserName = (req.session as any)?.userName;
      const sessionUserRole = (req.session as any)?.userRole;
      
      if (sessionUserName) {
        return {
          id: userId || 0,
          name: sessionUserName,
          role: sessionUserRole || '未知角色',
          ip: req.ip || req.connection.remoteAddress,
        };
      }
      
      // 最后的备选方案
      return {
        id: 0,
        name: '系统用户',
        role: '系统',
        ip: req.ip || req.connection.remoteAddress,
      };
    } catch (error) {
      this.logger.error('获取操作员信息失败:', error);
      
      // 出错时的备选方案
      return {
        id: 0,
        name: '系统用户',
        role: '系统',
        ip: req.ip || req.connection.remoteAddress,
      };
    }
  }
} 