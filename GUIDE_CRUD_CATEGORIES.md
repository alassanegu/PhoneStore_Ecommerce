# Guide CRUD Complet pour les Catégories avec Gestion d'Images

## Vue d'ensemble
Ce guide explique comment implémenter les opérations CRUD pour l'entité Category avec gestion d'images côté backend (NestJS) et frontend (Angular).

## 1. Backend NestJS - Configuration

### 1.1 Installation des dépendances
```bash
npm install multer @types/multer
npm install @nestjs/platform-express
```

### 1.2 Configuration Multer pour l'upload d'images

**src/config/multer.config.ts**
```typescript
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

export const multerConfig = {
  storage: diskStorage({
    destination: './public/images/categories',
    filename: (req, file, callback) => {
      const uniqueSuffix = uuidv4();
      const ext = extname(file.originalname);
      callback(null, `category-${uniqueSuffix}${ext}`);
    },
  }),
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
      return callback(new Error('Seules les images sont autorisées!'), false);
    }
    callback(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
};
```

## 2. Backend - DTOs

### 2.1 Create Category DTO

**src/categories/dto/create-category.dto.ts**
```typescript
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  image?: string;
}
```

### 2.2 Update Category DTO

**src/categories/dto/update-category.dto.ts**
```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto';

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
```

## 3. Backend - Service

**src/categories/categories.service.ts**
```typescript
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

  async create(createCategoryDto: CreateCategoryDto, imageFile?: Express.Multer.File): Promise<Category> {
    const category = new Category();
    category.name = createCategoryDto.name;
    category.description = createCategoryDto.description;
    
    if (imageFile) {
      category.image = `/images/categories/${imageFile.filename}`;
    }
    
    return await this.categoryRepository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return await this.categoryRepository.find({
      relations: ['phones'],
      order: { createdAt: 'DESC' }
    });
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['phones']
    });
    
    if (!category) {
      throw new NotFoundException(`Catégorie avec l'ID ${id} non trouvée`);
    }
    
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto, imageFile?: Express.Multer.File): Promise<Category> {
    const category = await this.findOne(id);
    
    // Supprimer l'ancienne image si une nouvelle est uploadée
    if (imageFile && category.image) {
      this.deleteImageFile(category.image);
      category.image = `/images/categories/${imageFile.filename}`;
    }
    
    Object.assign(category, updateCategoryDto);
    return await this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);
    
    // Supprimer l'image associée
    if (category.image) {
      this.deleteImageFile(category.image);
    }
    
    await this.categoryRepository.remove(category);
  }

  private deleteImageFile(imagePath: string): void {
    try {
      const fullPath = path.join('./public', imagePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'image:', error);
    }
  }
}
```

## 4. Backend - Controller

**src/categories/categories.controller.ts**
```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { multerConfig } from '../config/multer.config';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image', multerConfig))
  create(
    @Body() createCategoryDto: CreateCategoryDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.categoriesService.create(createCategoryDto, image);
  }

  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.findOne(id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('image', multerConfig))
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.categoriesService.update(id, updateCategoryDto, image);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.remove(id);
  }
}
```

## 5. Backend - Module

**src/categories/categories.module.ts**
```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { Category } from './entities/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Category])],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
```

## 6. Frontend Angular - Models

### 6.1 Interface Category

**src/models/category.model.ts**
```typescript
export interface Category {
  id: string;
  name: string;
  image: string;
  description?: string;
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  image?: File;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  image?: File;
}
```

## 7. Frontend - Service

**src/services/categories.service.ts**
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../models/category.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {
  private apiUrl = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl);
  }

  getCategory(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`);
  }

  createCategory(categoryData: CreateCategoryRequest): Observable<Category> {
    const formData = new FormData();
    formData.append('name', categoryData.name);
    
    if (categoryData.description) {
      formData.append('description', categoryData.description);
    }
    
    if (categoryData.image) {
      formData.append('image', categoryData.image);
    }
    
    return this.http.post<Category>(this.apiUrl, formData);
  }

  updateCategory(id: string, categoryData: UpdateCategoryRequest): Observable<Category> {
    const formData = new FormData();
    
    if (categoryData.name) {
      formData.append('name', categoryData.name);
    }
    
    if (categoryData.description) {
      formData.append('description', categoryData.description);
    }
    
    if (categoryData.image) {
      formData.append('image', categoryData.image);
    }
    
    return this.http.patch<Category>(`${this.apiUrl}/${id}`, formData);
  }

  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

## 8. Frontend - Composant de Gestion des Catégories

