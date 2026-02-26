import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { GetUser } from '@common/decorators/get-user.decorator';
import { Role } from '@common/enums/role.enum';
import { MedicalServicesService } from './medical-services.service';
import { CreateMedicalServiceDto } from './dto/create-medical-service.dto';
import { FilterMedicalServiceDto } from './dto/filter-medical-service.dto';
import { UpdateMedicalServiceDto } from './dto/update-medical-service.dto';

@ApiTags('Medical Services')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('medical-services')
export class MedicalServicesController {
  constructor(private readonly medicalServicesService: MedicalServicesService) {}

  @Post()
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '[ADMIN] Crear un nuevo servicio medico' })
  @ApiResponse({ status: 201, description: 'Servicio creado exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos de entrada invalidos.' })
  @ApiResponse({ status: 401, description: 'Token ausente o invalido.' })
  @ApiResponse({ status: 403, description: 'Acceso denegado. Solo ADMIN.' })
  create(
    @Body() createDto: CreateMedicalServiceDto,
    @GetUser('id') createdById: string,
  ) {
    return this.medicalServicesService.create(createDto, createdById);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar servicios medicos con paginacion, filtro por nombre y rango de fechas',
    description:
      'Los filtros name, startDate y endDate son combinables entre si. ' +
      'name realiza busqueda parcial insensible a mayusculas.',
  })
  @ApiResponse({ status: 200, description: 'Lista paginada de servicios medicos.' })
  @ApiResponse({ status: 400, description: 'Rango de fechas invalido.' })
  @ApiResponse({ status: 401, description: 'Token ausente o invalido.' })
  findAll(@Query() filterDto: FilterMedicalServiceDto) {
    return this.medicalServicesService.findAll(filterDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un servicio medico por ID' })
  @ApiParam({ name: 'id', description: 'UUID del servicio medico' })
  @ApiResponse({ status: 200, description: 'Servicio medico encontrado.' })
  @ApiResponse({ status: 401, description: 'Token ausente o invalido.' })
  @ApiResponse({ status: 404, description: 'Servicio medico no encontrado.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.medicalServicesService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '[ADMIN] Actualizar parcialmente un servicio medico' })
  @ApiParam({ name: 'id', description: 'UUID del servicio medico' })
  @ApiResponse({ status: 200, description: 'Servicio actualizado exitosamente.' })
  @ApiResponse({ status: 400, description: 'Datos de entrada invalidos.' })
  @ApiResponse({ status: 401, description: 'Token ausente o invalido.' })
  @ApiResponse({ status: 403, description: 'Acceso denegado. Solo ADMIN.' })
  @ApiResponse({ status: 404, description: 'Servicio medico no encontrado.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateMedicalServiceDto,
  ) {
    return this.medicalServicesService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '[ADMIN] Eliminar logicamente un servicio medico',
    description: 'El registro no se borra fisicamente. Se registra deleted_at y status cambia a INACTIVE.',
  })
  @ApiParam({ name: 'id', description: 'UUID del servicio medico' })
  @ApiResponse({ status: 200, description: 'Servicio eliminado logicamente.' })
  @ApiResponse({ status: 401, description: 'Token ausente o invalido.' })
  @ApiResponse({ status: 403, description: 'Acceso denegado. Solo ADMIN.' })
  @ApiResponse({ status: 404, description: 'Servicio medico no encontrado.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.medicalServicesService.remove(id);
  }
}