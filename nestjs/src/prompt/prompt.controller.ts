import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { PromptService } from './prompt.service';
import { Prompt } from './entities/prompt.entity';
import { CreatePromptDto } from './dto/create-prompt.dto';

@ApiTags('prompt')
@Controller('api/prompt')
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new prompt' })
  @ApiBody({
    description: 'Prompt object to create',
    type: CreatePromptDto,
    examples: {
      'Example 1': {
        value: { userId: 1, adviceModuleId: 1, adviceTypeId: 1, prompt: '提示内容1' },
      },
      'Example 2': {
        value: { userId: 2, adviceModuleId: 2, adviceTypeId: 2, prompt: '提示内容2' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Prompt created successfully', type: Prompt })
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
  @ApiResponse({ status: 200, description: 'Return an array of prompts', type: [Prompt] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Prompt[]> {
    try {
      return this.promptService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a prompt by ID' })
  @ApiParam({ name: 'id', description: 'ID of the prompt to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single prompt', type: Prompt })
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

  @Put(':id')
  @ApiOperation({ summary: 'Update a prompt by ID' })
  @ApiParam({ name: 'id', description: 'ID of the prompt to update', required: true, example: 1 })
  @ApiBody({
    description: 'Prompt object to update',
    type: Prompt,
    examples: {
      'Example 1': {
        value: { content: '提示内容1', createdAt: new Date() },
      },
      'Example 2': {
        value: { content: '提示内容2', createdAt: new Date() },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Prompt updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() prompt: Partial<Prompt>): Promise<Prompt> {
    try {
      return this.promptService.update(+id, prompt);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a prompt by ID' })
  @ApiParam({ name: 'id', description: 'ID of the prompt to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Prompt deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.promptService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