**src/components/category-form/category-form.component.ts**
```typescript
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../../models/category.model';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h2 class="text-2xl font-bold mb-6">
        {{ isEditMode ? 'Modifier la catégorie' : 'Nouvelle catégorie' }}
      </h2>
      
      <form (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- Nom de la catégorie -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Nom de la catégorie *
          </label>
          <input
            type="text"
            [(ngModel)]="formData.name"
            name="name"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Entrez le nom de la catégorie"
          >
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            [(ngModel)]="formData.description"
            name="description"
            rows="3"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Description de la catégorie (optionnel)"
          ></textarea>
        </div>

        <!-- Upload d'image -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Image de la catégorie
          </label>
          
          <!-- Zone de drop -->
          <div
            class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors"
            [class.border-blue-400]="isDragOver"
            (dragover)="onDragOver($event)"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event)"
            (click)="fileInput.click()"
          >
            <div *ngIf="!selectedFile && !previewUrl" class="cursor-pointer">
              <i class="fas fa-cloud-upload-alt text-gray-400 text-3xl mb-3"></i>
              <p class="text-gray-600 mb-2">
                <span class="font-semibold">Cliquez pour téléverser</span> ou glissez-déposez
              </p>
              <p class="text-sm text-gray-500">PNG, JPG, JPEG (max. 5MB)</p>
            </div>
            
            <!-- Aperçu de l'image -->
            <div *ngIf="previewUrl" class="relative">
              <img
                [src]="previewUrl"
                alt="Aperçu"
                class="max-h-48 mx-auto rounded-lg shadow-sm"
              >
              <button
                type="button"
                (click)="removeImage($event)"
                class="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center transition-colors"
              >
                <i class="fas fa-times text-sm"></i>
              </button>
            </div>
          </div>
          
          <input
            #fileInput
            type="file"
            accept="image/*"
            (change)="onFileSelected($event)"
            class="hidden"
          >
        </div>

        <!-- Boutons d'action -->
        <div class="flex justify-end space-x-4 pt-6 border-t">
          <button
            type="button"
            (click)="onCancel()"
            class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            [disabled]="!formData.name"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {{ isEditMode ? 'Modifier' : 'Créer' }}
          </button>
        </div>
      </form>
    </div>
  `
})
export class CategoryFormComponent implements OnInit {
  @Input() category?: Category;
  @Input() isEditMode = false;
  @Output() save = new EventEmitter<CreateCategoryRequest | UpdateCategoryRequest>();
  @Output() cancel = new EventEmitter<void>();

  formData: any = {
    name: '',
    description: ''
  };
  
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isDragOver = false;

