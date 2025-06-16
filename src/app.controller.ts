import {
  Controller,
  Get,
  Render,
  Req,
  Param,
  Post,
  Body,
  Res,
} from '@nestjs/common';
import { AppService } from './app.service';
import { Request, Response } from 'express';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Render('login')
  index(@Req() req: Request) {
    return {
      title: 'login',
    };
  }

  @Get('profile')
  profile(@Req() req: Request, @Res() res: Response) {
    // 检查用户是否已登录
    if (!req.session || !req.session['userId']) {
      return res.redirect('/');
    }

    return res.render('profile', {
      title: '个人信息',
      session: req.session,
    });
  }
}
