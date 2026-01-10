# App Container for Home Weather Map
# This container is for running the application in production/runtime mode
FROM oven/bun:1.3

WORKDIR /app

COPY . .

RUN bun install --production

EXPOSE 3000

CMD ["bun", "run", "start"]
