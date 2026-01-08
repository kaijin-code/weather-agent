# 使用官方 Bun 镜像
FROM oven/bun:1 AS base
WORKDIR /app

# 安装依赖
FROM base AS install
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# 运行阶段
FROM base AS release

# 设置时区为上海
ENV TZ=Asia/Shanghai
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

COPY --from=install /app/node_modules ./node_modules
COPY src ./src
COPY package.json ./

EXPOSE 7001

CMD ["bun", "run", "src/index.ts"]
