import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePhoneDto } from './dto/create-phone.dto';
import { UpdatePhoneDto } from './dto/update-phone.dto';
import { Repository } from 'typeorm';
import { Phone } from './entities/phone.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PhonesService {
  constructor(
    @InjectRepository(Phone)
    private phoneRepository: Repository<Phone>,
  ) {}

  async getAllPhones(options: {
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

    const [phones, total] = await queryBuilder
      .orderBy('phone.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      phones,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createPhone(createPhoneDto: CreatePhoneDto, imageFile?: Express.Multer.File, imageFiles?: Express.Multer.File[]) : Promise<Phone> {
    try {
      const phoneData = {
        ...createPhoneDto,
        image: imageFile ? imageFile.filename : undefined,
        images: imageFiles ? imageFiles.map(file => file.filename) : []
      };
      
      return this.phoneRepository.save(phoneData);
    } catch (error) {
      throw new Error("create phone failed: " + error.message);
    }
  }
  async findAllPhones() : Promise<Phone[]> {

    try {
      return this.phoneRepository.find({
        relations: ['categoryEntity']
      });
    } catch (error) {
      throw new Error("find all phones failed: " + error.message);
    }
  }
  
  async findPhonesById(id: string) : Promise<Phone> {
    try {
      return this.phoneRepository.findOne({
        where: {
          id: id
        },
        relations: ['categoryEntity']
      }) as Promise<Phone>;
    } catch (error) {
      throw new Error("find phone by id failed: " + error.message);
    }
  }
  async findPhonesByBrand(brand: string) : Promise<Phone[]> {

    try {
      return this.phoneRepository.find({
        where: {
          ['brand']: brand
        },
        relations: ['categoryEntity']
      }) as Promise<Phone[]>;
    } catch (error) {
      throw new Error("find phone by brand failed: " + error.message);
    }
  }

  async updatePhones(id: string, updatePhoneDto: UpdatePhoneDto, imageFile?: Express.Multer.File, imageFiles?: Express.Multer.File[]) : Promise<Phone> {
    const existingPhone = await this.findPhonesById(id);
    if (!existingPhone) {
      throw new NotFoundException(`Phone with ID ${id} not found`);
    }
    
    const updateData: any = { ...updatePhoneDto };
    
    // Gérer l'image principale
    if (imageFile) {
      // Supprimer l'ancienne image principale si elle existe
      if (existingPhone.image) {
        this.deleteImageFile(existingPhone.image);
      }
      updateData.image = imageFile.filename;
    }
    
    // Gérer les images multiples
    if (imageFiles && imageFiles.length > 0) {
      // Supprimer les anciennes images si elles existent
      if (existingPhone.images && existingPhone.images.length > 0) {
        existingPhone.images.forEach(imageName => {
          this.deleteImageFile(imageName);
        });
      }
      updateData.images = imageFiles.map(file => file.filename);
    }
    
    try {
      await this.phoneRepository.update(id, updateData);
      return this.findPhonesById(id);
    } catch (error) {
      throw new Error("update phone failed: " + error.message);
    }
  }

  async removePhone(id: string) : Promise<void> {
    const phone = await this.findPhonesById(id);

    if (!phone) {
      throw new NotFoundException(`Phone with ID ${id} not found`);
    }
    
    // Supprimer l'image principale si elle existe
    if (phone.image) {
      this.deleteImageFile(phone.image);
    }
    
    // Supprimer les images multiples si elles existent
    if (phone.images && phone.images.length > 0) {
      phone.images.forEach(imageName => {
        this.deleteImageFile(imageName);
      });
    }
    
    try {
      await this.phoneRepository.delete(id);
    } catch (error) {
      throw new Error("remove phone failed: " + error.message);
    }
  }
  
  // Méthode privée pour supprimer un fichier image
  private deleteImageFile(filename: string): void {
    try {
      const filePath = path.join('./public/images/phones', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'image:', error);
    }
  }
}
