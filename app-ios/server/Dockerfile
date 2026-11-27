# Cách Railway dựng server 1v1. Chỉ lấy đúng phần cần thiết: thư mục server
# và bộ luật chơi dùng chung (src/engine, src/net/protocol.ts).
FROM node:22-alpine
WORKDIR /app

COPY server/package.json server/package-lock.json* ./server/
RUN cd server && npm ci --no-audit --no-fund

COPY server ./server
COPY src/engine ./src/engine
COPY src/net/protocol.ts src/net/groupProtocol.ts src/net/practiceHistory.ts ./src/net/
COPY src/training/catalog.json src/training/types.ts src/training/batchPolicy.ts src/training/speedGoals.ts src/training/extendedLibrary.ts src/training/operationTypes.ts src/training/towerTypes.ts src/training/operationFlow.ts ./src/training/

WORKDIR /app/server
ENV NODE_ENV=production TRAINING_LIBRARY_ENABLED=1
CMD ["node", "--import", "tsx", "boot.ts"]
