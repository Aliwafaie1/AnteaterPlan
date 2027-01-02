
# Stage 1: Build the React application
FROM node:26-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ARG VITE_API_URL=/api/v1

ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build


# Stage 2: Serve production assets
FROM nginx:stable-alpine

COPY nginx.conf \
    /etc/nginx/conf.d/default.conf

COPY --from=builder \
    /app/dist \
    /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
