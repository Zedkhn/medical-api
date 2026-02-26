import { Injectable, ConflictException } from '@nestjs/common';
import { Category } from '@prisma/client';
import { PrismaService } from '@prisma-client/prisma.service';
import {
  CategoriesRepository,
  CreateCategoryData,
  UpdateCategoryData,
} from '../domain/ports/categories.repository';

@Injectable()
export class PrismaCategoriesRepository implements CategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCategoryData): Promise<Category> {
    const existing = await this.prisma.category.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new ConflictException(`La categoría "${data.name}" ya existe.`);
    }

    return this.prisma.category.create({ data });
  }

  async findAll(): Promise<Category[]> {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { id } });
  }

  async findByName(name: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { name } });
  }

  async update(id: string, data: UpdateCategoryData): Promise<Category> {
    return this.prisma.category.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    // Al eliminar la categoría, los servicios médicos asociados quedan con categoryId = null
    // gracias a la relación opcional en el schema (onDelete: SetNull implícito).
    await this.prisma.category.delete({ where: { id } });
  }
}