import { PartialType } from '@nestjs/swagger';
import { CreateMedicalServiceDto } from './create-medical-service.dto';

// PartialType hace todos los campos opcionales y preserva los decoradores de validación.
// Permite PATCH semántico: solo se envían los campos que se quieren modificar.
export class UpdateMedicalServiceDto extends PartialType(CreateMedicalServiceDto) {}
