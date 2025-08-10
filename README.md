# Walk-Mini 6′ - 脑积水早期筛查应用

Walk-Mini 6′ 是一款专为脑积水早期筛查设计的移动应用，通过6分钟步行测试(6-MWT)、起立行走测试(TUG)和简易智能精神状态检查(MMSE)三项测试，帮助用户进行居家健康筛查。

## 🏥 产品特色

- **专业医疗级算法**: 基于大量临床研究数据的风险评估模型
- **多维度评估**: 步态、平衡、认知三位一体的综合评估
- **智能传感器融合**: 利用手机GPS、IMU传感器进行精确数据采集
- **语音引导**: 全程语音指导，提升用户体验
- **家庭共享**: 支持家庭成员健康数据管理
- **医生端支持**: 专业医生可远程查看患者数据

## 📱 功能模块

### 核心测试功能
1. **6分钟步行测试 (6-MWT)**
   - GPS轨迹记录
   - 实时速度监测
   - 步态分析
   - 风险等级评估

2. **起立行走测试 (TUG)**
   - IMU动作识别
   - 平衡能力评估
   - 转换时间分析

3. **简易智能精神状态检查 (MMSE)**
   - 30题标准量表
   - 语音交互
   - 绘图识别
   - 认知能力评估

### 辅助功能
- 测试历史记录和趋势分析
- PDF报告生成和分享
- 家庭账号管理
- 隐私数据加密
- 无障碍支持

## 🛠 技术栈

- **前端框架**: React Native 0.72.6
- **导航**: React Navigation 6
- **地图服务**: React Native Maps
- **传感器**: React Native Sensors
- **语音**: React Native TTS
- **数据存储**: AsyncStorage + AES-256加密
- **图表**: React Native Chart Kit
- **UI组件**: 自定义组件库

## 📋 系统要求

### Android
- Android 8.0+ (API Level 26+)
- RAM: 3GB+
- 存储空间: 100MB+
- GPS、加速度计、陀螺仪支持

### iOS
- iOS 13.0+
- iPhone 7+
- RAM: 3GB+
- 存储空间: 100MB+

## 🚀 快速开始

### 1. 环境准备

确保你的开发环境已安装以下工具：

```bash
# Node.js (推荐 v16+)
node --version

# React Native CLI
npm install -g react-native-cli

# 对于 iOS 开发
xcode-select --install

# 对于 Android 开发
# 安装 Android Studio 和 Android SDK
```

### 2. 项目安装

```bash
# 克隆项目
cd /Users/machiyuan/Desktop/trae软件

# 安装依赖
npm install

# iOS 依赖安装
cd ios && pod install && cd ..
```

### 3. 运行应用

#### Android
```bash
# 启动 Metro bundler
npm start

# 在新终端中运行 Android
npm run android
```

#### iOS
```bash
# 启动 Metro bundler
npm start

# 在新终端中运行 iOS
npm run ios
```

### 4. 开发调试

```bash
# 运行测试
npm test

# 代码检查
npm run lint

# 构建生产版本
npm run build
```

## 📁 项目结构

```
src/
├── components/          # 通用组件
│   ├── common/         # 基础组件 (Button, Input 等)
│   └── charts/         # 图表组件
├── screens/            # 页面组件
│   ├── auth/          # 认证页面
│   ├── main/          # 主页面
│   ├── tests/         # 测试页面
│   └── profile/       # 个人资料页面
├── services/          # 业务服务
│   ├── AuthService.ts         # 用户认证
│   ├── SensorService.ts       # 传感器数据
│   ├── VoiceService.ts        # 语音服务
│   ├── DataStorageService.ts  # 数据存储
│   ├── RiskAssessmentService.ts # 风险评估
│   └── PermissionService.ts   # 权限管理
├── utils/             # 工具函数
├── types/             # TypeScript 类型定义
└── assets/            # 静态资源
```

## 🔧 配置说明

### 权限配置

#### Android (android/app/src/main/AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

#### iOS (ios/WalkMini6/Info.plist)
```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>应用需要定位权限进行步行测试</string>
<key>NSMicrophoneUsageDescription</key>
<string>应用需要麦克风权限进行语音交互</string>
<key>NSCameraUsageDescription</key>
<string>应用需要相机权限进行AR引导</string>
```

## 📊 测试标准

### 6分钟步行测试 (6-MWT)
- **低风险**: 速度 > 0.80 m/s
- **中风险**: 速度 0.69-0.80 m/s  
- **高风险**: 速度 ≤ 0.68 m/s

### TUG测试
- **低风险**: < 8秒
- **中风险**: 8-9.9秒
- **高风险**: ≥ 10秒

### MMSE测试
- **低风险**: 28-30分
- **中风险**: 25-27分
- **高风险**: ≤ 24分

### 综合评估
权重分配：6-MWT (35%) + TUG (35%) + MMSE (30%)

## 🔐 隐私与安全

- 本地数据采用 AES-256 加密存储
- HTTPS 传输协议
- 符合《个人信息保护法》要求
- 用户可一键删除所有数据
- 72小时内物理删除

## 📱 部署说明

### Android 打包
```bash
cd android
./gradlew assembleRelease
```

### iOS 打包
1. 在 Xcode 中打开 `ios/WalkMini6.xcworkspace`
2. 选择 Product → Archive
3. 上传至 App Store Connect

## 🏥 医疗器械合规

本应用计划申报 NMPA 二类医疗器械软件备案，遵循《移动医疗器械注册技术审查指导原则》。

## 📞 技术支持

- **邮箱**: support@walkmini.com
- **官网**: https://walkmini.com
- **问题反馈**: GitHub Issues

## 📄 开源协议

本项目采用 MIT 开源协议，详见 [LICENSE](LICENSE) 文件。

## 🙏 致谢

感谢所有参与临床试验的医生和患者，为本应用的开发提供了宝贵的数据支持。

---

**⚠️ 重要提醒**: 本应用仅用于健康筛查参考，不能替代专业医疗诊断。如有异常结果，请及时就医。
