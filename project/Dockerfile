FROM node:24-bookworm AS build
WORKDIR /app
COPY . .
RUN npm install --no-audit --no-fund && npm run lab:prepare && npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json units.js ./
COPY server ./server
RUN mkdir -p /data /backups && chown node:node /data /backups
USER node
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4173 DB_PATH=/data/logiclab.sqlite
CMD ["node","server/start.js"]
