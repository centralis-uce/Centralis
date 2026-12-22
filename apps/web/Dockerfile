# Stage 1: Build static React/Vite bundle from monorepo root
FROM node:20-alpine AS builder
WORKDIR /app

# Copy workspace manifests
COPY package.json package-lock.json* ./
COPY apps/web/package.json ./apps/web/
COPY packages/ ./packages/

# Install workspace dependencies
RUN npm ci || npm install

# Copy web source
COPY apps/web/ ./apps/web/

ARG VITE_APP_ENV=production
ARG VITE_API_URL=/api/v1
ARG VITE_ALLOWED_DOMAIN=uce.edu.ec

ENV VITE_APP_ENV=$VITE_APP_ENV
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ALLOWED_DOMAIN=$VITE_ALLOWED_DOMAIN

RUN npm run build --workspace=@centralis/web

# Stage 2: Serve compiled dist/ via Nginx
FROM nginx:1.27-alpine AS runner
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
