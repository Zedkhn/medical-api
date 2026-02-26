# Medical API - Sempiterno Group

API REST para la gestión de servicios médicos desarrollada con NestJS, Prisma y PostgreSQL.

---

## Ejecución rápida con Docker

### Requisitos previos
- Docker >= 24
- Docker Compose >= 2.20

### Pasos

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd medical-api

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env si se requieren valores distintos a los defaults

# 3. Construir y levantar la API + PostgreSQL
docker compose up --build

# 4. (Opcional) Ejecutar en segundo plano
docker compose up --build -d
```

La API estará disponible en `http://localhost:3000`  
La documentación Swagger en `http://localhost:3000/docs`

### Comandos útiles

```bash
# Ver logs de la API
docker compose logs -f api

# Detener todos los servicios
docker compose down

# Detener y eliminar volúmenes (resetea la BD)
docker compose down -v
```

---

## Ejecución local (sin Docker)

### Requisitos previos
- Node.js >= 20
- PostgreSQL >= 14 corriendo localmente

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar DATABASE_URL con los datos de tu Postgres local

# 3. Generar el cliente de Prisma y aplicar migraciones
npm run prisma:generate
npm run prisma:migrate

# 4. Iniciar en modo desarrollo
npm run start:dev
```

---

## Arquitectura

El proyecto implementa **Clean Architecture** con el patrón de repositorios como mecanismo
de inversión de dependencias. El objetivo es que la lógica de negocio no dependa directamente
de Prisma ni de ninguna tecnología de persistencia concreta.

```
src/
├── prisma/                           # Infraestructura: PrismaService (cliente DB)
├── common/                           # Kernel compartido (guards, decoradores, enums, DTOs base)
│   ├── decorators/                   # @Roles(), @GetUser()
│   ├── guards/                       # JwtAuthGuard, RolesGuard
│   ├── enums/                        # Role, ServiceStatus
│   └── dto/                          # PaginationDto
└── modules/
    ├── auth/                         # Registro, login y estrategia JWT
    ├── users/
    │   ├── domain/ports/             # UsersRepository (interfaz/puerto)
    │   ├── repositories/             # PrismaUsersRepository (adaptador)
    │   └── users.service.ts          # Casos de uso: solo depende del puerto
    ├── categories/
    │   ├── domain/ports/             # CategoriesRepository (interfaz/puerto)
    │   ├── repositories/             # PrismaCategoriesRepository (adaptador)
    │   ├── dto/                      # CreateCategoryDto, UpdateCategoryDto
    │   ├── categories.service.ts     # Casos de uso: solo depende del puerto
    │   └── categories.controller.ts  # HTTP: delega al servicio de aplicación
    └── medical-services/
        ├── domain/ports/             # MedicalServicesRepository (interfaz/puerto)
        ├── repositories/             # PrismaMedicalServicesRepository (adaptador)
        ├── dto/                      # CreateDto, UpdateDto, FilterDto
        ├── medical-services.service.ts    # Casos de uso: solo depende del puerto
        └── medical-services.controller.ts # HTTP: delega al servicio de aplicación
```

### Principio central

```
Controller → Service → [Repository Interface] ← Prisma Repository
                              ^
                      El módulo inyecta la
                    implementación concreta aquí
