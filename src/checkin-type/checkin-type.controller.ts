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
import { CheckinTypeService } from './checkin-type.service';
import { CheckinType } from './entities/checkin-type.entity';

@ApiTags('checkin-type')
@Controller('api/checkin-type')
export class CheckinTypeController {
  constructor(private readonly checkinTypeService: CheckinTypeService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new check-in type' })
  @ApiBody({
    description: 'CheckinType object to create',
    type: CheckinType,
    examples: {
      'Example 1': {
        value: { typeName: '类型1', typeDescription: '描述1' },
      },
      'Example 2': {
        value: { typeName: '类型2', typeDescription: '描述2' },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Check-in type created successfully',
    type: CheckinType,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(
    @Body() checkinType: Partial<CheckinType>,
  ): Promise<CheckinType> {
    try {
      return this.checkinTypeService.create(checkinType);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all check-in types' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of check-in types',
    type: [CheckinType],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<CheckinType[]> {
    try {
      return this.checkinTypeService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a check-in type by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in type to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single check-in type',
    type: CheckinType,
  })
  @ApiResponse({ status: 404, description: 'Check-in type not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<CheckinType> {
    try {
      const checkinType = await this.checkinTypeService.findOne(+id);
      if (!checkinType) {
        throw new HttpException(
          'Check-in type not found',
          HttpStatus.NOT_FOUND,
        );
      }
      return checkinType;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a check-in type by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in type to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'CheckinType object to update',
    type: CheckinType,
    examples: {
      'Example 1': {
        value: { typeName: '类型1', typeDescription: '描述1' },
      },
      'Example 2': {
        value: { typeName: '类型2', typeDescription: '描述2' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in type updated successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() checkinType: Partial<CheckinType>,
  ): Promise<CheckinType> {
    try {
      return this.checkinTypeService.update(+id, checkinType);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a check-in type by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in type to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in type deleted successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.checkinTypeService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
