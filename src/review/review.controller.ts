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
import { ReviewService } from './review.service';
import { Review } from './entities/review.entity';

@ApiTags('review')
@Controller('api/review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new review' })
  @ApiBody({
    description: 'Review object to create',
    type: Review,
    examples: {
      'Example 1': {
        value: {
          userId: 1,
          content: '评论内容1',
          rating: 5,
          createdAt: new Date(),
        },
      },
      'Example 2': {
        value: {
          userId: 2,
          content: '评论内容2',
          rating: 4,
          createdAt: new Date(),
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Review created successfully',
    type: Review,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() review: Partial<Review>): Promise<Review> {
    try {
      return this.reviewService.create(review);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all reviews' })
  @ApiResponse({
    status: 200,
    description: 'Return an array of reviews',
    type: [Review],
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Review[]> {
    try {
      return this.reviewService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a review by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the review to retrieve',
    required: true,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Return a single review',
    type: Review,
  })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Review> {
    try {
      const review = await this.reviewService.findOne(+id);
      if (!review) {
        throw new HttpException('Review not found', HttpStatus.NOT_FOUND);
      }
      return review;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a review by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the review to update',
    required: true,
    example: 1,
  })
  @ApiBody({
    description: 'Review object to update',
    type: Review,
    examples: {
      'Example 1': {
        value: {
          userId: 1,
          content: '评论内容1',
          rating: 5,
          createdAt: new Date(),
        },
      },
      'Example 2': {
        value: {
          userId: 2,
          content: '评论内容2',
          rating: 4,
          createdAt: new Date(),
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Review updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(
    @Param('id') id: string,
    @Body() review: Partial<Review>,
  ): Promise<Review> {
    try {
      return this.reviewService.update(+id, review);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a review by ID' })
  @ApiParam({
    name: 'id',
    description: 'ID of the review to delete',
    required: true,
    example: 1,
  })
  @ApiResponse({ status: 200, description: 'Review deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.reviewService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
