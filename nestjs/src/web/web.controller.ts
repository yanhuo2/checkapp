import {
  Controller,
  Get,
  Render,
  Req,
  Param,
  Post,
  Body,
} from '@nestjs/common';
import { Request } from 'express';
import { WxBizDataCryptService } from '../WXBizDataCrypt/wx-biz-data-crypt.service';
import { WebService } from './web.service';

@Controller()
export class WebController {
  constructor(
    // private readonly wxBizDataCryptService: WxBizDataCryptService,
    private readonly webService: WebService,
  ) {}

  @Get('/Setup')
  @Render('Setup')
  setup(@Req() req: Request) {
    return {
      title: 'Setup',
      session: req.session,
    };
  }

  @Get('/OrderList')
  @Render('OrderList')
  orderList(@Req() req: Request) {
    return {
      title: 'Order List',
      session: req.session,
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

  @Get('/AdviceList')
  @Render('AdviceList')
  adviceList(@Req() req: Request) {
    return {
      title: 'Advice List',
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

  @Get('/wechat/motion')
  @Render('wechat/motion')
  wechatMotionGet(@Req() req: Request) {
    return {
      title: 'Wechat Motion',
      session: req.session,
    };
  }

  @Get('/bmi-calculator')
  @Render('bmi-calculator')
  bmiCalculator(@Req() req: Request) {
    return {
      title: 'BMI 计算器',
      session: req.session || {},  // 确保即使没有登录也可以访问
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
