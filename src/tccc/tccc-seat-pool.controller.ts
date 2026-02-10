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
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from "@nestjs/swagger";
import { TcccSeatPoolService } from "./tccc-seat-pool.service";
import { CreateSeatDto } from "./dto/create-seat.dto";
import { UpdateSeatDto } from "./dto/update-seat.dto";

/**
 * TCCC座席池管理控制器
 */
@ApiTags("TCCC座席池管理")
@Controller("api/tccc/seat-pool")
export class TcccSeatPoolController {
  private readonly logger = new Logger(TcccSeatPoolController.name);

  constructor(private readonly seatPoolService: TcccSeatPoolService) {}

  /**
   * 获取所有座席
   */
  @Get("list")
  @ApiOperation({ summary: "获取所有座席" })
  @ApiResponse({ status: 200, description: "成功返回座席列表" })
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
          message: "获取座席列表失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取座席统计信息
   */
  @Get("stats/summary")
  @ApiOperation({ summary: "获取座席统计信息" })
  @ApiResponse({ status: 200, description: "成功返回统计信息" })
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
          message: "获取座席统计失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取可选择的座席列表（供健管师选择座席使用）
   */
  @Get("list/selectable")
  @ApiOperation({ summary: "获取可选择的座席列表" })
  @ApiResponse({ status: 200, description: "成功返回可选择的座席列表" })
  async getSelectableSeats() {
    try {
      const seats = await this.seatPoolService.getSelectableSeats();
      return {
        success: true,
        data: seats,
      };
    } catch (error) {
      this.logger.error(
        `获取可选择座席列表失败: ${error.message}`,
        error.stack,
      );
      throw new HttpException(
        {
          success: false,
          message: "获取可选择座席列表失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 检查座席选择状态
   * 基于当前会话(session)判断，每次登录都是新状态
   * 只有健管师(positionId=3)需要选择座席
   */
  @Get("status/selection")
  @ApiOperation({ summary: "检查用户座席选择状态" })
  @ApiResponse({ status: 200, description: "检查成功" })
  @ApiResponse({ status: 401, description: "用户未登录" })
  async getSeatSelectionStatus(@Req() req) {
    try {
      if (!req.session?.userId) {
        throw new HttpException("用户未登录", HttpStatus.UNAUTHORIZED);
      }

      // 只有健管师(positionId=3)需要选择座席，其他角色直接返回已选择
      const positionId = req.session.positionId;
      if (positionId !== 3 && positionId !== "3") {
        this.logger.log(`用户 ${req.session.userId} 不是健管师(positionId=${positionId})，无需选择座席`);
        return {
          success: true,
          hasSelectedSeat: true, // 非健管师默认已选择，不显示选择框
          currentSeat: null,
          skipSelection: true, // 标记跳过选择
        };
      }

      // 直接从session判断座席选择状态，不依赖数据库用户表
      const hasSelectedSeat = req.session.hasSeatSelected === true;
      const selectedSeatId = req.session.selectedSeatId;

      let currentSeat = null;
      if (hasSelectedSeat && selectedSeatId) {
        // 验证座席是否仍然有效（存在且启用）
        try {
          const seat = await this.seatPoolService.findBySeatId(selectedSeatId);
          if (seat && seat.isActive) {
            currentSeat = {
              seatId: seat.seatId,
              seatName: seat.seatName || seat.seatId,
            };
          } else {
            // 座席已失效，清除session中的选择状态
            req.session.hasSeatSelected = false;
            req.session.selectedSeatId = null;
            return {
              success: true,
              hasSelectedSeat: false,
              currentSeat: null,
            };
          }
        } catch (error) {
          // 查询失败，清除session中的选择状态
          req.session.hasSeatSelected = false;
          req.session.selectedSeatId = null;
          return {
            success: true,
            hasSelectedSeat: false,
            currentSeat: null,
          };
        }
      }

      return {
        success: true,
        hasSelectedSeat,
        currentSeat,
      };
    } catch (error) {
      this.logger.error(`检查座席选择状态失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        "检查座席选择状态失败",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取单个座席信息
   */
  @Get("detail/:id")
  @ApiOperation({ summary: "获取单个座席信息" })
  @ApiParam({ name: "id", description: "座席ID" })
  @ApiResponse({ status: 200, description: "成功返回座席信息" })
  @ApiResponse({ status: 404, description: "座席不存在" })
  async findOne(@Param("id") id: string) {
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
          message: "获取座席信息失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 创建新座席
   */
  @Post("create")
  @ApiOperation({ summary: "创建新座席" })
  @ApiResponse({ status: 201, description: "座席创建成功" })
  @ApiResponse({ status: 400, description: "座席ID已存在" })
  async create(@Body() createSeatDto: CreateSeatDto) {
    try {
      const seat = await this.seatPoolService.create(
        createSeatDto.seatId,
        createSeatDto.seatName,
        createSeatDto.notes,
        createSeatDto.serviceSource,
      );
      return {
        success: true,
        message: "座席创建成功",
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
          message: "创建座席失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 更新座席信息
   */
  @Put("update/:id")
  @ApiOperation({ summary: "更新座席信息" })
  @ApiParam({ name: "id", description: "座席ID" })
  @ApiResponse({ status: 200, description: "座席更新成功" })
  @ApiResponse({ status: 404, description: "座席不存在" })
  async update(@Param("id") id: string, @Body() updateSeatDto: UpdateSeatDto) {
    try {
      const seat = await this.seatPoolService.update(+id, updateSeatDto);
      return {
        success: true,
        message: "座席更新成功",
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
          message: "更新座席失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 删除座席
   */
  @Delete("delete/:id")
  @ApiOperation({ summary: "删除座席" })
  @ApiParam({ name: "id", description: "座席ID" })
  @ApiResponse({ status: 200, description: "座席删除成功" })
  @ApiResponse({ status: 400, description: "座席正在使用中，无法删除" })
  @ApiResponse({ status: 404, description: "座席不存在" })
  async remove(@Param("id") id: string) {
    try {
      await this.seatPoolService.remove(+id);
      return {
        success: true,
        message: "座席删除成功",
      };
    } catch (error) {
      this.logger.error(`删除座席失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: "删除座席失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 用户选择座席（健管师选择座席功能）
   */
  @Post("action/select")
  @ApiOperation({ summary: "用户选择座席" })
  @ApiResponse({ status: 200, description: "座席选择成功" })
  @ApiResponse({ status: 404, description: "座席不存在或未启用" })
  @ApiResponse({ status: 401, description: "用户未登录" })
  async selectSeat(@Body() body: { seatId: string }, @Req() req, @Res() res) {
    try {
      if (!req.session?.userId) {
        throw new HttpException("用户未登录", HttpStatus.UNAUTHORIZED);
      }

      const success = await this.seatPoolService.selectSeat(
        req.session.userId,
        body.seatId,
      );

      if (success) {
        req.session.hasSeatSelected = true;
        req.session.selectedSeatId = body.seatId;

        res.cookie("seat_selected", "true", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          maxAge: 7 * 24 * 60 * 60 * 1000,
          sameSite: "lax",
        });

        res.cookie("selected_seat_id", body.seatId, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          maxAge: 7 * 24 * 60 * 60 * 1000,
          sameSite: "lax",
        });

        this.logger.log(
          `用户 ${req.session.userId} 选择座席成功，设置session和cookie标识`,
        );
      }

      return res.json({
        success: true,
        message: "座席选择成功",
      });
    } catch (error) {
      this.logger.error(`选择座席失败: ${error.message}`, error.stack);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: "选择座席失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 更新座席最后使用时间（拨打电话时调用）
   * 从session获取当前选择的座席ID
   */
  @Post("action/update-last-used")
  @ApiOperation({ summary: "更新座席最后使用时间" })
  @ApiResponse({ status: 200, description: "更新成功" })
  @ApiResponse({ status: 401, description: "用户未登录" })
  async updateLastUsedTime(@Req() req) {
    try {
      if (!req.session?.userId) {
        throw new HttpException("用户未登录", HttpStatus.UNAUTHORIZED);
      }

      // 从session获取座席ID，而不是从用户表
      const selectedSeatId = req.session.selectedSeatId;
      if (!selectedSeatId) {
        return {
          success: true,
          message: "用户未选择座席",
          updated: false,
        };
      }

      const success = await this.seatPoolService.updateSeatLastUsedTime(
        req.session.userId,
        selectedSeatId,
      );

      return {
        success: true,
        message: success ? "更新成功" : "座席不存在或未启用",
        updated: success,
      };
    } catch (error) {
      this.logger.error(
        `更新座席最后使用时间失败: ${error.message}`,
        error.stack,
      );
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          success: false,
          message: "更新失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
