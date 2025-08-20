import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { CategoriesComponent } from './categories.component';
import { CategoryTableModule } from '../../components/category-table/category-table.module';

const routes: Routes = [
  { path: '', component: CategoriesComponent }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    CategoriesComponent
  ]
})
export class CategoriesModule { }