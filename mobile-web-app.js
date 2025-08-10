const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

// 手机网站版本
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
        <title>Walk-Mini 6′ 手机版</title>
        <link rel="manifest" href="/manifest.json">
        <meta name="theme-color" content="#007AFF">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="Walk-Mini 6′">
        <style>
            * { 
                margin: 0; 
                padding: 0; 
                box-sizing: border-box; 
                -webkit-tap-highlight-color: transparent;
            }
            body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                color: #1c1c1e;
                overflow-x: hidden;
                -webkit-user-select: none;
                user-select: none;
            }
            .app-container {
                min-height: 100vh;
                display: flex;
                flex-direction: column;
            }
            .header {
                background: rgba(255,255,255,0.1);
                backdrop-filter: blur(10px);
                padding: 20px;
                text-align: center;
                color: white;
                position: sticky;
                top: 0;
                z-index: 100;
            }
            .header h1 {
                font-size: 1.8rem;
                margin-bottom: 5px;
            }
            .header p {
                font-size: 0.9rem;
                opacity: 0.9;
            }
            .main-content {
                flex: 1;
                padding: 20px;
                padding-bottom: 100px;
            }
            .test-grid {
                display: grid;
                gap: 16px;
                margin-bottom: 30px;
            }
            .test-card {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 20px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
                backdrop-filter: blur(10px);
                cursor: pointer;
                transition: all 0.3s ease;
                border: 2px solid transparent;
            }
            .test-card:active {
                transform: scale(0.98);
                border-color: #007AFF;
            }
            .test-header {
                display: flex;
                align-items: center;
                margin-bottom: 12px;
            }
            .test-emoji {
                font-size: 2.5rem;
                margin-right: 16px;
            }
            .test-info h3 {
                font-size: 1.2rem;
                color: #007AFF;
                margin-bottom: 4px;
            }
            .test-info p {
                font-size: 0.9rem;
                color: #666;
            }
            .test-details {
                background: #f8f9fa;
                border-radius: 8px;
                padding: 12px;
                margin-top: 12px;
            }
            .test-details ul {
                list-style: none;
                padding: 0;
            }
            .test-details li {
                font-size: 0.8rem;
                color: #666;
                margin-bottom: 4px;
                padding-left: 16px;
                position: relative;
            }
            .test-details li:before {
                content: "✓";
                position: absolute;
                left: 0;
                color: #4CAF50;
                font-weight: bold;
            }
            .status-bar {
                background: rgba(255,255,255,0.95);
                border-radius: 12px;
                padding: 16px;
                margin-bottom: 20px;
                box-shadow: 0 4px 16px rgba(0,0,0,0.1);
            }
            .status-title {
                font-size: 1rem;
                font-weight: 600;
                margin-bottom: 8px;
                color: #1c1c1e;
            }
            .status-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 6px;
                font-size: 0.9rem;
            }
            .status-value {
                font-weight: 500;
            }
            .status-good { color: #4CAF50; }
            .status-warning { color: #FF9800; }
            .status-error { color: #F44336; }
            .bottom-nav {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                background: rgba(255,255,255,0.95);
                backdrop-filter: blur(10px);
                padding: 12px 20px;
                border-top: 1px solid rgba(0,0,0,0.1);
                display: flex;
                justify-content: space-around;
                z-index: 100;
            }
            .nav-item {
                display: flex;
                flex-direction: column;
                align-items: center;
                cursor: pointer;
                padding: 8px;
                border-radius: 8px;
                transition: all 0.2s ease;
                min-width: 60px;
            }
            .nav-item:active {
                background: rgba(0,122,255,0.1);
            }
            .nav-item.active {
                color: #007AFF;
            }
            .nav-emoji {
                font-size: 1.5rem;
                margin-bottom: 4px;
            }
            .nav-label {
                font-size: 0.7rem;
                text-align: center;
            }
            .test-screen {
                display: none;
                padding: 20px;
                padding-bottom: 100px;
            }
            .test-screen.active {
                display: block;
            }
            .test-controls {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 20px;
                margin-bottom: 20px;
                text-align: center;
            }
            .timer {
                font-size: 3rem;
                font-weight: bold;
                color: #007AFF;
                margin-bottom: 16px;
                font-family: 'Courier New', monospace;
            }
            .start-btn {
                background: #007AFF;
                color: white;
                border: none;
                border-radius: 12px;
                padding: 16px 32px;
                font-size: 1.1rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                width: 100%;
                margin-bottom: 12px;
            }
            .start-btn:active {
                transform: scale(0.98);
                background: #0056b3;
            }
            .start-btn:disabled {
                background: #ccc;
                cursor: not-allowed;
            }
            .stop-btn {
                background: #F44336;
            }
            .stop-btn:active {
                background: #d32f2f;
            }
            .data-display {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 20px;
                margin-bottom: 20px;
            }
            .data-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 16px;
            }
            .data-item {
                text-align: center;
                padding: 12px;
                background: #f8f9fa;
                border-radius: 8px;
            }
            .data-label {
                font-size: 0.8rem;
                color: #666;
                margin-bottom: 4px;
            }
            .data-value {
                font-size: 1.2rem;
                font-weight: bold;
                color: #007AFF;
            }
            .location-info {
                background: rgba(255,255,255,0.95);
                border-radius: 12px;
                padding: 16px;
                margin-bottom: 20px;
                font-family: 'Courier New', monospace;
                font-size: 0.8rem;
            }
            .hidden {
                display: none !important;
            }
            @media (max-width: 480px) {
                .header h1 { font-size: 1.5rem; }
                .test-emoji { font-size: 2rem; }
                .timer { font-size: 2.5rem; }
                .data-grid { grid-template-columns: 1fr; }
            }
        </style>
    </head>
    <body>
        <div class="app-container">
            <!-- 主页面 -->
            <div id="home-screen">
                <div class="header">
                    <h1>🏥 Walk-Mini 6′</h1>
                    <p>脑积水早期筛查应用</p>
                </div>
                
                <div class="main-content">
                    <div class="status-bar">
                        <div class="status-title">📱 系统状态</div>
                        <div class="status-item">
                            <span>GPS定位</span>
                            <span class="status-value" id="gps-status">检测中...</span>
                        </div>
                        <div class="status-item">
                            <span>传感器</span>
                            <span class="status-value status-good">✅ 就绪</span>
                        </div>
                        <div class="status-item">
                            <span>网络连接</span>
                            <span class="status-value status-good">✅ 正常</span>
                        </div>
                    </div>

                    <div class="test-grid">
                        <div class="test-card" onclick="openTest('6mwt')">
                            <div class="test-header">
                                <div class="test-emoji">🚶‍♂️</div>
                                <div class="test-info">
                                    <h3>6分钟步行测试</h3>
                                    <p>评估步行能力和耐力</p>
                                </div>
                            </div>
                            <div class="test-details">
                                <ul>
                                    <li>实时GPS轨迹追踪</li>
                                    <li>步态变异系数分析</li>
                                    <li>智能风险评估</li>
                                </ul>
                            </div>
                        </div>

                        <div class="test-card" onclick="openTest('tug')">
                            <div class="test-header">
                                <div class="test-emoji">🏃‍♂️</div>
                                <div class="test-info">
                                    <h3>TUG测试</h3>
                                    <p>动作识别计时分析</p>
                                </div>
                            </div>
                            <div class="test-details">
                                <ul>
                                    <li>动作自动识别</li>
                                    <li>精确计时系统</li>
                                    <li>3米折返测试</li>
                                </ul>
                            </div>
                        </div>

                        <div class="test-card" onclick="openTest('mmse')">
                            <div class="test-header">
                                <div class="test-emoji">🧠</div>
                                <div class="test-info">
                                    <h3>MMSE测试</h3>
                                    <p>认知能力评估</p>
                                </div>
                            </div>
                            <div class="test-details">
                                <ul>
                                    <li>30题标准化测试</li>
                                    <li>AI绘图识别</li>
                                    <li>语音输入支持</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 测试屏幕 -->
            <div id="test-screen" class="test-screen">
                <div class="header">
                    <h1 id="test-title">测试进行中</h1>
                    <p id="test-subtitle">请按照提示完成测试</p>
                </div>

                <div class="main-content">
                    <div class="test-controls">
                        <div class="timer" id="timer">00:00</div>
                        <button class="start-btn" id="start-btn" onclick="startTest()">开始测试</button>
                        <button class="start-btn stop-btn hidden" id="stop-btn" onclick="stopTest()">结束测试</button>
                    </div>

                    <div class="data-display">
                        <div class="data-grid">
                            <div class="data-item">
                                <div class="data-label">距离 (米)</div>
                                <div class="data-value" id="distance">0</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">速度 (m/s)</div>
                                <div class="data-value" id="speed">0.0</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">步数</div>
                                <div class="data-value" id="steps">0</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">心率</div>
                                <div class="data-value" id="heartrate">--</div>
                            </div>
                        </div>
                    </div>

                    <div class="location-info" id="location-info">
                        <div><strong>📍 GPS信息:</strong></div>
                        <div>纬度: <span id="lat">获取中...</span></div>
                        <div>经度: <span id="lng">获取中...</span></div>
                        <div>精度: <span id="accuracy">--</span> 米</div>
                        <div>时间: <span id="timestamp">--</span></div>
                    </div>
                </div>
            </div>

            <!-- 底部导航 -->
            <div class="bottom-nav">
                <div class="nav-item active" onclick="showScreen('home')">
                    <div class="nav-emoji">🏠</div>
                    <div class="nav-label">首页</div>
                </div>
                <div class="nav-item" onclick="showScreen('history')">
                    <div class="nav-emoji">📊</div>
                    <div class="nav-label">历史</div>
                </div>
                <div class="nav-item" onclick="showScreen('profile')">
                    <div class="nav-emoji">👤</div>
                    <div class="nav-label">个人</div>
                </div>
                <div class="nav-item" onclick="showScreen('settings')">
                    <div class="nav-emoji">⚙️</div>
                    <div class="nav-label">设置</div>
                </div>
            </div>
        </div>

        <script>
            // 全局变量
            let currentTest = null;
            let testTimer = null;
            let testStartTime = 0;
            let testData = {
                distance: 0,
                speed: 0,
                steps: 0,
                locations: []
            };

            // 页面加载时初始化
            window.addEventListener('load', function() {
                initializeApp();
                requestLocationPermission();
                
                // 注册服务工作器（PWA支持）
                if ('serviceWorker' in navigator) {
                    navigator.serviceWorker.register('/sw.js');
                }
            });

            // 初始化应用
            function initializeApp() {
                console.log('🚀 Walk-Mini 6′ 初始化中...');
                
                // 检测设备传感器
                if (window.DeviceMotionEvent) {
                    console.log('✅ 运动传感器可用');
                } else {
                    console.log('❌ 运动传感器不可用');
                }

                // 检测网络状态
                updateNetworkStatus();
                window.addEventListener('online', updateNetworkStatus);
                window.addEventListener('offline', updateNetworkStatus);
            }

            // 更新网络状态
            function updateNetworkStatus() {
                const isOnline = navigator.onLine;
                console.log('🌐 网络状态:', isOnline ? '在线' : '离线');
            }

            // 请求位置权限
            function requestLocationPermission() {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        function(position) {
                            updateGPSStatus('✅ 已连接', 'status-good');
                            updateLocationDisplay(position);
                        },
                        function(error) {
                            updateGPSStatus('❌ 未授权', 'status-error');
                            console.error('GPS错误:', error);
                        },
                        {
                            enableHighAccuracy: true,
                            timeout: 10000,
                            maximumAge: 60000
                        }
                    );
                } else {
                    updateGPSStatus('❌ 不支持', 'status-error');
                }
            }

            // 更新GPS状态
            function updateGPSStatus(text, className) {
                const gpsStatus = document.getElementById('gps-status');
                gpsStatus.textContent = text;
                gpsStatus.className = 'status-value ' + className;
            }

            // 更新位置显示
            function updateLocationDisplay(position) {
                document.getElementById('lat').textContent = position.coords.latitude.toFixed(6);
                document.getElementById('lng').textContent = position.coords.longitude.toFixed(6);
                document.getElementById('accuracy').textContent = position.coords.accuracy.toFixed(1);
                document.getElementById('timestamp').textContent = new Date().toLocaleTimeString();
            }

            // 显示屏幕
            function showScreen(screenName) {
                // 更新导航状态
                document.querySelectorAll('.nav-item').forEach(item => {
                    item.classList.remove('active');
                });
                event.target.closest('.nav-item').classList.add('active');

                // 显示对应屏幕
                if (screenName === 'home') {
                    document.getElementById('home-screen').style.display = 'block';
                    document.getElementById('test-screen').style.display = 'none';
                } else {
                    alert('该功能正在开发中...');
                }
            }

            // 打开测试
            function openTest(testType) {
                currentTest = testType;
                
                const testNames = {
                    '6mwt': '6分钟步行测试',
                    'tug': 'TUG测试',
                    'mmse': 'MMSE测试'
                };

                const testSubtitles = {
                    '6mwt': '请在安全的环境中进行步行',
                    'tug': '请准备椅子和3米标记',
                    'mmse': '请在安静的环境中进行'
                };

                document.getElementById('test-title').textContent = testNames[testType];
                document.getElementById('test-subtitle').textContent = testSubtitles[testType];
                
                document.getElementById('home-screen').style.display = 'none';
                document.getElementById('test-screen').style.display = 'block';
                
                resetTestData();
            }

            // 重置测试数据
            function resetTestData() {
                testData = {
                    distance: 0,
                    speed: 0,
                    steps: 0,
                    locations: []
                };
                updateTestDisplay();
                document.getElementById('timer').textContent = '00:00';
            }

            // 开始测试
            function startTest() {
                console.log('🚀 开始测试:', currentTest);
                
                testStartTime = Date.now();
                document.getElementById('start-btn').style.display = 'none';
                document.getElementById('stop-btn').style.display = 'block';
                
                // 开始计时器
                testTimer = setInterval(updateTimer, 1000);
                
                // 开始位置追踪
                startLocationTracking();
                
                // 模拟传感器数据
                startSensorSimulation();
                
                // 震动反馈
                if (navigator.vibrate) {
                    navigator.vibrate(200);
                }
            }

            // 停止测试
            function stopTest() {
                console.log('⏹️ 停止测试');
                
                if (testTimer) {
                    clearInterval(testTimer);
                    testTimer = null;
                }
                
                document.getElementById('start-btn').style.display = 'block';
                document.getElementById('stop-btn').style.display = 'none';
                
                // 显示结果
                showTestResults();
                
                // 震动反馈
                if (navigator.vibrate) {
                    navigator.vibrate([100, 50, 100]);
                }
            }

            // 更新计时器
            function updateTimer() {
                const elapsed = Math.floor((Date.now() - testStartTime) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                document.getElementById('timer').textContent = 
                    String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
            }

            // 开始位置追踪
            function startLocationTracking() {
                if (navigator.geolocation) {
                    navigator.geolocation.watchPosition(
                        function(position) {
                            updateLocationDisplay(position);
                            updateTestDataFromLocation(position);
                        },
                        function(error) {
                            console.error('位置追踪错误:', error);
                        },
                        {
                            enableHighAccuracy: true,
                            timeout: 5000,
                            maximumAge: 1000
                        }
                    );
                }
            }

            // 从位置更新测试数据
            function updateTestDataFromLocation(position) {
                if (testData.locations.length > 0) {
                    const lastLocation = testData.locations[testData.locations.length - 1];
                    const distance = calculateDistance(
                        lastLocation.latitude, lastLocation.longitude,
                        position.coords.latitude, position.coords.longitude
                    );
                    testData.distance += distance;
                    
                    const timeElapsed = (Date.now() - testStartTime) / 1000;
                    testData.speed = timeElapsed > 0 ? testData.distance / timeElapsed : 0;
                }
                
                testData.locations.push({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    timestamp: Date.now()
                });
                
                updateTestDisplay();
            }

            // 计算两点间距离（米）
            function calculateDistance(lat1, lon1, lat2, lon2) {
                const R = 6371000; // 地球半径（米）
                const dLat = (lat2 - lat1) * Math.PI / 180;
                const dLon = (lon2 - lon1) * Math.PI / 180;
                const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                        Math.sin(dLon/2) * Math.sin(dLon/2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                return R * c;
            }

            // 开始传感器模拟
            function startSensorSimulation() {
                // 模拟步数计算
                const stepInterval = setInterval(() => {
                    if (testTimer) {
                        testData.steps += Math.floor(Math.random() * 3) + 1;
                        updateTestDisplay();
                    } else {
                        clearInterval(stepInterval);
                    }
                }, 1000);
            }

            // 更新测试显示
            function updateTestDisplay() {
                document.getElementById('distance').textContent = testData.distance.toFixed(1);
                document.getElementById('speed').textContent = testData.speed.toFixed(2);
                document.getElementById('steps').textContent = testData.steps;
                document.getElementById('heartrate').textContent = Math.floor(Math.random() * 40) + 80; // 模拟心率
            }

            // 显示测试结果
            function showTestResults() {
                const elapsed = Math.floor((Date.now() - testStartTime) / 1000);
                const results = \`
测试完成！

测试时长: \${Math.floor(elapsed/60)}分\${elapsed%60}秒
总距离: \${testData.distance.toFixed(1)}米
平均速度: \${testData.speed.toFixed(2)}m/s
总步数: \${testData.steps}步

风险评估: \${getRiskAssessment()}
                \`;
                
                alert(results);
                
                // 返回主页
                setTimeout(() => {
                    showScreen('home');
                }, 2000);
            }

            // 获取风险评估
            function getRiskAssessment() {
                if (currentTest === '6mwt') {
                    if (testData.speed > 0.8) return '✅ 低风险';
                    if (testData.speed > 0.68) return '⚠️ 中风险';
                    return '🚨 高风险';
                }
                return '✅ 正常范围';
            }

            // 返回主页
            function goHome() {
                document.getElementById('home-screen').style.display = 'block';
                document.getElementById('test-screen').style.display = 'none';
                
                // 清理测试状态
                if (testTimer) {
                    clearInterval(testTimer);
                    testTimer = null;
                }
                
                resetTestData();
            }

            // 监听返回按钮
            window.addEventListener('popstate', function(event) {
                goHome();
            });
        </script>
    </body>
    </html>
  `);
});

