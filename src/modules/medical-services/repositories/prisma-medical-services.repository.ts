import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@prisma-client/prisma.service';
import {
  CreateServiceData,
  MedicalServicesRepository,
  MedicalServiceWithCategory,
  PaginatedServices,
  ServiceFilters,
  UpdateServiceData,
} from '../domain/ports/medical-services.repository';

// Incluir la categoría en todas las consultas para enriquecer la respuesta.
const WITH_CATEGORY = { category: true } as const;

@Injectable()
export class PrismaMedicalServicesRepository implements MedicalServicesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateServiceData): Promise<MedicalServiceWithCategory> {
    return this.prisma.medicalService.create({
      data: {
        name: data.name,
        description: data.description,
        cost: data.cost,
        duration: data.duration,
        availableDate: new Date(data.availableDate),
        status: data.status,
        createdById: data.createdById,
        // Usar categoryId directo (FK unchecked) en lugar de category: { connect }
        // para evitar el conflicto XOR de Prisma al mezclar estilos de relación.
        categoryId: data.categoryId ?? null,
      },
      include: WITH_CATEGORY,
    });
  }

  async findMany(filters: ServiceFilters): Promise<PaginatedServices> {
    const { page = 1, limit = 10, name, startDate, endDate } = filters;

    const where: Prisma.MedicalServiceWhereInput = {
      deletedAt: null,
    };

    if (name) {
      where.name = { contains: name, mode: 'insensitive' };
    }

    if (startDate) {
      where.availableDate = {
        ...((where.availableDate as object) || {}),
        gte: new Date(startDate),
      };
    }

    if (endDate) {
      where.availableDate = {
        ...((where.availableDate as object) || {}),
        lte: new Date(endDate),
      };
    }

    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.medicalService.findMany({
        where,
        include: WITH_CATEGORY,
        orderBy: { availableDate: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.medicalService.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string): Promise<MedicalServiceWithCategory | null> {
    return this.prisma.medicalService.findFirst({
      where: { id, deletedAt: null },
      include: WITH_CATEGORY,
    });
  }

  async update(id: string, data: UpdateServiceData): Promise<MedicalServiceWithCategory> {
    const { categoryId, availableDate, ...rest } = data;

    return this.prisma.medicalService.update({
      where: { id },
      data: {
        ...rest,
        ...(availableDate && { availableDate: new Date(availableDate) }),
        // undefined = no tocar el campo; null = desasignar categoría; string = asignar
        ...(categoryId !== undefined && { categoryId: categoryId ?? null }),
      },
      include: WITH_CATEGORY,
    });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.medicalService.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' },
    });
  }
}