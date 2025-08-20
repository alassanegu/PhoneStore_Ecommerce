import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CartService } from '../cart/cart.service';
import { PhonesService } from '../phones/phones.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    private cartService: CartService,
    private phonesService: PhonesService,
  ) {}

  async create(userId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    const cart = await this.cartService.getCartByUserId(userId);
    
    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Calculate totals
    const subtotal = cart.items.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
    const shipping = createOrderDto.shipping || 0;
    const tax = createOrderDto.tax || subtotal * 0.1; // 10% tax by default
    const total = subtotal + shipping + tax;

    // Create order
    const orderData = {
      userId,
      subtotal,
      shipping,
      tax,
      total,
      billingAddress: createOrderDto.billingAddress,
      paymentMethod: createOrderDto.paymentMethod,
      status: OrderStatus.PENDING,
      transactionId: createOrderDto.transactionId,
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    };

    const order = this.orderRepository.create(orderData);
    const savedOrder = await this.orderRepository.save(order);

    // Create order items
    const orderItems = cart.items.map(cartItem => 
      this.orderItemRepository.create({
        orderId: savedOrder.id,
        phoneId: cartItem.phoneId,
        quantity: cartItem.quantity,
        selectedColor: cartItem.selectedColor,
        unitPrice: cartItem.unitPrice,
        totalPrice: cartItem.unitPrice * cartItem.quantity,
      })
    );

    await this.orderItemRepository.save(orderItems);

    // Clear cart after successful order
    await this.cartService.clearCart(userId);

    return this.findOne(savedOrder.id);
  }

  async findAll(userId?: string): Promise<Order[]> {
    const whereCondition = userId ? { userId } : {};
    return this.orderRepository.find({
      where: whereCondition,
      relations: ['items', 'items.phone'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items', 'items.phone'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findByUserId(userId: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { userId },
      relations: ['items', 'items.phone'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);
    
    Object.assign(order, updateOrderDto);
    await this.orderRepository.save(order);
    
    return this.findOne(id);
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.findOne(id);
    order.status = status;
    await this.orderRepository.save(order);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
  }

  async calculateShipping(weight: number, distance: number): Promise<number> {
    // Simple shipping calculation
    const baseRate = 5.99;
    const weightRate = weight * 0.5;
    const distanceRate = distance * 0.1;
    return Math.round((baseRate + weightRate + distanceRate) * 100) / 100;
  }

  async calculateTax(subtotal: number, state: string): Promise<number> {
    // Simple tax calculation - in real app, this would be more complex
    const taxRates = {
      'CA': 0.0875,
      'NY': 0.08,
      'TX': 0.0625,
      'FL': 0.06,
    };
    
    const rate = taxRates[state] || 0.05; // Default 5%
    return Math.round(subtotal * rate * 100) / 100;
  }
}