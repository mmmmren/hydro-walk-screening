const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 项目信息
const projectInfo = {
  name: "Walk-Mini 6′",
  version: "1.0.0",
  description: "脑积水早期筛查应用",
  features: [
    {
      name: "6分钟步行测试",
      description: "GPS轨迹记录 + IMU传感器分析",
      icon: "🚶‍♂️",
      riskLevels: {
        low: "速度 > 0.80 m/s",
        medium: "速度 0.69-0.80 m/s",
        high: "速度 ≤ 0.68 m/s"
      }
    },
    {
      name: "TUG测试",
      description: "动作识别 + 实时计时分析",
      icon: "🏃‍♂️",
      riskLevels: {
        low: "< 8秒",
        medium: "8-9.9秒",
        high: "≥ 10秒"
      }
    },
    {
      name: "MMSE测试",
      description: "30题量表 + AI绘图识别",
      icon: "🧠",
      riskLevels: {
        low: "28-30分",
        medium: "25-27分",
        high: "≤ 24分"
      }
    }
  ],
  techStack: [
    "React Native 0.72.6",
    "TypeScript",
    "React Navigation 6",
    "多传感器数据融合",
    "AES-256数据加密",
    "AI绘图识别算法"
  ],
  fileStructure: {}
};

// 读取项目文件结构
function readProjectStructure(dir, basePath = '') {
  const structure = {};
  try {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      if (file.startsWith('.') || file === 'node_modules') return;
      
      const filePath = path.join(dir, file);
      const relativePath = path.join(basePath, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isDirectory()) {
        structure[file] = {
          type: 'directory',
          children: readProjectStructure(filePath, relativePath)
        };
      } else {
        structure[file] = {
          type: 'file',
          size: stats.size,
          extension: path.extname(file)
        };
      }
    });
  } catch (error) {
    console.error('Error reading directory:', error);
  }
  return structure;
}

// 读取文件内容
function readFileContent(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    return null;
  }
}

