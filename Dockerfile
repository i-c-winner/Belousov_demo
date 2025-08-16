# Этап сборки
FROM node:24-alpine AS builder

WORKDIR /app

# Копируем package.json и package-lock.json для установки зависимостей
COPY package.json package-lock.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем оставшийся код приложения
COPY . .

# Собираем приложение Next.js
# Если у вас другой скрипт сборки, измените `npm run build`
RUN npm run build

# Этап выполнения (production)
FROM node:24-alpine AS runner

WORKDIR /app

# Устанавливаем production зависимости, если они нужны для запуска (Next.js часто требует)
COPY package.json package-lock.json ./
RUN npm install --only=production

# Копируем собранные файлы из этапа сборки
# Если Next.js настроен на standalone output, путь может быть другим (например, .next/standalone)
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public
COPY --from=builder /app/.env ./.env
COPY --from=builder /app/logs ./logs

# Открываем порт, который использует ваше приложение (по умолчанию для Next.js это 3000)
EXPOSE 3000

# Команда для запуска приложения
# Измените на вашу команду запуска, если она отличается
CMD ["npm", "run", "start"]