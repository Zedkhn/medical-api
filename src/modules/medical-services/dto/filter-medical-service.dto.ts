import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, MinLength } from 'class-validator';
import { PaginationDto } from '@common/dto/pagination.dto';

// Los tres filtros son combinables entre si.
// name usa ILIKE en Postgres (insensible a mayusculas, busqueda parcial).
// startDate y endDate filtran sobre available_date.
// Si no se proporciona ningun filtro, se retornan todos los servicios activos.
export class FilterMedicalServiceDto extends PaginationDto {
  @ApiPropertyOptional({
    example: 'consulta',
    description: 'Busqueda parcial e insensible a mayusculas por nombre de servicio',
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'El nombre de busqueda debe tener al menos 2 caracteres.' })
  name?: string;

  @ApiPropertyOptional({
    example: '2025-01-01',
    description: 'Fecha de inicio del rango de disponibilidad (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString({}, { message: 'startDate debe ser una fecha valida en formato YYYY-MM-DD.' })
  startDate?: string;

  @ApiPropertyOptional({
    example: '2025-12-31',
    description: 'Fecha de fin del rango de disponibilidad (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString({}, { message: 'endDate debe ser una fecha valida en formato YYYY-MM-DD.' })
  endDate?: string;
}