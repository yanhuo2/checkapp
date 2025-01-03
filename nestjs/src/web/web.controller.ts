import { Controller, Get, Render, Req } from '@nestjs/common';
import { Request } from 'express';

@Controller()
export class WebController {
  @Get('/setup')
  @Render('setup')
  setup(@Req() req: Request) {
    return { 
      title: 'Setup',
      session: req.session
    };
  }

  @Get('/OrderList')
  @Render('OrderList')
  orderList() {
    return { title: 'Order List' };
  }

  @Get('/Users')
  @Render('Users')
  users() {
    return { title: 'Users' };
  }

  @Get('/Users/:id')
  @Render('Users')
  userById() {
    return { title: 'User Details' };
  }

  @Get('/Prompt')
  @Render('Prompt')
  prompt() {
    return { title: 'Prompt' };
  }

  @Get('/AdviceList')
  @Render('AdviceList')
  adviceList() {
    return { title: 'Advice List' };
  }

  @Get('/AdviceEdit/:OrderID')
  @Render('AdviceEdit')
  adviceEdit() {
    return { title: 'Advice Edit' };
  }

  @Get('/Checkin')
  @Render('Checkin')
  checkin() {
    return { title: 'Checkin' };
  }

  @Get('/')
  @Render('index')
  index() {
    return { title: 'Index' };
  }

  @Get('/Record')
  @Render('Record')
  record() {
    return { title: 'Record' };
  }

  @Get('/header')
  @Render('header')
  header() {
    return { title: 'Header' };
  }

  @Get('/login')
  @Render('login')
  login() {
    return { title: 'Login' };
  }
}
