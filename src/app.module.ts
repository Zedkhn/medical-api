import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MedicalServicesModule } from './modules/medical-services/medical-services.module';
import { CategoriesModule } from './modules/categories/categories.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // PrismaModule es global: PrismaService disponible en toda la aplicación
    // sin necesidad de importarlo en cada módulo.
    PrismaModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    MedicalServicesModule,
  ],
})
export class AppModule {}