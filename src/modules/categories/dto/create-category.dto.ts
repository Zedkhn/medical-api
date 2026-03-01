import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MinLength, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Cardiología',
    description: 'Nombre único de la categoría (especialidad médica)',
  })
  @IsNotEmpty({ message: 'El nombre es requerido.' })
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres.' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @ApiPropertyOptional({
    example: 'Servicios relacionados con el diagnóstico y tratamiento del corazón.',
    description: 'Descripción opcional de la categoría',
  })
  @IsOptional()
  @IsString()
  description?: string;
}