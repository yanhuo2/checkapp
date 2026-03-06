import {
  Controller,
  Get,
  Render,
  Req,
  Res,
  Param,
  Post,
  Body,
} from "@nestjs/common";
import { Request, Response } from "express";
import { WxBizDataCryptService } from "../WXBizDataCrypt/wx-biz-data-crypt.service";
import { WebService } from "./web.service";
import { SystemConfigService } from "../system-config/system-config.service";

@Controller()
export class WebController {
  @Get("/change-password")
  @Render("change-password")
  changePassword(@Req() req: Request) {
    return {
      title: "修改密码",
      session: req.session,
    };
  }

  constructor(
    // private readonly wxBizDataCryptService: WxBizDataCryptService,
    private readonly webService: WebService,
    private readonly systemConfigService: SystemConfigService
  ) { }

  @Get("/Setup")
  @Render("setup")
  setup(@Req() req: Request) {
    return {
      title: "Setup",
      session: req.session,
    };
  }

  @Get("/CustomerList")
  customerList(@Req() req: Request, @Res() res: Response) {
    console.log(
      "[WebController] 访问客户列表页面，会话状态:",
      req.session && req.session["userId"] ? "已登录" : "未登录"
    );

    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      console.log("[WebController] 用户未登录，返回401状态码");

      // 检查是否是XHR请求
      const isXHR =
        req.xhr ||
        (req.headers.accept && req.headers.accept.indexOf("json") > -1);

      if (isXHR) {
        // 对于XHR请求，返回401状态码，前端会处理弹出登录模态框
        return res
          .status(401)
          .json({ message: "Unauthorized", showLoginModal: true });
      } else {
        // 对于普通页面请求，返回带有空session的渲染页面
        // 前端脚本会检测到未登录状态并弹出登录模态框
        return res.render("CustomerList", {
          title: "客户列表 - 健康管理系统",
          session: { userId: null },
          user: {
            id: null,
            name: "",
            role: "",
          },
          needLogin: true, // 标记需要登录
        });
      }
    }

