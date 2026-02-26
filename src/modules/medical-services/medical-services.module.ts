import { Module } from '@nestjs/common';
import { MedicalServicesController } from './medical-services.controller';
import { MedicalServicesService } from './medical-services.service';
import { PrismaMedicalServicesRepository } from './repositories/prisma-medical-services.repository';
import { MEDICAL_SERVICES_REPOSITORY } from './domain/ports/medical-services.repository';

@Module({
  controllers: [MedicalServicesController],
  providers: [
    MedicalServicesService,
    {
      provide: MEDICAL_SERVICES_REPOSITORY,
      useClass: PrismaMedicalServicesRepository,
    },
  ],
})
export class MedicalServicesModule {}
