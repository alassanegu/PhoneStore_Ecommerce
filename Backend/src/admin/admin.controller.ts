import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Request,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminGuard } from '../guard/admin.guard';
import { CreatePhoneDto } from '../phones/dto/create-phone.dto';
import { UpdatePhoneDto } from '../phones/dto/update-phone.dto';
import { CreateCategoryDto } from '../categories/dto/create-category.dto';
import { UpdateCategoryDto } from '../categories/dto/update-category.dto';
import { UpdateOrderDto } from '../orders/dto/update-order.dto';
import { User } from '../users/user.entity';
import { OrderStatus } from '../orders/entities/order.entity';

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ==================== DASHBOARD ====================
  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  // ==================== USERS MANAGEMENT ====================
  @Get('users')
  async getAllUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('role') role?: string,
  ) {
    return this.adminService.getAllUsers({ page, limit, search, role });
  }

  @Get('users/:id')
  async getUserById(@Param('id') id: string) {
    return this.adminService.getUserById(id);
  }

  @Post('users')
  async createUser(@Body() userData: Partial<User>) {
    return this.adminService.createUser(userData);
  }

  @Post('users/:id')
  async updateUser(@Param('id') id: string, @Body() userData: Partial<User>) {
    return this.adminService.updateUser(id, userData);
  }

  @Patch('users/:id')
  async updateUserPatch(@Param('id') id: string, @Body() userData: Partial<User>) {
    return this.adminService.updateUser(id, userData);
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  @Patch('users/:id/role')
  async updateUserRole(@Param('id') id: string, @Body('role') role: string) {
    return this.adminService.updateUserRole(id, role);
  }

  // ==================== PRODUCTS MANAGEMENT ====================
  @Get('products')
  async getAllProducts(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('brand') brand?: string,
  ) {
    return this.adminService.getAllProducts({ page, limit, search, category, brand });
  }

  @Get('products/:id')
  async getProductById(@Param('id') id: string) {
    return this.adminService.getProductById(id);
  }

  @Post('products')
  async createProduct(@Body() productData: CreatePhoneDto) {
    return this.adminService.createProduct(productData);
  }

  @Patch('products/:id')
  async updateProduct(@Param('id') id: string, @Body() productData: UpdatePhoneDto) {
    return this.adminService.updateProduct(id, productData);
  }

  @Delete('products/:id')
  async deleteProduct(@Param('id') id: string) {
    return this.adminService.deleteProduct(id);
  }

  @Patch('products/:id/featured')
  async toggleProductFeatured(@Param('id') id: string, @Body('isFeatured') isFeatured: boolean) {
    return this.adminService.toggleProductFeatured(id, isFeatured);
  }

  // ==================== CATEGORIES MANAGEMENT ====================
  @Get('categories')
  async getAllCategories(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.adminService.getAllCategories({ page, limit, search });
  }

  @Get('categories/:id')
  async getCategoryById(@Param('id') id: string) {
    return this.adminService.getCategoryById(id);
  }

  @Post('categories/upload-image')
  async uploadCategoryImage(@Body() uploadData: { image: string; fileName: string }) {
    return this.adminService.uploadCategoryImage(uploadData.image, uploadData.fileName);
  }

  @Post('categories')
  async createCategory(@Body() categoryData: CreateCategoryDto) {
    return this.adminService.createCategory(categoryData);
  }

  @Patch('categories/:id')
  async updateCategory(@Param('id') id: string, @Body() categoryData: UpdateCategoryDto) {
    return this.adminService.updateCategory(id, categoryData);
  }

  @Delete('categories/:id')
  async deleteCategory(@Param('id') id: string) {
    return this.adminService.deleteCategory(id);
  }

  // ==================== ORDERS MANAGEMENT ====================
  @Get('orders')
  async getAllOrders(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('status') status?: OrderStatus,
    @Query('search') search?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getAllOrders({ page, limit, status, search, startDate, endDate });
  }

  @Get('orders/:id')
  async getOrderById(@Param('id') id: string) {
    return this.adminService.getOrderById(id);
  }

  @Patch('orders/:id')
  async updateOrder(@Param('id') id: string, @Body() orderData: UpdateOrderDto) {
    return this.adminService.updateOrder(id, orderData);
  }

  @Patch('orders/:id/status')
  async updateOrderStatus(@Param('id') id: string, @Body('status') status: OrderStatus) {
    return this.adminService.updateOrderStatus(id, status);
  }

  @Delete('orders/:id')
  async deleteOrder(@Param('id') id: string) {
    return this.adminService.deleteOrder(id);
  }

  // ==================== ANALYTICS ====================
  @Get('analytics/sales')
  async getSalesAnalytics(
    @Query('period') period: string = '30d',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getSalesAnalytics({ period, startDate, endDate });
  }

  @Get('analytics/products')
  async getProductAnalytics() {
    return this.adminService.getProductAnalytics();
  }

  @Get('analytics/users')
  async getUserAnalytics() {
    return this.adminService.getUserAnalytics();
  }
}