    // 用户已登录，渲染页面
    return res.render("CustomerList", {
      title: "客户列表 - 健康管理系统",
      session: req.session,
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "李医生",
        role: req.session["userRole"] || "健管师",
      },
    });
  }

  @Get("/ExcelImport")
  @Render("ExcelImport")
  excelImport(@Req() req: Request) {
    return {
      title: "客户数据导入",
      session: req.session,
    };
  }

  @Get("/Users")
  @Render("Users")
  users(@Req() req: Request) {
    return {
      title: "Users",
      session: req.session,
    };
  }

  @Get("/Users/:id")
  @Render("Users")
  userById(@Req() req: Request) {
    return {
      title: "User Details",
      session: req.session,
    };
  }

  @Get("/Prompt")
  @Render("Prompt")
  prompt(@Req() req: Request) {
    return {
      title: "Prompt",
      session: req.session,
    };
  }

  @Get("/AdviceEdit/:orderID")
  @Render("AdviceEdit")
  adviceEdit(@Req() req: Request, @Param("orderID") orderID: string) {
    return {
      title: "Advice Edit",
      session: req.session,
      orderID: orderID,
    };
  }

  @Get("/Checkin/:Phone")
  @Render("Checkin")
  checkin(@Req() req: Request, @Param("OrderID") Phone: string) {
    return {
      title: "Checkin",
      session: req.session,
      Phone: Phone,
    };
  }

  @Get("/")
  @Render("login")
  index(@Req() req: Request) {
    return {
      title: "login",
      session: req.session,
    };
  }

  @Get("/followup-tasks")
  followupTasks(@Req() req: Request, @Res() res: Response) {
    console.log(
      "[WebController] 访问随访任务页面，会话状态:",
      req.session && req.session["userId"] ? "已登录" : "未登录"
    );

    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      console.log("[WebController] 用户未登录，返回401状态码");

      // 检查是否是XHR请求
      const isXHR =
        req.xhr ||
        (req.headers.accept && req.headers.accept.indexOf("json") > -1);

      if (isXHR) {
        // 对于XHR请求，返回401状态码，前端会处理弹出登录模态框
        return res
          .status(401)
          .json({ message: "Unauthorized", showLoginModal: true });
      } else {
        // 对于普通页面请求，返回带有空session的渲染页面
        // 前端脚本会检测到未登录状态并弹出登录模态框
        return res.render("followup-tasks", {
          title: "健康管理系统 - 随访任务",
          session: { userId: null },
          user: {
            id: null,
            name: "",
            role: "",
          },
          needLogin: true, // 标记需要登录
        });
      }
    }

    // 用户已登录，渲染页面
    return res.render("followup-tasks", {
      title: "健康管理系统 - 随访任务",
      session: req.session,
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "李医生",
        role: req.session["userRole"] || "健管师",
      },
    });
  }

  @Get("/batch-upload-page")
  getBatchUploadPage(@Req() req: Request, @Res() res: Response) {
    return res.render("batch-pdf-upload", {
      title: "批量PDF上传",
    });
  }

  @Get("/customer-health")
  customerHealth(@Req() req: Request, @Res() res: Response) {
    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      return res.redirect("/login");
    }

    // 渲染客户健康管理页面
    return res.render("customer-health", {
      title: "客户健康管理 - 健康管理系统",
      session: req.session,
      path: "/CustomerList",
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "李医生",
        role: req.session["userRole"] || "健管师",
      },
      customerId: (req.query.customerId as string) || "3981",
    });
  }

  @Get("/exam-comparison")
  examComparison(@Req() req: Request, @Res() res: Response) {
    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      return res.redirect("/login");
    }

    // 渲染体检记录对比页面
    return res.render("exam-comparison", {
      title: "体检记录对比 - 健康管理系统",
      session: req.session,
      path: "/exam-comparison",
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "李医生",
        role: req.session["userRole"] || "健管师",
      },
      customerId: (req.query.customerId as string) || "1",
    });
  }

  @Get("/referral-print")
  @Render("referral-print")
  referralPrint(@Req() req: Request) {
    // 获取转诊单ID和相关参数
    const referralId = (req.query.id as string) || "REF" + Date.now();
    const customerId = req.query.customerId as string;

    return {
      title: "转诊单 - 黄冈中医院",
      session: req.session,
      referralId: referralId,
      customerId: customerId,
    };
  }

  @Post("/AI_query")
  async AI_query(
    @Body("systemPrompt") systemPrompt: string,
    @Body("AdviceTypeID") AdviceTypeID: string,
    @Body("userPrompt") userPrompt: string
  ) {
    try {
      if (!systemPrompt || !userPrompt || !AdviceTypeID) {
        return {
          error: true,
          message: "缺少必要参数",
          AdviceTypeID,
        };
      }

      // 设置超时处理
      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("AI查询请求超时")), 150000); // 150秒超时（2分半）
      });

      // 使用Promise.race来处理超时
      const result = await Promise.race([
        this.webService.AI_query(systemPrompt, userPrompt, AdviceTypeID),
        timeout,
      ]);

      return result;
    } catch (error) {
      console.error("AI查询处理错误:", error.message);
      return {
        error: true,
        message: `AI服务暂时不可用: ${error.message}`,
        AdviceTypeID,
      };
    }
  }

  /**
   * AI生成随访话术
   */
  @Post("/api/ai/generate-script")
  async generateFollowupScript(@Body() body: any) {
    try {
      const { customerId, customerName, customerPhone, purpose, context } =
        body;

      if (!customerId || !customerName) {
        return {
          success: false,
          message: "缺少必要参数",
        };
      }

      // 构建AI提示词
      const systemPrompt = `你是一位专业的健管师，专门负责为客户生成个性化的随访话术。请根据客户信息生成专业、友好、有效的随访话术。`;

      const userPrompt = `请为以下客户生成随访话术：
客户姓名：${customerName}
客户电话：${customerPhone || "未知"}
随访目的：${purpose || "健康管理随访"}
随访背景：${context || "定期健康随访"}

要求：
1. 话术要专业、友好、自然
2. 体现对客户的关心和重视
3. 语言要简洁明了，易于理解
4. 适合电话沟通使用
5. 包含适当的问候和结束语

请生成一段完整的随访话术：`;

      // 调用AI服务
      const result = await this.webService.AI_query(
        systemPrompt,
        userPrompt,
        "followup-script"
      );

      if (result.error) {
        return {
          success: false,
          message: result.message || "AI服务暂时不可用",
        };
      }

      return {
        success: true,
        data: {
          script: result.Result,
          customerId: customerId,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error("生成随访话术失败:", error);
      return {
        success: false,
        message: "生成随访话术失败，请稍后重试",
      };
    }
  }

  /**
   * AI生成健康管理方案
   */
  @Post("/api/ai/generate-health-plan")
  async generateHealthPlan(@Body() body: any) {
    try {
      const { model, systemPrompt, userPrompt, planId } = body;

      if (!model || !systemPrompt || !userPrompt || !planId) {
        return {
          success: false,
          message: "缺少必要参数",
        };
      }

      // 验证模型是否可用
      const availableModels = ["qwen-plus", "qwen-turbo", "deepseek-r1"];
      if (!availableModels.includes(model)) {
        return {
          success: false,
          message: "选择的AI模型不可用",
        };
      }

      // 调用AI服务
      const result = await this.webService.AI_query(
        systemPrompt,
        userPrompt,
        "health-plan",
        model
      );

      if (result.error) {
        return {
          success: false,
          message: result.message || "AI服务暂时不可用",
        };
      }

      return {
        success: true,
        data: {
          content: result.Result,
          model: model,
          planId: planId,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error("生成健康管理方案失败:", error);
      return {
        success: false,
        message: "生成健康管理方案失败，请稍后重试",
      };
    }
  }

  @Get("/Record")
  @Render("Record")
  record(@Req() req: Request) {
    return {
      title: "Record",
      session: req.session,
    };
  }

  @Get("/header")
  @Render("header")
  header(@Req() req: Request) {
    return {
      title: "Header",
      session: req.session,
    };
  }

  @Get("/login")
  @Render("login")
  login(@Req() req: Request) {
    return {
      title: "Login",
      session: req.session,
    };
  }

  @Get("/bmi-calculator")
  @Render("bmi-calculator")
  bmiCalculator() {
    return {
      title: "BMI 计算器",
    };
  }

  @Get("/excel-import-v2")
  @Render("ExcelImportV2")
  excelImportV2(@Req() req: Request) {
    return {
      title: "客户数据导入 V2",
      session: req.session,
    };
  }

  @Get("/followup-task-dict-settings")
  @Render("followup-task-dict-settings")
  followupTaskDictSettings(@Req() req: Request) {
    console.log(
      "[WebController] 访问随访任务类别设置页面，会话状态:",
      req.session && req.session["userId"] ? "已登录" : "未登录"
    );

    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      console.log("[WebController] 用户未登录，返回需要登录标记");

      // 返回带有needLogin标记的页面，前端脚本会检测到并弹出登录模态框
      return {
        title: "随访任务类别设置 - 健康管理系统",
        user: null,
        session: { userId: null },
        needLogin: true, // 标记需要登录
      };
    }

    // 从会话中获取用户信息
    const userId = req.session["userId"];
    const userName = req.session["userName"];
    const userRole = req.session["userRole"];
    const positionId = req.session["positionId"];

    console.log("[WebController] 随访任务类别设置页面 - 用户信息:", {
      userId,
      userName,
      userRole,
      positionId,
    });

    return {
      title: "随访任务类别设置 - 健康管理系统",
      user: {
        name: userName || "用户",
        role: userRole || "系统管理员",
        positionId: positionId || 1,
      },
      session: req.session,
    };
  }

  @Get("/tccc-seat-pool-management")
  tcccSeatPoolManagement(@Req() req: Request, @Res() res: Response) {
    console.log(
      "[WebController] 访问TCCC座席池管理页面，会话状态:",
      req.session && req.session["userId"] ? "已登录" : "未登录"
    );

    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      console.log("[WebController] 用户未登录，返回需要登录标记");

      return res.render("tccc-seat-pool-management", {
        title: "TCCC座席池管理 - 健康管理系统",
        user: null,
        session: { userId: null },
        needLogin: true, // 标记需要登录
      });
    }

    return res.render("tccc-seat-pool-management", {
      title: "TCCC座席池管理 - 健康管理系统",
      session: req.session,
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "管理员",
        role: req.session["userRole"] || "系统管理员",
      },
    });
  }

  @Get("/tccc-workspace")
  tcccWorkspace(@Req() req: Request, @Res() res: Response) {
    console.log(
      "[WebController] 访问TCCC自由呼叫工作台，会话状态:",
      req.session && req.session["userId"] ? "已登录" : "未登录"
    );

    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      console.log("[WebController] 用户未登录，返回401状态码");

      // 检查是否是XHR请求
      const isXHR =
        req.xhr ||
        (req.headers.accept && req.headers.accept.indexOf("json") > -1);

      if (isXHR) {
        // 对于XHR请求，返回401状态码，前端会处理弹出登录模态框
        return res
          .status(401)
          .json({ message: "Unauthorized", showLoginModal: true });
      } else {
        // 对于普通页面请求，返回带有空session的渲染页面
        // 前端脚本会检测到未登录状态并弹出登录模态框
        return res.render("tccc-workspace", {
          title: "自由呼叫工作台 - 健康管理系统",
          session: { userId: null },
          user: {
            id: null,
            name: "",
            role: "",
          },
          needLogin: true, // 标记需要登录
        });
      }
    }

    // 用户已登录，渲染页面
    return res.render("tccc-workspace", {
      title: "自由呼叫工作台 - 健康管理系统",
      session: req.session,
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "座席",
        role: req.session["userRole"] || "健管师",
      },
    });
  }

  @Get("/auto-callout-tasks")
  autoCalloutTasks(@Req() req: Request, @Res() res: Response) {
    console.log(
      "[WebController] 访问自动外呼任务管理，会话状态:",
      req.session && req.session["userId"] ? "已登录" : "未登录"
    );

    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      console.log("[WebController] 用户未登录，返回401状态码");

      // 检查是否是XHR请求
      const isXHR =
        req.xhr ||
        (req.headers.accept && req.headers.accept.indexOf("json") > -1);

      if (isXHR) {
        // 对于XHR请求，返回401状态码，前端会处理弹出登录模态框
        return res
          .status(401)
          .json({ message: "Unauthorized", showLoginModal: true });
      } else {
        // 对于普通页面请求，返回带有空session的渲染页面
        // 前端脚本会检测到未登录状态并弹出登录模态框
        return res.render("auto-callout-tasks", {
          title: "自动外呼任务管理 - 健康管理系统",
          path: "/auto-callout-tasks",
          session: { userId: null },
          user: {
            id: null,
            name: "",
            role: "",
          },
          needLogin: true, // 标记需要登录
        });
      }
    }

    // 用户已登录，渲染页面
    return res.render("auto-callout-tasks", {
      title: "自动外呼任务管理 - 健康管理系统",
      path: "/auto-callout-tasks",
      session: req.session,
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "用户",
        role: req.session["userRole"] || "健管师",
      },
    });
  }

  @Get("/customer-script-generator")
  @Render("customer-script-generator")
  customerScriptGenerator(@Req() req: Request) {
    return {
      title: "话术提示词模板管理",
      session: req.session,
      user: {
        id: req.session?.["userId"] || null,
        name: req.session?.["userName"] || "用户",
        role: req.session?.["userRole"] || "健管师",
      },
      currentPage: "admin",
      systemConfig: {},
    };
  }

  @Get("/wechat/motion")
  @Render("wechat/motion")
  wechatMotionGet(@Req() req: Request) {
    return {
      title: "Wechat Motion",
      session: req.session,
    };
  }

  @Post("/wechat/motion")
  async wechatMotionPost(
    @Body() body: { sessionKey: string; encryptedData: string; iv: string },
    res
  ) {
    const { sessionKey, encryptedData, iv } = body;

    try {
      // const motionData = this.wxBizDataCryptService.decryptData(sessionKey, encryptedData, iv);

      // 返回解密后的数据
      res.status(200);
    } catch (err) {
      console.error("Error decrypting data:", err.message);
      res.status(500).json({ error: err.message });
    }
  }

  /**
   * AB类异常检出率报表页面
   */
  @Get("/statistics/abnormal-detection-report")
  @Render("statistics/abnormal-detection-report")
  abnormalDetectionReport(@Req() req: Request, @Res() res: Response) {
    // 检查用户是否已登录
    if (!req.session || !req.session["userId"]) {
      return res.redirect("/login");
    }

    return {
      title: "AB类异常检出率报表 - 健康管理系统",
      session: req.session,
      currentPage: "statistics",
      user: {
        id: req.session["userId"],
        name: req.session["userName"] || "用户",
        role: req.session["userRole"] || "健管师",
      },
    };
  }

  /**
   * PDF上传页面登录接口
   */
  @Post("/api/pdf-login")
  async pdfLogin(@Body() body: { username: string; password: string }) {
    try {
      const { username, password } = body;

      // 验证参数
      if (!username || !password) {
        return {
          success: false,
          message: "用户名和密码不能为空",
        };
      }

      // 从系统配置中获取 PDF 用户数据
      const configValue =
        await this.systemConfigService.getConfigValue("system.pdf_user");
      console.log(configValue, 'configValue')
      if (!configValue) {
        return {
          success: false,
          message: "系统配置未找到",
        };
      }

      // 解析配置中的用户列表
      const userList = configValue.user || [];

      // 查找匹配的用户
      const matchedUser = userList.find(
        (user: { username: string; password: string }) =>
          user.username === username && user.password === password
      );

      if (matchedUser) {
        return {
          success: true,
          message: "登录成功",
          data: {
            username: matchedUser.username,
          },
        };
      } else {
        return {
          success: false,
          message: "用户名或密码错误",
        };
      }
    } catch (error) {
      console.error("PDF登录失败:", error);
      return {
        success: false,
        message: "登录失败,请稍后重试",
      };
    }
  }
}
