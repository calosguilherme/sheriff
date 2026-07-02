# Build o frontend estático (React/Vite) e depois roda o backend (Express + ws), que também
# serve os arquivos do frontend — um único serviço/porta, sem precisar de CORS ou host separado.

FROM node:20-alpine AS build
WORKDIR /app

COPY shared ./shared
COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN cd frontend && npm ci

COPY frontend ./frontend
RUN cd frontend && npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY shared ./shared
COPY backend ./backend
COPY --from=build /app/frontend/dist ./frontend/dist

WORKDIR /app/backend
RUN npm ci --omit=dev

EXPOSE 4000
CMD ["npm", "start"]
