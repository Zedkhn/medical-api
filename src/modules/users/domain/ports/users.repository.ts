import { User } from '@prisma/client';
import { Role } from '@common/enums/role.enum';

// Token de inyección para desacoplar el servicio de la implementación concreta.
export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: Role;
}

// Contrato que cualquier adaptador de persistencia debe cumplir.
// Si mañana se cambia de Prisma a otro ORM, solo cambia la implementación,
// no el servicio ni la estrategia JWT que dependan de este puerto.
export interface UsersRepository {
  create(data: CreateUserData): Promise<Omit<User, 'password'>>;
  findByEmail(email: string): Promise<User | null>;
  findByEmailWithPassword(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
}