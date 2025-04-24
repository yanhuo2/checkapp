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
import { CampusService } from './campus.service';
import { Campus } from './entities/campus.entity';
import { CreateCampusDto } from './dto/create-campus.dto';
import { UpdateCampusDto } from './dto/update-campus.dto';

@ApiTags('campus')
@Controller('api/campus')
export class CampusController {
  constructor(private readonly campusService: CampusService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new campus' })
  @ApiBody({ type: CreateCampusDto })
  @ApiResponse({
    status: 201,
    description: 'Campus created successfully',
    type: Campus,
  })
  @ApiResponse({ status: 404, description: 'Group not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  create(@Body() createCampusDto: CreateCampusDto) {
    return this.campusService.create(createCampusDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all campuses' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of campuses',
    type: [Campus],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  findAll() {
    return this.campusService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a campus by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the campus to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single campus',
    type: Campus,
  })
  @ApiResponse({ status: 404, description: 'Campus not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string) {
    const campus = await this.campusService.findOne(+id);
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${id} not found`);
    }
    return campus;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a campus by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the campus to update',
    required: true,
    example: 1,
  })
  @ApiBody({ type: UpdateCampusDto })
  @ApiResponse({
    status: 200,
    description: 'Campus updated successfully',
    type: Campus,
  })
  @ApiResponse({ status: 404, description: 'Campus or Group not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() updateCampusDto: UpdateCampusDto,
  ) {
    const campus = await this.campusService.update(+id, updateCampusDto);
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${id} not found`);
    }
    return campus;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a campus by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the campus to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Campus deleted successfully',
    type: Campus,
  })
  @ApiResponse({ status: 404, description: 'Campus not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string) {
    const campus = await this.campusService.remove(+id);
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${id} not found`);
    }
    return campus;
  }
}
