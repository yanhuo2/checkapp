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
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { PromptService } from './prompt.service';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';

@ApiTags('prompt')
@Controller('api/prompts')
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new prompt' })
  @ApiBody({
    description: 'Prompt object to create',
    type: CreatePromptDto,
    examples: {
      'Example 1': {
        value: {
          userId: 1,
          adviceModuleId: 1,
          adviceTypeId: 1,
          prompt: '提示内容1',
        },
      },
      'Example 2': {
        value: {
          userId: 2,
          adviceModuleId: 2,
          adviceTypeId: 2,
          prompt: '提示内容2',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Prompt created successfully',
    type: Prompt,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() promptDto: CreatePromptDto): Promise<Prompt> {
    try {
      return this.promptService.create(promptDto);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all prompts' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of prompts',
    type: [Prompt],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Prompt[]> {
    try {
      return this.promptService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('user')
  @ApiOperation({ summary: 'Retrieve prompts by user ID and advice module ID' })
  @ApiQuery({
    name: 'userId',
    description: 'ID of the user',
    required: true,
    example: 1,
  })
  @ApiQuery({
    name: 'adviceModuleId',
    description: 'ID of the advice module',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return an array of prompts',
    type: [Prompt],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByUserAndAdviceModule(
    @Query('userId') userId: string,
    @Query('adviceModuleId') adviceModuleId: string,
  ): Promise<Prompt[]> {
    console.log(
      'Calling prompt.controller /user with userId:',
      userId,
      'adviceModuleId:',
      adviceModuleId,
    );
    try {
      const prompts = await this.promptService.findByUserAndAdviceModule(
        +userId,
        +adviceModuleId,
      );
      return prompts || [];
    } catch (error) {
      console.error('Error in findByUserAndAdviceModule:', error);
      throw new HttpException(
        error.message || 'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a prompt by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the prompt to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single prompt',
    type: Prompt,
  })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Prompt> {
    try {
      const prompt = await this.promptService.findOne(+id);
      if (!prompt) {
        throw new HttpException('Prompt not found', HttpStatus.NOT_FOUND);
      }
      return prompt;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put()
  @ApiOperation({ summary: 'Update multiple prompts' })
  @ApiBody({
    description: 'Array of prompt objects to update',
    type: [Prompt],
    examples: {
      'Example 1': {
        value: [
          {
            id: 1,
            userId: 1,
            adviceModuleId: 1,
            adviceTypeId: 1,
            prompt: '更新内容1',
          },
          {
            id: 2,
            userId: 1,
            adviceModuleId: 1,
            adviceTypeId: 2,
            prompt: '更新内容2',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Prompts updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async updateMany(
    @Body() prompts: Partial<Prompt>[],
  ): Promise<{ success: boolean }> {
    try {
      await this.promptService.updateMany(prompts);
      return { success: true };
    } catch (error) {
      console.error('Error in updateMany controller:', error);
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a prompt by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the prompt to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Prompt deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.promptService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('user/:userId/module/:moduleId/type/:typeId')
  @ApiOperation({ summary: 'Get prompt by user, module and type' })
  @ApiParam({ name: 'userId', description: 'User ID', required: true })
  @ApiParam({
    name: 'moduleId',
    description: 'Advice Module ID',
    required: true,
  })
  @ApiParam({ name: 'typeId', description: 'Advice Type ID', required: true })
  @ApiResponse({ status: 200, description: 'Return prompt' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findByUserModuleType(
    @Param('userId') userId: string,
    @Param('moduleId') moduleId: string,
    @Param('typeId') typeId: string,
  ) {
    try {
      // 先尝试获取用户特定的提示词
      let prompt = await this.promptService.findByUserModuleType(
        +userId,
        +moduleId,
        +typeId,
      );

      // 如果没有找到用户特定的提示词，尝试获取默认提示词（UserID=1）
      if (!prompt) {
        prompt = await this.promptService.findByUserModuleType(
          1,
          +moduleId,
          +typeId,
        );
      }

      if (!prompt) {
        throw new HttpException('Prompt not found', HttpStatus.NOT_FOUND);
      }

      return prompt;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