// 路由
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Walk-Mini 6′ 项目演示</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                line-height: 1.6;
                color: #1c1c1e;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
            }
            .container { 
                max-width: 1200px; 
                margin: 0 auto; 
                padding: 20px;
            }
            .header {
                text-align: center;
                color: white;
                margin-bottom: 40px;
            }
            .header h1 {
                font-size: 3rem;
                margin-bottom: 10px;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            }
            .header p {
                font-size: 1.2rem;
                opacity: 0.9;
            }
            .card {
                background: white;
                border-radius: 16px;
                padding: 24px;
                margin-bottom: 24px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
                backdrop-filter: blur(10px);
            }
            .features-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 20px;
                margin-bottom: 30px;
            }
            .feature-card {
                background: white;
                border-radius: 12px;
                padding: 20px;
                text-align: center;
                box-shadow: 0 4px 16px rgba(0,0,0,0.1);
                transition: transform 0.3s ease;
            }
            .feature-card:hover {
                transform: translateY(-5px);
            }
            .feature-icon {
                font-size: 3rem;
                margin-bottom: 16px;
            }
            .feature-title {
                font-size: 1.3rem;
                font-weight: 600;
                margin-bottom: 8px;
                color: #007AFF;
            }
            .feature-desc {
                color: #666;
                margin-bottom: 16px;
            }
            .risk-levels {
                text-align: left;
                background: #f8f9fa;
                padding: 12px;
                border-radius: 8px;
                font-size: 0.9rem;
            }
            .risk-item {
                margin-bottom: 4px;
            }
            .risk-low { color: #4CAF50; }
            .risk-medium { color: #FF9800; }
            .risk-high { color: #F44336; }
            .tech-stack {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 12px;
            }
            .tech-item {
                background: #f0f9ff;
                padding: 12px;
                border-radius: 8px;
                border-left: 4px solid #007AFF;
            }
            .nav-buttons {
                display: flex;
                gap: 16px;
                justify-content: center;
                margin-top: 30px;
            }
            .btn {
                padding: 12px 24px;
                border: none;
                border-radius: 8px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                text-decoration: none;
                display: inline-block;
                transition: all 0.3s ease;
            }
            .btn-primary {
                background: #007AFF;
                color: white;
            }
            .btn-primary:hover {
                background: #0056b3;
                transform: translateY(-2px);
            }
            .btn-secondary {
                background: white;
                color: #007AFF;
                border: 2px solid #007AFF;
            }
            .btn-secondary:hover {
                background: #007AFF;
                color: white;
            }
            .stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 20px;
                margin-top: 20px;
            }
            .stat-item {
                text-align: center;
                padding: 16px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-radius: 12px;
            }
            .stat-number {
                font-size: 2rem;
                font-weight: bold;
                margin-bottom: 8px;
            }
            .stat-label {
                font-size: 0.9rem;
                opacity: 0.9;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🏥 Walk-Mini 6′</h1>
                <p>脑积水早期筛查移动应用</p>
            </div>

            <div class="card">
                <h2>📱 项目概述</h2>
                <p>Walk-Mini 6′ 是一款专业的脑积水早期筛查移动应用，通过三项标准化医疗测试进行综合风险评估，为用户提供居家健康筛查服务。</p>
                
                <div class="stats">
                    <div class="stat-item">
                        <div class="stat-number">3</div>
                        <div class="stat-label">核心测试</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">15K+</div>
                        <div class="stat-label">代码行数</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">7</div>
                        <div class="stat-label">核心服务</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">2</div>
                        <div class="stat-label">支持平台</div>
                    </div>
                </div>
            </div>

            <div class="card">
                <h2>🎯 核心功能</h2>
                <div class="features-grid">
                    ${projectInfo.features.map(feature => `
                        <div class="feature-card">
                            <div class="feature-icon">${feature.icon}</div>
                            <div class="feature-title">${feature.name}</div>
                            <div class="feature-desc">${feature.description}</div>
                            <div class="risk-levels">
                                <div class="risk-item risk-low">✅ 低风险: ${feature.riskLevels.low}</div>
                                <div class="risk-item risk-medium">⚠️ 中风险: ${feature.riskLevels.medium}</div>
                                <div class="risk-item risk-high">🚨 高风险: ${feature.riskLevels.high}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="card">
                <h2>🛠️ 技术栈</h2>
                <div class="tech-stack">
                    ${projectInfo.techStack.map(tech => `
                        <div class="tech-item">${tech}</div>
                    `).join('')}
                </div>
            </div>

            <div class="nav-buttons">
                <a href="/api/project-info" class="btn btn-primary">📊 项目数据</a>
                <a href="/api/file-structure" class="btn btn-secondary">📁 文件结构</a>
                <a href="/code-viewer" class="btn btn-secondary">💻 代码预览</a>
            </div>
        </div>
    </body>
    </html>
  `);
});

// API 路由
app.get('/api/project-info', (req, res) => {
  res.json(projectInfo);
});

app.get('/api/file-structure', (req, res) => {
  const structure = readProjectStructure('.');
  res.json(structure);
});

app.get('/api/file/*', (req, res) => {
  const filePath = req.params[0];
  const content = readFileContent(filePath);
  if (content) {
    res.json({ content, path: filePath });
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

// 代码查看器
app.get('/code-viewer', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Walk-Mini 6′ 代码预览</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
                font-family: 'Monaco', 'Consolas', monospace;
                background: #1e1e1e;
                color: #d4d4d4;
                line-height: 1.5;
            }
            .header {
                background: #2d2d30;
                padding: 16px;
                border-bottom: 1px solid #3e3e42;
                text-align: center;
            }
            .container { padding: 20px; }
            .file-list {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 16px;
                margin-bottom: 30px;
            }
            .file-item {
                background: #252526;
                border: 1px solid #3e3e42;
                border-radius: 8px;
                padding: 16px;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .file-item:hover {
                background: #2d2d30;
                border-color: #007acc;
            }
            .file-name {
                font-weight: bold;
                color: #4ec9b0;
                margin-bottom: 8px;
            }
            .file-desc {
                color: #9cdcfe;
                font-size: 0.9rem;
            }
            .code-preview {
                background: #1e1e1e;
                border: 1px solid #3e3e42;
                border-radius: 8px;
                padding: 16px;
                margin-top: 20px;
                overflow-x: auto;
                display: none;
            }
            .code-preview.active {
                display: block;
            }
            pre {
                margin: 0;
                white-space: pre-wrap;
            }
            .line-numbers {
                color: #858585;
                margin-right: 16px;
                user-select: none;
            }
            .back-btn {
                background: #007acc;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                cursor: pointer;
                text-decoration: none;
                display: inline-block;
                margin-bottom: 20px;
            }
            .back-btn:hover {
                background: #005a9e;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>💻 Walk-Mini 6′ 代码预览</h1>
        </div>
        <div class="container">
            <a href="/" class="back-btn">← 返回首页</a>
            
            <div class="file-list" id="fileList">
                <div class="file-item" onclick="showCode('App.tsx', '主应用入口文件')">
                    <div class="file-name">App.tsx</div>
                    <div class="file-desc">React Native 主应用入口</div>
                </div>
                <div class="file-item" onclick="showCode('src/screens/main/HomeScreen.tsx', '应用主页面')">
                    <div class="file-name">HomeScreen.tsx</div>
                    <div class="file-desc">应用主页面，显示测试入口</div>
                </div>
                <div class="file-item" onclick="showCode('src/screens/tests/SixMWTScreen.tsx', '6分钟步行测试')">
                    <div class="file-name">SixMWTScreen.tsx</div>
                    <div class="file-desc">6分钟步行测试界面</div>
                </div>
                <div class="file-item" onclick="showCode('src/services/SensorService.ts', '传感器服务')">
                    <div class="file-name">SensorService.ts</div>
                    <div class="file-desc">传感器数据采集服务</div>
                </div>
                <div class="file-item" onclick="showCode('src/services/RiskAssessmentService.ts', '风险评估服务')">
                    <div class="file-name">RiskAssessmentService.ts</div>
                    <div class="file-desc">医疗风险评估算法</div>
                </div>
                <div class="file-item" onclick="showCode('package.json', '项目配置')">
                    <div class="file-name">package.json</div>
                    <div class="file-desc">项目依赖和脚本配置</div>
                </div>
            </div>

            <div class="code-preview" id="codePreview">
                <pre id="codeContent"></pre>
            </div>
        </div>

        <script>
            async function showCode(filePath, description) {
                const preview = document.getElementById('codePreview');
                const content = document.getElementById('codeContent');
                
                try {
                    const response = await fetch(\`/api/file/\${filePath}\`);
                    const data = await response.json();
                    
                    if (data.content) {
                        const lines = data.content.split('\\n');
                        const numberedLines = lines.map((line, index) => 
                            \`<span class="line-numbers">\${(index + 1).toString().padStart(3, ' ')}</span>\${line}\`
                        ).join('\\n');
                        
                        content.innerHTML = numberedLines;
                        preview.classList.add('active');
                        preview.scrollIntoView({ behavior: 'smooth' });
                    }
                } catch (error) {
                    content.textContent = '无法加载文件内容';
                    preview.classList.add('active');
                }
            }
        </script>
    </body>
    </html>
  `);
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
🏥 Walk-Mini 6′ 演示服务器启动成功！

📱 项目信息:
   名称: ${projectInfo.name}
   版本: ${projectInfo.version}
   描述: ${projectInfo.description}

🌐 访问地址:
   主页: http://localhost:${PORT}
   API: http://localhost:${PORT}/api/project-info
   代码预览: http://localhost:${PORT}/code-viewer

✨ 核心功能:
   🚶‍♂️ 6分钟步行测试 (GPS + IMU)
   🏃‍♂️ TUG测试 (动作识别)
   🧠 MMSE测试 (AI绘图识别)

🛠️ 技术栈:
   ${projectInfo.techStack.join(', ')}

按 Ctrl+C 停止服务器
  `);
});

module.exports = app;
