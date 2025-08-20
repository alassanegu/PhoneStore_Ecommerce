import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { Category } from '../categories/entities/category.entity';
import { Phone } from '../phones/entities/phone.entity';
import { User } from '../users/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Phone, User]),
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}