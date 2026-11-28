# inherit on a server: Next.js plus the system Chromium for reading websites and rendering images.
# Brands live in /app/data, which must be a volume; an empty volume is seeded with the demo brands.
FROM node:25-bookworm AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:25-bookworm-slim AS run
RUN apt-get update \
  && apt-get install -y --no-install-recommends chromium fonts-noto-core fonts-noto-color-emoji ca-certificates tini curl \
  && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    CHROME_PATH=/usr/bin/chromium \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /app /app
RUN mkdir -p /app/data && chown node:node /app/data
USER node
EXPOSE 3000
# Reachable is healthy: an access-code 401 must not fail the deployment.
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then((r) => process.exit(r.status < 500 ? 0 : 1)).catch(() => process.exit(1))"
# tini as PID 1 reaps Chromium's helper processes. Keep-alive stays open longer than Traefik's 90 s idle timeout.
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["sh", "-c", "node scripts/seed.ts && exec node_modules/.bin/next start -p 3000 -H 0.0.0.0 --keepAliveTimeout 100000"]
