import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto';

// PartialType hace todos los campos opcionales y preserva las validaciones.
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}