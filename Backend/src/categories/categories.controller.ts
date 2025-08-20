import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import * as fs from 'fs';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { AdminGuard } from 'src/guard/admin.guard';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image'))
  @UseGuards(AdminGuard)
  createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
    @UploadedFile() imageFile?: Express.Multer.File,
  ) {
    return this.categoriesService.createCategory(createCategoryDto, imageFile);
  }

  @Get()
  findAllCategory() {
    return this.categoriesService.findAllCategory();
  }

  @Get(':id')
  findCategoryById(@Param('id') id: string) {
    return this.categoriesService.CategoryById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image'))
  @UseGuards(AdminGuard)
  update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @UploadedFile() imageFile?: Express.Multer.File,
  ) {
    return this.categoriesService.updateCategory(id, updateCategoryDto, imageFile);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @UseGuards(AdminGuard)
  removeCategory(@Param('id') id: string) {
    return this.categoriesService.removeCategory(id);
  }

  @Get('images/:filename')
  getImage(@Param('filename') filename: string, @Res() res: Response) {
    const imagePath = join(process.cwd(), 'public', 'images', 'categories', filename);
    
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ message: 'Image not found' });
    }
    
    return res.sendFile(imagePath);
  }
}