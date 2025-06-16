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
import { CheckinUnitService } from './checkin-unit.service';
import { CheckinUnit } from './entities/checkin-unit.entity';

@ApiTags('checkin-unit')
@Controller('api/checkin-unit')
export class CheckinUnitController {
  constructor(private readonly checkinUnitService: CheckinUnitService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new check-in unit' })
  @ApiBody({
    description: 'CheckinUnit object to create',
    type: CheckinUnit,
    examples: {
      'Example 1': {
        value: { unitName: '单位1', unitDescription: '描述1' },
      },
      'Example 2': {
        value: { unitName: '单位2', unitDescription: '描述2' },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Check-in unit created successfully',
    type: CheckinUnit,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(
    @Body() checkinUnit: Partial<CheckinUnit>,
  ): Promise<CheckinUnit> {
    try {
      return this.checkinUnitService.create(checkinUnit);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all check-in units' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of check-in units',
    type: [CheckinUnit],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<CheckinUnit[]> {
    try {
      return this.checkinUnitService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a check-in unit by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in unit to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single check-in unit',
    type: CheckinUnit,
  })
  @ApiResponse({ status: 404, description: 'Check-in unit not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<CheckinUnit> {
    try {
      const checkinUnit = await this.checkinUnitService.findOne(+id);
      if (!checkinUnit) {
        throw new HttpException(
          'Check-in unit not found',
          HttpStatus.NOT_FOUND,
        );
      }
      return checkinUnit;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a check-in unit by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in unit to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'CheckinUnit object to update',
    type: CheckinUnit,
    examples: {
      'Example 1': {
        value: { unitName: '单位1', unitDescription: '描述1' },
      },
      'Example 2': {
        value: { unitName: '单位2', unitDescription: '描述2' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in unit updated successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() checkinUnit: Partial<CheckinUnit>,
  ): Promise<CheckinUnit> {
    try {
      return this.checkinUnitService.update(+id, checkinUnit);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a check-in unit by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the check-in unit to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Check-in unit deleted successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.checkinUnitService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
