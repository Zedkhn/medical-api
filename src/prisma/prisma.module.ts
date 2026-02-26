import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// Global para que PrismaService no necesite importarse módulo por módulo.
// Es el único punto de configuración del cliente de base de datos.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
