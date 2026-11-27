# Cách Railway dựng server 1v1. Chỉ lấy đúng phần cần thiết: thư mục server
# và bộ luật chơi dùng chung (src/engine, src/net/protocol.ts).
FROM node:22-alpine
WORKDIR /app

COPY server/package.json server/package-lock.json* ./server/
RUN cd server && npm ci --no-audit --no-fund

COPY server ./server
COPY src/engine ./src/engine
COPY src/training/catalog.json src/training/types.ts src/training/batchPolicy.ts ./src/training/
COPY src/net/protocol.ts src/net/groupProtocol.ts src/net/practiceHistory.ts ./src/net/

WORKDIR /app/server
ENV NODE_ENV=production
CMD ["node", "--import", "tsx", "boot.ts"]
