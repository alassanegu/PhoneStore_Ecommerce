import { Controller, Get, Post, Body, Patch, Param, Delete, Put, Res, UseInterceptors, UploadedFiles, UseGuards, Query } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import * as fs from 'fs';
import { FilesInterceptor } from '@nestjs/platform-express';
import { PhonesService } from './phones.service';
import { CreatePhoneDto } from './dto/create-phone.dto';
import { UpdatePhoneDto } from './dto/update-phone.dto';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { AdminGuard } from 'src/guard/admin.guard';

@Controller('phones')
export class PhonesController {
  constructor(private readonly phonesService: PhonesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(FilesInterceptor('images', 10))
  createPhone(
    @Body() body: any,
    @UploadedFiles() imageFiles?: Express.Multer.File[]
  ) {
    // Transformer les données multipart en types appropriés
    const createPhoneDto: CreatePhoneDto = {
      name: body.name,
      brand: body.brand,
      categoryId: body.categoryId,
      price: parseFloat(body.price),
      originalPrice: body.originalPrice ? parseFloat(body.originalPrice) : undefined,
      description: body.description,
      specifications: typeof body.specifications === 'string' ? JSON.parse(body.specifications) : body.specifications,
      features: typeof body.features === 'string' ? JSON.parse(body.features) : body.features,
      colors: typeof body.colors === 'string' ? JSON.parse(body.colors) : body.colors,
      stockQuantity: parseInt(body.stockQuantity),
      rating: body.rating ? parseFloat(body.rating) : undefined,
      reviews: body.reviews ? parseInt(body.reviews) : undefined,
      isFeatured: body.isFeatured === 'true' || body.isFeatured === true
    };
    
    // Le premier fichier sera l'image principale, les autres seront les images additionnelles
    const mainImage = imageFiles && imageFiles.length > 0 ? imageFiles[0] : undefined;
    const additionalImages = imageFiles && imageFiles.length > 1 ? imageFiles.slice(1) : [];
    return this.phonesService.createPhone(createPhoneDto, mainImage, additionalImages);
  }

  @Get('phones')
  async getAllPhones(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('brand') brand?: string,
  ) {
    return this.phonesService.getAllPhones({ page, limit, search, category, brand });

  }
  
  @Get()
  findAllPhones() {
    return this.phonesService.findAllPhones();
  }

  @Get(':id')
  findPhoneById(@Param('id') id: string) {
    return this.phonesService.findPhonesById(id);
  }

  @Get('brand/:brand')
  findPhonesByBrand(@Param('brand') brand: string) {
    return this.phonesService.findPhonesByBrand(brand);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(FilesInterceptor('images', 10))
  updatePhone(
    @Param('id') id: string,
    @Body() body: any,
    @UploadedFiles() imageFiles?: Express.Multer.File[]
  ) {
    // Transformer les données multipart en types appropriés
    const updatePhoneDto: UpdatePhoneDto = {};
    
    if (body.name) updatePhoneDto.name = body.name;
    if (body.brand) updatePhoneDto.brand = body.brand;
    if (body.categoryId) updatePhoneDto.categoryId = body.categoryId;
    if (body.price) updatePhoneDto.price = parseFloat(body.price);
    if (body.originalPrice) updatePhoneDto.originalPrice = parseFloat(body.originalPrice);
    if (body.description) updatePhoneDto.description = body.description;
    if (body.specifications) updatePhoneDto.specifications = typeof body.specifications === 'string' ? JSON.parse(body.specifications) : body.specifications;
    if (body.features) updatePhoneDto.features = typeof body.features === 'string' ? JSON.parse(body.features) : body.features;
    if (body.colors) updatePhoneDto.colors = typeof body.colors === 'string' ? JSON.parse(body.colors) : body.colors;
    if (body.stockQuantity) updatePhoneDto.stockQuantity = parseInt(body.stockQuantity);
    if (body.rating) updatePhoneDto.rating = parseFloat(body.rating);
    if (body.reviews) updatePhoneDto.reviews = parseInt(body.reviews);
    if (body.isFeatured !== undefined) updatePhoneDto.isFeatured = body.isFeatured === 'true' || body.isFeatured === true;
    
    // Le premier fichier sera l'image principale, les autres seront les images additionnelles
    const mainImage = imageFiles && imageFiles.length > 0 ? imageFiles[0] : undefined;
    const additionalImages = imageFiles && imageFiles.length > 1 ? imageFiles.slice(1) : [];
    return this.phonesService.updatePhones(id, updatePhoneDto, mainImage, additionalImages);
  }


  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  removePhone(@Param('id') id: string) {
    return this.phonesService.removePhone(id);
  }

  @Get('images/:filename')
  async getPhoneImage(@Param('filename') filename: string, @Res() res: Response) {
    const imagePath = join(process.cwd(), 'public', 'images', 'phones', filename);
    
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ message: 'Image not found' });
    }
    
    return res.sendFile(imagePath);
  }
}
