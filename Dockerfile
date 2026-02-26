# ================================================
# Stage 1: build
# Compila TypeScript y genera el cliente de Prisma.
# ================================================
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY prisma/ ./prisma/
COPY nest-cli.json ./

RUN npm ci

# Generar el cliente de Prisma antes de compilar para que los imports resuelvan correctamente.
RUN npx prisma generate

COPY tsconfig.json ./
COPY src/ ./src/

RUN npm run build

# ================================================
# Stage 2: production
# Imagen final ligera solo con lo necesario para ejecutar.
# ================================================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
COPY prisma/ ./prisma/

# Instalar dependencias de produccion e incluye 'prisma' para poder
# ejecutar migrate deploy al arrancar el contenedor.
RUN npm ci --omit=dev

# Copiar el cliente generado desde el stage de build en lugar de regenerarlo,
# para garantizar que los binarios del query engine corresponden a la arquitectura correcta.
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

COPY --from=builder /app/dist ./dist

EXPOSE 3000

# migrate deploy aplica migraciones pendientes sin generar nuevas.
# Es la operacion segura para entornos de produccion/staging.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]