import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaUsersRepository } from './repositories/prisma-users.repository';
import { USERS_REPOSITORY } from './domain/ports/users.repository';

@Module({
  providers: [
    UsersService,
    // Aquí se resuelve la inversión de dependencias:
    // UsersService solo conoce el símbolo USERS_REPOSITORY;
    // el módulo decide qué implementación concreta inyectar.
    {
      provide: USERS_REPOSITORY,
      useClass: PrismaUsersRepository,
    },
  ],
  exports: [UsersService],
})
export class UsersModule {}
