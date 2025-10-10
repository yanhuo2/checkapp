import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpException,
  HttpStatus,
  UseGuards,
  Logger,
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
   * 手动释放座席（管理员功能）
   */
  @Post('release/:id')
  @ApiOperation({ summary: '手动释放座席' })
  @ApiParam({ name: 'id', description: '座席ID' })
  @ApiResponse({ status: 200, description: '座席释放成功' })
  async releaseSeat(@Param('id') id: string) {
    try {
      const seat = await this.seatPoolService.findOne(+id);
      const released = await this.seatPoolService.releaseSeatBySeatId(seat.seatId);
      
      if (released) {
        return {
          success: true,
          message: '座席释放成功',
        };
      } else {
        return {
          success: false,
          message: '座席未被占用',
        };
      }
    } catch (error) {
      this.logger.error(`释放座席失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: '释放座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 手动清理所有长时间占用的座席
   */
  @Post('cleanup')
  @ApiOperation({ summary: '手动清理长时间占用的座席' })
  @ApiResponse({ status: 200, description: '清理任务执行成功' })
  async cleanupSeats() {
    try {
      await this.seatPoolService.cleanupStaleSeats();
      return {
        success: true,
        message: '清理任务执行成功',
      };
    } catch (error) {
      this.logger.error(`清理座席失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: '清理座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

