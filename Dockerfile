# syntax=docker/dockerfile:1
FROM node:22-alpine AS base

# Create non-root app user for security
WORKDIR /app
ENV NODE_ENV=production

# Copy dependency manifests first for better Docker layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application source
COPY . .

# Drop root privileges
RUN chown -R node:node /app
USER node

# Expose Express port (matches server.js process.env.PORT || 3000)
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/ >/dev/null 2>&1 || exit 1

CMD ["npm", "start"]