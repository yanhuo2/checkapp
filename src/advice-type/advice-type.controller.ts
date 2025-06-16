import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AdviceTypeService } from './advice-type.service';
import { AdviceType } from './entities/advice-type.entity';
import { CreateAdviceTypeDto } from './dto/create-advice-type.dto';
import { UpdateAdviceTypeDto } from './dto/update-advice-type.dto';

@ApiTags('advice-type')
@Controller('api/advice-type')
export class AdviceTypeController {
  constructor(private readonly adviceTypeService: AdviceTypeService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new advice type' })
  @ApiBody({
    description: 'AdviceType object to create',
    type: CreateAdviceTypeDto,
    examples: {
      'Example 1': {
        value: { name: '运动建议' },
      },
      'Example 2': {
        value: { name: '饮食建议' },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Advice type created successfully',
    type: AdviceType,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() adviceType: CreateAdviceTypeDto) {
    return this.adviceTypeService.create(adviceType);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all advice types' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of advice types',
    type: [AdviceType],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<AdviceType[]> {
    try {
      return this.adviceTypeService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve an advice type by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the advice type to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single advice type',
    type: AdviceType,
  })
  @ApiResponse({ status: 404, description: 'Advice type not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: number): Promise<AdviceType> {
    try {
      const adviceType = await this.adviceTypeService.findOne(id);
      if (!adviceType) {
        throw new HttpException('Advice type not found', HttpStatus.NOT_FOUND);
      }
      return adviceType;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an advice type by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the advice type to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'AdviceType object to update',
    type: UpdateAdviceTypeDto,
    examples: {
      'Example 1': {
        value: { name: '运动建议' },
      },
      'Example 2': {
        value: { name: '饮食建议' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Advice type updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: number,
    @Body() adviceType: UpdateAdviceTypeDto,
  ): Promise<AdviceType> {
    try {
      return this.adviceTypeService.update(id, adviceType);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an advice type by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the advice type to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Advice type deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: number): Promise<void> {
    try {
      await this.adviceTypeService.remove(id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
