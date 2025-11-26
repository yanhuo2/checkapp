import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  Req,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { Request } from "express";
import { AuthGuard } from "../../auth/auth.guard";
import { ReferralService, ReferralReasonService } from "../services";
import {
  CreateReferralDto,
  UpdateReferralDto,
  QueryReferralDto,
  CreateReferralReasonDto,
  UpdateReferralReasonDto,
  RevokeReferralDto,
} from "../dto";

/**
 * 转诊控制器
 * 处理转诊相关的HTTP请求
 */
@ApiTags("转诊管理")
@Controller("api/referral")
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class ReferralController {
  constructor(
    private readonly referralService: ReferralService,
    private readonly reasonService: ReferralReasonService
  ) {}

  /**
   * 获取操作人信息
   */
  private getOperatorInfo(req: Request): {
    operatorId?: number;
    operatorName?: string;
    ipAddress?: string;
  } {
    const session = (req as any).session;
    console.log(req.session, "user");
    return {
      operatorId: session?.userId,
      operatorName: session?.userName,
      ipAddress: req.ip || req.connection.remoteAddress,
    };
  }

  /**
   * 创建转诊记录
   */
  @Post()
  @ApiOperation({ summary: "创建转诊记录" })
  @ApiResponse({ status: 201, description: "创建成功" })
  async createReferral(
    @Body() createDto: CreateReferralDto,
    @Req() req: Request
  ) {
    const { operatorId, operatorName, ipAddress } = this.getOperatorInfo(req);
    return this.referralService.createReferral(
      createDto,
      operatorId,
      operatorName,
      ipAddress
    );
  }

  /**
   * 查询转诊记录列表
   */
  @Get()
  @ApiOperation({ summary: "查询转诊记录列表" })
  @ApiResponse({ status: 200, description: "查询成功" })
  async findAllReferrals(@Query() queryDto: QueryReferralDto) {
    return this.referralService.findAll(queryDto);
  }

  /**
   * 获取下一个转诊单号（用于预览）
   * 注意：必须放在 @Get(":id") 之前，避免路由冲突
   */
  @Get("next-referral-no")
  @ApiOperation({ summary: "获取下一个转诊单号（用于预览）" })
  @ApiResponse({ status: 200, description: "查询成功" })
  async getNextReferralNo() {
    const referralNo = await this.referralService.getNextReferralNo();
    return { referralNo };
  }

  /**
   * 查询单个转诊记录
   */
  @Get(":id")
  @ApiOperation({ summary: "查询单个转诊记录" })
  @ApiResponse({ status: 200, description: "查询成功" })
  @ApiResponse({ status: 404, description: "记录不存在" })
  async findOneReferral(@Param("id", ParseIntPipe) id: number) {
    return this.referralService.findOne(id);
  }

  /**
   * 根据转诊单号查询
   */
  @Get("referral-no/:referralNo")
  @ApiOperation({ summary: "根据转诊单号查询" })
  @ApiResponse({ status: 200, description: "查询成功" })
  @ApiResponse({ status: 404, description: "记录不存在" })
  async findByReferralNo(@Param("referralNo") referralNo: string) {
    return this.referralService.findByReferralNo(referralNo);
  }

  /**
   * 更新转诊记录
   */
  @Put(":id")
  @ApiOperation({ summary: "更新转诊记录" })
  @ApiResponse({ status: 200, description: "更新成功" })
  @ApiResponse({ status: 404, description: "记录不存在" })
  async updateReferral(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateDto: UpdateReferralDto,
    @Req() req: Request
  ) {
    const { operatorId, operatorName, ipAddress } = this.getOperatorInfo(req);
    return this.referralService.updateReferral(
      id,
      updateDto,
      operatorId,
      operatorName,
      ipAddress
    );
  }

  /**
   * 删除转诊记录
   */
  @Delete(":id")
  @ApiOperation({ summary: "删除转诊记录" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "记录不存在" })
  async removeReferral(
    @Param("id", ParseIntPipe) id: number,
    @Req() req: Request
  ) {
    const { operatorId, operatorName, ipAddress } = this.getOperatorInfo(req);
    await this.referralService.removeReferral(
      id,
      operatorId,
      operatorName,
      ipAddress
    );
    return { message: "删除成功" };
  }

  /**
   * 查询订单的推荐科室
   */
  @Get("order/:orderId/recommended-dept")
  @ApiOperation({ summary: "查询订单的推荐科室" })
  @ApiResponse({ status: 200, description: "查询成功" })
  async findRecommendedDept(@Param("orderId", ParseIntPipe) orderId: number) {
    return this.referralService.findRecommendedDepartmentByOrder(orderId);
  }

  /**
   * 添加转诊原因
   */
  @Post(":id/reasons")
  @ApiOperation({ summary: "添加转诊原因" })
  @ApiResponse({ status: 201, description: "添加成功" })
  async addReason(
    @Param("id", ParseIntPipe) referralId: number,
    @Body() createDto: CreateReferralReasonDto,
    @Req() req: Request
  ) {
    const { operatorId } = this.getOperatorInfo(req);
    return this.reasonService.createReason(referralId, createDto, operatorId);
  }

  /**
   * 查询转诊记录的所有原因
   */
  @Get(":id/reasons")
  @ApiOperation({ summary: "查询转诊记录的所有原因" })
  @ApiResponse({ status: 200, description: "查询成功" })
  async findAllReasons(@Param("id", ParseIntPipe) referralId: number) {
    return this.reasonService.findAllByReferralId(referralId);
  }

  /**
   * 更新转诊原因
   */
  @Put(":id/reasons/:reasonId")
  @ApiOperation({ summary: "更新转诊原因" })
  @ApiResponse({ status: 200, description: "更新成功" })
  @ApiResponse({ status: 404, description: "原因不存在" })
  async updateReason(
    @Param("reasonId", ParseIntPipe) reasonId: number,
    @Body() updateDto: UpdateReferralReasonDto
  ) {
    return this.reasonService.updateReason(reasonId, updateDto);
  }

  /**
   * 删除转诊原因
   */
  @Delete(":id/reasons/:reasonId")
  @ApiOperation({ summary: "删除转诊原因" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "原因不存在" })
  async removeReason(@Param("reasonId", ParseIntPipe) reasonId: number) {
    await this.reasonService.removeReason(reasonId);
    return { message: "删除成功" };
  }

  /**
   * 获取转诊单打印数据
   */
  @Get("print-data/:id")
  @ApiOperation({ summary: "获取转诊单打印数据" })
  @ApiResponse({ status: 200, description: "查询成功" })
  @ApiResponse({ status: 404, description: "记录不存在" })
  async getPrintData(@Param("id", ParseIntPipe) id: number) {
    const referral = await this.referralService.findOne(id);

    // 获取客户电话（从 Customer_Phone 表）
    let customerPhone = "";
    if (referral.customerId) {
      try {
        const phoneResult = await this.referralService.getCustomerPhone(
          referral.customerId
        );
        customerPhone = phoneResult?.Phone || "";
      } catch (error) {
        console.warn("获取客户电话失败:", error);
      }
    }

    // 按订单维度汇总转诊原因（不再依赖 referralId）
    const reasonsByOrder = referral.orderId
      ? await this.reasonService.findAllByOrderId(referral.orderId)
      : [];

    return {
      referral: {
        id: referral.id,
        referralNo: referral.referralNo,
        createdAt: referral.createdAt,
        referralDate: referral.referralDate,
        expectedVisitDate: referral.expectedVisitDate,
        priority: referral.priority || "normal",
        appointmentPhone: referral.appointmentPhone,
        aiSuggestion: referral.aiSuggestion,
        notes: referral.notes,
        referralDescription: referral.referralDescription || "",
        healthManagerName: referral.doctor?.name || "健康管理师",
      },
      customer: {
        name: referral.customer?.name || "",
        gender: referral.customer?.gender || "",
        birthDate: referral.customer?.birthday || null,
        birthday: referral.customer?.birthday || null, // 兼容字段
        customerNumber: referral.customer?.customerNumber || "",
        phone: customerPhone,
        idCard: referral.customer?.customerNumber || "", // Customer_Number 字段就是身份证号
        address: referral.customer?.address || "",
        email: referral.customer?.email || "",
        occupation: referral.customer?.occupation || "",
        bloodType: referral.customer?.blood_type || "",
        emergencyContact: referral.customer?.emergency_contact || "",
        emergencyPhone: referral.customer?.emergency_phone || "",
        // 病史信息（Customer 表中没有，返回空或默认值）
        medicalHistory: "",
        familyHistory: "",
        allergyHistory: "",
        currentMedication: "",
      },
      department: {
        id: null,
        name: referral.departmentName || "",
        deptName: referral.departmentName || "", // 兼容字段
        description: "",
      },
      recommendedDepartment: null,
      doctor: {
        id: referral.doctor?.ID,
        name: referral.doctor?.name || "",
      },
      reasons: (reasonsByOrder || []).map((reason) => ({
        id: reason.id,
        reasonDescription: reason.reasonDescription || "",
        severity: reason.severity || "low",
        healthIndicatorType: reason.healthIndicatorType || "",
        healthIndicatorValue: reason.healthIndicatorValue || "",
        referenceRange: "", // ReferralReasonAnalysis 实体中没有此字段
      })),
    };
  }

  /**
   * 测试接口
   */
  @Get("admin/test")
  @ApiOperation({ summary: "测试接口" })
  async test() {
    return {
      message: "转诊模块运行正常",
      timestamp: new Date().toISOString(),
    };
  }

  @Get("order/:orderId/reasons")
  @ApiOperation({ summary: "查询订单的转诊原因" })
  @ApiResponse({ status: 200, description: "查询成功" })
  async findReasonsByOrder(@Param("orderId", ParseIntPipe) orderId: number) {
    return this.reasonService.findAllByOrderId(orderId);
  }

  @Post("order/:orderId/reasons")
  @ApiOperation({ summary: "为订单添加转诊原因" })
  @ApiResponse({ status: 201, description: "添加成功" })
  async addOrderReason(
    @Param("orderId", ParseIntPipe) orderId: number,
    @Body() createDto: CreateReferralReasonDto,
    @Req() req: Request
  ) {
    const { operatorId } = this.getOperatorInfo(req);
    return this.reasonService.createReasonForOrder(
      orderId,
      createDto,
      operatorId
    );
  }

  @Put("order/:orderId/reasons")
  @ApiOperation({ summary: "替换订单的转诊原因（批量）" })
  @ApiResponse({ status: 200, description: "替换成功" })
  async replaceOrderReasons(
    @Param("orderId", ParseIntPipe) orderId: number,
    @Body() reasons: CreateReferralReasonDto[],
    @Req() req: Request
  ) {
    const { operatorId } = this.getOperatorInfo(req);
    return this.reasonService.replaceReasonsByOrderId(
      orderId,
      reasons,
      operatorId
    );
  }

  @Put("order/:orderId/reasons/:reasonId")
  @ApiOperation({ summary: "更新订单的某个转诊原因" })
  @ApiResponse({ status: 200, description: "更新成功" })
  @ApiResponse({ status: 404, description: "原因不存在" })
  async updateOrderReason(
    @Param("reasonId", ParseIntPipe) reasonId: number,
    @Body() updateDto: UpdateReferralReasonDto
  ) {
    return this.reasonService.updateReason(reasonId, updateDto);
  }

  @Delete("order/:orderId/reasons/:reasonId")
  @ApiOperation({ summary: "删除订单的某个转诊原因" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "原因不存在" })
  async removeOrderReason(@Param("reasonId", ParseIntPipe) reasonId: number) {
    return this.reasonService.removeReason(reasonId);
  }

  /**
   * 提交/重新提交转诊单
   */
  @Put(":id/submit")
  @ApiOperation({ summary: "提交/重新提交转诊单" })
  @ApiResponse({ status: 200, description: "提交成功" })
  @ApiResponse({ status: 400, description: "转诊单状态不允许提交" })
  @ApiResponse({ status: 404, description: "转诊单不存在" })
  async submitReferral(
    @Param("id", ParseIntPipe) id: number,
    @Req() req: Request
  ) {
    const operatorInfo = this.getOperatorInfo(req);
    return this.referralService.submitReferral(
      id,
      operatorInfo.operatorId,
      operatorInfo.operatorName,
      operatorInfo.ipAddress
    );
  }

  /**
   * 撤回转诊单
   */
  @Put(":id/revoke")
  @ApiOperation({ summary: "撤回转诊单" })
  @ApiResponse({ status: 200, description: "撤回成功" })
  @ApiResponse({ status: 400, description: "转诊单状态不允许撤回" })
  @ApiResponse({ status: 404, description: "转诊单不存在" })
  async revokeReferral(
    @Param("id", ParseIntPipe) id: number,
    @Body() revokeDto: RevokeReferralDto,
    @Req() req: Request
  ) {
    const operatorInfo = this.getOperatorInfo(req);
    return this.referralService.revokeReferral(
      id,
      revokeDto.revokeReason,
      operatorInfo.operatorId,
      operatorInfo.operatorName,
      operatorInfo.ipAddress
    );
  }

  /**
   * 软删除转诊单
   */
  @Delete(":id")
  @ApiOperation({ summary: "软删除转诊单" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 400, description: "转诊单已被删除" })
  @ApiResponse({ status: 404, description: "转诊单不存在" })
  async softDeleteReferral(
    @Param("id", ParseIntPipe) id: number,
    @Req() req: Request
  ) {
    const operatorInfo = this.getOperatorInfo(req);
    await this.referralService.softDeleteReferral(
      id,
      operatorInfo.operatorId,
      operatorInfo.operatorName,
      operatorInfo.ipAddress
    );
    return { message: "删除成功" };
  }
}
