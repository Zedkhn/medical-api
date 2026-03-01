import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MedicalService } from '@prisma/client';
import {
  MEDICAL_SERVICES_REPOSITORY,
  MedicalServicesRepository,
  PaginatedServices,
} from './domain/ports/medical-services.repository';
import { CategoriesService } from '../categories/categories.service';
import { CreateMedicalServiceDto } from './dto/create-medical-service.dto';
import { FilterMedicalServiceDto } from './dto/filter-medical-service.dto';
import { UpdateMedicalServiceDto } from './dto/update-medical-service.dto';

@Injectable()
export class MedicalServicesService {
  constructor(
    @Inject(MEDICAL_SERVICES_REPOSITORY)
    private readonly repository: MedicalServicesRepository,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(dto: CreateMedicalServiceDto, createdById: string): Promise<MedicalService> {
    if (dto.categoryId) {
      await this.categoriesService.findOne(dto.categoryId);
    }

    return this.repository.create({ ...dto, createdById });
  }

  async findAll(filterDto: FilterMedicalServiceDto): Promise<PaginatedServices> {
    const { startDate, endDate } = filterDto;

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      throw new BadRequestException('startDate no puede ser posterior a endDate.');
    }

    return this.repository.findMany(filterDto);
  }

  async findOne(id: string): Promise<MedicalService> {
    const service = await this.repository.findById(id);

    if (!service) {
      throw new NotFoundException(`Servicio medico con ID ${id} no encontrado.`);
    }

    return service;
  }

  async update(id: string, dto: UpdateMedicalServiceDto): Promise<MedicalService> {
    await this.findOne(id);

    if (dto.categoryId) {
      await this.categoriesService.findOne(dto.categoryId);
    }

    return this.repository.update(id, dto);
  }

  async remove(id: string): Promise<{ message: string }> {
    const service = await this.findOne(id);

    await this.repository.softDelete(id);

    return { message: `Servicio medico "${service.name}" eliminado exitosamente.` };
  }
}