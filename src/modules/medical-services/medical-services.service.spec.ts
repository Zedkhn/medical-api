import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { MedicalServicesService } from './medical-services.service';
import {
  MEDICAL_SERVICES_REPOSITORY,
  MedicalServicesRepository,
  MedicalServiceWithCategory,
} from './domain/ports/medical-services.repository';
import { CategoriesService } from '../categories/categories.service';
import { CreateMedicalServiceDto } from './dto/create-medical-service.dto';

describe('MedicalServicesService', () => {
  let service: MedicalServicesService;
  let repository: jest.Mocked<MedicalServicesRepository>;
  let categoriesService: jest.Mocked<CategoriesService>;

  const mockService: MedicalServiceWithCategory = {
    id: 'uuid-test-1234',
    name: 'Consulta General',
    description: 'Consulta medica general para evaluacion de salud.',
    cost: 50.0 as any,
    duration: 30,
    availableDate: new Date('2025-12-01'),
    status: 'ACTIVE',
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    createdById: 'admin-uuid-5678',
    categoryId: null,
    category: null,
  };

  const mockRepository: jest.Mocked<MedicalServicesRepository> = {
    create: jest.fn(),
    findMany: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };

  const mockCategoriesService = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MedicalServicesService,
        {
          provide: MEDICAL_SERVICES_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: CategoriesService,
          useValue: mockCategoriesService,
        },
      ],
    }).compile();

    service = module.get<MedicalServicesService>(MedicalServicesService);
    repository = module.get(MEDICAL_SERVICES_REPOSITORY);
    categoriesService = module.get(CategoriesService);
  });

  afterEach(() => jest.clearAllMocks());

  // =============================================
  // create()
  // =============================================
  describe('create()', () => {
    it('delega la creacion al repositorio con el createdById del usuario autenticado', async () => {
      const createDto: CreateMedicalServiceDto = {
        name: 'Consulta General',
        description: 'Consulta medica general para evaluacion de salud.',
        cost: 50.0,
        duration: 30,
        availableDate: '2025-12-01',
      };

      mockRepository.create.mockResolvedValue(mockService);

      const result = await service.create(createDto, 'admin-uuid-5678');

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        createdById: 'admin-uuid-5678',
      });
      expect(result).toEqual(mockService);
    });

    it('valida que la categoria existe si se proporciona categoryId', async () => {
      const createDto: CreateMedicalServiceDto = {
        name: 'Consulta General',
        description: 'Consulta medica general para evaluacion de salud.',
        cost: 50.0,
        duration: 30,
        availableDate: '2025-12-01',
        categoryId: 'cat-uuid-1234',
      };

      mockCategoriesService.findOne.mockResolvedValue({ id: 'cat-uuid-1234', name: 'Cardiología' });
      mockRepository.create.mockResolvedValue(mockService);

      await service.create(createDto, 'admin-uuid-5678');

      expect(categoriesService.findOne).toHaveBeenCalledWith('cat-uuid-1234');
    });

    it('lanza NotFoundException si el categoryId no existe', async () => {
      const createDto: CreateMedicalServiceDto = {
        name: 'Consulta General',
        description: 'Consulta medica general para evaluacion de salud.',
        cost: 50.0,
        duration: 30,
        availableDate: '2025-12-01',
        categoryId: 'cat-uuid-inexistente',
      };

      mockCategoriesService.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.create(createDto, 'admin-uuid-5678')).rejects.toThrow(NotFoundException);
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });

  // =============================================
  // findAll()
  // =============================================
  describe('findAll()', () => {
    it('retorna resultados paginados con metadata correcta', async () => {
      const paginatedResult = {
        data: [mockService],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      };

      mockRepository.findMany.mockResolvedValue(paginatedResult);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.data).toEqual([mockService]);
      expect(result.meta.total).toBe(1);
    });

    it('lanza BadRequestException si startDate es posterior a endDate', async () => {
      await expect(
        service.findAll({ startDate: '2025-12-31', endDate: '2025-01-01' }),
      ).rejects.toThrow(BadRequestException);

      expect(mockRepository.findMany).not.toHaveBeenCalled();
    });

    it('delega el filtro por nombre al repositorio', async () => {
      const paginatedResult = {
        data: [mockService],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      };

      mockRepository.findMany.mockResolvedValue(paginatedResult);

      await service.findAll({ name: 'consulta', page: 1, limit: 10 });

      expect(mockRepository.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'consulta' }),
      );
    });

    it('combina filtros de nombre y rango de fechas correctamente', async () => {
      const paginatedResult = { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } };
      mockRepository.findMany.mockResolvedValue(paginatedResult);

      await service.findAll({ name: 'general', startDate: '2025-01-01', endDate: '2025-12-31' });

      expect(mockRepository.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'general',
          startDate: '2025-01-01',
          endDate: '2025-12-31',
        }),
      );
    });
  });

  // =============================================
  // findOne()
  // =============================================
  describe('findOne()', () => {
    it('retorna el servicio si existe y no fue eliminado', async () => {
      mockRepository.findById.mockResolvedValue(mockService);

      const result = await service.findOne('uuid-test-1234');

      expect(result).toEqual(mockService);
    });

    it('lanza NotFoundException si el servicio no existe o fue eliminado', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.findOne('uuid-inexistente')).rejects.toThrow(NotFoundException);
    });
  });

  // =============================================
  // update()
  // =============================================
  describe('update()', () => {
    it('actualiza y retorna el servicio modificado', async () => {
      const updated: MedicalServiceWithCategory = {
        ...mockService,
        cost: 75.0 as any,
      };
      mockRepository.findById.mockResolvedValue(mockService);
      mockRepository.update.mockResolvedValue(updated);

      const result = await service.update('uuid-test-1234', { cost: 75.0 });

      expect(mockRepository.update).toHaveBeenCalledWith('uuid-test-1234', { cost: 75.0 });
      expect(result.cost).toBe(75.0);
    });

    it('lanza NotFoundException si el servicio no existe', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.update('uuid-inexistente', {})).rejects.toThrow(NotFoundException);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('lanza NotFoundException si el categoryId del update no existe', async () => {
      mockRepository.findById.mockResolvedValue(mockService);
      mockCategoriesService.findOne.mockRejectedValue(new NotFoundException());

      await expect(
        service.update('uuid-test-1234', { categoryId: 'cat-uuid-inexistente' }),
      ).rejects.toThrow(NotFoundException);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });
  });

  // =============================================
  // remove()
  // =============================================
  describe('remove()', () => {
    it('delega el soft delete al repositorio y retorna mensaje de confirmacion', async () => {
      mockRepository.findById.mockResolvedValue(mockService);
      mockRepository.softDelete.mockResolvedValue(undefined);

      const result = await service.remove('uuid-test-1234');

      expect(mockRepository.softDelete).toHaveBeenCalledWith('uuid-test-1234');
      expect(result.message).toContain('Consulta General');
    });

    it('lanza NotFoundException si el servicio no existe', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.remove('uuid-inexistente')).rejects.toThrow(NotFoundException);
      expect(mockRepository.softDelete).not.toHaveBeenCalled();
    });
  });
});