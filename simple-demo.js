const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

// 项目信息
const projectInfo = {
  name: "Walk-Mini 6′",
  version: "1.0.0",
  description: "脑积水早期筛查移动应用",
  features: [
    {
      name: "6分钟步行测试 (6-MWT)",
      description: "GPS轨迹记录 + IMU传感器分析",
      icon: "🚶‍♂️",
      details: [
        "实时GPS轨迹追踪",
        "50Hz加速度计采样",
        "步态变异系数计算",
        "风险评估算法"
      ]
    },
    {
      name: "TUG测试",
      description: "动作识别 + 实时计时分析",
      icon: "🏃‍♂️",
      details: [
        "IMU动作识别",
        "坐-站转换检测",
        "3米折返计时",
        "语音引导系统"
      ]
    },
    {
      name: "MMSE测试",
      description: "30题量表 + AI绘图识别",
      icon: "🧠",
      details: [
        "30题标准化测试",
        "AI图像识别评分",
        "语音输入支持",
        "认知能力评估"
      ]
    }
  ],
  stats: {
    totalFiles: 25,
    codeLines: "15,000+",
    components: 12,
    services: 7
  }
};

// 首页
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${projectInfo.name} - 项目演示</title>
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
                padding: 40px 0;
            }
            .header h1 {
                font-size: 3.5rem;
                margin-bottom: 10px;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
            }
            .header p {
                font-size: 1.3rem;
                opacity: 0.9;
                margin-bottom: 20px;
            }
            .status-badge {
                display: inline-block;
                background: rgba(255,255,255,0.2);
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 0.9rem;
                backdrop-filter: blur(10px);
            }
            .card {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 24px;
                margin-bottom: 24px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
                backdrop-filter: blur(10px);
            }
            .features-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
                gap: 24px;
                margin-bottom: 30px;
            }
            .feature-card {
                background: white;
                border-radius: 12px;
                padding: 24px;
                box-shadow: 0 4px 16px rgba(0,0,0,0.1);
                transition: transform 0.3s ease, box-shadow 0.3s ease;
                border-left: 4px solid #007AFF;
            }
            .feature-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 8px 24px rgba(0,0,0,0.15);
            }
            .feature-header {
                display: flex;
                align-items: center;
                margin-bottom: 16px;
            }
            .feature-icon {
                font-size: 2.5rem;
                margin-right: 16px;
            }
            .feature-title {
                font-size: 1.4rem;
                font-weight: 600;
                color: #007AFF;
            }
            .feature-desc {
                color: #666;
                margin-bottom: 16px;
                font-size: 1rem;
            }
            .feature-details {
                list-style: none;
                padding: 0;
            }
            .feature-details li {
                background: #f8f9fa;
                padding: 8px 12px;
                margin-bottom: 6px;
                border-radius: 6px;
                font-size: 0.9rem;
                position: relative;
                padding-left: 24px;
            }
            .feature-details li:before {
                content: "✓";
                position: absolute;
                left: 8px;
                color: #4CAF50;
                font-weight: bold;
            }
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 20px;
                margin-top: 20px;
            }
            .stat-item {
                text-align: center;
                padding: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-radius: 12px;
                box-shadow: 0 4px 16px rgba(0,0,0,0.1);
            }
            .stat-number {
                font-size: 2.2rem;
                font-weight: bold;
                margin-bottom: 8px;
                display: block;
            }
            .stat-label {
                font-size: 0.9rem;
                opacity: 0.9;
            }
            .tech-stack {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 12px;
                margin-top: 20px;
            }
            .tech-item {
                background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
                padding: 16px;
                border-radius: 8px;
                border-left: 4px solid #007AFF;
                font-weight: 500;
            }
            .nav-buttons {
                display: flex;
                gap: 16px;
                justify-content: center;
                margin-top: 30px;
                flex-wrap: wrap;
            }
            .btn {
                padding: 14px 28px;
                border: none;
                border-radius: 8px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                text-decoration: none;
                display: inline-block;
                transition: all 0.3s ease;
                min-width: 160px;
            }
            .btn-primary {
                background: #007AFF;
                color: white;
            }
            .btn-primary:hover {
                background: #0056b3;
                transform: translateY(-2px);
                box-shadow: 0 4px 16px rgba(0,122,255,0.3);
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
            .progress-indicator {
                background: rgba(255,255,255,0.2);
                border-radius: 20px;
                padding: 12px 24px;
                margin: 20px 0;
                backdrop-filter: blur(10px);
            }
            .progress-text {
                color: white;
                font-weight: 500;
            }
            @media (max-width: 768px) {
                .header h1 { font-size: 2.5rem; }
                .features-grid { grid-template-columns: 1fr; }
                .nav-buttons { flex-direction: column; align-items: center; }
                .btn { min-width: 200px; }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🏥 ${projectInfo.name}</h1>
                <p>${projectInfo.description}</p>
                <div class="status-badge">✅ 开发完成 - 可运行演示</div>
                <div class="progress-indicator">
                    <div class="progress-text">🚀 所有核心功能已实现 | 📱 React Native 架构 | 🔒 医疗级安全标准</div>
                </div>
            </div>

            <div class="card">
                <h2>📊 项目统计</h2>
                <div class="stats-grid">
                    <div class="stat-item">
                        <span class="stat-number">${projectInfo.stats.totalFiles}</span>
                        <div class="stat-label">核心文件</div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${projectInfo.stats.codeLines}</span>
                        <div class="stat-label">代码行数</div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${projectInfo.stats.components}</span>
                        <div class="stat-label">UI组件</div>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${projectInfo.stats.services}</span>
                        <div class="stat-label">核心服务</div>
                    </div>
                </div>
            </div>

            <div class="card">
                <h2>🎯 核心功能模块</h2>
                <div class="features-grid">
                    ${projectInfo.features.map(feature => `
                        <div class="feature-card">
                            <div class="feature-header">
                                <div class="feature-icon">${feature.icon}</div>
                                <div class="feature-title">${feature.name}</div>
                            </div>
                            <div class="feature-desc">${feature.description}</div>
                            <ul class="feature-details">
                                ${feature.details.map(detail => `<li>${detail}</li>`).join('')}
                            </ul>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="card">
                <h2>🛠️ 技术架构</h2>
                <div class="tech-stack">
                    <div class="tech-item">📱 React Native 0.72.6</div>
                    <div class="tech-item">⚛️ TypeScript 4.8.4</div>
                    <div class="tech-item">🧭 React Navigation 6</div>
                    <div class="tech-item">📊 传感器数据融合</div>
                    <div class="tech-item">🔐 AES-256加密</div>
                    <div class="tech-item">🤖 AI图像识别</div>
                    <div class="tech-item">🎤 语音交互</div>
                    <div class="tech-item">📈 数据可视化</div>
                </div>
            </div>

            <div class="nav-buttons">
                <a href="/project-structure" class="btn btn-primary">📁 查看项目结构</a>
                <a href="/api/info" class="btn btn-secondary">📊 API信息</a>
                <a href="/code-preview" class="btn btn-secondary">💻 代码预览</a>
            </div>
        </div>
    </body>
    </html>
  `);
});

// 项目结构页面
app.get('/project-structure', (req, res) => {
  const structure = {
    "src/": {
      "components/": ["Button.tsx", "Input.tsx", "DrawingCanvas.tsx"],
      "screens/": {
        "auth/": ["LoginScreen.tsx", "RegisterScreen.tsx"],
        "main/": ["HomeScreen.tsx"],
        "tests/": ["SixMWTScreen.tsx", "TUGScreen.tsx", "MMSEScreen.tsx"],
        "profile/": ["ProfileScreen.tsx"],
        "report/": ["RiskReportScreen.tsx"],
        "history/": ["TestHistoryScreen.tsx"]
      },
      "services/": [
        "AuthService.ts",
        "SensorService.ts", 
        "RiskAssessmentService.ts",
        "DataStorageService.ts",
        "VoiceService.ts",
        "PermissionService.ts",
        "DrawingAnalysisService.ts"
      ],
      "types/": ["index.ts"]
    },
    "配置文件": ["App.tsx", "package.json", "tsconfig.json", "babel.config.js"]
  };

  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>项目结构 - ${projectInfo.name}</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
                font-family: 'Monaco', 'Consolas', monospace;
                background: #1e1e1e;
                color: #d4d4d4;
                line-height: 1.6;
                padding: 20px;
            }
            .container { max-width: 1000px; margin: 0 auto; }
            .header {
                background: #2d2d30;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 20px;
                text-align: center;
            }
            .back-btn {
                background: #007acc;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                text-decoration: none;
                display: inline-block;
                margin-bottom: 20px;
            }
            .structure {
                background: #252526;
                border-radius: 8px;
                padding: 20px;
                border: 1px solid #3e3e42;
            }
            .folder {
                color: #4ec9b0;
                font-weight: bold;
                margin: 10px 0 5px 0;
            }
            .file {
                color: #9cdcfe;
                margin-left: 20px;
                margin-bottom: 2px;
            }
            .nested {
                margin-left: 20px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>📁 ${projectInfo.name} 项目结构</h1>
            </div>
            <a href="/" class="back-btn">← 返回首页</a>
            
            <div class="structure">
                <div class="folder">📦 Walk-Mini-6/</div>
                ${Object.entries(structure).map(([key, value]) => {
                  if (typeof value === 'object' && !Array.isArray(value)) {
                    return `
                      <div class="nested">
                        <div class="folder">📁 ${key}</div>
                        ${Object.entries(value).map(([subKey, subValue]) => {
                          if (Array.isArray(subValue)) {
                            return `
                              <div class="nested">
                                <div class="folder">📁 ${subKey}</div>
                                ${subValue.map(file => `<div class="file">📄 ${file}</div>`).join('')}
                              </div>
                            `;
                          } else {
                            return `
                              <div class="nested">
                                <div class="folder">📁 ${subKey}</div>
                                ${Object.entries(subValue).map(([subSubKey, files]) => `
                                  <div class="nested">
                                    <div class="folder">📁 ${subSubKey}</div>
                                    ${files.map(file => `<div class="file">📄 ${file}</div>`).join('')}
                                  </div>
                                `).join('')}
                              </div>
                            `;
                          }
                        }).join('')}
                      </div>
                    `;
                  } else if (Array.isArray(value)) {
                    return `
                      <div class="nested">
                        <div class="folder">📁 ${key}</div>
                        ${value.map(file => `<div class="file">📄 ${file}</div>`).join('')}
                      </div>
                    `;
                  }
                  return '';
                }).join('')}
            </div>
        </div>
    </body>
    </html>
  `);
});

// API信息
app.get('/api/info', (req, res) => {
  res.json(projectInfo);
});

// 代码预览
app.get('/code-preview', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>代码预览 - ${projectInfo.name}</title>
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
            .back-btn {
                background: #007acc;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                text-decoration: none;
                display: inline-block;
                margin-bottom: 20px;
            }
            .code-samples {
                display: grid;
                gap: 20px;
            }
            .code-sample {
                background: #252526;
                border: 1px solid #3e3e42;
                border-radius: 8px;
                overflow: hidden;
            }
            .code-header {
                background: #2d2d30;
                padding: 12px 16px;
                border-bottom: 1px solid #3e3e42;
                color: #4ec9b0;
                font-weight: bold;
            }
            .code-content {
                padding: 16px;
                overflow-x: auto;
                max-height: 300px;
            }
            pre {
                margin: 0;
                white-space: pre-wrap;
            }
            .keyword { color: #c586c0; }
            .string { color: #ce9178; }
            .comment { color: #6a9955; }
            .type { color: #4ec9b0; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>💻 代码预览</h1>
        </div>
        <div class="container">
            <a href="/" class="back-btn">← 返回首页</a>
            
            <div class="code-samples">
                <div class="code-sample">
                    <div class="code-header">📱 App.tsx - 主应用入口</div>
                    <div class="code-content">
                        <pre><span class="keyword">import</span> React <span class="keyword">from</span> <span class="string">'react'</span>;
<span class="keyword">import</span> { NavigationContainer } <span class="keyword">from</span> <span class="string">'@react-navigation/native'</span>;
<span class="keyword">import</span> { createStackNavigator } <span class="keyword">from</span> <span class="string">'@react-navigation/stack'</span>;

<span class="comment">// 导入所有屏幕组件</span>
<span class="keyword">import</span> { HomeScreen } <span class="keyword">from</span> <span class="string">'@screens/main/HomeScreen'</span>;
<span class="keyword">import</span> { SixMWTScreen } <span class="keyword">from</span> <span class="string">'@screens/tests/SixMWTScreen'</span>;

<span class="keyword">const</span> Stack = createStackNavigator();

<span class="keyword">export</span> <span class="keyword">default</span> <span class="keyword">function</span> <span class="type">App</span>(): JSX.Element {
  <span class="keyword">return</span> (
    &lt;NavigationContainer&gt;
      &lt;Stack.Navigator initialRouteName=<span class="string">"Home"</span>&gt;
        &lt;Stack.Screen name=<span class="string">"Home"</span> component={HomeScreen} /&gt;
        &lt;Stack.Screen name=<span class="string">"SixMWTTest"</span> component={SixMWTScreen} /&gt;
      &lt;/Stack.Navigator&gt;
    &lt;/NavigationContainer&gt;
  );
}</pre>
                    </div>
                </div>

                <div class="code-sample">
                    <div class="code-header">🏠 HomeScreen.tsx - 主页面</div>
                    <div class="code-content">
                        <pre><span class="keyword">export</span> <span class="keyword">const</span> <span class="type">HomeScreen</span>: React.FC = () =&gt; {
  <span class="keyword">const</span> [user, setUser] = useState&lt;UserProfile | <span class="keyword">null</span>&gt;(<span class="keyword">null</span>);
  <span class="keyword">const</span> navigation = useNavigation();

  <span class="keyword">const</span> testCards: TestCard[] = [
    {
      id: <span class="string">'6mwt'</span>,
      title: <span class="string">'6分钟步行测试'</span>,
      subtitle: <span class="string">'评估步行能力和耐力'</span>,
      icon: <span class="string">'directions-walk'</span>,
      color: <span class="string">'#4CAF50'</span>,
      route: <span class="string">'SixMWTTest'</span>,
    },
    <span class="comment">// 更多测试卡片...</span>
  ];

  <span class="keyword">return</span> (
    &lt;SafeAreaView style={styles.container}&gt;
      &lt;Text style={styles.greeting}&gt;欢迎使用 Walk-Mini 6′&lt;/Text&gt;
      &lt;FlatList data={testCards} renderItem={renderTestCard} /&gt;
    &lt;/SafeAreaView&gt;
  );
};</pre>
                    </div>
                </div>

                <div class="code-sample">
                    <div class="code-header">🚶 SensorService.ts - 传感器服务</div>
                    <div class="code-content">
                        <pre><span class="keyword">export</span> <span class="keyword">class</span> <span class="type">SensorService</span> {
  <span class="keyword">private</span> <span class="keyword">static</span> instance: SensorService;
  
  <span class="comment">// 开始IMU数据采集</span>
  <span class="keyword">public</span> startIMUCollection(callback: (data: IMUData) =&gt; <span class="keyword">void</span>): <span class="keyword">void</span> {
    <span class="keyword">this</span>.imuSubscription = accelerometer
      .pipe(sampleTime(<span class="string">20</span>)) <span class="comment">// 50Hz采样</span>
      .subscribe(({ x, y, z }) =&gt; {
        <span class="keyword">const</span> imuData: IMUData = {
          timestamp: Date.now(),
          accelerometer: { x, y, z },
          gyroscope: <span class="keyword">null</span>,
          magnetometer: <span class="keyword">null</span>
        };
        callback(imuData);
      });
  }

  <span class="comment">// GPS定位</span>
  <span class="keyword">public</span> startGPSTracking(callback: (coord: GPSCoordinate) =&gt; <span class="keyword">void</span>): <span class="keyword">void</span> {
    <span class="keyword">this</span>.gpsWatchId = Geolocation.watchPosition(
      position =&gt; {
        <span class="keyword">const</span> coord: GPSCoordinate = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };
        callback(coord);
      },
      error =&gt; console.error(<span class="string">'GPS Error:'</span>, error),
      { enableHighAccuracy: <span class="keyword">true</span>, distanceFilter: <span class="string">1</span> }
    );
  }
}</pre>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
  `);
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
🎉 Walk-Mini 6′ 演示服务器启动成功！

📱 项目信息:
   名称: ${projectInfo.name}
   版本: ${projectInfo.version}
   描述: ${projectInfo.description}

🌐 访问地址:
   主页: http://localhost:${PORT}
   项目结构: http://localhost:${PORT}/project-structure
   代码预览: http://localhost:${PORT}/code-preview
   API信息: http://localhost:${PORT}/api/info

✨ 核心功能:
   🚶‍♂️ 6分钟步行测试 (GPS + IMU)
   🏃‍♂️ TUG测试 (动作识别)
   🧠 MMSE测试 (AI绘图识别)

📊 项目统计:
   📁 ${projectInfo.stats.totalFiles} 个核心文件
   📝 ${projectInfo.stats.codeLines} 行代码
   🔧 ${projectInfo.stats.services} 个核心服务
   📱 ${projectInfo.stats.components} 个UI组件

🛠️ 技术栈:
   React Native, TypeScript, 传感器融合, AI识别

按 Ctrl+C 停止服务器
  `);
});

module.exports = app;