```

El servicio solo conoce el símbolo `MEDICAL_SERVICES_REPOSITORY` y la interfaz TypeScript
correspondiente. El módulo es quien decide qué implementación concreta se inyecta.
Cambiar de Prisma a otro ORM solo requiere crear una nueva clase que implemente la interfaz.

---

## Modelado de datos

```mermaid
erDiagram
    User {
        uuid id PK
        varchar(100) email UK
        varchar(100) name
        varchar password
        enum role "ADMIN | CLIENT"
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    Category {
        uuid id PK
        varchar(100) name UK
        text description
        timestamp created_at
        timestamp updated_at
    }

    MedicalService {
        uuid id PK
        varchar(150) name
        text description
        decimal(10-2) cost
        int duration
        date available_date
        enum status "ACTIVE | INACTIVE"
        timestamp deleted_at "NULL si activo"
        timestamp created_at
        timestamp updated_at
        uuid created_by_id FK
        uuid category_id FK "NULL si sin categoría"
    }

    User ||--o{ MedicalService : "crea"
    Category ||--o{ MedicalService : "clasifica"
```

---

## Estrategia de autenticación y autorización

### Por qué JWT

1. **Stateless**: el servidor no almacena sesiones. Cualquier instancia puede validar un token
   con el mismo `JWT_SECRET`, lo que facilita el escalado horizontal.
2. **Payload con rol incluido**: el token contiene `{ sub, email, role }`. El `RolesGuard`
   puede tomar decisiones de autorización sin consultas adicionales a la base de datos.
3. **Estándar de industria**: soporte nativo en ecosistemas frontend, mobile y servicios externos.

### Flujo de autorización

```
Request
  └── JwtAuthGuard
        ├── Extrae y valida la firma del token (passport-jwt)
        ├── Llama a JwtStrategy.validate() para confirmar que el usuario existe en BD
        └── Inyecta request.user con los datos del usuario
              └── RolesGuard
                    ├── Lee los roles requeridos via @Roles() y Reflector
                    ├── Compara con user.role del request
                    └── Lanza ForbiddenException si no coincide
```

### Política de acceso por rol

| Operación | ADMIN | CLIENT |
|-----------|-------|--------|
| POST /medical-services | ✅ | ❌ |
| GET /medical-services | ✅ | ✅ |
| GET /medical-services/:id | ✅ | ✅ |
| PATCH /medical-services/:id | ✅ | ❌ |
| DELETE /medical-services/:id | ✅ | ❌ |
| POST /categories | ✅ | ❌ |
| GET /categories | ✅ | ✅ |
| GET /categories/:id | ✅ | ✅ |
| PATCH /categories/:id | ✅ | ❌ |
| DELETE /categories/:id | ✅ | ❌ |

---

## Endpoints

### Auth (públicos)

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/v1/auth/register | Registrar usuario (rol por defecto: CLIENT) |
| POST | /api/v1/auth/login | Iniciar sesión, retorna access_token |

### Categories (requieren JWT)

| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| POST | /api/v1/categories | ADMIN | Crear categoría |
| GET | /api/v1/categories | ADMIN, CLIENT | Listar todas las categorías |
| GET | /api/v1/categories/:id | ADMIN, CLIENT | Obtener categoría por ID |
| PATCH | /api/v1/categories/:id | ADMIN | Actualizar categoría |
| DELETE | /api/v1/categories/:id | ADMIN | Eliminar categoría (los servicios quedan sin categoría) |

### Medical Services (requieren JWT)

| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| POST | /api/v1/medical-services | ADMIN | Crear servicio |
| GET | /api/v1/medical-services | ADMIN, CLIENT | Listar con filtros y paginación |
| GET | /api/v1/medical-services/:id | ADMIN, CLIENT | Obtener por ID |
| PATCH | /api/v1/medical-services/:id | ADMIN | Actualizar parcialmente |
| DELETE | /api/v1/medical-services/:id | ADMIN | Borrado lógico |

### Parámetros de filtrado (GET /medical-services)

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| name | string | Búsqueda parcial insensible a mayúsculas |
| startDate | YYYY-MM-DD | Fecha inicio del rango de disponibilidad |
| endDate | YYYY-MM-DD | Fecha fin del rango de disponibilidad |
| page | number | Número de página (default: 1) |
| limit | number | Registros por página (default: 10, max: 100) |

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| DATABASE_URL | Cadena de conexión Prisma | postgresql://user:pass@host:5432/db |
| POSTGRES_USER | Usuario de PostgreSQL (Docker) | postgres |
| POSTGRES_PASSWORD | Contraseña de PostgreSQL (Docker) | postgres |
| POSTGRES_DB | Nombre de la base de datos (Docker) | medical_api |
| JWT_SECRET | Clave para firmar los tokens | string aleatorio de 32+ caracteres |
| JWT_EXPIRES_IN | Tiempo de expiración del token | 7d |
| APP_PORT | Puerto de la aplicación | 3000 |
| NODE_ENV | Entorno de ejecución | development \| production |

---

## Pruebas

```bash
# Ejecutar pruebas unitarias
npm run test

# Con cobertura
npm run test:cov
```

Los tests cubren `MedicalServicesService` con mocks del repositorio,
verificando tanto los caminos felices como los casos de error
(`NotFoundException`, `BadRequestException`) en todos sus métodos:
`create`, `findAll`, `findOne`, `update` y `remove`.