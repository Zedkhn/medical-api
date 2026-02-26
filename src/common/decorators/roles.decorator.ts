import { SetMetadata } from '@nestjs/common';
import { Role } from '@common/enums/role.enum';

export const ROLES_KEY = 'roles';

// Uso: @Roles(Role.ADMIN) sobre el handler o el controlador completo.
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);