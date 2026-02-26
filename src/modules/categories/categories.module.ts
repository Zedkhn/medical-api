import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { PrismaCategoriesRepository } from './repositories/prisma-categories.repository';
import { CATEGORIES_REPOSITORY } from './domain/ports/categories.repository';

@Module({
  controllers: [CategoriesController],
  providers: [
    CategoriesService,
    {
      provide: CATEGORIES_REPOSITORY,
      useClass: PrismaCategoriesRepository,
    },
  ],
  // Se exporta CategoriesService por si otro módulo necesita validar
  // que una categoría existe antes de asignarla a un servicio médico.
  exports: [CategoriesService],
})
export class CategoriesModule {}