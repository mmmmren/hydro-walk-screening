# 使用 Node.js 官方镜像
FROM node:18-alpine

# 设置工作目录
WORKDIR /app

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000

# 复制 package.json (如果存在)
COPY package*.json ./

# 安装依赖 (如果有 package.json)
RUN if [ -f package.json ]; then npm ci --only=production; fi

# 复制应用文件
COPY mobile-web-app-enhanced.js ./
COPY gps-test.html ./

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# 更改文件所有者
RUN chown -R nextjs:nodejs /app
USER nextjs

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["node", "mobile-web-app-enhanced.js"]

