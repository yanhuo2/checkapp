import { Controller, Get, Render, Req, Param, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';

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
}
