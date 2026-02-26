import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Min,
  MinLength,
} from 'class-validator';
import { ServiceStatus } from '@common/enums/service-status.enum';

export class CreateMedicalServiceDto {
  @ApiProperty({ example: 'Consulta General', description: 'Nombre del servicio medico' })
  @IsNotEmpty({ message: 'El nombre es requerido.' })
  @IsString()
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' })
  name: string;

  @ApiProperty({
    example: 'Consulta medica general para evaluacion de salud.',
    description: 'Descripcion detallada del servicio',
  })
  @IsNotEmpty({ message: 'La descripcion es requerida.' })
  @IsString()
  description: string;

  @ApiProperty({ example: 50.0, description: 'Costo del servicio en la moneda local' })
  @IsNotEmpty({ message: 'El costo es requerido.' })
  @IsNumber({}, { message: 'El costo debe ser un numero.' })
  @IsPositive({ message: 'El costo debe ser mayor a 0.' })
  cost: number;

  @ApiProperty({ example: 30, description: 'Duracion del servicio en minutos' })
  @IsNotEmpty({ message: 'La duracion es requerida.' })
  @Type(() => Number)
  @IsInt({ message: 'La duracion debe ser un numero entero.' })
  @Min(1, { message: 'La duracion debe ser de al menos 1 minuto.' })
  duration: number;

  @ApiProperty({ example: '2025-12-01', description: 'Fecha de disponibilidad (YYYY-MM-DD)' })
  @IsNotEmpty({ message: 'La fecha de disponibilidad es requerida.' })
  @IsDateString({}, { message: 'Debe ser una fecha valida en formato YYYY-MM-DD.' })
  availableDate: string;

  @ApiPropertyOptional({
    enum: ServiceStatus,
    default: ServiceStatus.ACTIVE,
    description: 'Estado inicial del servicio. Por defecto ACTIVE.',
  })
  @IsOptional()
  @IsEnum(ServiceStatus, { message: 'El estado debe ser ACTIVE o INACTIVE.' })
  status?: ServiceStatus;

  @ApiPropertyOptional({
    example: 'uuid-de-la-categoria',
    description: 'ID de la categoría a la que pertenece el servicio (opcional)',
  })
  @IsOptional()
  @IsUUID('4', { message: 'El categoryId debe ser un UUID válido.' })
  categoryId?: string;
}