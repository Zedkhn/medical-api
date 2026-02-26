import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Category } from '@prisma/client';
import {
  CATEGORIES_REPOSITORY,
  CategoriesRepository,
} from './domain/ports/categories.repository';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @Inject(CATEGORIES_REPOSITORY)
    private readonly repository: CategoriesRepository,
  ) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    return this.repository.create(dto);
  }

  async findAll(): Promise<Category[]> {
    return this.repository.findAll();
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.repository.findById(id);

    if (!category) {
      throw new NotFoundException(`Categoría con ID ${id} no encontrada.`);
    }

    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    await this.findOne(id); // lanza NotFoundException si no existe
    return this.repository.update(id, dto);
  }

  async remove(id: string): Promise<{ message: string }> {
    const category = await this.findOne(id);
    await this.repository.delete(id);
    return { message: `Categoría "${category.name}" eliminada exitosamente.` };
  }
}