import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'juan@ejemplo.com', description: 'Email registrado del usuario' })
  @IsNotEmpty({ message: 'El email es requerido.' })
  @IsEmail({}, { message: 'Debe ser un email válido.' })
  email: string;

  @ApiProperty({ example: 'Contrasena123', description: 'Contraseña del usuario' })
  @IsNotEmpty({ message: 'La contraseña es requerida.' })
  password: string;
}
