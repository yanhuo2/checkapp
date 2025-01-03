import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { AdviceService } from './advice.service';
import { Advice } from './entities/advice.entity';

@Controller('advice')
export class AdviceController {
  constructor(private readonly adviceService: AdviceService) {}

  @Post()
  create(@Body() advice: Partial<Advice>) {
    return this.adviceService.create(advice);
  }

  @Get()
  findAll() {
    return this.adviceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.adviceService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() advice: Partial<Advice>) {
    return this.adviceService.update(+id, advice);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.adviceService.remove(+id);
  }

  @Get('byOrderID/:orderID')
  getByOrderID(@Param('orderID') orderID: string) {
    return this.adviceService.getByOrderID(+orderID);
  }

  @Put('UpdatebyOrderID/:orderID')
  updateByOrderID(@Param('orderID') orderID: string, @Body() adviceUpdates: { adviceId: number, adviceText: string }[]) {
    return Promise.all(adviceUpdates.map(update => 
      this.adviceService.updateByOrderIDAndAdviceTypeID(orderID, update.adviceId, update.adviceText)
    ));
  }

  @Get('byAdviceUserID/:adviceUserID')
  getByAdviceUserID(@Param('adviceUserID') adviceUserID: string) {
    return this.adviceService.getByAdviceUserID(+adviceUserID);
  }

  @Put('updateByAdviceID/:adviceID')
  updateByAdviceID(@Param('adviceID') adviceID: string, @Body('adviceText') adviceText: string) {
    return this.adviceService.updateByAdviceID(+adviceID, adviceText);
  }
}
