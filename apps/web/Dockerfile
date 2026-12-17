# Stage 1: Build static React/Vite bundle
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .

ARG VITE_APP_ENV=production
ARG VITE_API_URL=http://localhost:8080/api/v1
ARG VITE_ALLOWED_DOMAIN=uce.edu.ec

ENV VITE_APP_ENV=$VITE_APP_ENV
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ALLOWED_DOMAIN=$VITE_ALLOWED_DOMAIN

RUN npm run build

# Stage 2: Serve only compiled dist/ artifacts via Nginx (no src/ or node_modules/)
FROM nginx:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
