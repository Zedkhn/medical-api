import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '@common/enums/role.enum';

export class RegisterDto {
  @ApiProperty({ example: 'Juan Pérez', description: 'Nombre completo del usuario' })
  @IsNotEmpty({ message: 'El nombre es requerido.' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'juan@ejemplo.com', description: 'Email único del usuario' })
  @IsNotEmpty({ message: 'El email es requerido.' })
  @IsEmail({}, { message: 'Debe ser un email válido.' })
  email: string;

  @ApiProperty({ example: 'Contrasena123', description: 'Contraseña (mínimo 8 caracteres)' })
  @IsNotEmpty({ message: 'La contraseña es requerida.' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  password: string;

  @ApiPropertyOptional({ enum: Role, default: Role.CLIENT, description: 'Rol del usuario' })
  @IsOptional()
  @IsEnum(Role, { message: 'El rol debe ser ADMIN o CLIENT.' })
  role?: Role;
}