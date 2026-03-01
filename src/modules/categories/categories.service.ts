import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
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
    const existing = await this.repository.findByName(dto.name);

    if (existing) {
      throw new ConflictException(`Ya existe una categoría con el nombre "${dto.name}".`);
    }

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
    await this.findOne(id);

    if (dto.name !== undefined) {
      const existing = await this.repository.findByName(dto.name);

      if (existing && existing.id !== id) {
        throw new ConflictException(`Ya existe una categoría con el nombre "${dto.name}".`);
      }
    }

    return this.repository.update(id, dto);
  }

  async remove(id: string): Promise<{ message: string }> {
    const category = await this.findOne(id);
    await this.repository.delete(id);
    return { message: `Categoría "${category.name}" eliminada exitosamente.` };
  }
}