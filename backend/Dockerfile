FROM node:22-alpine

WORKDIR /app

# Dependencias primero, para aprovechar la caché
COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm install --omit=dev

# Código (misma estructura que en vuestro PC)
WORKDIR /app
COPY backend/ ./backend/
COPY frontend/ ./frontend/

WORKDIR /app/backend
EXPOSE 3000
CMD ["npm", "start"]