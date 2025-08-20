import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from './entities/order.entity';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(req.user.userId, createOrderDto);
  }

  @Get()
  findAll(@Request() req, @Query('all') all?: string) {
    // If user is admin and 'all' query param is provided, return all orders
    if (req.user.role === 'admin' && all === 'true') {
      return this.ordersService.findAll();
    }
    // Otherwise return only user's orders
    return this.ordersService.findByUserId(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: OrderStatus) {
    return this.ordersService.updateStatus(id, status);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }

  @Post('calculate-shipping')
  calculateShipping(
    @Body('weight') weight: number,
    @Body('distance') distance: number,
  ) {
    return this.ordersService.calculateShipping(weight, distance);
  }

  @Post('calculate-tax')
  calculateTax(
    @Body('subtotal') subtotal: number,
    @Body('state') state: string,
  ) {
    return this.ordersService.calculateTax(subtotal, state);
  }
}