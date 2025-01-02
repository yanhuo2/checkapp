import { Controller, Get, Post, Body, Put, Param, Delete, Res, Render } from '@nestjs/common';
import { UserService } from './user.service';
import { Response } from 'express';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async create(@Body() body: any, @Res() res: Response) {
    const { name, phone, password, username, groupId, campusId, departmentId, positionId } = body;
    try {
      const user = await this.userService.create(name, phone, password, username, groupId, campusId, departmentId, positionId, true);
      res.status(201).json(user);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  @Get()
  async findAll(@Res() res: Response) {
    try {
      const users = await this.userService.readAllWithDetails();
      res.json(users);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  @Get('/order-doctors')
  async getOrderDoctors(@Res() res: Response) {
    try {
      const enable = 1;
      const positionId = 2;
      const doctors = await this.userService.readAllWithFilters(enable, positionId);
      res.json(doctors);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    try {
      const user = await this.userService.read(+id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (user.positionId === 2) {
        res.render('AdviceList', { userID: user.id, req: res.req });
      } else {
        res.json(user);
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  @Get(':id/advice')
  async getUserAdvice(@Param('id') id: string, @Res() res: Response) {
    try {
      console.log("Call user_routers, UserID:", id);
      const userAdvicesWithDetails = await this.userService.getUserAdvice(+id);
      res.json(userAdvicesWithDetails);
    } catch (err) {
      console.error('Error fetching advice:', err);
      res.status(500).json({ error: err.message });
    }
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any, @Res() res: Response) {
    const { name, phone, password, groupId, campusId, departmentId, positionId } = body;
    try {
      const user = await this.userService.update(+id, name, phone, password, groupId, campusId, departmentId, positionId);
      res.json(user);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    try {
      await this.userService.delete(+id);
      res.json({ id: +id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  @Put(':id/enable')
  async enable(@Param('id') id: string, @Res() res: Response) {
    try {
      const user = await this.userService.update(+id, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 1);
      res.json(user);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  @Put(':id/disable')
  async disable(@Param('id') id: string, @Res() res: Response) {
    try {
      console.log(`Disabling user with ID: ${id}`);
      const user = await this.userService.update(+id, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 0);
      console.log(`User disabled successfully:`, user);
      res.json(user);
    } catch (err) {
      console.error(`Error disabling user with ID ${id}:`, err);
      res.status(500).json({ error: err.message });
    }
  }
}
