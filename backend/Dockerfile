FROM node:20-alpine

WORKDIR /app

# OpenSSL и libc-совместимость нужны движку Prisma на Alpine (musl)
RUN apk add --no-cache openssl libc6-compat

# Установка зависимостей
COPY package*.json ./
RUN npm install

# Prisma client
COPY prisma ./prisma
RUN npx prisma generate

# Сборка
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

EXPOSE 4000

# Применяем миграции/схему и стартуем
CMD ["sh", "-c", "npx prisma migrate deploy || npx prisma db push --accept-data-loss; npm run seed; node dist/server.js"]
