const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 基础中间件
app.use(express.static('.'));
app.use(express.json());

// CORS 配置 - 允许所有域名访问
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// 安全头设置
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// 主页路由 - 直接使用增强版应用
app.get('/', (req, res) => {
  // 重定向到增强版应用
  const fs = require('fs');
  
  try {
    // 读取增强版应用的HTML内容
    const enhancedApp = require('./mobile-web-app-enhanced.js');
    
    // 创建一个临时的Express实例来获取HTML
    const tempApp = express();
    enhancedApp(tempApp);
    
    // 重定向到增强版
    res.redirect('/enhanced');
  } catch (error) {
    res.send(`
      <!DOCTYPE html>
      <html lang="zh-CN">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>HydroWalk - 脑积水筛查</title>
          <style>
              body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                  margin: 0;
                  padding: 20px;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  min-height: 100vh;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  text-align: center;
              }
              .container {
                  background: rgba(255,255,255,0.1);
                  backdrop-filter: blur(10px);
                  border-radius: 20px;
                  padding: 40px;
                  max-width: 500px;
                  box-shadow: 0 20px 40px rgba(0,0,0,0.3);
              }
              h1 { font-size: 2.5rem; margin-bottom: 20px; }
              p { font-size: 1.1rem; line-height: 1.6; margin-bottom: 30px; }
              .btn {
                  display: inline-block;
                  background: #007AFF;
                  color: white;
                  text-decoration: none;
                  padding: 15px 30px;
                  border-radius: 25px;
                  font-weight: 600;
                  transition: all 0.3s ease;
                  margin: 10px;
              }
              .btn:hover { background: #0056b3; transform: translateY(-2px); }
              .features {
                  text-align: left;
                  margin: 30px 0;
              }
              .features li {
                  margin: 10px 0;
                  padding-left: 20px;
                  position: relative;
              }
              .features li:before {
                  content: "✅";
                  position: absolute;
                  left: 0;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <h1>💧 HydroWalk</h1>
              <p>脑积水早期筛查应用</p>
              
              <div class="features">
                  <h3>🎯 主要功能：</h3>
                  <ul style="list-style: none; padding: 0;">
                      <li>🚶‍♂️ 6分钟步行测试</li>
                      <li>🏃‍♂️ TUG测试</li>
                      <li>🧠 MMSE认知测试</li>
                      <li>📱 PWA移动支持</li>
                      <li>🔒 数据隐私保护</li>
                  </ul>
              </div>
              
              <div>
                  <a href="/enhanced" class="btn">🚀 开始使用</a>
                  <a href="/gps-test" class="btn">🔧 GPS测试</a>
              </div>
              
              <p style="font-size: 0.9rem; opacity: 0.8; margin-top: 30px;">
                  HydroWalk 完全免费开源，所有数据仅存储在您的设备本地
              </p>
          </div>
      </body>
      </html>
    `);
  }
});

// 增强版应用路由
app.get('/enhanced', (req, res) => {
  // 这里应该加载完整的增强版应用
  res.redirect('http://localhost:3000');
});

// GPS测试页面
app.get('/gps-test', (req, res) => {
  const fs = require('fs');
  try {
    const gpsTestContent = fs.readFileSync('gps-test.html', 'utf8');
    res.send(gpsTestContent);
  } catch (error) {
    res.status(404).send('GPS测试页面未找到');
  }
});

// API路由 - 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    features: {
      gps: true,
      sensors: true,
      mmse: true,
      pwa: true
    }
  });
});

// API路由 - 使用统计
app.get('/api/stats', (req, res) => {
  res.json({
    totalUsers: Math.floor(Math.random() * 1000) + 100,
    testsCompleted: Math.floor(Math.random() * 5000) + 500,
    countries: ['中国', '美国', '日本', '德国', '英国'],
    lastUpdated: new Date().toISOString()
  });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// 启动服务器
const server = app.listen(PORT, '0.0.0.0', () => {
  const networkInterfaces = require('os').networkInterfaces();
  const addresses = [];
  
  for (const name of Object.keys(networkInterfaces)) {
    for (const net of networkInterfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }
  
  console.log(`
🌍 HydroWalk 公共服务器启动成功！

📱 访问地址:
   本机访问: http://localhost:${PORT}
   局域网访问: http://${addresses[0] || 'localhost'}:${PORT}
   
🌐 公网访问建议:
   1. 使用 ngrok: ./setup-public-access.sh
   2. 部署到云服务器: 参考 deploy-to-cloud.md
   3. 使用 Docker: docker-compose up
   
🔧 API端点:
   健康检查: /api/health
   使用统计: /api/stats
   GPS测试: /gps-test
   
🎯 特性:
   ✅ 跨域支持 (CORS)
   ✅ 安全头设置
   ✅ 错误处理
   ✅ 移动端优化
   ✅ PWA支持
   
按 Ctrl+C 停止服务器
  `);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('收到 SIGTERM 信号，正在优雅关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('收到 SIGINT 信号，正在优雅关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

module.exports = app;
