import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { Phone } from '../phones/entities/phone.entity';
import { User, UserRole } from '../users/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Phone)
    private phoneRepository: Repository<Phone>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async seedCategories() {
    const categories = [
      {
        name: 'Smartphones',
        image: '/images/categories/smartphones.svg',
        description: 'Latest smartphones with cutting-edge technology',
        productCount: 15
      },
      {
        name: 'Tablets',
        image: '/images/categories/tablets.jpg',
        description: 'Powerful tablets for work and entertainment',
        productCount: 8
      },
      {
        name: 'Accessories',
        image: '/images/categories/accessories.jpg',
        description: 'Essential accessories for your devices',
        productCount: 12
      }
    ];

    for (const categoryData of categories) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { name: categoryData.name }
      });
      
      if (!existingCategory) {
        const category = this.categoryRepository.create(categoryData);
        await this.categoryRepository.save(category);
      }
    }
  }

  async seedPhones() {
    // Get category references
    const smartphoneCategory = await this.categoryRepository.findOne({ where: { name: 'Smartphones' } });
    
    const phones = [
      {
        name: 'iPhone 15 Pro',
        brand: 'Apple',
        categoryId: smartphoneCategory?.id,
        price: 999,
        originalPrice: 1099,
        image: '/images/phones/iphone-15-pro.svg',
        images: [
          '/images/phones/iphone-15-pro-1.jpg',
          '/images/phones/iphone-15-pro-2.jpg',
          '/images/phones/iphone-15-pro-3.jpg'
        ],
        description: 'The most advanced iPhone yet with titanium design and A17 Pro chip.',
        specifications: {
          screen: '6.1-inch Super Retina XDR',
          storage: '128GB',
          ram: '8GB',
          camera: '48MP Main + 12MP Ultra Wide + 12MP Telephoto',
          battery: '3274mAh',
          os: 'iOS 17'
        },
        features: [
          'A17 Pro chip',
          'Titanium design',
          'Action Button',
          'USB-C',
          'Face ID'
        ],
        colors: [
          { name: 'Natural Titanium', stock: 25 },
          { name: 'Blue Titanium', stock: 20 },
          { name: 'White Titanium', stock: 15 },
          { name: 'Black Titanium', stock: 30 }
        ],
        stockQuantity: 90,
        rating: 4.8,
        reviews: 2,
        isFeatured: true
      },
      {
        name: 'Samsung Galaxy S24 Ultra',
        brand: 'Samsung',
        categoryId: smartphoneCategory?.id,
        price: 1199,
        originalPrice: 1299,
        image: '/images/phones/galaxy-s24-ultra.jpg',
        images: [
          '/images/phones/galaxy-s24-ultra-1.jpg',
          '/images/phones/galaxy-s24-ultra-2.jpg',
          '/images/phones/galaxy-s24-ultra-3.jpg'
        ],
        description: 'Ultimate productivity powerhouse with S Pen and AI features.',
        specifications: {
          screen: '6.8-inch Dynamic AMOLED 2X',
          storage: '256GB',
          ram: '12GB',
          camera: '200MP Main + 50MP Periscope + 50MP Ultra Wide + 12MP Ultra Wide',
          battery: '5000mAh',
          os: 'Android 14'
        },
        features: [
          'S Pen included',
          'AI Photo Editing',
          '100x Space Zoom',
          'Titanium frame',
          'IP68 rating'
        ],
        colors: [
          { name: 'Titanium Black', stock: 35 },
          { name: 'Titanium Gray', stock: 25 },
          { name: 'Titanium Violet', stock: 20 },
          { name: 'Titanium Yellow', stock: 15 }
        ],
        stockQuantity: 95,
        rating: 4.7,
        reviews: 1,
        isFeatured: true
      },
      {
        name: 'Google Pixel 8 Pro',
        brand: 'Google',
        categoryId: smartphoneCategory?.id,
        price: 899,
        originalPrice: 999,
        image: '/images/phones/pixel-8-pro.jpg',
        images: [
          '/images/phones/pixel-8-pro-1.jpg',
          '/images/phones/pixel-8-pro-2.jpg'
        ],
        description: 'Pure Android experience with advanced AI photography.',
        specifications: {
          screen: '6.7-inch LTPO OLED',
          storage: '128GB',
          ram: '12GB',
          camera: '50MP Main + 48MP Ultra Wide + 48MP Telephoto',
          battery: '5050mAh',
          os: 'Android 14'
        },
        features: [
          'Google Tensor G3',
          'Magic Eraser',
          'Call Screen',
          'Pure Android',
          '7 years of updates'
        ],
        colors: [
          { name: 'Obsidian', stock: 30 },
          { name: 'Porcelain', stock: 25 },
          { name: 'Bay', stock: 20 }
        ],
        stockQuantity: 75,
        rating: 4.6,
        reviews: 0,
        isFeatured: false
      }
    ];

    for (const phoneData of phones) {
      const existingPhone = await this.phoneRepository.findOne({
        where: { name: phoneData.name }
      });
      
      if (!existingPhone) {
        const phone = this.phoneRepository.create(phoneData);
        await this.phoneRepository.save(phone);
      }
    }
  }

  async seedUsers() {
    const users = [
      {
        userName: 'admin',
        email: 'admin@ecommerce.com',
        userPassword: await bcrypt.hash('admin123', 10),
        firstName: 'Admin',
        lastName: 'User',
        role: UserRole.ADMIN,
        avatar: '/images/avatars/admin.jpg'
      },
      {
        userName: 'testuser',
        email: 'test@example.com',
        userPassword: await bcrypt.hash('test123', 10),
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        avatar: '/images/avatars/user.jpg'
      }
    ];

    for (const userData of users) {
      const existingUser = await this.userRepository.findOne({
        where: { email: userData.email }
      });
      
      if (!existingUser) {
        const user = this.userRepository.create(userData);
        await this.userRepository.save(user);
      }
    }
  }

  async seedAll() {
    console.log('Starting database seeding...');
    
    await this.seedCategories();
    console.log('Categories seeded successfully');
    
    await this.seedPhones();
    console.log('Phones seeded successfully');
    
    await this.seedUsers();
    console.log('Users seeded successfully');
    
    console.log('Database seeding completed!');
  }
}