  ngOnInit() {
    if (this.category && this.isEditMode) {
      this.formData = {
        name: this.category.name,
        description: this.category.description || ''
      };
      
      if (this.category.image) {
        this.previewUrl = this.category.image;
      }
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.handleFile(file);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  private handleFile(file: File) {
    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image valide.');
      return;
    }
    
    // Vérifier la taille (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('La taille du fichier ne doit pas dépasser 5MB.');
      return;
    }
    
    this.selectedFile = file;
    
    // Créer l'aperçu
    const reader = new FileReader();
    reader.onload = (e) => {
      this.previewUrl = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeImage(event: Event) {
    event.stopPropagation();
    this.selectedFile = null;
    this.previewUrl = null;
  }

  onSubmit() {
    if (!this.formData.name) {
      return;
    }
    
    const data: any = {
      name: this.formData.name,
      description: this.formData.description || undefined
    };
    
    if (this.selectedFile) {
      data.image = this.selectedFile;
    }
    
    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
```

## 9. Frontend - Composant Liste des Catégories

**src/components/categories-list/categories-list.component.ts**
```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoriesService } from '../../services/categories.service';
import { CategoryFormComponent } from '../category-form/category-form.component';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../../models/category.model';

@Component({
  selector: 'app-categories-list',
  standalone: true,
  imports: [CommonModule, CategoryFormComponent],
  template: `
    <div class="container mx-auto px-4 py-8">
      <!-- En-tête -->
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Gestion des Catégories</h1>
        <button
          (click)="showCreateForm = true"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
        >
          <i class="fas fa-plus mr-2"></i>
          Nouvelle catégorie
        </button>
      </div>

      <!-- Formulaire de création/modification -->
      <div *ngIf="showCreateForm || editingCategory" class="mb-8">
        <app-category-form
          [category]="editingCategory"
          [isEditMode]="!!editingCategory"
          (save)="onSaveCategory($event)"
          (cancel)="onCancelForm()"
        ></app-category-form>
      </div>

      <!-- Liste des catégories -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          *ngFor="let category of categories"
          class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
        >
          <!-- Image -->
          <div class="h-48 bg-gray-200">
            <img
              *ngIf="category.image"
              [src]="category.image"
              [alt]="category.name"
              class="w-full h-full object-cover"
            >
            <div
              *ngIf="!category.image"
              class="w-full h-full flex items-center justify-center text-gray-400"
            >
              <i class="fas fa-image text-4xl"></i>
            </div>
          </div>
          
          <!-- Contenu -->
          <div class="p-4">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ category.name }}</h3>
            <p class="text-gray-600 text-sm mb-3" *ngIf="category.description">
              {{ category.description }}
            </p>
            <p class="text-sm text-gray-500 mb-4">
              {{ category.productCount }} produit(s)
            </p>
            
            <!-- Actions -->
            <div class="flex justify-end space-x-2">
              <button
                (click)="editCategory(category)"
                class="text-blue-600 hover:text-blue-800 p-2 rounded transition-colors"
                title="Modifier"
              >
                <i class="fas fa-edit"></i>
              </button>
              <button
                (click)="deleteCategory(category)"
                class="text-red-600 hover:text-red-800 p-2 rounded transition-colors"
                title="Supprimer"
              >
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- État vide -->
      <div *ngIf="categories.length === 0" class="text-center py-12">
        <i class="fas fa-folder-open text-gray-300 text-6xl mb-4"></i>
        <h3 class="text-xl font-medium text-gray-900 mb-2">Aucune catégorie</h3>
        <p class="text-gray-600 mb-6">Commencez par créer votre première catégorie.</p>
        <button
          (click)="showCreateForm = true"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
        >
          Créer une catégorie
        </button>
      </div>
    </div>
  `
})
export class CategoriesListComponent implements OnInit {
  categories: Category[] = [];
  showCreateForm = false;
  editingCategory: Category | null = null;
  loading = false;

  constructor(private categoriesService: CategoriesService) {}

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.loading = true;
    this.categoriesService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des catégories:', error);
        this.loading = false;
      }
    });
  }

  onSaveCategory(data: CreateCategoryRequest | UpdateCategoryRequest) {
    if (this.editingCategory) {
      // Modification
      this.categoriesService.updateCategory(this.editingCategory.id, data as UpdateCategoryRequest)
        .subscribe({
          next: () => {
            this.loadCategories();
            this.onCancelForm();
          },
          error: (error) => {
            console.error('Erreur lors de la modification:', error);
          }
        });
    } else {
      // Création
      this.categoriesService.createCategory(data as CreateCategoryRequest)
        .subscribe({
          next: () => {
            this.loadCategories();
            this.onCancelForm();
          },
          error: (error) => {
            console.error('Erreur lors de la création:', error);
          }
        });
    }
  }

  editCategory(category: Category) {
    this.editingCategory = category;
    this.showCreateForm = false;
  }

  deleteCategory(category: Category) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${category.name}" ?`)) {
      this.categoriesService.deleteCategory(category.id).subscribe({
        next: () => {
          this.loadCategories();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
        }
      });
    }
  }

  onCancelForm() {
    this.showCreateForm = false;
    this.editingCategory = null;
  }
}
```

## 10. Configuration des Routes

**src/app.routes.ts**
```typescript
import { Routes } from '@angular/router';
import { CategoriesListComponent } from './components/categories-list/categories-list.component';

export const routes: Routes = [
  {
    path: 'admin/categories',
    component: CategoriesListComponent
  },
  // ... autres routes
];
```

## 11. Points Clés à Retenir

### Backend:
- **Multer** pour la gestion des uploads
- **Validation** des types et tailles de fichiers
- **Gestion des erreurs** et nettoyage des fichiers
- **Relations TypeORM** avec l'entité Phone

### Frontend:
- **FormData** pour l'envoi de fichiers
- **Drag & Drop** natif HTML5
- **Aperçu d'images** avec FileReader
- **Validation côté client** (type, taille)
- **Gestion d'état** pour les formulaires

### Sécurité:
- Validation des types MIME
- Limitation de la taille des fichiers
- Noms de fichiers uniques (UUID)
- Nettoyage des anciens fichiers

### UX/UI:
- Interface intuitive avec drag & drop
- Aperçu immédiat des images
- Feedback visuel pour les interactions
- Gestion des états de chargement

Ce guide fournit une implémentation complète et robuste pour la gestion des catégories avec upload d'images dans votre application e-commerce.