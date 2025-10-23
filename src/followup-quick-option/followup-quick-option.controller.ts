import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Render, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FollowupQuickOptionService } from './followup-quick-option.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateOptionDto } from './dto/create-option.dto';
import { UpdateOptionDto } from './dto/update-option.dto';
import { CreatePaymentOptionDto } from './dto/create-payment-option.dto';
import { UpdatePaymentOptionDto } from './dto/update-payment-option.dto';
import { AuthGuard } from '../auth/auth.guard';

/**
 * 随访快捷选项控制器
 */
@ApiTags('随访快捷选项管理')
@Controller()
@UseGuards(AuthGuard)
export class FollowupQuickOptionController {
  constructor(private readonly service: FollowupQuickOptionService) {}

  // ==================== 页面路由 ====================

  @Get('followup-quick-options')
  @Render('followup-quick-options')
  async renderManagementPage(@Req() req) {
    return {
      title: '随访快捷选项管理',
      session: req.session,
      user: req.session.user,
    };
  }

  // ==================== 分类API ====================

  @Get('api/followup-quick-option/categories')
  @ApiOperation({ summary: '获取所有分类' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getAllCategories() {
    const categories = await this.service.findAllCategories();
    return {
      code: 200,
      message: '获取成功',
      data: categories,
    };
  }

  @Get('api/followup-quick-option/categories/active')
  @ApiOperation({ summary: '获取启用的分类' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getActiveCategories() {
    const categories = await this.service.findActiveCategories();
    return {
      code: 200,
      message: '获取成功',
      data: categories,
    };
  }

  @Get('api/followup-quick-option/categories/:id')
  @ApiOperation({ summary: '根据ID获取分类' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getCategoryById(@Param('id') id: string) {
    const category = await this.service.findCategoryById(parseInt(id));
    return {
      code: 200,
      message: '获取成功',
      data: category,
    };
  }

  @Post('api/followup-quick-option/categories')
  @ApiOperation({ summary: '创建分类' })
  @ApiResponse({ status: 200, description: '创建成功' })
  async createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    const category = await this.service.createCategory(createCategoryDto);
    return {
      code: 200,
      message: '创建成功',
      data: category,
    };
  }

  @Put('api/followup-quick-option/categories/:id')
  @ApiOperation({ summary: '更新分类' })
  @ApiResponse({ status: 200, description: '更新成功' })
  async updateCategory(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
    const category = await this.service.updateCategory(parseInt(id), updateCategoryDto);
    return {
      code: 200,
      message: '更新成功',
      data: category,
    };
  }

  @Delete('api/followup-quick-option/categories/:id')
  @ApiOperation({ summary: '删除分类' })
  @ApiResponse({ status: 200, description: '删除成功' })
  async deleteCategory(@Param('id') id: string) {
    await this.service.deleteCategory(parseInt(id));
    return {
      code: 200,
      message: '删除成功',
    };
  }

  // ==================== 选项API ====================

  @Get('api/followup-quick-option/options')
  @ApiOperation({ summary: '获取所有选项' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getAllOptions() {
    const options = await this.service.findAllOptions();
    return {
      code: 200,
      message: '获取成功',
      data: options,
    };
  }

  @Get('api/followup-quick-option/options/category/:categoryId')
  @ApiOperation({ summary: '根据分类ID获取选项' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getOptionsByCategoryId(@Param('categoryId') categoryId: string) {
    const options = await this.service.findOptionsByCategoryId(parseInt(categoryId));
    return {
      code: 200,
      message: '获取成功',
      data: options,
    };
  }

  @Get('api/followup-quick-option/options/:id')
  @ApiOperation({ summary: '根据ID获取选项' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getOptionById(@Param('id') id: string) {
    const option = await this.service.findOptionById(parseInt(id));
    return {
      code: 200,
      message: '获取成功',
      data: option,
    };
  }

  @Post('api/followup-quick-option/options')
  @ApiOperation({ summary: '创建选项' })
  @ApiResponse({ status: 200, description: '创建成功' })
  async createOption(@Body() createOptionDto: CreateOptionDto) {
    const option = await this.service.createOption(createOptionDto);
    return {
      code: 200,
      message: '创建成功',
      data: option,
    };
  }

  @Put('api/followup-quick-option/options/:id')
  @ApiOperation({ summary: '更新选项' })
  @ApiResponse({ status: 200, description: '更新成功' })
  async updateOption(@Param('id') id: string, @Body() updateOptionDto: UpdateOptionDto) {
    const option = await this.service.updateOption(parseInt(id), updateOptionDto);
    return {
      code: 200,
      message: '更新成功',
      data: option,
    };
  }

  @Delete('api/followup-quick-option/options/:id')
  @ApiOperation({ summary: '删除选项' })
  @ApiResponse({ status: 200, description: '删除成功' })
  async deleteOption(@Param('id') id: string) {
    await this.service.deleteOption(parseInt(id));
    return {
      code: 200,
      message: '删除成功',
    };
  }

  // ==================== 支付方式API ====================

  @Get('api/followup-quick-option/payment-options')
  @ApiOperation({ summary: '获取所有支付方式' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getAllPaymentOptions() {
    const paymentOptions = await this.service.findAllPaymentOptions();
    return {
      code: 200,
      message: '获取成功',
      data: paymentOptions,
    };
  }

  @Get('api/followup-quick-option/payment-options/active')
  @ApiOperation({ summary: '获取启用的支付方式' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getActivePaymentOptions() {
    const paymentOptions = await this.service.findActivePaymentOptions();
    return {
      code: 200,
      message: '获取成功',
      data: paymentOptions,
    };
  }

  @Get('api/followup-quick-option/payment-options/:id')
  @ApiOperation({ summary: '根据ID获取支付方式' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getPaymentOptionById(@Param('id') id: string) {
    const paymentOption = await this.service.findPaymentOptionById(parseInt(id));
    return {
      code: 200,
      message: '获取成功',
      data: paymentOption,
    };
  }

  @Post('api/followup-quick-option/payment-options')
  @ApiOperation({ summary: '创建支付方式' })
  @ApiResponse({ status: 200, description: '创建成功' })
  async createPaymentOption(@Body() createPaymentOptionDto: CreatePaymentOptionDto) {
    const paymentOption = await this.service.createPaymentOption(createPaymentOptionDto);
    return {
      code: 200,
      message: '创建成功',
      data: paymentOption,
    };
  }

  @Put('api/followup-quick-option/payment-options/:id')
  @ApiOperation({ summary: '更新支付方式' })
  @ApiResponse({ status: 200, description: '更新成功' })
  async updatePaymentOption(@Param('id') id: string, @Body() updatePaymentOptionDto: UpdatePaymentOptionDto) {
    const paymentOption = await this.service.updatePaymentOption(parseInt(id), updatePaymentOptionDto);
    return {
      code: 200,
      message: '更新成功',
      data: paymentOption,
    };
  }

  @Delete('api/followup-quick-option/payment-options/:id')
  @ApiOperation({ summary: '删除支付方式' })
  @ApiResponse({ status: 200, description: '删除成功' })
  async deletePaymentOption(@Param('id') id: string) {
    await this.service.deletePaymentOption(parseInt(id));
    return {
      code: 200,
      message: '删除成功',
    };
  }

  // ==================== 前端使用的API ====================

  @Get('api/followup-quick-option/frontend-data')
  @ApiOperation({ summary: '获取前端使用的快捷选项数据' })
  @ApiResponse({ status: 200, description: '获取成功' })
  async getFrontendData() {
    const data = await this.service.getQuickOptionsForFrontend();
    return {
      code: 200,
      message: '获取成功',
      data,
    };
  }
}

