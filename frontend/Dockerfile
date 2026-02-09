# Build stage
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom nginx config for SPA if needed (optional, default nginx config might need tweaking for SPA routing)
# We will handle routing in the main nginx proxy, so this internal nginx just serves files.
# However, for SPA inside a container, a basic config to redirect 404 to index.html is good.

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
