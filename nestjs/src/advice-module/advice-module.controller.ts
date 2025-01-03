import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { AdviceModuleService } from './advice-module.service';
import { AdviceModule } from './entities/advice-module.entity';
import { CreateAdviceModuleDto } from './dto/create-advice-module.dto';

@ApiTags('advice-module')
@Controller('api/advice-module')
export class AdviceModuleController {
  constructor(private readonly adviceModuleService: AdviceModuleService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new advice module' })
  @ApiBody({
    description: 'AdviceModule object to create',
    type: CreateAdviceModuleDto,
    examples: {
      'Example 1': {
        value: { moduleName: '模块1', moduleDescription: '描述1' },
      },
      'Example 2': {
        value: { moduleName: '模块2', moduleDescription: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Advice module created successfully', type: AdviceModule })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() adviceModuleDto: CreateAdviceModuleDto): Promise<AdviceModule> {
    try {
      return this.adviceModuleService.create(adviceModuleDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all advice modules' })
  @ApiResponse({ status: 200, description: 'Return an array of advice modules', type: [AdviceModule] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<AdviceModule[]> {
    try {
      return this.adviceModuleService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve an advice module by ID' })
  @ApiParam({ name: 'id', description: 'ID of the advice module to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single advice module', type: AdviceModule })
  @ApiResponse({ status: 404, description: 'Advice module not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<AdviceModule> {
    try {
      const adviceModule = await this.adviceModuleService.findOne(+id);
      if (!adviceModule) {
        throw new HttpException('Advice module not found', HttpStatus.NOT_FOUND);
      }
      return adviceModule;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an advice module by ID' })
  @ApiParam({ name: 'id', description: 'ID of the advice module to update', required: true, example: 1 })
  @ApiBody({
    description: 'AdviceModule object to update',
    type: AdviceModule,
    examples: {
      'Example 1': {
        value: { moduleName: '模块1', moduleDescription: '描述1' },
      },
      'Example 2': {
        value: { moduleName: '模块2', moduleDescription: '描述2' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Advice module updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() adviceModule: Partial<AdviceModule>): Promise<AdviceModule> {
    try {
      return this.adviceModuleService.update(+id, adviceModule);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an advice module by ID' })
  @ApiParam({ name: 'id', description: 'ID of the advice module to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Advice module deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.adviceModuleService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
