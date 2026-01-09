import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  HttpException,
  HttpStatus,
  Logger,
  Req,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TcccSeatPoolService } from './tccc-seat-pool.service';
import { CreateSeatDto } from './dto/create-seat.dto';
import { UpdateSeatDto } from './dto/update-seat.dto';

/**
 * TCCC座席池管理控制器
 */
@ApiTags('TCCC座席池管理')
@Controller('api/tccc/seat-pool')
export class TcccSeatPoolController {
  private readonly logger = new Logger(TcccSeatPoolController.name);

  constructor(
    private readonly seatPoolService: TcccSeatPoolService,
  ) {}

  /**
   * 获取所有座席
   */
  @Get()
  @ApiOperation({ summary: '获取所有座席' })
  @ApiResponse({ status: 200, description: '成功返回座席列表' })
  async findAll() {
    try {
      const seats = await this.seatPoolService.findAll();
      return {
        success: true,
        data: seats,
      };
    } catch (error) {
      this.logger.error(`获取座席列表失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: '获取座席列表失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取座席统计信息
   */
  @Get('statistics')
  @ApiOperation({ summary: '获取座席统计信息' })
  @ApiResponse({ status: 200, description: '成功返回统计信息' })
  async getStatistics() {
    try {
      const stats = await this.seatPoolService.getStatistics();
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      this.logger.error(`获取座席统计失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: '获取座席统计失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取可选择的座席列表（供健管师选择座席使用）
   */
  @Get('selectable')
  @ApiOperation({ summary: '获取可选择的座席列表' })
  @ApiResponse({ status: 200, description: '成功返回可选择的座席列表' })
  async getSelectableSeats() {
    try {
      const seats = await this.seatPoolService.getSelectableSeats();
      return {
        success: true,
        data: seats,
      };
    } catch (error) {
      this.logger.error(`获取可选择座席列表失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: '获取可选择座席列表失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取单个座席信息
   */
  @Get(':id')
  @ApiOperation({ summary: '获取单个座席信息' })
  @ApiParam({ name: 'id', description: '座席ID' })
  @ApiResponse({ status: 200, description: '成功返回座席信息' })
  @ApiResponse({ status: 404, description: '座席不存在' })
  async findOne(@Param('id') id: string) {
    try {
      const seat = await this.seatPoolService.findOne(+id);
      return {
        success: true,
        data: seat,
      };
    } catch (error) {
      this.logger.error(`获取座席信息失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: '获取座席信息失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 创建新座席
   */
  @Post()
  @ApiOperation({ summary: '创建新座席' })
  @ApiResponse({ status: 201, description: '座席创建成功' })
  @ApiResponse({ status: 400, description: '座席ID已存在' })
  async create(@Body() createSeatDto: CreateSeatDto) {
    try {
      const seat = await this.seatPoolService.create(
        createSeatDto.seatId,
        createSeatDto.seatName,
        createSeatDto.notes,
      );
      return {
        success: true,
        message: '座席创建成功',
        data: seat,
      };
    } catch (error) {
      this.logger.error(`创建座席失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: '创建座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 更新座席信息
   */
  @Put(':id')
  @ApiOperation({ summary: '更新座席信息' })
  @ApiParam({ name: 'id', description: '座席ID' })
  @ApiResponse({ status: 200, description: '座席更新成功' })
  @ApiResponse({ status: 404, description: '座席不存在' })
  async update(
    @Param('id') id: string,
    @Body() updateSeatDto: UpdateSeatDto,
  ) {
    try {
      const seat = await this.seatPoolService.update(+id, updateSeatDto);
      return {
        success: true,
        message: '座席更新成功',
        data: seat,
      };
    } catch (error) {
      this.logger.error(`更新座席失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: '更新座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 删除座席
   */
  @Delete(':id')
  @ApiOperation({ summary: '删除座席' })
  @ApiParam({ name: 'id', description: '座席ID' })
  @ApiResponse({ status: 200, description: '座席删除成功' })
  @ApiResponse({ status: 400, description: '座席正在使用中，无法删除' })
  @ApiResponse({ status: 404, description: '座席不存在' })
  async remove(@Param('id') id: string) {
    try {
      await this.seatPoolService.remove(+id);
      return {
        success: true,
        message: '座席删除成功',
      };
    } catch (error) {
      this.logger.error(`删除座席失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: '删除座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }



  /**
   * 用户选择座席（健管师选择座席功能）
   */
  @Post('select')
  @ApiOperation({ summary: '用户选择座席' })
  @ApiResponse({ status: 200, description: '座席选择成功' })
  @ApiResponse({ status: 404, description: '座席不存在或未启用' })
  @ApiResponse({ status: 401, description: '用户未登录' })
  async selectSeat(
    @Body() body: { seatId: string },
    @Req() req,
    @Res() res,
  ) {
    try {
      if (!req.session?.userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const success = await this.seatPoolService.selectSeat(
        req.session.userId,
        body.seatId,
      );

      // 设置座席选择状态标识到session和cookie
      if (success) {
        // 设置session标识
        req.session.hasSeatSelected = true;
        req.session.selectedSeatId = body.seatId;
        
        // 设置cookie标识（7天有效期）
        res.cookie('seat_selected', 'true', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7天
          sameSite: 'lax'
        });
        
        res.cookie('selected_seat_id', body.seatId, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7天
          sameSite: 'lax'
        });
        
        this.logger.log(`用户 ${req.session.userId} 选择座席成功，设置session和cookie标识`);
      }

      return res.json({
        success: true,
        message: '座席选择成功',
      });
    } catch (error) {
      this.logger.error(`选择座席失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: '选择座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 更新座席最后使用时间（拨打电话时调用）
   */
  @Post('update-last-used')
  @ApiOperation({ summary: '更新座席最后使用时间' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 401, description: '用户未登录' })
  async updateLastUsedTime(@Req() req) {
    try {
      if (!req.session?.userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const success = await this.seatPoolService.updateSeatLastUsedTime(req.session.userId);
      
      return {
        success: true,
        message: success ? '更新成功' : '用户未占用任何座席',
        updated: success,
      };
    } catch (error) {
      this.logger.error(`更新座席最后使用时间失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: '更新失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 检查座席选择状态
   */
  @Get('selection-status')
  @ApiOperation({ summary: '检查用户座席选择状态' })
  @ApiResponse({ status: 200, description: '检查成功' })
  @ApiResponse({ status: 401, description: '用户未登录' })
  async getSeatSelectionStatus(@Req() req) {
    try {
      if (!req.session?.userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const result = await this.seatPoolService.getSeatSelectionStatus(req.session.userId);
      
      return {
        success: true,
        hasSelectedSeat: result.hasSelectedSeat,
        currentSeat: result.currentSeat,
      };
    } catch (error) {
      this.logger.error(`检查座席选择状态失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        '检查座席选择状态失败',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

