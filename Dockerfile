FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production API_HOST=0.0.0.0 API_PORT=8787
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/src/data/portfolio.ts /app/src/data/knowledge.ts ./src/data/
COPY --from=build /app/src/lib/sse.ts ./src/lib/sse.ts
USER node
EXPOSE 8787
HEALTHCHECK --interval=12s --timeout=5s --start-period=5s CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||process.env.API_PORT||8787)+'/api/status').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node","server/src/index.ts"]
