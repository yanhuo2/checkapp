import {
  Controller,
  Get,
  Query,
  Param,
  HttpException,
  HttpStatus,
  Logger,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from "@nestjs/swagger";
import { HealthRecordService } from "./health-record.service";
import { HealthRecordQueryDto } from "./dto/health-record-query.dto";
import { HealthRecordOrderQueryDto } from "./dto/health-record-order-query.dto";
import { HealthRecordResponseDto } from "./dto/health-record-response.dto";

@ApiTags("health-record")
@Controller("api/health-record")
export class HealthRecordController {
  private readonly logger = new Logger(HealthRecordController.name);

  constructor(private readonly healthRecordService: HealthRecordService) {}

  @Get()
  @ApiOperation({
    summary: "获取客户的健康档案",
    description: "可通过客户ID或者身份证号+姓名获取健康档案",
  })
  @ApiQuery({
    name: "customerId",
    description: "客户ID（主键）",
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: "customerNumber",
    description: "客户身份证号（当未提供客户ID时必填）",
    required: false,
  })
  @ApiQuery({
    name: "name",
    description: "客户姓名（当未提供客户ID时必填）",
    required: false,
  })
  @ApiQuery({
    name: "includeBasicInfo",
    description: "是否包含个人基本信息",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeMedicalHistory",
    description: "是否包含既往病史",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeMedication",
    description: "是否包含用药信息",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeLifestyle",
    description: "是否包含生活方式信息",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includePhysicalExam",
    description: "是否包含体检记录",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeExam",
    description: "是否包含检查项目",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeSurvey",
    description: "是否包含问卷信息",
    required: false,
    type: Boolean,
  })
  @ApiResponse({
    status: 200,
    description: "成功获取健康档案",
    type: HealthRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "客户不存在" })
  @ApiResponse({ status: 500, description: "服务器内部错误" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getHealthRecord(
    @Query() query: HealthRecordQueryDto
  ): Promise<HealthRecordResponseDto> {
    try {
      // 记录查询参数
      if (query.customerId) {
        this.logger.log(`获取客户健康档案，客户ID：${query.customerId}`);
      } else {
        this.logger.log(
          `获取客户健康档案，身份证号：${query.customerNumber}，姓名：${query.name}`
        );
      }

      // 处理查询参数
      const options = {
        includeBasicInfo:
          query.includeBasicInfo !== undefined
            ? Boolean(query.includeBasicInfo)
            : true,
        includeMedicalHistory:
          query.includeMedicalHistory !== undefined
            ? Boolean(query.includeMedicalHistory)
            : true,
        includeMedication:
          query.includeMedication !== undefined
            ? Boolean(query.includeMedication)
            : true,
        includeLifestyle:
          query.includeLifestyle !== undefined
            ? Boolean(query.includeLifestyle)
            : true,
        includePhysicalExam:
          query.includePhysicalExam !== undefined
            ? Boolean(query.includePhysicalExam)
            : true,
        includeExam:
          query.includeExam !== undefined ? Boolean(query.includeExam) : true,
        includeSurvey:
          query.includeSurvey !== undefined
            ? Boolean(query.includeSurvey)
            : true,
        includeSummaries:
          query.includeSummaries !== undefined
            ? Boolean(query.includeSummaries)
            : true,
      };

      // 根据提供的参数调用对应的服务方法
      const data = await this.healthRecordService.getHealthRecord(
        query.customerNumber,
        query.name,
        query.customerId,
        null,
        options
      );

      return {
        code: 200,
        message: "获取健康档案成功",
        data,
      };
    } catch (error) {
      this.logger.error(`获取健康档案失败: ${error.message}`, error.stack);

      if (error.status === HttpStatus.NOT_FOUND) {
        throw new HttpException(
          {
            code: 404,
            message: error.message,
            data: null,
          },
          HttpStatus.NOT_FOUND
        );
      }

      throw new HttpException(
        {
          code: 500,
          message: "获取健康档案失败：" + error.message,
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get("by-order")
  @ApiOperation({
    summary: "根据订单ID获取客户健康档案",
    description: "根据订单ID获取对应客户的健康档案信息",
  })
  @ApiQuery({ name: "orderId", description: "订单ID", required: true })
  @ApiQuery({
    name: "includeBasicInfo",
    description: "是否包含个人基本信息",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeMedicalHistory",
    description: "是否包含既往病史",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeMedication",
    description: "是否包含用药信息",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeLifestyle",
    description: "是否包含生活方式信息",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includePhysicalExam",
    description: "是否包含体检记录",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeExam",
    description: "是否包含检查项目",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeSurvey",
    description: "是否包含问卷信息",
    required: false,
    type: Boolean,
  })
  @ApiQuery({
    name: "includeSummaries",
    description: "是否包含阳性小结信息",
    required: false,
    type: Boolean,
  })
  @ApiResponse({
    status: 200,
    description: "成功获取健康档案",
    type: HealthRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "订单不存在或客户不存在" })
  @ApiResponse({ status: 500, description: "服务器内部错误" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getHealthRecordByOrder(
    @Query() query: HealthRecordOrderQueryDto
  ): Promise<HealthRecordResponseDto> {
    try {
      this.logger.log(`根据订单ID获取客户健康档案，订单ID：${query.orderId}`);

      // 处理查询参数
      const options = {
        includeBasicInfo:
          query.includeBasicInfo !== undefined
            ? Boolean(query.includeBasicInfo)
            : true,
        includeMedicalHistory:
          query.includeMedicalHistory !== undefined
            ? Boolean(query.includeMedicalHistory)
            : true,
        includeMedication:
          query.includeMedication !== undefined
            ? Boolean(query.includeMedication)
            : true,
        includeLifestyle:
          query.includeLifestyle !== undefined
            ? Boolean(query.includeLifestyle)
            : true,
        includePhysicalExam:
          query.includePhysicalExam !== undefined
            ? Boolean(query.includePhysicalExam)
            : true,
        includeExam:
          query.includeExam !== undefined ? Boolean(query.includeExam) : true,
        includeSurvey:
          query.includeSurvey !== undefined
            ? Boolean(query.includeSurvey)
            : true,
        includeSummaries:
          query.includeSummaries !== undefined
            ? Boolean(query.includeSummaries)
            : true,
      };

      const data = await this.healthRecordService.getHealthRecordByOrder(
        query.orderId,
        options
      );

      return {
        code: 200,
        message: "获取健康档案成功",
        data,
      };
    } catch (error) {
      this.logger.error(
        `根据订单ID获取健康档案失败: ${error.message}`,
        error.stack
      );

      if (error.status === HttpStatus.NOT_FOUND) {
        throw new HttpException(
          {
            code: 404,
            message: error.message,
            data: null,
          },
          HttpStatus.NOT_FOUND
        );
      }

      throw new HttpException(
        {
          code: 500,
          message: "获取健康档案失败：" + error.message,
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('basic-info/:customerId')
  @ApiOperation({
    summary: "获取客户基本信息",
    description: "获取客户的基本个人信息"
  })
  async getBasicInfo(@Param('customerId') customerId: string) {
    try {
      const customerIdNumber = parseInt(customerId, 10);
      if (isNaN(customerIdNumber)) {
        throw new HttpException(
          {
            code: 400,
            message: "无效的客户ID",
            data: null,
          },
          HttpStatus.BAD_REQUEST
        );
      }
      
      // 获取客户基本信息
      const basicInfo = await this.healthRecordService.getBasicInfo(customerIdNumber);
      
      return {
        code: 200,
        message: "获取客户基本信息成功",
        data: basicInfo
      };
    } catch (error) {
      this.logger.error(`获取客户基本信息失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        {
          code: 500,
          message: "获取客户基本信息失败：" + error.message,
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('exam-comparison/:customerId')
  @ApiOperation({
    summary: "获取客户体检记录对比数据",
    description: "获取客户的所有体检记录，用于对比分析页面"
  })
  async getExamComparisonData(@Param('customerId') customerId: string) {
    try {
      const customerIdNumber = parseInt(customerId, 10);
      if (isNaN(customerIdNumber)) {
        throw new HttpException(
          {
            code: 400,
            message: "无效的客户ID",
            data: null,
          },
          HttpStatus.BAD_REQUEST
        );
      }
      
      // 获取体检记录数据
      const physicalExams = await this.healthRecordService.getPhysicalExam(customerIdNumber);
      
      return {
        code: 200,
        message: "获取体检对比数据成功",
        data: {
          customerId: customerIdNumber,
          examRecords: physicalExams
        }
      };
    } catch (error) {
      this.logger.error(`获取体检对比数据失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        {
          code: 500,
          message: "获取体检对比数据失败：" + error.message,
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
