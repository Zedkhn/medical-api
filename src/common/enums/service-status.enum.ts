// Refleja el estado de negocio del servicio, independiente del mecanismo de borrado lógico.
// Permite distinguir entre un servicio "pausado" (INACTIVE) y uno "eliminado" (deletedAt populated).
export enum ServiceStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}