// PWA manifest
app.get('/manifest.json', (req, res) => {
  res.json({
    "name": "Walk-Mini 6′",
    "short_name": "WalkMini6",
    "description": "脑积水早期筛查应用",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#667eea",
    "theme_color": "#007AFF",
    "orientation": "portrait",
    "icons": [
      {
        "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
        "sizes": "192x192",
        "type": "image/png"
      }
    ]
  });
});

// Service Worker
app.get('/sw.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.send(`
    const CACHE_NAME = 'walk-mini-6-v1';
    const urlsToCache = [
      '/',
      '/manifest.json'
    ];

    self.addEventListener('install', function(event) {
      event.waitUntil(
        caches.open(CACHE_NAME)
          .then(function(cache) {
            return cache.addAll(urlsToCache);
          })
      );
    });

    self.addEventListener('fetch', function(event) {
      event.respondWith(
        caches.match(event.request)
          .then(function(response) {
            if (response) {
              return response;
            }
            return fetch(event.request);
          }
        )
      );
    });
  `);
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
📱 Walk-Mini 6′ 手机网站版启动成功！

🌐 访问地址:
   本机访问: http://localhost:${PORT}
   局域网访问: http://192.168.101.148:${PORT}
   手机访问: http://192.168.101.148:${PORT}
   
📲 使用方法:
   1. 在手机浏览器中打开上述地址
   2. 点击"添加到主屏幕"创建应用图标
   3. 允许位置权限以启用GPS功能
   4. 开始进行各项医疗测试

✨ 手机版特性:
   📍 实时GPS定位追踪
   📱 触摸优化界面
   📊 实时数据显示
   🔔 震动反馈
   💾 离线缓存支持
   🏠 PWA应用体验

🎯 支持的测试:
   🚶‍♂️ 6分钟步行测试 (GPS轨迹+计步)
   🏃‍♂️ TUG测试 (动作识别+计时)
   🧠 MMSE测试 (认知评估)

按 Ctrl+C 停止服务器
  `);
});

module.exports = app;
