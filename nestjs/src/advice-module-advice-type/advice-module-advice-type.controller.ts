import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AdviceModuleAdviceTypeService } from './advice-module-advice-type.service';
import { CreateAdviceModuleAdviceTypeDto } from './dto/create-advice-module-advice-type.dto';
import { UpdateAdviceModuleAdviceTypeDto } from './dto/update-advice-module-advice-type.dto';

@Controller('advice-module-advice-type')
export class AdviceModuleAdviceTypeController {
  constructor(
    private readonly adviceModuleAdviceTypeService: AdviceModuleAdviceTypeService,
  ) {}

  @Get()
  async findAll() {
    return this.adviceModuleAdviceTypeService.findAll();
  }

  @Get(':adviceModuleId')
  async findByAdviceModuleId(@Param('adviceModuleId') adviceModuleId: string) {
    return this.adviceModuleAdviceTypeService.findByAdviceModuleId(
      parseInt(adviceModuleId),
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDto: CreateAdviceModuleAdviceTypeDto) {
    return this.adviceModuleAdviceTypeService.create(
      createDto.adviceModuleId,
      createDto.adviceTypeId,
    );
  }

  @Get(':adviceModuleId/:adviceTypeId')
  async findOne(
    @Param('adviceModuleId') adviceModuleId: string,
    @Param('adviceTypeId') adviceTypeId: string,
  ) {
    return this.adviceModuleAdviceTypeService.findOne(
      parseInt(adviceModuleId),
      parseInt(adviceTypeId),
    );
  }

  @Put(':adviceModuleId/:adviceTypeId')
  async update(
    @Param('adviceModuleId') adviceModuleId: string,
    @Param('adviceTypeId') adviceTypeId: string,
    @Body() updateDto: UpdateAdviceModuleAdviceTypeDto,
  ) {
    return this.adviceModuleAdviceTypeService.update(
      parseInt(adviceModuleId),
      parseInt(adviceTypeId),
      updateDto.newAdviceTypeId,
    );
  }

  @Delete(':adviceModuleId/:adviceTypeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('adviceModuleId') adviceModuleId: string,
    @Param('adviceTypeId') adviceTypeId: string,
  ) {
    return this.adviceModuleAdviceTypeService.remove(
      parseInt(adviceModuleId),
      parseInt(adviceTypeId),
    );
  }
}
