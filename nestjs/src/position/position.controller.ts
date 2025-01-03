import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { PositionService } from './position.service';
import { Position } from './entities/position.entity';

@ApiTags('position')
@Controller('api/position')
export class PositionController {
  constructor(private readonly positionService: PositionService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new position' })
  @ApiBody({
    description: 'Position object to create',
    type: Position,
    examples: {
      'Example 1': {
        value: { name: '职位1', description: '描述1' },
      },
      'Example 2': {
        value: { name: '职位2', description: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Position created successfully', type: Position })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() position: Partial<Position>): Promise<Position> {
    try {
      return this.positionService.create(position);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all positions' })
  @ApiResponse({ status: 200, description: 'Return an array of positions', type: [Position] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Position[]> {
    try {
      return this.positionService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a position by ID' })
  @ApiParam({ name: 'id', description: 'ID of the position to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single position', type: Position })
  @ApiResponse({ status: 404, description: 'Position not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Position> {
    try {
      const position = await this.positionService.findOne(+id);
      if (!position) {
        throw new HttpException('Position not found', HttpStatus.NOT_FOUND);
      }
      return position;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a position by ID' })
  @ApiParam({ name: 'id', description: 'ID of the position to update', required: true, example: 1 })
  @ApiBody({
    description: 'Position object to update',
    type: Position,
    examples: {
      'Example 1': {
        value: { name: '职位1', description: '描述1' },
      },
      'Example 2': {
        value: { name: '职位2', description: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Position updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() position: Partial<Position>): Promise<Position> {
    try {
      return this.positionService.update(+id, position);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a position by ID' })
  @ApiParam({ name: 'id', description: 'ID of the position to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Position deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.positionService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
