import { MedicalService, Category } from '@prisma/client';
import { ServiceStatus } from '@common/enums/service-status.enum';

export const MEDICAL_SERVICES_REPOSITORY = Symbol('MEDICAL_SERVICES_REPOSITORY');

// Tipo extendido que incluye la relación con Category.
// Se usa en todos los retornos del repositorio para exponer la categoría completa.
export type MedicalServiceWithCategory = MedicalService & {
  category: Category | null;
};

export interface CreateServiceData {
  name: string;
  description: string;
  cost: number;
  duration: number;
  availableDate: string;
  status?: ServiceStatus;
  createdById: string;
  categoryId?: string;
}

export interface UpdateServiceData {
  name?: string;
  description?: string;
  cost?: number;
  duration?: number;
  availableDate?: string;
  status?: ServiceStatus;
  categoryId?: string;
}

export interface ServiceFilters {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  name?: string;
}

export interface PaginatedServices {
  data: MedicalServiceWithCategory[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface MedicalServicesRepository {
  create(data: CreateServiceData): Promise<MedicalServiceWithCategory>;
  findMany(filters: ServiceFilters): Promise<PaginatedServices>;
  findById(id: string): Promise<MedicalServiceWithCategory | null>;
  update(id: string, data: UpdateServiceData): Promise<MedicalServiceWithCategory>;
  softDelete(id: string): Promise<void>;
}