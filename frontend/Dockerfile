FROM node:20-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/templates/default.conf.template

# BACKEND_URL se sustituye al arrancar (nginx:alpine corre envsubst
# sobre /etc/nginx/templates automáticamente). Mismo artefacto,
# distinto backend según el experimento.
ENV BACKEND_URL=http://backend:8080

EXPOSE 8080
