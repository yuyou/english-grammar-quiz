# Build the frontend, then run everything from one slim Node process.
# Stage 1: frontend build (pnpm + vite)
FROM node:24-alpine AS web
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY tsconfig*.json vite.config.ts index.html ./
COPY src ./src
RUN pnpm build

# Stage 2: runtime — auth/static server (node:http + node:sqlite), no npm deps
FROM node:24-alpine
ENV NODE_ENV=production \
    PORT=8090 \
    DB_PATH=/data/english.db
WORKDIR /app
COPY server ./server
COPY --from=web /app/dist ./dist
EXPOSE 8090
RUN mkdir -p /data && chown node:node /data
VOLUME /data
USER node
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD node -e "fetch('http://127.0.0.1:8090/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server/server.mjs"]
