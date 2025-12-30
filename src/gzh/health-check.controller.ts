import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  Res,
  HttpStatus,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from "@nestjs/swagger";
import { Response } from "express";
import { HealthCheckService } from "./health-check.service";
import {
  GetReportsRequestDto,
  DownloadReportRequestDto,
  GetOrderDetailRequestDto,
  GetOrderListRequestDto,
  GetExamDetailRequestDto,
  DownloadExamRequestDto,
  GetExamHistoryRequestDto,
  TimePeriodType,
} from "./dto/health-check-request.dto";
import {
  ReportListResponseDto,
  OrderDetailDto,
  OrderListResponseDto,
  ExamDto,
  ExamHistoryResponseDto,
} from "./dto/health-check-api-response.dto";

@ApiTags("公众号体检报告接口")
@Controller("api/report/health-check")
export class HealthCheckController {
  constructor(private readonly healthCheckService: HealthCheckService) {
    console.log("HealthCheckController initialized");
  }

  @Post("test")
  async test(@Body() body: any): Promise<any> {
    console.log("=== Test endpoint called ===");
    console.log("Body:", JSON.stringify(body));
    console.log("=== Test endpoint executing ===");
    return {
      success: true,
      receivedBody: body,
      message: "如果你看到这个消息，说明接口没有被拦截",
      timestamp: new Date().toISOString(),
    };
  }

