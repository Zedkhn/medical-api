import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from '@prisma/client';
import { Role } from '@common/enums/role.enum';
import { USERS_REPOSITORY, UsersRepository } from './domain/ports/users.repository';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: UsersRepository,
  ) {}

  async create(
    name: string,
    email: string,
    password: string,
    role: Role = Role.CLIENT,
  ): Promise<Omit<User, 'password'>> {
    return this.usersRepository.create({ name, email, password, role });
  }

  // El servicio de autenticación necesita la contraseña para compararla con bcrypt.
  // Retorna null si no existe para que AuthService lance la excepción apropiada.
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository.findByEmailWithPassword(email);
  }

  // Usado por JwtStrategy.validate() para confirmar que el usuario del token aún existe.
  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado.`);
    }

    return user;
  }

  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}