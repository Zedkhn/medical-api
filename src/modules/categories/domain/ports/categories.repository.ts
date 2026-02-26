import { Category } from '@prisma/client';

export const CATEGORIES_REPOSITORY = Symbol('CATEGORIES_REPOSITORY');

export interface CreateCategoryData {
  name: string;
  description?: string;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string;
}

// Contrato que cualquier adaptador de persistencia debe cumplir.
// Consistente con el patrón de puertos/adaptadores del resto del proyecto.
export interface CategoriesRepository {
  create(data: CreateCategoryData): Promise<Category>;
  findAll(): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  findByName(name: string): Promise<Category | null>;
  update(id: string, data: UpdateCategoryData): Promise<Category>;
  delete(id: string): Promise<void>;
}