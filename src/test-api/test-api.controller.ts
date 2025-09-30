import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Options,
  Head,
  All,
  Req,
  Res,
  Body,
  Query,
  Param,
  Headers,
  HttpCode,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { TestApiService } from './test-api.service';

/**
 * 测试API控制器
 * 提供各种HTTP方法的测试端点，记录所有请求参数
 */
@Controller('api/test')
export class TestApiController {
  constructor(private readonly testApiService: TestApiService) {}

  /**
   * GET请求测试端点
   */
  @Get('*')
  @HttpCode(200)
  handleGet(
    @Req() req: Request,
    @Res() res: Response,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    const response = this.testApiService.generateResponse(req);
    res.json(response);
  }

  /**
   * POST请求测试端点
   */
  @Post('*')
  @HttpCode(200)
  handlePost(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    const response = this.testApiService.generateResponse(req);
    res.json(response);
  }

  /**
   * PUT请求测试端点
   */
  @Put('*')
  @HttpCode(200)
  handlePut(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    const response = this.testApiService.generateResponse(req);
    res.json(response);
  }

  /**
   * DELETE请求测试端点
   */
  @Delete('*')
  @HttpCode(200)
  handleDelete(
    @Req() req: Request,
    @Res() res: Response,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    const response = this.testApiService.generateResponse(req);
    res.json(response);
  }

  /**
   * PATCH请求测试端点
   */
  @Patch('*')
  @HttpCode(200)
  handlePatch(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    const response = this.testApiService.generateResponse(req);
    res.json(response);
  }

  /**
   * OPTIONS请求测试端点
   */
  @Options('*')
  @HttpCode(200)
  handleOptions(
    @Req() req: Request,
    @Res() res: Response,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    const response = this.testApiService.generateResponse(req);
    res.json(response);
  }

  /**
   * HEAD请求测试端点
   */
  @Head('*')
  @HttpCode(200)
  handleHead(
    @Req() req: Request,
    @Res() res: Response,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    res.status(200).end();
  }

  /**
   * 通用请求处理器（作为后备）
   * 处理任何其他HTTP方法
   */
  @All('fallback/*')
  @HttpCode(200)
  handleAll(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any,
    @Query() query: any,
    @Param() params: any,
    @Headers() headers: any,
  ): void {
    this.testApiService.logRequest(req);
    const response = this.testApiService.generateResponse(req);
    res.json(response);
  }

  /**
   * 管理员测试端点
   * 用于检查服务状态
   */
  @Get('admin/status')
  @HttpCode(200)
  getStatus(@Req() req: Request): any {
    this.testApiService.logRequest(req);
    return {
      success: true,
      message: 'Test API服务正常运行',
      timestamp: new Date().toISOString(),
      endpoints: [
        'GET /api/test/*',
        'POST /api/test/*',
        'PUT /api/test/*',
        'DELETE /api/test/*',
        'PATCH /api/test/*',
        'OPTIONS /api/test/*',
        'HEAD /api/test/*',
      ],
    };
  }
}
