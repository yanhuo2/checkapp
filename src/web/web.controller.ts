import {
  Controller,
  Get,
  Render,
  Req,
  Res,
  Param,
  Post,
  Body,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { WxBizDataCryptService } from '../WXBizDataCrypt/wx-biz-data-crypt.service';
import { WebService } from './web.service';

@Controller()
export class WebController {
  constructor(
    // private readonly wxBizDataCryptService: WxBizDataCryptService,
    private readonly webService: WebService,
  ) {}

  @Get('/Setup')
  @Render('setup')
  setup(@Req() req: Request) {
    return {
      title: 'Setup',
      session: req.session,
    };
  }

  @Get('/CustomerList')
  @Render('CustomerList')
  customerList(@Req() req: Request) {
    return {
      title: '客户列表 - 健康管理系统',
      session: req.session,
      user: {
        id: req.session?.['userId'] || 'guest',
        name: req.session?.['userName'] || '李医生',
        role: req.session?.['userRole'] || '健康管理师'
      }
    };
  }

  @Get('/ExcelImport')
  @Render('ExcelImport')
  excelImport(@Req() req: Request) {
    return {
      title: '客户数据导入',
      session: req.session,
    };
  }

  @Get('/Users')
  @Render('Users')
  users(@Req() req: Request) {
    return {
      title: 'Users',
      session: req.session,
    };
  }

  @Get('/Users/:id')
  @Render('Users')
  userById(@Req() req: Request) {
    return {
      title: 'User Details',
      session: req.session,
    };
  }

  @Get('/Prompt')
  @Render('Prompt')
  prompt(@Req() req: Request) {
    return {
      title: 'Prompt',
      session: req.session,
    };
  }



  @Get('/AdviceEdit/:orderID')
  @Render('AdviceEdit')
  adviceEdit(@Req() req: Request, @Param('orderID') orderID: string) {
    return {
      title: 'Advice Edit',
      session: req.session,
      orderID: orderID,
    };
  }

  @Get('/Checkin/:Phone')
  @Render('Checkin')
  checkin(@Req() req: Request, @Param('OrderID') Phone: string) {
    return {
      title: 'Checkin',
      session: req.session,
      Phone: Phone,
    };
  }

  @Get('/')
  @Render('login')
  index(@Req() req: Request) {
    return {
      title: 'login',
      session: req.session,
    };
  }

  @Get('/followup-tasks')
  @Render('followup-tasks')
  followupTasks(@Req() req: Request) {
    // 检查用户是否已登录
    if (!req.session || !req.session['userId']) {
      return { redirect: '/login' };
    }

    return {
      title: '健康管理系统 - 随访任务',
      session: req.session,
      user: {
        id: req.session['userId'],
        name: req.session['userName'] || '李医生',
        role: req.session['userRole'] || '健康管理师'
      }
    };
  }

  @Get('/customer-health')
  customerHealth(@Req() req: Request, @Res() res: Response) {
    // 检查用户是否已登录
    if (!req.session || !req.session['userId']) {
      return res.redirect('/login');
    }

    // 渲染客户健康管理页面
    return res.render('customer-health', {
      title: '客户健康管理 - 健康管理系统',
      session: req.session,
      user: {
        id: req.session['userId'],
        name: req.session['userName'] || '李医生',
        role: req.session['userRole'] || '健康管理师'
      },
              customerId: (req.query.customerId as string) || '3981'
    });
  }

  @Get('/test')
  @Render('test')
  test(@Req() req: Request) {
    return {
      title: '系统测试页面',
      session: req.session,
      user: {
        name: req.session?.userName || '用户',
        role: req.session?.userRole || '健康管理师'
      }
    };
  }

  @Post('/AI_query')
  async AI_query(
    @Body('systemPrompt') systemPrompt: string,
    @Body('AdviceTypeID') AdviceTypeID: string,
    @Body('userPrompt') userPrompt: string,
  ) {
    try {
      if (!systemPrompt || !userPrompt || !AdviceTypeID) {
        return {
          error: true,
          message: '缺少必要参数',
          AdviceTypeID,
        };
      }

      // 设置超时处理
      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('AI查询请求超时')), 150000); // 150秒超时（2分半）
      });

      // 使用Promise.race来处理超时
      const result = await Promise.race([
        this.webService.AI_query(systemPrompt, userPrompt, AdviceTypeID),
        timeout,
      ]);

      return result;
    } catch (error) {
      console.error('AI查询处理错误:', error.message);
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
  @Post('/api/ai/generate-script')
  async generateFollowupScript(@Body() body: any) {
    try {
      const { customerId, customerName, customerPhone, purpose, context } = body;
      
      if (!customerId || !customerName) {
        return {
          success: false,
          message: '缺少必要参数'
        };
      }

      // 构建AI提示词
      const systemPrompt = `你是一位专业的健康管理师，专门负责为客户生成个性化的随访话术。请根据客户信息生成专业、友好、有效的随访话术。`;
      
      const userPrompt = `请为以下客户生成随访话术：
客户姓名：${customerName}
客户电话：${customerPhone || '未知'}
随访目的：${purpose || '健康管理随访'}
随访背景：${context || '定期健康随访'}

要求：
1. 话术要专业、友好、自然
2. 体现对客户的关心和重视
3. 语言要简洁明了，易于理解
4. 适合电话沟通使用
5. 包含适当的问候和结束语

请生成一段完整的随访话术：`;

      // 调用AI服务
      const result = await this.webService.AI_query(systemPrompt, userPrompt, 'followup-script');
      
      if (result.error) {
        return {
          success: false,
          message: result.message || 'AI服务暂时不可用'
        };
      }

      return {
        success: true,
        data: {
          script: result.Result,
          customerId: customerId,
          timestamp: new Date().toISOString()
        }
      };

    } catch (error) {
      console.error('生成随访话术失败:', error);
      return {
        success: false,
        message: '生成随访话术失败，请稍后重试'
      };
    }
  }

  @Get('/Record')
  @Render('Record')
  record(@Req() req: Request) {
    return {
      title: 'Record',
      session: req.session,
    };
  }

  @Get('/header')
  @Render('header')
  header(@Req() req: Request) {
    return {
      title: 'Header',
      session: req.session,
    };
  }

  @Get('/login')
  @Render('login')
  login(@Req() req: Request) {
    return {
      title: 'Login',
      session: req.session,
    };
  }

  @Get('/bmi-calculator')
  @Render('bmi-calculator')
  bmiCalculator() {
    return {
      title: 'BMI 计算器'
    };
  }

  @Get('/excel-import-v2')
  @Render('ExcelImportV2')
  excelImportV2(@Req() req: Request) {
    return {
      title: '客户数据导入 V2',
      session: req.session,
    };
  }

  @Get('/wechat/motion')
  @Render('wechat/motion')
  wechatMotionGet(@Req() req: Request) {
    return {
      title: 'Wechat Motion',
      session: req.session,
    };
  }

  @Post('/wechat/motion')
  async wechatMotionPost(
    @Body() body: { sessionKey: string; encryptedData: string; iv: string },
    res,
  ) {
    const { sessionKey, encryptedData, iv } = body;

    try {
      // const motionData = this.wxBizDataCryptService.decryptData(sessionKey, encryptedData, iv);

      // 返回解密后的数据
      res.status(200);
    } catch (err) {
      console.error('Error decrypting data:', err.message);
      res.status(500).json({ error: err.message });
    }
  }
}
