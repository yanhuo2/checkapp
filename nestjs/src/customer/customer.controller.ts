import { Controller, Get, Post, Body, Param, Put, Delete, HttpException, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { Customer } from './entities/customer.entity';

@ApiTags('customer')
@Controller('api/customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiBody({
    description: 'Customer object to create',
    type: Customer,
    examples: {
      'Example 1': {
        value: { name: '客户1', email: 'customer1@example.com', phone: '1234567890' },
      },
      'Example 2': {
        value: { name: '客户2', email: 'customer2@example.com', phone: '0987654321' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Customer created successfully', type: Customer })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async create(@Body() customer: Partial<Customer>): Promise<Customer> {
    try {
      return this.customerService.create(customer);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all customers' })
  @ApiResponse({ status: 200, description: 'Return an array of customers', type: [Customer] })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findAll(): Promise<Customer[]> {
    try {
      return this.customerService.findAll();
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('checkin-data')
  @ApiOperation({ summary: 'Retrieve checkin goal and advice ID by phone' })
  @ApiParam({ name: 'phone', description: 'Phone number of the customer', required: true, example: '1234567890' })
  @ApiResponse({ status: 200, description: 'Return checkin goal and advice ID', type: Object })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getCheckinGoalAndAdviceIdByPhone(@Query('phone') phone: string): Promise<any> {
    try {
      return this.customerService.getCheckinGoalAndAdviceIdByPhone(phone);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  
  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a customer by ID' })
  @ApiParam({ name: 'id', description: 'ID of the customer to retrieve', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Return a single customer', type: Customer })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async findOne(@Param('id') id: string): Promise<Customer> {
    try {
      const customer = await this.customerService.findOne(+id);
      if (!customer) {
        throw new HttpException('Customer not found', HttpStatus.NOT_FOUND);
      }
      return customer;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a customer by ID' })
  @ApiParam({ name: 'id', description: 'ID of the customer to update', required: true, example: 1 })
  @ApiBody({
    description: 'Customer object to update',
    type: Customer,
    examples: {
      'Example 1': {
        value: { name: '客户1', email: 'customer1@example.com', phone: '1234567890' },
      },
      'Example 2': {
        value: { name: '客户2', email: 'customer2@example.com', phone: '0987654321' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Customer updated successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async update(@Param('id') id: string, @Body() customer: Partial<Customer>): Promise<Customer> {
    try {
      return this.customerService.update(+id, customer);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a customer by ID' })
  @ApiParam({ name: 'id', description: 'ID of the customer to delete', required: true, example: 1 })
  @ApiResponse({ status: 200, description: 'Customer deleted successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async remove(@Param('id') id: string): Promise<void> {
    try {
      await this.customerService.remove(+id);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }


}
