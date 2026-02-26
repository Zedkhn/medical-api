import { Injectable, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateUserData, UsersRepository } from '../domain/ports/users.repository';

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<Omit<User, 'password'>> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictException(`El email ${data.email} ya esta registrado.`);
    }

    // Rounds de 10 ofrecen un balance razonable entre seguridad y rendimiento.
    // A partir de 12+ el tiempo de hash se vuelve perceptible en registros masivos.
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const { password: _, ...user } = await this.prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
    });

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email, isDeleted: false },
    });
  }

  // Necesaria para el proceso de login: la contraseña tiene select:false por defecto en la app,
  // pero aquí la necesitamos explícitamente para comparar con bcrypt.
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email, isDeleted: false },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id, isDeleted: false },
    });
  }
}
