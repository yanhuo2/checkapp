import { Controller, Get, Render, Req, Param } from '@nestjs/common';
import { Request } from 'express';

@Controller()
export class WebController {
  @Get('/Setup')
  @Render('Setup')
  setup(@Req() req: Request) {
    return { 
      title: 'Setup',
      session: req.session
    };
  }

  @Get('/OrderList')
  @Render('OrderList')
  orderList(@Req() req: Request) {
    return { 
      title: 'Order List',
      session: req.session
    };
  }

  @Get('/Users')
  @Render('Users')
  users(@Req() req: Request) {
    return { 
      title: 'Users',
      session: req.session
    };
  }

  @Get('/Users/:id')
  @Render('Users')
  userById(@Req() req: Request) {
    return { 
      title: 'User Details',
      session: req.session
    };
  }

  @Get('/Prompt')
  @Render('Prompt')
  prompt(@Req() req: Request) {
    return { 
      title: 'Prompt',
      session: req.session
    };
  }

  @Get('/AdviceList')
  @Render('AdviceList')
  adviceList(@Req() req: Request) {
    return { 
      title: 'Advice List',
      session: req.session
    };
  }

  @Get('/AdviceEdit/:OrderID')
  @Render('AdviceEdit')
  adviceEdit(@Req() req: Request, @Param('OrderID') OrderID: string) {
    return { 
      title: 'Advice Edit',
      session: req.session,
      OrderID: OrderID
    };
  }

  @Get('/Checkin')
  @Render('Checkin')
  checkin(@Req() req: Request) {
    return { 
      title: 'Checkin',
      session: req.session
    };
  }

  @Get('/')
  @Render('index')
  index(@Req() req: Request) {
    return { 
      title: 'Index',
      session: req.session
    };
  }

  @Get('/Record')
  @Render('Record')
  record(@Req() req: Request) {
    return { 
      title: 'Record',
      session: req.session
    };
  }

  @Get('/header')
  @Render('header')
  header(@Req() req: Request) {
    return { 
      title: 'Header',
      session: req.session
    };
  }

  @Get('/login')
  @Render('login')
  login(@Req() req: Request) {
    return { 
      title: 'Login',
      session: req.session
    };
  }
}
