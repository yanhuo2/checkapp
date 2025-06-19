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
import { AdviceModuleAdviceTypeService } from './advice-module-advice-type.service';
import { AdviceModuleAdviceType } from './entities/advice-module-advice-type.entity';

@ApiTags('advice-module-advice-type')
@Controller('api/advice-module-advice-type')
export class AdviceModuleAdviceTypeController {
  constructor(
    private readonly adviceModuleAdviceTypeService: AdviceModuleAdviceTypeService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new advice module advice type' })
  @ApiBody({
    description: 'AdviceModuleAdviceType object to create',
    type: AdviceModuleAdviceType,
    examples: {
      'Example 1': {
        value: { adviceModuleId: 1, adviceTypeId: 1 },
      },
      'Example 2': {
        value: { adviceModuleId: 2, adviceTypeId: 2 },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Advice module advice type created successfully',
    type: AdviceModuleAdviceType,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(
    @Body() adviceModuleAdviceType: Partial<AdviceModuleAdviceType>,
  ): Promise<AdviceModuleAdviceType> {
    try {
      return this.adviceModuleAdviceTypeService.create(
        adviceModuleAdviceType.adviceModuleId,
        adviceModuleAdviceType.adviceTypeId,
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all advice module advice types' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of advice module advice types',
    type: [AdviceModuleAdviceType],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<AdviceModuleAdviceType[]> {
    try {
      return this.adviceModuleAdviceTypeService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve advice types by module ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the advice module',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return an array of advice type IDs',
    type: [Number],
  })
  @ApiResponse({ status: 404, description: 'Advice module not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByAdviceModuleId(@Param('id') id: string): Promise<number[]> {
    try {
      const adviceModuleId = parseInt(id, 10);
      return this.adviceModuleAdviceTypeService.findByAdviceModuleId(
        adviceModuleId,
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':moduleId/:typeId')
  @ApiOperation({ summary: 'Retrieve a specific advice module advice type' })
  @ApiParam({
    name: 'moduleId',
    description: 'ID of the advice module',
    required: true,
    example: 1,
  })
  @ApiParam({
    name: 'typeId',
    description: 'ID of the advice type',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return the advice module advice type',
    type: AdviceModuleAdviceType,
  })
  @ApiResponse({
    status: 404,
    description: 'Advice module advice type not found',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(
    @Param('moduleId') moduleId: string,
    @Param('typeId') typeId: string,
  ): Promise<AdviceModuleAdviceType> {
    try {
      const adviceModuleId = parseInt(moduleId, 10);
      const adviceTypeId = parseInt(typeId, 10);
      const result = await this.adviceModuleAdviceTypeService.findOne(
        adviceModuleId,
        adviceTypeId,
      );
      if (!result) {
        throw new HttpException(
          'Advice module advice type not found',
          HttpStatus.NOT_FOUND,
        );
      }
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an advice module advice type by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the advice module advice type to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'AdviceModuleAdviceType object to update',
    type: AdviceModuleAdviceType,
    examples: {
      'Example 1': {
        value: { adviceTypeId: 1 },
      },
      'Example 2': {
        value: { adviceTypeId: 2 },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Advice module advice type updated successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() adviceModuleAdviceType: Partial<AdviceModuleAdviceType>,
  ): Promise<AdviceModuleAdviceType> {
    try {
      const adviceModuleId = parseInt(id, 10);
      const adviceTypeId = adviceModuleAdviceType.adviceTypeId as number; // Ensure adviceTypeId is treated as a number
      const newAdviceTypeId = adviceModuleAdviceType.adviceTypeId as number; // Ensure newAdviceTypeId is treated as a number
      return this.adviceModuleAdviceTypeService.update(
        adviceModuleId,
        adviceTypeId,
        newAdviceTypeId,
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':moduleId/:typeId')
  @ApiOperation({
    summary: 'Delete an advice module advice type by module ID and type ID',
  })
  @ApiParam({
    name: 'moduleId',
    description: 'ID of the advice module',
    required: true,
    example: 1,
  })
  @ApiParam({
    name: 'typeId',
    description: 'ID of the advice type',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Advice module advice type deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Advice module advice type not found',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(
    @Param('moduleId') moduleId: string,
    @Param('typeId') typeId: string,
  ): Promise<void> {
    try {
      const adviceModuleId = parseInt(moduleId, 10);
      const adviceTypeId = parseInt(typeId, 10);
      await this.adviceModuleAdviceTypeService.remove(
        adviceModuleId,
        adviceTypeId,
      );
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
