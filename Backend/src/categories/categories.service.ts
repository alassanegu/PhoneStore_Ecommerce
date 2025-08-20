import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async createCategory(createCategoryDto: CreateCategoryDto, imageFile?: Express.Multer.File): Promise<Category> {
    const categoryData = {
      ...createCategoryDto,
      image: imageFile ? imageFile.filename : undefined,
    };
    
    const category = this.categoryRepository.create(categoryData);
    return await this.categoryRepository.save(category);
  }

  async findAllCategory(): Promise<Category[]> {
    return await this.categoryRepository.find({
      relations: ['phones'],
    });
  }

  async CategoryById(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['phones'],
    });
    
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    
    return category;
  }

  async updateCategory(id: string, updateCategoryDto: UpdateCategoryDto, imageFile?: Express.Multer.File): Promise<Category> {
    const existingCategory = await this.CategoryById(id);
    
    const updateData: any = { ...updateCategoryDto };
    
    if (imageFile) {
      // Supprimer l'ancienne image si elle existe
      if (existingCategory.image) {
        this.deleteImageFile(existingCategory.image);
      }
      updateData.image = imageFile.filename;
    }
    
    await this.categoryRepository.update(id, updateData);
    return this.CategoryById(id);
  }

  async removeCategory(id: string): Promise<void> {
    const category = await this.CategoryById(id);
    
    // Supprimer l'image associée si elle existe
    if (category.image) {
      this.deleteImageFile(category.image);
    }
    
    await this.categoryRepository.delete(id);
  }

  private deleteImageFile(filename: string): void {
    try {
      const filePath = path.join('./public/images/categories', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du fichier:', error);
    }
  }

  async updateProductCount(categoryId: string): Promise<void> {
    // const category = await this.categoryRepository.findOne({
    //   where: { id: categoryId },
    //   relations: ['phones'],
    // });
    const category = await this.CategoryById(categoryId);
    
    if (category) {
      category.productCount = category.phones.length;
      await this.categoryRepository.save(category);
    }
  }
}