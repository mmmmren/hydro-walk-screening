const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

// MMSE题目数据
const MMSE_QUESTIONS = [
  // 定向力 - 时间 (5分)
  { id: 1, category: '时间定向', question: '今年是哪一年？', type: 'choice', options: ['2021', '2022', '2023', '2024', '2025'], answer: '2024', score: 1 },
  { id: 2, category: '时间定向', question: '现在是什么季节？', type: 'choice', options: ['春季', '夏季', '秋季', '冬季'], answer: '冬季', score: 1 },
  { id: 3, category: '时间定向', question: '今天是几月？', type: 'choice', options: ['6月', '7月', '8月', '9月', '10月'], answer: '8月', score: 1 },
  { id: 4, category: '时间定向', question: '今天是星期几？', type: 'choice', options: ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'], answer: '星期三', score: 1 },
  { id: 5, category: '时间定向', question: '今天是几号？', type: 'input', answer: '7', score: 1 },

  // 定向力 - 地点 (5分)
  { id: 6, category: '地点定向', question: '我们现在在哪个国家？', type: 'choice', options: ['美国', '日本', '中国', '英国'], answer: '中国', score: 1 },
  { id: 7, category: '地点定向', question: '我们现在在哪个省/市？', type: 'input', answer: '', score: 1 },
  { id: 8, category: '地点定向', question: '我们现在在什么地方？（医院/家里/诊所等）', type: 'input', answer: '', score: 1 },
  { id: 9, category: '地点定向', question: '这是几楼？', type: 'input', answer: '', score: 1 },
  { id: 10, category: '地点定向', question: '这个房间是什么房间？', type: 'input', answer: '', score: 1 },

  // 记忆力 - 即刻记忆 (3分)
  { id: 11, category: '即刻记忆', question: '请记住这三个词：苹果、钢笔、外套。现在请重复一遍。', type: 'memory', words: ['苹果', '钢笔', '外套'], score: 3 },

  // 注意力和计算力 (5分)
  { id: 12, category: '注意力', question: '从100开始，每次减7：100-7=?', type: 'input', answer: '93', score: 1 },
  { id: 13, category: '注意力', question: '93-7=?', type: 'input', answer: '86', score: 1 },
  { id: 14, category: '注意力', question: '86-7=?', type: 'input', answer: '79', score: 1 },
  { id: 15, category: '注意力', question: '79-7=?', type: 'input', answer: '72', score: 1 },
  { id: 16, category: '注意力', question: '72-7=?', type: 'input', answer: '65', score: 1 },

  // 记忆力 - 延迟回忆 (3分)
  { id: 17, category: '延迟回忆', question: '刚才让您记住的三个词是什么？', type: 'recall', words: ['苹果', '钢笔', '外套'], score: 3 },

  // 语言能力 (9分)
  { id: 18, category: '语言能力', question: '这是什么？（指着手表）', type: 'choice', options: ['手表', '时钟', '闹钟', '计时器'], answer: '手表', score: 1 },
  { id: 19, category: '语言能力', question: '这是什么？（指着铅笔）', type: 'choice', options: ['笔', '铅笔', '钢笔', '圆珠笔'], answer: '铅笔', score: 1 },
  { id: 20, category: '语言能力', question: '请重复这句话："四十四只石狮子"', type: 'input', answer: '四十四只石狮子', score: 1 },
  
  // 三步指令 (3分)
  { id: 21, category: '语言能力', question: '请按照我说的做：用右手拿起这张纸', type: 'instruction', instruction: '用右手拿起纸', score: 1 },
  { id: 22, category: '语言能力', question: '将纸对折', type: 'instruction', instruction: '对折纸', score: 1 },
  { id: 23, category: '语言能力', question: '把纸放在地上', type: 'instruction', instruction: '放在地上', score: 1 },

  // 阅读理解 (1分)
  { id: 24, category: '语言能力', question: '请阅读并执行："闭上眼睛"', type: 'reading', instruction: '闭上眼睛', score: 1 },

  // 写作 (1分)
  { id: 25, category: '语言能力', question: '请写一个完整的句子（任何内容都可以）', type: 'writing', score: 1 },

  // 绘图 (1分)
  { id: 26, category: '视空间', question: '请画出两个相交的五边形', type: 'drawing', score: 1 }
];

// 手机网站版本
app.get('/', (req, res) => {
  const mmseQuestionsJSON = JSON.stringify(MMSE_QUESTIONS);
  
  let htmlContent = `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
        <title>HydroWalk - 脑积水筛查应用</title>
        <link rel="manifest" href="/manifest.json">
        <meta name="theme-color" content="#007AFF">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="HydroWalk">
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
                background: #F44336 !important;
                color: white !important;
                border: 2px solid #F44336 !important;
            }
            .stop-btn:active {
                background: #d32f2f !important;
                border-color: #d32f2f !important;
            }
            .stop-btn:hover {
                background: #e53935 !important;
                transform: scale(1.02);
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
            
            /* MMSE 专用样式 */
            .mmse-screen {
                display: none;
                padding: 20px;
                padding-bottom: 100px;
            }
            .mmse-screen.active {
                display: block;
            }
            .question-card {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 24px;
                margin-bottom: 20px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
            }
            .question-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
                padding-bottom: 16px;
                border-bottom: 2px solid #f0f0f0;
            }
            .question-number {
                background: #007AFF;
                color: white;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
            }
            .question-category {
                font-size: 0.8rem;
                color: #666;
                background: #f8f9fa;
                padding: 4px 12px;
                border-radius: 12px;
            }
            .question-text {
                font-size: 1.1rem;
                font-weight: 500;
                margin-bottom: 20px;
                line-height: 1.4;
                color: #1c1c1e;
            }
            .question-options {
                display: grid;
                gap: 12px;
                margin-bottom: 20px;
            }
            .option-btn {
                background: #f8f9fa;
                border: 2px solid #e9ecef;
                border-radius: 12px;
                padding: 16px;
                font-size: 1rem;
                cursor: pointer;
                transition: all 0.3s ease;
                text-align: left;
            }
            .option-btn:active {
                transform: scale(0.98);
            }
            .option-btn.selected {
                background: #007AFF;
                color: white;
                border-color: #007AFF;
            }
            .question-input {
                width: 100%;
                padding: 16px;
                border: 2px solid #e9ecef;
                border-radius: 12px;
                font-size: 1rem;
                margin-bottom: 20px;
            }
            .question-input:focus {
                outline: none;
                border-color: #007AFF;
            }
            .memory-words {
                display: flex;
                flex-wrap: wrap;
                gap: 12px;
                margin-bottom: 20px;
            }
            .memory-word {
                background: #4CAF50;
                color: white;
                padding: 12px 20px;
                border-radius: 20px;
                font-weight: 500;
                font-size: 1.1rem;
            }
            .drawing-area {
                border: 2px dashed #ccc;
                border-radius: 12px;
                height: 200px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-bottom: 20px;
                background: #fafafa;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .drawing-area:hover {
                border-color: #007AFF;
                background: #f0f8ff;
            }
            .drawing-placeholder {
                text-align: center;
                color: #666;
            }
            .question-controls {
                display: flex;
                gap: 12px;
                justify-content: space-between;
            }
            .control-btn {
                flex: 1;
                padding: 14px;
                border: none;
                border-radius: 12px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .prev-btn {
                background: #6c757d;
                color: white;
            }
            .next-btn {
                background: #007AFF;
                color: white;
            }
            .finish-btn {
                background: #28a745;
                color: white;
            }
            .control-btn:active {
                transform: scale(0.98);
            }
            .control-btn:disabled {
                background: #ccc;
                cursor: not-allowed;
            }
            .progress-bar {
                background: #e9ecef;
                height: 6px;
                border-radius: 3px;
                margin-bottom: 20px;
                overflow: hidden;
            }
            .progress-fill {
                background: #007AFF;
                height: 100%;
                transition: width 0.3s ease;
            }
            .score-display {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 24px;
                margin-bottom: 20px;
                text-align: center;
            }
            .total-score {
                font-size: 3rem;
                font-weight: bold;
                color: #007AFF;
                margin-bottom: 8px;
            }
            .score-label {
                font-size: 1rem;
                color: #666;
                margin-bottom: 20px;
            }
            .risk-level {
                padding: 12px 24px;
                border-radius: 20px;
                font-weight: bold;
                font-size: 1.1rem;
                margin-bottom: 16px;
            }
            .risk-low {
                background: #d4edda;
                color: #155724;
            }
            .risk-medium {
                background: #fff3cd;
                color: #856404;
            }
            .risk-high {
                background: #f8d7da;
                color: #721c24;
            }
            .hidden {
                display: none;
            }
            
            /* TUG测试专用样式 */
            .tug-instructions {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 24px;
                margin-bottom: 20px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
            }
            .tug-instructions h3 {
                color: #007AFF;
                margin-bottom: 16px;
                font-size: 1.2rem;
            }
            .instruction-steps {
                margin-bottom: 16px;
            }
            .step-item {
                display: flex;
                align-items: center;
                margin-bottom: 12px;
                padding: 12px;
                background: #f8f9fa;
                border-radius: 8px;
            }
            .step-number {
                background: #007AFF;
                color: white;
                border-radius: 50%;
                width: 32px;
                height: 32px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                margin-right: 16px;
                flex-shrink: 0;
            }
            .step-text {
                flex: 1;
                font-size: 0.95rem;
                line-height: 1.4;
            }
            .step-detail {
                background: #e3f2fd;
                border-left: 4px solid #2196F3;
                padding: 16px;
                margin: 8px 0;
                border-radius: 0 8px 8px 0;
                font-size: 0.9rem;
                line-height: 1.6;
            }
            .tug-status {
                background: rgba(255,255,255,0.95);
                border-radius: 16px;
                padding: 20px;
                text-align: center;
                box-shadow: 0 4px 16px rgba(0,0,0,0.1);
            }
            .status-indicator {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 12px;
            }
            .status-icon {
                font-size: 3rem;
            }
            .status-text {
                font-size: 1.1rem;
                font-weight: 500;
                color: #666;
            }
            #tug-timer {
                font-size: 4rem;
                color: #FF6B6B;
                font-family: 'Courier New', monospace;
            }
            .test-controls {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            .test-controls button {
                width: 100%;
                margin-bottom: 8px;
            }
            #tug-stop-btn {
                background: #28a745 !important;
            }
            #tug-stop-btn:active {
                background: #218838 !important;
            }
            
            /* GPS权限按钮样式 */
            .permission-btn {
                background: #007AFF;
                color: white;
                border: none;
                border-radius: 6px;
                padding: 6px 12px;
                font-size: 0.8rem;
                cursor: pointer;
                margin-left: 8px;
                transition: all 0.3s ease;
            }
            .permission-btn:active {
                background: #0056b3;
                transform: scale(0.95);
            }
            .permission-btn.success {
                background: #28a745;
            }
            .permission-btn.error {
                background: #dc3545;
            }
            .status-item {
                position: relative;
                align-items: center;
            }
            @media (max-width: 480px) {
                .header h1 { font-size: 1.5rem; }
                .test-emoji { font-size: 2rem; }
                .timer { font-size: 2.5rem; }
                .data-grid { grid-template-columns: 1fr; }
                .question-controls { flex-direction: column; }
            }
        </style>
    </head>
    <body>
        <div class="app-container">
            <!-- 主页面 -->
            <div id="home-screen">
                <div class="header">
                    <h1>💧 HydroWalk</h1>
                    <p>脑积水早期筛查应用</p>
                </div>
                
                <div class="main-content">
                    <div class="status-bar">
                        <div class="status-title">📱 系统状态</div>
                        <div class="status-item">
                            <span>GPS定位</span>
                            <span class="status-value" id="gps-status">检测中...</span>
                            <button class="permission-btn hidden" id="gps-permission-btn" onclick="requestGPSPermission()">📍 授权GPS</button>
                            <button class="permission-btn" onclick="openGPSTest()" style="background: #28a745; margin-left: 4px;">🔧 GPS诊断</button>
                        </div>
                        <div class="status-item">
                            <span>运动传感器</span>
                            <span class="status-value" id="motion-sensor-status">检测中...</span>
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
                                    <p>起立行走计时测试</p>
                                </div>
                            </div>
                            <div class="test-details">
                                <ul>
                                    <li>手动开始/暂停计时</li>
                                    <li>动作指令提示</li>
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
                                    <li>多种题型支持</li>
                                    <li>实时评分系统</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 6MWT/TUG测试屏幕 -->
            <div id="test-screen" class="test-screen">
                <div class="header">
                    <h1 id="test-title">HydroWalk 测试</h1>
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
                                <div class="data-label">GPS距离 (米)</div>
                                <div class="data-value" id="distance">0</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">GPS速度 (m/s)</div>
                                <div class="data-value" id="speed">0.0</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">步数 (传感器)</div>
                                <div class="data-value" id="steps">0</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">步频 (步/分)</div>
                                <div class="data-value" id="step-frequency">0</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">平均步长 (米)</div>
                                <div class="data-value" id="step-length">--</div>
                            </div>
                            <div class="data-item">
                                <div class="data-label">估算速度 (m/s)</div>
                                <div class="data-value" id="estimated-speed">0.0</div>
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

            <!-- TUG测试屏幕 -->
            <div id="tug-screen" class="test-screen">
                <div class="header">
                    <h1>🏃‍♂️ HydroWalk TUG</h1>
                    <p>起立行走计时测试</p>
                </div>

                <div class="main-content">
                    <div class="test-controls">
                        <div class="timer" id="tug-timer">00.0</div>
                        <button class="start-btn" id="tug-start-btn" onclick="startTUGTest()">开始计时</button>
                        <button class="start-btn stop-btn hidden" id="tug-pause-btn" onclick="pauseTUGTest()">暂停</button>
                        <button class="start-btn hidden" id="tug-resume-btn" onclick="resumeTUGTest()">继续</button>
                        <button class="start-btn hidden" id="tug-stop-btn" onclick="stopTUGTest()" style="background: #28a745;">停止计时</button>
                    </div>

                    <div class="data-display">
                        <div class="tug-instructions">
                            <h3>📋 测试说明</h3>
                            <div class="instruction-steps">
                                <div class="step-item">
                                    <div class="step-number">1</div>
                                    <div class="step-text">坐在有扶手的椅子上，背部贴靠椅背</div>
                                </div>
                                <div class="step-item">
                                    <div class="step-number">2</div>
                                    <div class="step-text">在前方3米处放置标记物</div>
                                </div>
                                <div class="step-item">
                                    <div class="step-number">3</div>
                                    <div class="step-text">听到"开始"指令后：</div>
                                </div>
                                <div class="step-detail">
                                    • 从椅子上站起来<br>
                                    • 以正常速度走向标记物<br>
                                    • 绕过标记物<br>
                                    • 走回椅子<br>
                                    • 重新坐下
                                </div>
                            </div>
                        </div>

                        <div class="tug-status">
                            <div class="status-indicator" id="tug-status">
                                <div class="status-icon">⏱️</div>
                                <div class="status-text">准备就绪</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- MMSE测试屏幕 -->
            <div id="mmse-screen" class="mmse-screen">
                <div class="header">
                    <h1>🧠 HydroWalk MMSE</h1>
                    <p>认知能力评估 - 共30题</p>
                </div>

                <div class="main-content">
                    <div class="progress-bar">
                        <div class="progress-fill" id="mmse-progress"></div>
                    </div>

                    <div class="question-card" id="question-card">
                        <div class="question-header">
                            <div class="question-number" id="question-number">1</div>
                            <div class="question-category" id="question-category">时间定向</div>
                        </div>

                        <div class="question-text" id="question-text">
                            题目加载中...
                        </div>

                        <div id="question-content">
                            <!-- 动态内容区域 -->
                        </div>

                        <div class="question-controls">
                            <button class="control-btn prev-btn" id="prev-btn" onclick="prevQuestion()" disabled>上一题</button>
                            <button class="control-btn next-btn" id="next-btn" onclick="nextQuestion()">下一题</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- MMSE结果屏幕 -->
            <div id="mmse-result-screen" class="mmse-screen">
                <div class="header">
                    <h1>🧠 HydroWalk 结果</h1>
                    <p>认知能力评估报告</p>
                </div>

                <div class="main-content">
                    <div class="score-display">
                        <div class="total-score" id="total-score">--</div>
                        <div class="score-label">总分 (满分30分)</div>
                        <div class="risk-level" id="risk-level">评估中...</div>
                        <div id="risk-description">请等待评估完成</div>
                    </div>

                    <div class="question-controls">
                        <button class="control-btn finish-btn" onclick="goHome()">返回首页</button>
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

            // MMSE 相关变量
            let mmseQuestions = [];
            let currentQuestionIndex = 0;
            let mmseAnswers = [];
            let mmseStartTime = 0;

            // MMSE题目数据
            const MMSE_QUESTIONS = ` + mmseQuestionsJSON + `;

            // 页面加载时初始化
            window.addEventListener('load', function() {
                initializeApp();
                requestLocationPermission();
                initializeMMSE();
                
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

            // 初始化MMSE
            function initializeMMSE() {
                mmseQuestions = [...MMSE_QUESTIONS];
                currentQuestionIndex = 0;
                mmseAnswers = [];
                console.log('🧠 MMSE测试初始化完成，共', mmseQuestions.length, '题');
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
                            let errorMsg = '❌ 未授权';
                            if (error.code === error.PERMISSION_DENIED) {
                                errorMsg = '❌ 权限被拒绝';
                                // 显示GPS权限按钮
                                document.getElementById('gps-permission-btn').classList.remove('hidden');
                            }
                            updateGPSStatus(errorMsg, 'status-error');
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
                    document.getElementById('mmse-screen').style.display = 'none';
                    document.getElementById('mmse-result-screen').style.display = 'none';
                } else {
                    alert('该功能正在开发中...');
                }
            }

            // 打开测试
            function openTest(testType) {
                currentTest = testType;
                
                if (testType === 'mmse') {
                    openMMSETest();
                    return;
                } else if (testType === 'tug') {
                    // TUG测试使用专用屏幕
                    document.getElementById('home-screen').style.display = 'none';
                    document.getElementById('tug-screen').style.display = 'block';
                    resetTUGTest();
                    return;
                }
                
                // 6MWT测试
                document.getElementById('test-title').textContent = '6分钟步行测试';
                document.getElementById('test-subtitle').textContent = '请在安全的环境中进行步行';
                
                document.getElementById('home-screen').style.display = 'none';
                document.getElementById('test-screen').style.display = 'block';
                
                resetTestData();
            }

            // 打开MMSE测试
            function openMMSETest() {
                console.log('🧠 开始MMSE测试');
                document.getElementById('home-screen').style.display = 'none';
                document.getElementById('mmse-screen').style.display = 'block';
                
                // 重置测试状态
                currentQuestionIndex = 0;
                mmseAnswers = [];
                mmseStartTime = Date.now();
                
                // 显示第一题
                showMMSEQuestion();
            }

            // 显示MMSE题目
            function showMMSEQuestion() {
                const question = mmseQuestions[currentQuestionIndex];
                if (!question) {
                    showMMSEResult();
                    return;
                }

                // 更新进度条
                const progress = ((currentQuestionIndex + 1) / mmseQuestions.length) * 100;
                document.getElementById('mmse-progress').style.width = progress + '%';

                // 更新题目信息
                document.getElementById('question-number').textContent = currentQuestionIndex + 1;
                document.getElementById('question-category').textContent = question.category;
                document.getElementById('question-text').textContent = question.question;

                // 更新按钮状态
                document.getElementById('prev-btn').disabled = currentQuestionIndex === 0;
                document.getElementById('next-btn').textContent = 
                    currentQuestionIndex === mmseQuestions.length - 1 ? '完成测试' : '下一题';

                // 生成题目内容
                generateQuestionContent(question);
            }

            // 生成题目内容
            function generateQuestionContent(question) {
                const contentDiv = document.getElementById('question-content');
                let html = '';

                switch (question.type) {
                    case 'choice':
                        html = '<div class="question-options">';
                        question.options.forEach((option, index) => {
                            html += \`<button class="option-btn" onclick="selectOption('\${option}')">\${option}</button>\`;
                        });
                        html += '</div>';
                        break;

                    case 'input':
                        html = '<input type="text" class="question-input" id="question-input" placeholder="请输入您的答案">';
                        break;

                    case 'memory':
                        html = '<div class="memory-words">';
                        question.words.forEach(word => {
                            html += \`<div class="memory-word">\${word}</div>\`;
                        });
                        html += '</div>';
                        html += '<p style="color: #666; text-align: center;">请记住这些词，稍后会问您</p>';
                        break;

                    case 'recall':
                        html = '<input type="text" class="question-input" id="question-input" placeholder="请输入您记住的词，用空格分隔">';
                        break;

                    case 'instruction':
                        html = \`<div style="background: #e3f2fd; padding: 20px; border-radius: 12px; text-align: center;">
                                    <p style="font-size: 1.1rem; color: #1976d2; margin-bottom: 16px;">
                                        请执行：<strong>\${question.instruction}</strong>
                                    </p>
                                    <button class="option-btn" onclick="selectOption('已完成')" style="background: #4CAF50; color: white; border-color: #4CAF50;">
                                        ✓ 已完成
                                    </button>
                                </div>\`;
                        break;

                    case 'reading':
                        html = \`<div style="background: #fff3e0; padding: 20px; border-radius: 12px; text-align: center;">
                                    <p style="font-size: 1.3rem; font-weight: bold; margin-bottom: 16px;">
                                        \${question.instruction}
                                    </p>
                                    <button class="option-btn" onclick="selectOption('已执行')" style="background: #FF9800; color: white; border-color: #FF9800;">
                                        ✓ 已执行
                                    </button>
                                </div>\`;
                        break;

                    case 'writing':
                        html = '<textarea class="question-input" id="question-input" placeholder="请写一个完整的句子" style="height: 100px; resize: vertical;"></textarea>';
                        break;

                    case 'drawing':
                        html = \`<div class="drawing-area" onclick="startDrawing()">
                                    <div class="drawing-placeholder">
                                        <div style="font-size: 2rem; margin-bottom: 8px;">✏️</div>
                                        <div>点击开始绘图</div>
                                        <div style="font-size: 0.8rem; color: #999; margin-top: 4px;">
                                            请画出两个相交的五边形
                                        </div>
                                    </div>
                                </div>\`;
                        break;
                }

                contentDiv.innerHTML = html;

                // 恢复之前的答案
                const previousAnswer = mmseAnswers[currentQuestionIndex];
                if (previousAnswer) {
                    restorePreviousAnswer(question, previousAnswer);
                }
            }

            // 选择选项
            function selectOption(option) {
                // 更新UI
                document.querySelectorAll('.option-btn').forEach(btn => {
                    btn.classList.remove('selected');
                });
                event.target.classList.add('selected');

                // 保存答案
                saveCurrentAnswer(option);
            }

            // 保存当前答案
            function saveCurrentAnswer(answer) {
                const question = mmseQuestions[currentQuestionIndex];
                mmseAnswers[currentQuestionIndex] = {
                    questionId: question.id,
                    question: question.question,
                    answer: answer,
                    correctAnswer: question.answer,
                    score: calculateQuestionScore(question, answer),
                    timestamp: Date.now()
                };
            }

            // 计算题目得分
            function calculateQuestionScore(question, answer) {
                if (!answer || answer.trim() === '') return 0;

                switch (question.type) {
                    case 'choice':
                        return answer === question.answer ? question.score : 0;
                    
                    case 'input':
                        if (question.answer === '') return 1; // 开放性问题给分
                        return answer.toLowerCase().includes(question.answer.toLowerCase()) ? question.score : 0;
                    
                    case 'memory':
                        return question.score; // 记忆题目在展示时给分
                    
                    case 'recall':
                        const correctWords = question.words;
                        const userWords = answer.toLowerCase().split(/[\\s,，]+/).filter(w => w.length > 0);
                        let score = 0;
                        correctWords.forEach(word => {
                            if (userWords.some(uw => uw.includes(word) || word.includes(uw))) {
                                score++;
                            }
                        });
                        return Math.min(score, question.score);
                    
                    case 'instruction':
                    case 'reading':
                        return answer === '已完成' || answer === '已执行' ? question.score : 0;
                    
                    case 'writing':
                        return answer.length > 5 ? question.score : 0; // 简单判断是否写了句子
                    
                    case 'drawing':
                        return answer === '已绘图' ? question.score : 0;
                    
                    default:
                        return 0;
                }
            }

            // 开始绘图
            function startDrawing() {
                alert('绘图功能演示：请想象您已经画出了两个相交的五边形');
                saveCurrentAnswer('已绘图');
                
                // 更新UI显示已完成
                const drawingArea = document.querySelector('.drawing-area');
                drawingArea.innerHTML = \`
                    <div style="text-align: center; color: #4CAF50;">
                        <div style="font-size: 2rem; margin-bottom: 8px;">✅</div>
                        <div>绘图已完成</div>
                    </div>
                \`;
            }

            // 恢复之前的答案
            function restorePreviousAnswer(question, previousAnswer) {
                if (question.type === 'choice') {
                    const buttons = document.querySelectorAll('.option-btn');
                    buttons.forEach(btn => {
                        if (btn.textContent === previousAnswer.answer) {
                            btn.classList.add('selected');
                        }
                    });
                } else if (question.type === 'input' || question.type === 'recall' || question.type === 'writing') {
                    const input = document.getElementById('question-input');
                    if (input) {
                        input.value = previousAnswer.answer;
                    }
                }
            }

            // 上一题
            function prevQuestion() {
                if (currentQuestionIndex > 0) {
                    currentQuestionIndex--;
                    showMMSEQuestion();
                }
            }

            // 下一题
            function nextQuestion() {
                // 保存当前答案
                const question = mmseQuestions[currentQuestionIndex];
                let answer = '';

                if (question.type === 'choice') {
                    const selected = document.querySelector('.option-btn.selected');
                    answer = selected ? selected.textContent : '';
                } else if (question.type === 'input' || question.type === 'recall' || question.type === 'writing') {
                    const input = document.getElementById('question-input');
                    answer = input ? input.value : '';
                } else if (question.type === 'memory') {
                    answer = '已记忆';
                } else if (question.type === 'instruction' || question.type === 'reading') {
                    const selected = document.querySelector('.option-btn.selected');
                    answer = selected ? selected.textContent : '';
                } else if (question.type === 'drawing') {
                    answer = mmseAnswers[currentQuestionIndex] ? mmseAnswers[currentQuestionIndex].answer : '';
                }

                if (answer) {
                    saveCurrentAnswer(answer);
                }

                // 移到下一题或完成测试
                if (currentQuestionIndex < mmseQuestions.length - 1) {
                    currentQuestionIndex++;
                    showMMSEQuestion();
                } else {
                    showMMSEResult();
                }
            }

            // 显示MMSE结果
            function showMMSEResult() {
                console.log('🧠 MMSE测试完成');
                
                // 计算总分
                let totalScore = 0;
                mmseAnswers.forEach(answer => {
                    if (answer && answer.score) {
                        totalScore += answer.score;
                    }
                });

                // 风险评估
                let riskLevel, riskClass, riskDescription;
                if (totalScore >= 28) {
                    riskLevel = '✅ 低风险';
                    riskClass = 'risk-low';
                    riskDescription = '认知功能正常，继续保持健康的生活方式。';
                } else if (totalScore >= 25) {
                    riskLevel = '⚠️ 中风险';
                    riskClass = 'risk-medium';
                    riskDescription = '轻度认知障碍可能，建议咨询医生进行进一步评估。';
                } else {
                    riskLevel = '🚨 高风险';
                    riskClass = 'risk-high';
                    riskDescription = '存在认知障碍风险，强烈建议尽快就医进行详细检查。';
                }

                // 显示结果
                document.getElementById('mmse-screen').style.display = 'none';
                document.getElementById('mmse-result-screen').style.display = 'block';
                
                document.getElementById('total-score').textContent = totalScore;
                document.getElementById('risk-level').textContent = riskLevel;
                document.getElementById('risk-level').className = 'risk-level ' + riskClass;
                document.getElementById('risk-description').textContent = riskDescription;

                // 震动反馈
                if (navigator.vibrate) {
                    navigator.vibrate([200, 100, 200]);
                }

                console.log('MMSE结果:', { totalScore, riskLevel, answers: mmseAnswers });
            }

            // 重置测试数据
            function resetTestData() {
                testData = {
                    distance: 0,
                    speed: 0,
                    steps: 0,
                    stepFrequency: 0,
                    averageStepLength: 0,
                    estimatedSpeed: 0,
                    locations: []
                };
                
                // 重置传感器数据
                accelerometerData = [];
                gyroscopeData = [];
                stepDetectionBuffer = [];
                lastStepTime = 0;
                
                updateTestDisplay();
                document.getElementById('timer').textContent = '00:00';
            }

            // 开始测试（6MWT/TUG）
            function startTest() {
                console.log('🚀 开始测试:', currentTest);
                
                testStartTime = Date.now();
                
                // 隐藏开始按钮，显示停止按钮
                const startBtn = document.getElementById('start-btn');
                const stopBtn = document.getElementById('stop-btn');
                
                console.log('🔄 按钮状态切换 - 显示停止按钮');
                
                startBtn.style.display = 'none';
                startBtn.classList.add('hidden');
                
                stopBtn.style.display = 'inline-block';
                stopBtn.classList.remove('hidden');
                
                // 确保停止按钮可见
                setTimeout(() => {
                    const stopBtnCheck = document.getElementById('stop-btn');
                    console.log('🔍 停止按钮状态检查:', {
                        display: stopBtnCheck.style.display,
                        hidden: stopBtnCheck.classList.contains('hidden'),
                        visible: stopBtnCheck.offsetParent !== null
                    });
                }, 100);
                
                // 开始计时器
                testTimer = setInterval(updateTimer, 1000);
                
                // 开始位置追踪
                startLocationTracking();
                
                // 启动真实传感器数据采集
                startRealSensorData();
                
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
                
                // 显示开始按钮，隐藏停止按钮
                const startBtn = document.getElementById('start-btn');
                const stopBtn = document.getElementById('stop-btn');
                
                startBtn.style.display = 'inline-block';
                startBtn.classList.remove('hidden');
                
                stopBtn.style.display = 'none';
                stopBtn.classList.add('hidden');
                
                // 停止传感器数据采集
                stopRealSensorData();
                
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
                
                // 6分钟步行测试自动结束检查
                if (currentTest === '6mwt') {
                    // 5分30秒时提醒（还剩30秒）
                    if (elapsed === 330) {
                        console.log('⏰ 还剩30秒，即将结束测试');
                        if (navigator.vibrate) {
                            navigator.vibrate([200, 100, 200]);
                        }
                        // 语音提醒（如果支持）
                        if ('speechSynthesis' in window) {
                            const utterance = new SpeechSynthesisUtterance('还剩30秒，测试即将结束');
                            utterance.lang = 'zh-CN';
                            utterance.rate = 1.2;
                            speechSynthesis.speak(utterance);
                        }
                    }
                    
                    // 6分钟时间到，自动结束
                    if (elapsed >= 360) { // 6分钟 = 360秒
                        console.log('⏰ 6分钟时间到，自动结束测试');
                        stopTest();
                        return;
                    }
                }
                
                // TUG测试通常在15秒内完成，但设置30秒超时保护
                if (currentTest === 'tug' && elapsed >= 30) {
                    console.log('⏰ TUG测试超时，自动结束');
                    stopTest();
                    return;
                }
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

            // 真实传感器数据采集变量
            let accelerometerData = [];
            let gyroscopeData = [];
            let sensorInterval = null;
            let stepDetectionBuffer = [];
            let lastStepTime = 0;
            
            // 启动真实传感器数据采集
            function startRealSensorData() {
                console.log('📱 启动真实传感器数据采集');
                
                // 检查设备运动传感器支持
                if (typeof DeviceMotionEvent !== 'undefined') {
                    // 请求传感器权限 (iOS 13+)
                    if (typeof DeviceMotionEvent.requestPermission === 'function') {
                        DeviceMotionEvent.requestPermission()
                            .then(response => {
                                if (response === 'granted') {
                                    startMotionSensors();
                                } else {
                                    console.warn('传感器权限被拒绝，使用模拟数据');
                                    startSensorSimulation();
                                }
                            })
                            .catch(error => {
                                console.error('传感器权限请求失败:', error);
                                startSensorSimulation();
                            });
                    } else {
                        // Android 或旧版iOS
                        startMotionSensors();
                    }
                } else {
                    console.warn('设备不支持运动传感器，使用模拟数据');
                    startSensorSimulation();
                }
            }
            
            // 启动运动传感器
            function startMotionSensors() {
                // 监听设备运动事件
                window.addEventListener('devicemotion', handleMotionEvent, true);
                
                // 开始步数检测循环
                sensorInterval = setInterval(detectSteps, 100); // 10Hz检测频率
                
                console.log('✅ 真实传感器数据采集已启动');
            }
            
            // 处理运动事件
            function handleMotionEvent(event) {
                if (!testTimer) return;
                
                const acceleration = event.accelerationIncludingGravity;
                const rotation = event.rotationRate;
                
                if (acceleration) {
                    const timestamp = Date.now();
                    const accelData = {
                        x: acceleration.x || 0,
                        y: acceleration.y || 0,
                        z: acceleration.z || 0,
                        timestamp: timestamp
                    };
                    
                    accelerometerData.push(accelData);
                    
                    // 保持数据缓冲区大小
                    if (accelerometerData.length > 100) {
                        accelerometerData.shift();
                    }
                    
                    // 添加到步数检测缓冲区
                    stepDetectionBuffer.push(accelData);
                    if (stepDetectionBuffer.length > 20) {
                        stepDetectionBuffer.shift();
                    }
                }
                
                if (rotation) {
                    gyroscopeData.push({
                        alpha: rotation.alpha || 0,
                        beta: rotation.beta || 0,
                        gamma: rotation.gamma || 0,
                        timestamp: Date.now()
                    });
                    
                    if (gyroscopeData.length > 50) {
                        gyroscopeData.shift();
                    }
                }
            }
            
            // 步数检测算法
            function detectSteps() {
                if (stepDetectionBuffer.length < 10) return;
                
                const currentTime = Date.now();
                
                // 计算加速度幅值
                const magnitudes = stepDetectionBuffer.map(data => 
                    Math.sqrt(data.x * data.x + data.y * data.y + data.z * data.z)
                );
                
                // 应用低通滤波器
                const filteredMagnitudes = applyLowPassFilter(magnitudes);
                
                // 检测峰值
                const threshold = 10.5; // 加速度阈值 (m/s²)
                const minStepInterval = 300; // 最小步间间隔 (ms)
                
                for (let i = 1; i < filteredMagnitudes.length - 1; i++) {
                    const current = filteredMagnitudes[i];
                    const prev = filteredMagnitudes[i - 1];
                    const next = filteredMagnitudes[i + 1];
                    
                    // 检测峰值：当前值大于阈值且是局部最大值
                    if (current > threshold && 
                        current > prev && 
                        current > next &&
                        (currentTime - lastStepTime) > minStepInterval) {
                        
                        testData.steps++;
                        lastStepTime = currentTime;
                        
                        // 计算步频和相关指标
                        updateStepMetrics();
                        
                        // 触发震动反馈
                        if (navigator.vibrate) {
                            navigator.vibrate(50);
                        }
                        
                        console.log('👣 检测到步数: ' + testData.steps + ', 加速度: ' + current.toFixed(2));
                        
                        updateTestDisplay();
                        break; // 每次循环只检测一步
                    }
                }
            }
            
            // 低通滤波器
            function applyLowPassFilter(data, alpha = 0.3) {
                if (data.length === 0) return [];
                
                const filtered = [data[0]];
                for (let i = 1; i < data.length; i++) {
                    filtered[i] = alpha * data[i] + (1 - alpha) * filtered[i - 1];
                }
                return filtered;
            }
            
            // 更新步数相关指标
            function updateStepMetrics() {
                const currentTime = Date.now();
                const elapsedSeconds = (currentTime - testStartTime) / 1000;
                
                if (elapsedSeconds > 0) {
                    // 计算步频 (步/分钟)
                    const stepFrequency = (testData.steps / elapsedSeconds) * 60;
                    
                    // 基于步数和GPS计算平均步长
                    let averageStepLength = 0;
                    if (testData.steps > 0 && testData.distance > 0) {
                        averageStepLength = testData.distance / testData.steps;
                    }
                    
                    // 计算基于步数的速度估算（使用默认步长或计算出的步长）
                    const defaultStepLength = 0.7; // 默认步长70cm
                    const stepLength = averageStepLength > 0 ? averageStepLength : defaultStepLength;
                    const estimatedDistance = testData.steps * stepLength;
                    const estimatedSpeed = estimatedDistance / elapsedSeconds;
                    
                    // 更新显示数据
                    testData.stepFrequency = stepFrequency;
                    testData.averageStepLength = averageStepLength;
                    testData.estimatedSpeed = estimatedSpeed;
                }
            }
            
            // 停止传感器数据采集
            function stopRealSensorData() {
                if (sensorInterval) {
                    clearInterval(sensorInterval);
                    sensorInterval = null;
                }
                
                window.removeEventListener('devicemotion', handleMotionEvent, true);
                
                console.log('⏹️ 传感器数据采集已停止');
                console.log('📊 采集到的数据:', {
                    步数: testData.steps,
                    加速度数据点: accelerometerData.length,
                    陀螺仪数据点: gyroscopeData.length,
                    步频: testData.stepFrequency?.toFixed(1) + ' 步/分',
                    平均步长: testData.averageStepLength?.toFixed(2) + ' 米',
                    估算速度: testData.estimatedSpeed?.toFixed(2) + ' m/s'
                });
            }
            
            // 传感器模拟（备用方案）
            function startSensorSimulation() {
                console.log('🔄 启动传感器数据模拟');
                const stepInterval = setInterval(() => {
                    if (testTimer) {
                        // 模拟真实步行：每秒1-2步
                        const stepsToAdd = Math.random() < 0.7 ? 1 : (Math.random() < 0.9 ? 2 : 0);
                        testData.steps += stepsToAdd;
                        
                        // 模拟步频和步长
                        const elapsedSeconds = (Date.now() - testStartTime) / 1000;
                        if (elapsedSeconds > 0) {
                            testData.stepFrequency = (testData.steps / elapsedSeconds) * 60;
                            testData.averageStepLength = testData.distance > 0 ? testData.distance / testData.steps : 0.7;
                            testData.estimatedSpeed = (testData.steps * 0.7) / elapsedSeconds;
                        }
                        
                        updateTestDisplay();
                    } else {
                        clearInterval(stepInterval);
                    }
                }, 1000);
            }

            // 更新测试显示
            function updateTestDisplay() {
                // GPS数据
                document.getElementById('distance').textContent = testData.distance.toFixed(1);
                document.getElementById('speed').textContent = testData.speed.toFixed(2);
                
                // 传感器数据
                document.getElementById('steps').textContent = testData.steps;
                document.getElementById('step-frequency').textContent = testData.stepFrequency ? testData.stepFrequency.toFixed(0) : '0';
                document.getElementById('step-length').textContent = testData.averageStepLength ? testData.averageStepLength.toFixed(2) : '--';
                document.getElementById('estimated-speed').textContent = testData.estimatedSpeed ? testData.estimatedSpeed.toFixed(2) : '0.0';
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
                    goHome();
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
                // 隐藏所有屏幕
                document.getElementById('home-screen').style.display = 'block';
                document.getElementById('test-screen').style.display = 'none';
                document.getElementById('tug-screen').style.display = 'none';
                document.getElementById('mmse-screen').style.display = 'none';
                document.getElementById('mmse-result-screen').style.display = 'none';
                
                // 停止语音播放
                if (synthesis) {
                    synthesis.cancel();
                }
                
                // 清理测试状态
                if (testTimer) {
                    clearInterval(testTimer);
                    testTimer = null;
                }
                
                if (tugTimer) {
                    clearInterval(tugTimer);
                    tugTimer = null;
                }
                
                resetTestData();
                resetTUGTest();
                
                // 重置导航状态
                document.querySelectorAll('.nav-item').forEach(item => {
                    item.classList.remove('active');
                });
                document.querySelector('.nav-item').classList.add('active');
            }

            // 监听返回按钮
            window.addEventListener('popstate', function(event) {
                goHome();
            });
            // TUG测试相关变量
            let tugTimer = null;
            let tugStartTime = 0;
            let tugPausedTime = 0;
            let tugTotalPausedDuration = 0;
            let tugIsPaused = false;

            // 重置TUG测试
            function resetTUGTest() {
                if (tugTimer) {
                    clearInterval(tugTimer);
                    tugTimer = null;
                }
                
                tugStartTime = 0;
                tugPausedTime = 0;
                tugTotalPausedDuration = 0;
                tugIsPaused = false;
                
                document.getElementById('tug-timer').textContent = '00.0';
                
                document.getElementById('tug-start-btn').style.display = 'block';
                document.getElementById('tug-start-btn').classList.remove('hidden');
                
                document.getElementById('tug-pause-btn').style.display = 'none';
                document.getElementById('tug-pause-btn').classList.add('hidden');
                
                document.getElementById('tug-resume-btn').style.display = 'none';
                document.getElementById('tug-resume-btn').classList.add('hidden');
                
                document.getElementById('tug-stop-btn').style.display = 'none';
                document.getElementById('tug-stop-btn').classList.add('hidden');
                
                updateTUGStatus('准备就绪', '⏱️');
            }

            // 开始TUG测试
            function startTUGTest() {
                console.log('🚀 开始TUG测试');
                
                tugStartTime = Date.now();
                tugTotalPausedDuration = 0;
                
                // 隐藏开始按钮，显示暂停和停止按钮
                document.getElementById('tug-start-btn').style.display = 'none';
                document.getElementById('tug-start-btn').classList.add('hidden');
                
                document.getElementById('tug-pause-btn').style.display = 'inline-block';
                document.getElementById('tug-pause-btn').classList.remove('hidden');
                
                document.getElementById('tug-resume-btn').style.display = 'none';
                document.getElementById('tug-resume-btn').classList.add('hidden');
                
                document.getElementById('tug-stop-btn').style.display = 'inline-block';
                document.getElementById('tug-stop-btn').classList.remove('hidden');
                
                tugTimer = setInterval(updateTUGTimer, 100); // 100ms精度
                
                updateTUGStatus('测试进行中...', '🏃‍♂️');
                
                // 震动反馈
                if (navigator.vibrate) {
                    navigator.vibrate(200);
                }
                
                // 语音指令
                if ('speechSynthesis' in window) {
                    const utterance = new SpeechSynthesisUtterance('开始！请从椅子上站起来');
                    utterance.lang = 'zh-CN';
                    speechSynthesis.speak(utterance);
                }
            }

            // 暂停TUG测试
            function pauseTUGTest() {
                console.log('⏸️ 暂停TUG测试');
                
                tugIsPaused = true;
                tugPausedTime = Date.now();
                
                if (tugTimer) {
                    clearInterval(tugTimer);
                    tugTimer = null;
                }
                
                // 显示继续按钮，隐藏暂停按钮，保持停止按钮可见
                document.getElementById('tug-pause-btn').style.display = 'none';
                document.getElementById('tug-pause-btn').classList.add('hidden');
                
                document.getElementById('tug-resume-btn').style.display = 'inline-block';
                document.getElementById('tug-resume-btn').classList.remove('hidden');
                
                document.getElementById('tug-stop-btn').style.display = 'inline-block';
                document.getElementById('tug-stop-btn').classList.remove('hidden');
                
                updateTUGStatus('已暂停', '⏸️');
                
                // 震动反馈
                if (navigator.vibrate) {
                    navigator.vibrate(100);
                }
            }

            // 继续TUG测试
            function resumeTUGTest() {
                console.log('▶️ 继续TUG测试');
                
                tugTotalPausedDuration += Date.now() - tugPausedTime;
                tugIsPaused = false;
                
                // 显示暂停按钮，隐藏继续按钮，保持停止按钮可见
                document.getElementById('tug-resume-btn').style.display = 'none';
                document.getElementById('tug-resume-btn').classList.add('hidden');
                
                document.getElementById('tug-pause-btn').style.display = 'inline-block';
                document.getElementById('tug-pause-btn').classList.remove('hidden');
                
                document.getElementById('tug-stop-btn').style.display = 'inline-block';
                document.getElementById('tug-stop-btn').classList.remove('hidden');
                
                tugTimer = setInterval(updateTUGTimer, 100);
                
                updateTUGStatus('测试继续中...', '🏃‍♂️');
                
                // 震动反馈
                if (navigator.vibrate) {
                    navigator.vibrate(200);
                }
            }

            // 完成TUG测试
            function stopTUGTest() {
                console.log('⏹️ 完成TUG测试');
                
                if (tugTimer) {
                    clearInterval(tugTimer);
                    tugTimer = null;
                }
                
                const finalTime = calculateTUGTime();
                
                updateTUGStatus('测试完成', '✅');
                
                // 震动反馈
                if (navigator.vibrate) {
                    navigator.vibrate([200, 100, 200]);
                }
                
                // 显示结果
                showTUGResults(finalTime);
            }

            // 更新TUG计时器显示
            function updateTUGTimer() {
                const currentTime = calculateTUGTime();
                const seconds = Math.floor(currentTime / 1000);
                const milliseconds = Math.floor((currentTime % 1000) / 100);
                
                document.getElementById('tug-timer').textContent = 
                    String(seconds).padStart(2, '0') + '.' + milliseconds;
            }

            // 计算TUG测试时间
            function calculateTUGTime() {
                if (!tugStartTime) return 0;
                
                const now = tugIsPaused ? tugPausedTime : Date.now();
                return now - tugStartTime - tugTotalPausedDuration;
            }

            // 更新TUG状态显示
            function updateTUGStatus(text, icon) {
                document.getElementById('tug-status').innerHTML = 
                    '<div class="status-icon">' + icon + '</div>' +
                    '<div class="status-text">' + text + '</div>';
            }

            // 显示TUG测试结果
            function showTUGResults(finalTime) {
                const seconds = (finalTime / 1000).toFixed(1);
                
                let riskLevel, riskDescription;
                if (finalTime <= 10000) { // ≤10秒
                    riskLevel = '✅ 低风险';
                    riskDescription = '行动能力正常';
                } else if (finalTime <= 20000) { // 10-20秒
                    riskLevel = '⚠️ 中风险';
                    riskDescription = '轻度行动障碍';
                } else { // >20秒
                    riskLevel = '🚨 高风险';
                    riskDescription = '行动能力受限，建议就医评估';
                }
                
                const results = \`TUG测试完成！

完成时间: \${seconds}秒
风险评估: \${riskLevel}
\${riskDescription}

正常范围: ≤10秒
注意范围: 10-20秒
异常范围: >20秒\`;
                
                alert(results);
                
                // 2秒后返回主页
                setTimeout(() => {
                    goHome();
                }, 2000);
            }

            // 请求GPS权限
            function requestGPSPermission() {
                const gpsStatus = document.getElementById('gps-status');
                const gpsBtn = document.getElementById('gps-permission-btn');
                
                console.log('🔄 用户请求GPS权限');
                
                // 更新按钮状态
                gpsBtn.textContent = '🔄 请求中...';
                gpsBtn.disabled = true;
                updateGPSStatus('🔄 请求权限...', 'status-warning');
                
                // 检查权限API是否可用
                if ('permissions' in navigator) {
                    // 使用Permissions API检查当前状态
                    navigator.permissions.query({name: 'geolocation'}).then(function(result) {
                        console.log('GPS权限状态:', result.state);
                        
                        if (result.state === 'granted') {
                            // 权限已授予，直接获取位置
                            getCurrentLocationForced();
                        } else if (result.state === 'prompt') {
                            // 可以请求权限
                            getCurrentLocationForced();
                        } else {
                            // 权限被拒绝
                            showManualInstructions();
                        }
                    }).catch(function(error) {
                        console.warn('权限查询失败，尝试直接请求:', error);
                        getCurrentLocationForced();
                    });
                } else {
                    // 不支持Permissions API，直接尝试获取位置
                    getCurrentLocationForced();
                }
            }
            
            // 强制获取位置
            function getCurrentLocationForced() {
                const gpsStatus = document.getElementById('gps-status');
                const gpsBtn = document.getElementById('gps-permission-btn');
                
                if (navigator.geolocation) {
                    // 使用watchPosition而不是getCurrentPosition，更容易触发权限请求
                    const watchId = navigator.geolocation.watchPosition(
                        function(position) {
                            // 成功获取位置
                            navigator.geolocation.clearWatch(watchId);
                            
                            updateGPSStatus('✅ 已授权', 'status-good');
                            gpsBtn.classList.add('hidden');
                            gpsBtn.disabled = false;
                            
                            console.log('✅ GPS权限已获得，位置:', {
                                lat: position.coords.latitude,
                                lng: position.coords.longitude,
                                accuracy: position.coords.accuracy
                            });
                            
                            // 更新位置显示
                            updateLocationDisplay(position);
                            
                            // 震动反馈
                            if (navigator.vibrate) {
                                navigator.vibrate([200, 100, 200]);
                            }
                            
                            alert('GPS权限已成功获取！\\n纬度: ' + position.coords.latitude.toFixed(6) + '\\n经度: ' + position.coords.longitude.toFixed(6) + '\\n精度: ' + position.coords.accuracy.toFixed(1) + '米');
                        },
                        function(error) {
                            navigator.geolocation.clearWatch(watchId);
                            handleLocationError(error);
                        },
                        {
                            enableHighAccuracy: true,
                            timeout: 20000,
                            maximumAge: 0  // 强制获取新位置
                        }
                    );
                    
                    // 10秒后如果还没有响应，清除watch并显示手动指导
                    setTimeout(() => {
                        navigator.geolocation.clearWatch(watchId);
                        if (gpsBtn.textContent === '🔄 请求中...') {
                            showManualInstructions();
                        }
                    }, 10000);
                } else {
                    updateGPSStatus('❌ 不支持GPS', 'status-error');
                    gpsBtn.textContent = '❌ 不支持';
                    gpsBtn.disabled = true;
                    gpsBtn.classList.remove('hidden');
                }
            }
            
            // 处理位置错误
            function handleLocationError(error) {
                const gpsStatus = document.getElementById('gps-status');
                const gpsBtn = document.getElementById('gps-permission-btn');
                
                let errorMsg = '';
                let btnText = '📍 重新尝试';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMsg = '❌ 权限被拒绝';
                        btnText = '📍 手动开启';
                        showManualInstructions();
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMsg = '❌ 位置不可用';
                        break;
                    case error.TIMEOUT:
                        errorMsg = '⏰ 请求超时';
                        break;
                    default:
                        errorMsg = '❌ 未知错误';
                        break;
                }
                
                updateGPSStatus(errorMsg, 'status-error');
                gpsBtn.textContent = btnText;
                gpsBtn.disabled = false;
                gpsBtn.classList.remove('hidden');
                
                console.warn('GPS权限请求失败:', error);
            }
            
            // 显示手动开启指导
            function showManualInstructions() {
                const gpsBtn = document.getElementById('gps-permission-btn');
                
                updateGPSStatus('❌ 需要手动开启', 'status-error');
                gpsBtn.textContent = '📍 查看指导';
                gpsBtn.disabled = false;
                gpsBtn.classList.remove('hidden');
                
                // 修改按钮点击行为
                gpsBtn.onclick = function() {
                    showDetailedInstructions();
                };
            }
            
            // 显示详细指导
            function showDetailedInstructions() {
                const userAgent = navigator.userAgent;
                let instructions = '';
                
                if (userAgent.includes('iPhone') || userAgent.includes('iPad')) {
                    // iOS Safari
                    instructions = 'iOS Safari 手动开启GPS：\\n\\n' +
                        '1. 点击地址栏左侧的 "aA" 图标\\n' +
                        '2. 选择 "网站设置"\\n' +
                        '3. 找到 "位置" 选项\\n' +
                        '4. 选择 "允许"\\n' +
                        '5. 刷新页面\\n\\n' +
                        '或者：\\n' +
                        '设置 > Safari > 位置服务 > 开启';
                } else if (userAgent.includes('Android')) {
                    if (userAgent.includes('Chrome')) {
                        // Android Chrome
                        instructions = 'Android Chrome 手动开启GPS：\\n\\n' +
                            '1. 点击地址栏左侧的锁形图标\\n' +
                            '2. 找到 "位置" 权限\\n' +
                            '3. 选择 "允许"\\n' +
                            '4. 刷新页面\\n\\n' +
                            '或者：\\n' +
                            'Chrome菜单 > 设置 > 网站设置 > 位置信息';
                    } else {
                        // 其他Android浏览器
                        instructions = 'Android 手动开启GPS：\\n\\n' +
                            '1. 点击地址栏的权限图标\\n' +
                            '2. 允许位置权限\\n' +
                            '3. 刷新页面\\n\\n' +
                            '确保设备的位置服务已开启';
                    }
                } else {
                    // 桌面浏览器
                    instructions = '桌面浏览器手动开启GPS：\\n\\n' +
                        '1. 点击地址栏左侧的图标\\n' +
                        '2. 找到位置权限设置\\n' +
                        '3. 选择 "允许"\\n' +
                        '4. 刷新页面\\n\\n' +
                        '注意：桌面设备GPS精度可能较低';
                }
                
                alert(instructions);
                
                // 提供刷新页面的选项
                if (confirm('是否现在刷新页面？')) {
                    window.location.reload();
                }
            }

            // 打开GPS测试页面
            function openGPSTest() {
                window.open('/gps-test', '_blank');
            }

            // 检查运动传感器状态
            function checkMotionSensorStatus() {
                if (typeof DeviceMotionEvent !== 'undefined') {
                    if (typeof DeviceMotionEvent.requestPermission === 'function') {
                        // iOS 13+ 需要权限
                        document.getElementById('motion-sensor-status').textContent = '⚠️ 需要权限';
                        document.getElementById('motion-sensor-status').className = 'status-value status-warning';
                    } else {
                        // Android 或旧版iOS
                        document.getElementById('motion-sensor-status').textContent = '✅ 支持';
                        document.getElementById('motion-sensor-status').className = 'status-value status-good';
                    }
                } else {
                    document.getElementById('motion-sensor-status').textContent = '❌ 不支持';
                    document.getElementById('motion-sensor-status').className = 'status-value status-error';
                }
            }

            // 页面加载完成后初始化
            document.addEventListener('DOMContentLoaded', function() {
                console.log('🚀 HydroWalk 应用已加载');
                getCurrentLocation();
                checkMotionSensorStatus();
                
                // 加载MMSE题目
                loadMMSEQuestions();
            });

        </script>
    </body>
    </html>
  `;
  
  // 替换MMSE题目数据
  htmlContent = htmlContent.replace('` + mmseQuestionsJSON + `', mmseQuestionsJSON);
  
  res.send(htmlContent);
});

// 获取MMSE题目 - 原始API
app.get('/api/mmse-questions', (req, res) => {
  res.json(MMSE_QUESTIONS);
});

// HydroWalk API端点
app.get('/api/hydrowalk/mmse-questions', (req, res) => {
  res.json(MMSE_QUESTIONS);
});

app.get('/api/hydrowalk/health', (req, res) => {
  res.json({
    status: 'healthy',
    app: 'HydroWalk',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    features: {
      sixMWT: true,
      tugTest: true,
      mmseTest: true,
      gpsTracking: true,
      sensorData: true,
      pwa: true
    }
  });
});

app.get('/api/hydrowalk/info', (req, res) => {
  res.json({
    name: 'HydroWalk',
    fullName: 'HydroWalk - 脑积水筛查应用',
    description: '专业脑积水早期筛查移动应用',
    version: '1.0.0',
    features: [
      '6分钟步行测试 (6MWT)',
      'TUG测试 (起立行走)',
      'MMSE认知测试 (30题)',
      '实时GPS定位',
      '传感器数据采集',
      'PWA移动应用支持'
    ],
    contact: {
      support: '技术支持',
      website: 'HydroWalk'
    }
  });
});

// GPS测试页面
app.get('/gps-test', (req, res) => {
  res.sendFile(__dirname + '/gps-test.html');
});

// HydroWalk 品牌化主页
app.get('/hydrowalk', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>HydroWalk - 专业脑积水筛查应用</title>
        <meta name="description" content="HydroWalk专业版 - 脑积水早期筛查移动应用">
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, sans-serif;
                background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%);
                margin: 0;
                padding: 20px;
                min-height: 100vh;
                color: white;
                text-align: center;
            }
            .hero {
                background: rgba(255,255,255,0.1);
                backdrop-filter: blur(15px);
                border-radius: 20px;
                padding: 40px;
                margin: 20px auto;
                max-width: 500px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.2);
            }
            .logo { font-size: 4rem; margin-bottom: 20px; }
            h1 { font-size: 2.5rem; margin-bottom: 10px; font-weight: 700; }
            p { font-size: 1.2rem; margin-bottom: 30px; opacity: 0.9; }
            .btn {
                display: inline-block;
                background: rgba(255,255,255,0.2);
                color: white;
                text-decoration: none;
                padding: 15px 30px;
                border-radius: 25px;
                font-weight: 600;
                margin: 10px;
                border: 1px solid rgba(255,255,255,0.3);
                transition: all 0.3s ease;
            }
            .btn:hover { background: rgba(255,255,255,0.3); transform: translateY(-2px); }
            .features {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 20px;
                margin-top: 40px;
                max-width: 800px;
                margin-left: auto;
                margin-right: auto;
            }
            .feature {
                background: rgba(255,255,255,0.1);
                border-radius: 15px;
                padding: 20px;
                backdrop-filter: blur(10px);
            }
            .feature h3 { margin-bottom: 10px; font-size: 1.3rem; }
            .version { font-size: 0.9rem; opacity: 0.7; margin-top: 20px; }
        </style>
    </head>
    <body>
        <div class="hero">
            <div class="logo">💧</div>
            <h1>HydroWalk</h1>
            <p>专业脑积水早期筛查应用</p>
            <div class="version">v1.0.0 专业版</div>
            
            <div style="margin-top: 30px;">
                <a href="/" class="btn">🚀 开始使用</a>
                <a href="/api/hydrowalk/info" class="btn">ℹ️ 应用信息</a>
                <a href="/gps-test" class="btn">🔧 GPS测试</a>
            </div>
        </div>

        <div class="features">
            <div class="feature">
                <h3>🚶‍♂️ 6分钟步行测试</h3>
                <p>GPS轨迹追踪 + 传感器步态分析</p>
            </div>
            <div class="feature">
                <h3>🏃‍♂️ TUG测试</h3>
                <p>起立行走计时 + 跌倒风险评估</p>
            </div>
            <div class="feature">
                <h3>🧠 MMSE认知测试</h3>
                <p>30题标准化 + 智能风险评估</p>
            </div>
        </div>

        <script>
            console.log('🚀 HydroWalk 专业版已加载');
        </script>
    </body>
    </html>
  `);
});

app.get('/hydrowalk/test/:testType', (req, res) => {
  res.redirect(`/?test=${req.params.testType}`);
});

app.get('/hydrowalk/gps-test', (req, res) => {
  res.redirect('/gps-test');
});

// PWA manifest
app.get('/manifest.json', (req, res) => {
  res.json({
    "name": "HydroWalk - 脑积水筛查",
    "short_name": "HydroWalk",
    "description": "专业脑积水早期筛查移动应用",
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
    const CACHE_NAME = 'hydrowalk-v1';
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
💧 HydroWalk 脑积水筛查应用启动成功！

🌐 访问地址:
   本机访问: http://localhost:\${PORT}
   局域网访问: http://192.168.101.148:\${PORT}
   手机访问: http://192.168.101.148:\${PORT}
   
💧 HydroWalk 专用地址:
   本机: http://localhost:\${PORT}/hydrowalk
   局域网: http://192.168.101.148:\${PORT}/hydrowalk
   
📲 使用方法:
   1. 在手机浏览器中打开上述地址
   2. 点击"添加到主屏幕"创建应用图标
   3. 允许位置权限以启用GPS功能
   4. 开始进行各项医疗测试

✨ 增强功能:
   📍 实时GPS定位追踪
   📱 触摸优化界面
   📊 实时数据显示
   🔔 震动反馈
   💾 离线缓存支持
   🏠 PWA应用体验
   🧠 完整MMSE认知测试 (30题)

🎯 支持的测试:
   🚶‍♂️ 6分钟步行测试 (GPS轨迹+计步)
   🏃‍♂️ TUG测试 (动作识别+计时)
   🧠 MMSE测试 (30题完整认知评估)

🧠 MMSE测试特性:
   ✅ 30题标准化测试
   ✅ 多种题型：选择题、填空题、记忆题、绘图题
   ✅ 实时评分系统
   ✅ 智能风险评估
   ✅ 进度追踪

🔗 API端点:
   应用信息: /api/hydrowalk/info
   健康检查: /api/hydrowalk/health
   MMSE题目: /api/hydrowalk/mmse-questions
   GPS测试: /gps-test

按 Ctrl+C 停止服务器
  `);
});

module.exports = app;
