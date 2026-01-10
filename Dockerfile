FROM oven/bun:1.3

WORKDIR /app

COPY package.json bun.lock* ./
RUN bun install

COPY . .
RUN bun run build:ui

EXPOSE 3000

CMD ["bun", "run", "index.ts"]
