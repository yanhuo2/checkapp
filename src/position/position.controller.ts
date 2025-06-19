import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { PositionService } from './position.service';
import { StaffPosition } from './entities/staff-position.entity';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';

@ApiTags('position')
@Controller('api/position')
export class PositionController {
  constructor(private readonly positionService: PositionService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new position' })
  @ApiBody({ type: CreatePositionDto })
  @ApiResponse({
    status: 201,
    description: 'Position created successfully',
    type: StaffPosition,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  create(@Body() createPositionDto: CreatePositionDto) {
    return this.positionService.create(createPositionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all positions' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of positions',
    type: [StaffPosition],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  findAll() {
    return this.positionService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a position by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the position to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single position',
    type: StaffPosition,
  })
  @ApiResponse({ status: 404, description: 'Position not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string) {
    const position = await this.positionService.findOne(+id);
    if (!position) {
      throw new NotFoundException(`Position with ID ${id} not found`);
    }
    return position;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a position by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the position to update',
    required: true,
    example: 1,
  })
  @ApiBody({ type: UpdatePositionDto })
  @ApiResponse({
    status: 200,
    description: 'Position updated successfully',
    type: StaffPosition,
  })
  @ApiResponse({ status: 404, description: 'Position not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() updatePositionDto: UpdatePositionDto,
  ) {
    const position = await this.positionService.update(+id, updatePositionDto);
    if (!position) {
      throw new NotFoundException(`Position with ID ${id} not found`);
    }
    return position;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a position by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the position to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Position deleted successfully',
    type: StaffPosition,
  })
  @ApiResponse({ status: 404, description: 'Position not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string) {
    const position = await this.positionService.remove(+id);
    if (!position) {
      throw new NotFoundException(`Position with ID ${id} not found`);
    }
    return position;
  }
}
