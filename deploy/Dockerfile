FROM node:22-bookworm-slim AS frontend
WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:22-bookworm-slim AS api
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4000
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY backend/src ./src
COPY backend/scripts ./scripts
COPY backend/migrations ./migrations
COPY src/domain /app/src/domain
COPY src/data /app/src/data
USER node
EXPOSE 4000
CMD ["node", "src/server.mjs"]

FROM caddy:2-alpine AS web
COPY --from=frontend /workspace/build /srv
COPY deploy/Caddyfile /etc/caddy/Caddyfile