  @Post("report/list")
  @ApiOperation({ summary: "获取报告列表" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: ReportListResponseDto,
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      skipMissingProperties: true,
    })
  )
  async getReports(
    @Body() body: GetReportsRequestDto
  ): Promise<ReportListResponseDto> {
    return await this.healthCheckService.getReports(Number(body.orderId));
  }

  @Get("report/download")
  @ApiOperation({
    summary: "下载报告",
    description: "根据订单ID和报告名称下载报告文件",
  })
  @ApiQuery({ name: "orderId", description: "订单ID", type: Number })
  @ApiQuery({ name: "name", description: "报告名称", type: String })
  @ApiResponse({
    status: 200,
    description: "下载报告成功",
    content: {
      "application/pdf": {
        schema: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  async downloadReport(
    @Query("orderId", ParseIntPipe) orderId: number,
    @Query("name") name: string,
    @Res() res: Response
  ): Promise<void> {
    const { file, filename, contentType } =
      await this.healthCheckService.downloadReport(orderId, name);

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(filename)}"`
    );
    res.send(file);
  }

  @Get("order/get")
  @ApiOperation({
    summary: "获取订单详情",
    description: "根据订单ID获取订单的详细信息",
  })
  @ApiQuery({ name: "id", description: "订单ID", type: Number })
  @ApiResponse({
    status: 200,
    description: "获取订单详情成功",
    type: OrderDetailDto,
  })
  async getOrderDetail(
    @Query("id", ParseIntPipe) id: number
  ): Promise<OrderDetailDto> {
    return await this.healthCheckService.getOrderDetail(id);
  }

  @Post("order/list")
  @ApiOperation({ summary: "获取订单列表" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: OrderListResponseDto,
  })
  async getOrderList(
    @Body() query: GetOrderListRequestDto
  ): Promise<OrderListResponseDto> {
    try {
      console.log("=== Controller received query ===");
      console.log("Raw query:", JSON.stringify(query, null, 2));
      console.log("timePeriodType value:", query.timePeriodType);
      console.log("timePeriodType type:", typeof query.timePeriodType);
      return await this.healthCheckService.getOrderList(query);
    } catch (error) {
      console.error("Error in getOrderList:", error);
      throw error;
    }
  }

  @Get("exam/get")
  @ApiOperation({
    summary: "获取检查单详情",
    description: "根据检查单ID获取检查单的详细信息",
  })
  @ApiQuery({ name: "id", description: "检查单ID", type: Number })
  @ApiResponse({
    status: 200,
    description: "获取检查单详情成功",
    type: ExamDto,
  })
  async getExamDetail(@Query("id", ParseIntPipe) id: number): Promise<ExamDto> {
    return await this.healthCheckService.getExamDetail(id);
  }

  @Get("exam/download-report")
  @ApiOperation({ summary: "预览检查单报告" })
  @ApiQuery({ name: "id", description: "检查单ID", type: Number })
  @ApiQuery({
    name: "preview",
    description:
      "预览模式：'html'=返回PDF.js渲染页面，'true'/'1'=返回文件URL，不传=直接返回文件",
    required: false,
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: "成功",
  })
  async downloadExam(
    @Query("id", ParseIntPipe) id: number,
    @Query("preview") preview: string,
    @Res() res: Response
  ): Promise<void> {
    // 如果请求HTML预览模式，返回使用PDF.js渲染的HTML页面
    if (preview === "html") {
      const reportUrl = await this.healthCheckService.getExamReportUrl(id);
      const pdfUrl = reportUrl.url;
      const htmlContent = this.generatePdfViewerHtml(pdfUrl);
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.send(htmlContent);
      return;
    }

    // 如果请求��览模式，返回文件URL供微信JS-SDK使用
    if (preview === "true" || preview === "1") {
      const reportUrl = await this.healthCheckService.getExamReportUrl(id);
      console.log(reportUrl, "reportUrl");
      res.json(reportUrl.url);
      return;
    }

    // 否则直接返回文件内容
    const { file, filename, contentType } =
      await this.healthCheckService.downloadExam(id);

    // 设置响应头
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", file.length);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(filename)}"`
    );
    res.setHeader("Cache-Control", "no-cache");

    console.log("发送检查单报告:", {
      filename,
      contentType,
      fileSize: file.length,
    });

    res.send(file);
  }

  /**
   * 生成PDF.js查看器HTML页面
   * @param pdfUrl PDF文件的URL地址
   * @returns HTML页面内容
   */
  private generatePdfViewerHtml(pdfUrl: string): string {
    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>检查报告预览</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background-color: #f5f5f5;
      overflow-x: hidden;
    }
    #loading {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      z-index: 1000;
    }
    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #3498db;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
      margin: 0 auto 10px;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    #error {
      display: none;
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      text-align: center;
      max-width: 80%;
    }
    #error h3 {
      color: #e74c3c;
      margin-bottom: 10px;
    }
    #pdfContainer {
      display: none;
      width: 100%;
      min-height: 100vh;
      background-color: #525659;
      padding: 10px;
    }
    .pdf-page {
      margin: 0 auto 10px;
      display: block;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      background: white;
      max-width: 100%;
      height: auto;
    }
    #controls {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,0.8);
      padding: 10px 20px;
      border-radius: 25px;
      display: none;
      align-items: center;
      gap: 15px;
      z-index: 100;
    }
    #controls button {
      background: transparent;
      border: 1px solid white;
      color: white;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
    }
    #controls button:active {
      background: rgba(255,255,255,0.2);
    }
    #pageInfo {
      color: white;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div id="loading">
    <div class="spinner"></div>
    <p>正在加载报告...</p>
  </div>
  
  <div id="error">
    <h3>加载失败</h3>
    <p id="errorMessage"></p>
  </div>
  
  <div id="pdfContainer"></div>
  
  <div id="controls">
    <button id="prevPage">上一页</button>
    <span id="pageInfo"></span>
    <button id="nextPage">下一页</button>
  </div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <script>
    const pdfUrl = ${JSON.stringify(pdfUrl)};
    let pdfDoc = null;
    let currentPage = 1;
    
    // 配置PDF.js worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    
    // 显示错误信息
    function showError(message) {
      document.getElementById('loading').style.display = 'none';
      document.getElementById('error').style.display = 'block';
      document.getElementById('errorMessage').textContent = message;
    }
    
    // 渲染所有页面
    async function renderAllPages() {
      const container = document.getElementById('pdfContainer');
      const viewport = await pdfDoc.getPage(1).then(page => {
        const scale = Math.min(window.innerWidth / page.getViewport({ scale: 1 }).width * 0.95, 2);
        return page.getViewport({ scale });
      });
      
      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const canvas = document.createElement('canvas');
        canvas.className = 'pdf-page';
        const context = canvas.getContext('2d');
        
        const pageViewport = page.getViewport({ scale: viewport.scale });
        canvas.height = pageViewport.height;
        canvas.width = pageViewport.width;
        
        await page.render({
          canvasContext: context,
          viewport: pageViewport
        }).promise;
        
        container.appendChild(canvas);
      }
      
      document.getElementById('loading').style.display = 'none';
      container.style.display = 'block';
      
      if (pdfDoc.numPages > 1) {
        document.getElementById('controls').style.display = 'flex';
        updatePageInfo();
      }
    }
    
    // 更新页码信息
    function updatePageInfo() {
      document.getElementById('pageInfo').textContent = \`\${currentPage} / \${pdfDoc.numPages}\`;
    }
    
    // 滚动到指定页面
    function scrollToPage(pageNum) {
      const pages = document.querySelectorAll('.pdf-page');
      if (pages[pageNum - 1]) {
        pages[pageNum - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
        currentPage = pageNum;
        updatePageInfo();
      }
    }
    
    // 加载PDF
    async function loadPdf() {
      try {
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        pdfDoc = await loadingTask.promise;
        await renderAllPages();
      } catch (error) {
        console.error('PDF加载失败:', error);
        showError('PDF文件加载失败，请稍后重试');
      }
    }
    
    // 事件监听
    document.getElementById('prevPage').addEventListener('click', () => {
      if (currentPage > 1) {
        scrollToPage(currentPage - 1);
      }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
      if (currentPage < pdfDoc.numPages) {
        scrollToPage(currentPage + 1);
      }
    });
    
    // 监听滚动以更新当前页码
    let scrollTimeout;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const pages = document.querySelectorAll('.pdf-page');
        const scrollPosition = window.scrollY + window.innerHeight / 2;
        
        pages.forEach((page, index) => {
          const rect = page.getBoundingClientRect();
          const pageTop = window.scrollY + rect.top;
          const pageBottom = pageTop + rect.height;
          
          if (scrollPosition >= pageTop && scrollPosition <= pageBottom) {
            currentPage = index + 1;
            updatePageInfo();
          }
        });
      }, 100);
    });
    
    // 开始加载
    loadPdf();
  </script>
</body>
</html>
    `.trim();
  }

  @Post("exam/history")
  @ApiOperation({ summary: "查询检查历史记录" })
  @ApiResponse({
    status: 200,
    description: "成功",
    type: ExamHistoryResponseDto,
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
      skipMissingProperties: true,
    })
  )
  async getExamHistory(
    @Body() query: GetExamHistoryRequestDto
  ): Promise<ExamHistoryResponseDto> {
    return await this.healthCheckService.getExamHistory(query);
  }
}
