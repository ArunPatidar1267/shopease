FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

FROM node:20-alpine
WORKDIR /app
RUN addgroup -S shopease && adduser -S shopease -G shopease
COPY --from=builder /app/node_modules ./node_modules
COPY . .
RUN mkdir -p logs && chown -R shopease:shopease /app
USER shopease
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1
CMD ["node", "server.js"]
