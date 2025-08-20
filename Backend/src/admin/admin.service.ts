import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User, UserRole } from '../users/user.entity';
import { Phone } from '../phones/entities/phone.entity';
import { Category } from '../categories/entities/category.entity';
import { Order, OrderStatus } from '../orders/entities/order.entity';
import { Cart } from '../cart/entities/cart.entity';
import { CartItem } from '../cart/entities/cart-item.entity';
import { CreatePhoneDto } from '../phones/dto/create-phone.dto';
import { UpdatePhoneDto } from '../phones/dto/update-phone.dto';
import { CreateCategoryDto } from '../categories/dto/create-category.dto';
import { UpdateCategoryDto } from '../categories/dto/update-category.dto';
import { UpdateOrderDto } from '../orders/dto/update-order.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Phone)
    private phoneRepository: Repository<Phone>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
  ) {}

  // ==================== DASHBOARD ====================
  async getDashboardStats() {
    const [totalUsers, totalProducts, totalOrders] = await Promise.all([
      this.userRepository.count(),
      this.phoneRepository.count(),
      this.orderRepository.count(),
    ]);

    const [pendingOrders] = await Promise.all([
      this.orderRepository.count({ where: { status: OrderStatus.PENDING } })
    ]);

    // Calculate total revenue
    const orders = await this.orderRepository.find();
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total), 0);

    // Recent orders
    const recentOrders = await this.orderRepository.find({
      relations: ['user', 'items', 'items.phone'],
      order: { createdAt: 'DESC' },
      take: 5,
    });

    return {
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        pendingOrders,
        totalRevenue,
      },
      recentOrders,
    };
  }

  // ==================== USERS MANAGEMENT ====================
  async getAllUsers(options: {
    page: number;
    limit: number;
    search?: string;
    role?: string;
  }) {
    const { page, limit, search, role } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (search) {
      queryBuilder.where(
        '(user.userName LIKE :search OR user.email LIKE :search OR user.firstName LIKE :search OR user.lastName LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    const [users, total] = await queryBuilder
      .orderBy('user.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      users: users.map(user => ({ ...user, userPassword: undefined })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['orders', 'carts'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { ...user, userPassword: undefined };
  }

  async createUser(userData: Partial<User>) {
    const existingUser = await this.userRepository.findOne({
      where: [{ email: userData.email }, { userName: userData.userName }],
    });

    if (existingUser) {
      throw new ConflictException('User with this email or username already exists');
    }

    const hashedPassword = await bcrypt.hash(userData.userPassword || '', 10);
    const user = this.userRepository.create({
      ...userData,
      userPassword: hashedPassword,
      createdAt: new Date(),
    });

    const savedUser = await this.userRepository.save(user);
    return { ...savedUser, userPassword: undefined };
  }

  async updateUser(id: string, userData: Partial<User>) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (userData.userPassword) {
      userData.userPassword = await bcrypt.hash(userData.userPassword, 10);
    }

    await this.userRepository.update(id, { ...userData, updatedAt: new Date() });
    const updatedUser = await this.userRepository.findOne({ where: { id } });
    return { ...updatedUser, userPassword: undefined };
  }

async deleteUser(id: string) {
  const user = await this.userRepository.findOne({ 
    where: { id },
    relations: ['orders', 'carts']
  });
  if (!user) {
    throw new NotFoundException('User not found');
  }

  try {
    // Delete associated cart items first
    if (user.carts && user.carts.length > 0) {
      for (const cart of user.carts) {
        // Delete cart items
        await this.cartItemRepository.delete({ cartId: cart.id });
        // Delete cart
        await this.cartRepository.delete(cart.id);
      }
    }

    // Delete associated orders
    if (user.orders && user.orders.length > 0) {
      await this.orderRepository.delete(user.orders.map(order => order.id));
    }

    await this.userRepository.delete(id);
    return { message: 'User and associated data deleted successfully' };
  } catch (error) {
    console.error('Error deleting user:', error);
    throw new BadRequestException('Cannot delete user due to existing dependencies');
  }
}

  async updateUserRole(id: string, role: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!Object.values(UserRole).includes(role as UserRole)) {
      throw new BadRequestException('Invalid role');
    }

    await this.userRepository.update(id, { role: role as UserRole });
    return { message: 'User role updated successfully' };
  }

  // ==================== PRODUCTS MANAGEMENT ====================
  async getAllProducts(options: {
    page: number;
    limit: number;
    search?: string;
    category?: string;
    brand?: string;
  }) {
    const { page, limit, search, category, brand } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.phoneRepository.createQueryBuilder('phone')
      .leftJoinAndSelect('phone.categoryEntity', 'category');

    if (search) {
      queryBuilder.where(
        '(phone.name LIKE :search OR phone.brand LIKE :search OR phone.description LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (category) {
      queryBuilder.andWhere('phone.categoryId = :category', { category });
    }

    if (brand) {
      queryBuilder.andWhere('phone.brand = :brand', { brand });
    }

    const [products, total] = await queryBuilder
      .orderBy('phone.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getProductById(id: string) {
    const product = await this.phoneRepository.findOne({
      where: { id },
      relations: ['categoryEntity', 'cartItems', 'orderItems'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async createProduct(productData: CreatePhoneDto) {
    const product = this.phoneRepository.create({
      ...productData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return await this.phoneRepository.save(product);
  }

  async updateProduct(id: string, productData: UpdatePhoneDto) {
    const product = await this.phoneRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.phoneRepository.update(id, { ...productData, updatedAt: new Date() });
    return await this.phoneRepository.findOne({ where: { id } });
  }

  async deleteProduct(id: string) {
    const product = await this.phoneRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.phoneRepository.delete(id);
    return { message: 'Product deleted successfully' };
  }

  async toggleProductFeatured(id: string, isFeatured: boolean) {
    const product = await this.phoneRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.phoneRepository.update(id, { isFeatured });
    return { message: 'Product featured status updated successfully' };
  }

  // ==================== CATEGORIES MANAGEMENT ====================
  async getAllCategories(options: {
    page: number;
    limit: number;
    search?: string;
  }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.categoryRepository.createQueryBuilder('category')
      .leftJoinAndSelect('category.phones', 'phones');

    if (search) {
      queryBuilder.where(
        '(category.name LIKE :search OR category.description LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [categories, total] = await queryBuilder
      .orderBy('category.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      categories,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getCategoryById(id: string) {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['phones'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async createCategory(categoryData: CreateCategoryDto) {
    const category = this.categoryRepository.create({
      ...categoryData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return await this.categoryRepository.save(category);
  }

  async updateCategory(id: string, categoryData: UpdateCategoryDto) {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.categoryRepository.update(id, { ...categoryData, updatedAt: new Date() });
    return await this.categoryRepository.findOne({ where: { id } });
  }

  async deleteCategory(id: string) {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Check if category has products
    const productCount = await this.phoneRepository.count({ where: { categoryId: category.id } });
    if (productCount > 0) {
      throw new BadRequestException('Cannot delete category with existing products');
    }

    await this.categoryRepository.delete(id);
    return { message: 'Category deleted successfully' };
  }

  async uploadCategoryImage(imageData: string, fileName: string) {
    try {
      // Décoder l'image base64
      const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      
      // Créer le dossier s'il n'existe pas
      const fs = require('fs');
      const path = require('path');
      const uploadDir = path.join(process.cwd(), 'public', 'images', 'categories');
      
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      
      // Générer un nom de fichier unique
      const timestamp = Date.now();
      const fileExtension = fileName.split('.').pop() || 'jpg';
      const uniqueFileName = `category_${timestamp}.${fileExtension}`;
      const filePath = path.join(uploadDir, uniqueFileName);
      
      // Sauvegarder le fichier
      fs.writeFileSync(filePath, buffer);
      
      // Retourner l'URL de l'image
      const imageUrl = `/images/categories/${uniqueFileName}`;
      return { imageUrl };
    } catch (error) {
      throw new Error('Erreur lors de l\'upload de l\'image: ' + error.message);
    }
  }

  // ==================== ORDERS MANAGEMENT ====================
  async getAllOrders(options: {
    page: number;
    limit: number;
    status?: OrderStatus;
    search?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const { page, limit, status, search, startDate, endDate } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.phone', 'phone');

    if (status) {
      queryBuilder.where('order.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(order.id LIKE :search OR user.email LIKE :search OR user.userName LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('order.createdAt BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    }

    const [orders, total] = await queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getOrderById(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['user', 'items', 'items.phone'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrder(id: string, orderData: UpdateOrderDto) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepository.update(id, orderData);
    return await this.orderRepository.findOne({
      where: { id },
      relations: ['user', 'items', 'items.phone'],
    });
  }

  async updateOrderStatus(id: string, status: OrderStatus) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepository.update(id, { status });
    return { message: 'Order status updated successfully' };
  }

  async deleteOrder(id: string) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepository.delete(id);
    return { message: 'Order deleted successfully' };
  }

  // ==================== ANALYTICS ====================
  async getSalesAnalytics(options: {
    period: string;
    startDate?: string;
    endDate?: string;
  }) {
    const { period, startDate, endDate } = options;
    let dateFilter = {};

    if (startDate && endDate) {
      dateFilter = {
        createdAt: Between(new Date(startDate), new Date(endDate)),
      };
    } else {
      const now = new Date();
      const daysAgo = parseInt(period.replace('d', '')) || 30;
      const pastDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      dateFilter = {
        createdAt: Between(pastDate, now),
      };
    }

    const orders = await this.orderRepository.find({
      where: dateFilter,
      relations: ['items', 'items.phone'],
    });

    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total), 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Group by date
    const salesByDate = orders.reduce((acc, order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { date, revenue: 0, orders: 0 };
      }
      acc[date].revenue += Number(order.total);
      acc[date].orders += 1;
      return acc;
    }, {});

    return {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      salesByDate: Object.values(salesByDate),
    };
  }

  async getProductAnalytics() {
    const products = await this.phoneRepository.find({
      relations: ['orderItems'],
    });

    const productStats = products.map(product => {
      const totalSold = product.orderItems.reduce((sum, item) => sum + item.quantity, 0);
      const revenue = product.orderItems.reduce((sum, item) => sum + Number(item.totalPrice), 0);
      
      return {
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        stockQuantity: product.stockQuantity,
        totalSold,
        revenue,
        rating: product.rating,
        reviews: product.reviews,
      };
    });

    // Sort by revenue
    productStats.sort((a, b) => b.revenue - a.revenue);

    return {
      topSellingProducts: productStats.slice(0, 10),
      lowStockProducts: productStats.filter(p => p.stockQuantity < 10),
      totalProducts: products.length,
    };
  }

  async getUserAnalytics() {
    const totalUsers = await this.userRepository.count();
    const adminUsers = await this.userRepository.count({ where: { role: UserRole.ADMIN } });
    const regularUsers = await this.userRepository.count({ where: { role: UserRole.USER } });

    // Users registered in the last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const newUsers = await this.userRepository.count({
      where: {
        createdAt: Between(thirtyDaysAgo, new Date()),
      },
    });

    // Users with orders
    const usersWithOrders = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.orders', 'order')
      .getCount();

    return {
      totalUsers,
      adminUsers,
      regularUsers,
      newUsers,
      usersWithOrders,
      activeUserRate: totalUsers > 0 ? (usersWithOrders / totalUsers) * 100 : 0,
    };
  }
}