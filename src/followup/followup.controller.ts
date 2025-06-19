import { Controller, Get, Post, Body, Patch, Param, Delete, Query, BadRequestException } from '@nestjs/common';
import { FollowupService } from './followup.service';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupDto } from './dto/update-followup.dto';
import { Followup } from './followup.entity';
import { FollowupDictionary } from './followup-dictionary.entity';
import { FollowupResponseDto } from './dto/followup-response.dto';
import { ParseIntPipe } from '@nestjs/common';

@Controller('api/followup')
export class FollowupController {
  constructor(private readonly followupService: FollowupService) {}

  @Post()
  async create(@Body() createFollowupDto: CreateFollowupDto): Promise<{ code: number; message: string; data: Followup }> {
    const followup = await this.followupService.create(createFollowupDto);
    return {
      code: 200,
      message: '创建随访记录成功',
      data: followup,
    };
  }

  @Get()
  async findAll(): Promise<{ code: number; message: string; data: Followup[] }> {
    const followups = await this.followupService.findAll();
    return {
      code: 200,
      message: '获取随访记录列表成功',
      data: followups,
    };
  }

  @Get('details')
  async findAllWithDetails(): Promise<{ code: number; message: string; data: FollowupResponseDto[] }> {
    const followups = await this.followupService.findAllWithDetails();
    return {
      code: 200,
      message: '获取随访记录详情列表成功',
      data: followups,
    };
  }

  @Get('customer/:customerId')
  async findByCustomerId(@Param('customerId') customerId: string): Promise<{ code: number; message: string; data: Followup[] }> {
    const followups = await this.followupService.findByCustomerId(+customerId);
    return {
      code: 200,
      message: '获取客户随访记录列表成功',
      data: followups,
    };
  }

  @Get('customer/:id/details')
  async getFollowupsByCustomerId(
    @Param('id') id: string,
    @Query('typeId') typeId?: string,
    @Query('statusId') statusId?: string,
    @Query('roleId') roleId?: string,
    @Query('role') role?: string,
    @Query('dateStart') dateStart?: string,
    @Query('dateEnd') dateEnd?: string,
  ) {
    try {
      const customerId = parseInt(id);
      let typeIdNum = null;
      let statusIdNum = null;
      let roleIdNum = null;

      if (typeId) {
        typeIdNum = parseInt(typeId);
      }

      if (statusId) {
        statusIdNum = parseInt(statusId);
      }

      if (roleId) {
        roleIdNum = parseInt(roleId);
      }

      const followups = await this.followupService.getFollowupDetailsByCustomerId(
        customerId, 
        typeIdNum, 
        statusIdNum, 
        roleIdNum,
        role,
        dateStart,
        dateEnd
      );
      
      return {
        code: 200,
        message: '获取随访记录详情成功',
        data: followups,
      };
    } catch (error) {
      console.error('获取随访记录详情失败:', error);
      throw new BadRequestException('获取随访记录详情失败');
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<{ code: number; message: string; data: Followup }> {
    const followup = await this.followupService.findOne(+id);
    return {
      code: 200,
      message: '获取随访记录成功',
      data: followup,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateFollowupDto: UpdateFollowupDto): Promise<{ code: number; message: string; data: Followup }> {
    const followup = await this.followupService.update(+id, updateFollowupDto);
    return {
      code: 200,
      message: '更新随访记录成功',
      data: followup,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ code: number; message: string }> {
    await this.followupService.remove(+id);
    return {
      code: 200,
      message: '删除随访记录成功',
    };
  }

  @Get('dictionary/:category')
  async getDictionaryByCategory(@Param('category') category: string): Promise<{ code: number; message: string; data: FollowupDictionary[] }> {
    const dictItems = await this.followupService.getDictionaryByCategory(category);
    return {
      code: 200,
      message: '获取字典数据成功',
      data: dictItems,
    };
  }

  @Get('roles/all')
  async getAllRoles(): Promise<{ code: number; message: string; data: any[] }> {
    try {
      const roles = await this.followupService.getAllRoles();
      return {
        code: 200,
        message: '获取角色列表成功',
        data: roles,
      };
    } catch (error) {
      return {
        code: 500,
        message: '获取角色列表失败: ' + error.message,
        data: [],
      };
    }
  }

  @Get('staff/role/:roleId')
  async getStaffByRoleId(
    @Param('roleId', ParseIntPipe) roleId: number,
  ): Promise<{ code: number; message: string; data: any[] }> {
    try {
      const staff = await this.followupService.getStaffByRoleId(roleId);
      return {
        code: 200,
        message: '获取人员列表成功',
        data: staff,
      };
    } catch (error) {
      return {
        code: 500,
        message: '获取人员列表失败: ' + error.message,
        data: [],
      };
    }
  }

  @Get('staff/all')
  async getAllStaff(): Promise<{ code: number; message: string; data: any[] }> {
    const staff = await this.followupService.getAllStaff();
    return {
      code: 200,
      message: '获取所有人员成功',
      data: staff,
    };
  }
} 