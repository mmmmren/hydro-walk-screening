# ☁️ HydroWalk 云服务器部署指南

## 🎯 快速部署选项

### 1. Vercel 部署（免费，推荐）

#### 步骤：
1. **准备代码**
   ```bash
   # 创建 vercel.json 配置文件
   cat > vercel.json << EOF
   {
     "version": 2,
     "builds": [
       {
         "src": "mobile-web-app-enhanced.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "/mobile-web-app-enhanced.js"
       }
     ]
   }
   EOF
   ```

2. **部署到 Vercel**
   ```bash
   # 安装 Vercel CLI
   npm i -g vercel
   
   # 登录并部署
   vercel login
   vercel --prod
   ```

3. **获取公网地址**
   - Vercel 会自动分配一个 `.vercel.app` 域名
   - 支持自定义域名

### 2. Railway 部署（简单）

#### 步骤：
1. **访问 Railway**
   - 网址：https://railway.app
   - 使用 GitHub 账号登录

2. **创建项目**
   - 点击 "New Project"
   - 选择 "Deploy from GitHub repo"
   - 连接此代码仓库

3. **配置环境**
   - 设置环境变量：`PORT=3000`
   - Railway 会自动检测 Node.js 项目

### 3. Heroku 部署（经典）

#### 步骤：
1. **创建 Procfile**
   ```bash
   echo "web: node mobile-web-app-enhanced.js" > Procfile
   ```

2. **部署到 Heroku**
   ```bash
   # 安装 Heroku CLI
   brew install heroku/brew/heroku
   
   # 登录并创建应用
   heroku login
   heroku create walk-mini-6-app
   
   # 部署
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

### 4. 阿里云/腾讯云 ECS 部署

#### 服务器配置：
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PM2 (进程管理器)
sudo npm install -g pm2

# 克隆代码
git clone <your-repo-url>
cd walk-mini-6

# 启动应用
pm2 start mobile-web-app-enhanced.js --name "walk-mini-6"
pm2 startup
pm2 save

# 配置 Nginx 反向代理
sudo apt install nginx -y

# 创建 Nginx 配置
sudo tee /etc/nginx/sites-available/walk-mini-6 << EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# 启用站点
sudo ln -s /etc/nginx/sites-available/walk-mini-6 /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 配置 SSL (Let's Encrypt)
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

## 🔒 安全配置

### 环境变量设置
```bash
# 生产环境变量
export NODE_ENV=production
export PORT=3000
export ALLOWED_ORIGINS="https://your-domain.com,https://www.your-domain.com"
```

### 防火墙配置
```bash
# Ubuntu/Debian
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable

# CentOS/RHEL
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

## 📊 监控与日志

### PM2 监控
```bash
# 查看应用状态
pm2 status

# 查看日志
pm2 logs walk-mini-6

# 重启应用
pm2 restart walk-mini-6

# 监控面板
pm2 monit
```

### Nginx 日志
```bash
# 访问日志
sudo tail -f /var/log/nginx/access.log

# 错误日志
sudo tail -f /var/log/nginx/error.log
```

## 🌍 域名配置

### 1. 购买域名
推荐域名提供商：
- 阿里云万网
- 腾讯云
- GoDaddy
- Namecheap

### 2. DNS 配置
```
类型    名称    值
A      @       your-server-ip
A      www     your-server-ip
```

### 3. SSL 证书
```bash
# 自动续期 Let's Encrypt 证书
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

## 📱 移动端优化

### PWA 配置已包含：
- ✅ Service Worker 缓存
- ✅ Web App Manifest
- ✅ 离线支持
- ✅ 添加到主屏幕

### 性能优化：
- ✅ Gzip 压缩
- ✅ 静态资源缓存
- ✅ 响应式设计

## 🎉 部署完成后

用户可以通过以下方式访问：
1. **网页版**：https://your-domain.com
2. **PWA**：添加到手机主屏幕
3. **分享**：直接分享链接给其他用户

---

选择最适合您的部署方案，让全世界的用户都能使用 HydroWalk！
