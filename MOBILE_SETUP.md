# 📱 Walk-Mini 6′ 手机运行指南

## 当前状态
- ✅ **Web演示版本**：http://localhost:3000 (已运行)
- 📱 **移动端开发**：需要额外配置

## 🚀 在手机上运行的方法

### 方法一：开发调试模式 (推荐)

#### 1. 安装必要工具

**iOS 开发 (需要 Mac):**
```bash
# 安装 Xcode (从 App Store)
# 安装 CocoaPods
sudo gem install cocoapods

# 安装 iOS 模拟器依赖
cd ios && pod install
```

**Android 开发:**
```bash
# 安装 Android Studio
# 配置 Android SDK
# 启用开发者选项和 USB 调试
```

#### 2. 安装 React Native CLI
```bash
npm install -g @react-native-community/cli
```

#### 3. 运行应用
```bash
# iOS (模拟器)
npx react-native run-ios

# iOS (真机)
npx react-native run-ios --device

# Android (模拟器/真机)
npx react-native run-android
```

### 方法二：Expo 快速开发 (最简单)

#### 1. 转换为 Expo 项目
```bash
# 安装 Expo CLI
npm install -g @expo/cli

# 初始化 Expo 项目
npx create-expo-app WalkMini6 --template typescript
```

#### 2. 在手机上安装 Expo Go
- **iOS**: 从 App Store 下载 "Expo Go"
- **Android**: 从 Google Play 下载 "Expo Go"

#### 3. 运行项目
```bash
cd WalkMini6
npx expo start
```

#### 4. 扫描二维码
- 用 Expo Go 扫描终端显示的二维码
- 应用将在手机上实时加载

### 方法三：构建 APK/IPA 文件

#### Android APK:
```bash
# 生成签名密钥
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000

# 构建 APK
cd android
./gradlew assembleRelease
```

#### iOS IPA:
```bash
# 使用 Xcode 构建
# 需要 Apple Developer 账号
```

## 🔧 当前项目适配

由于我们的项目包含以下高级功能，建议使用方法一：

### 传感器功能
- ✅ GPS 定位
- ✅ 加速度计/陀螺仪
- ✅ 相机（绘图识别）

### 权限需求
- 📍 位置权限
- 📷 相机权限  
- 🎤 麦克风权限（语音输入）
- 📱 传感器访问权限

## 🎯 推荐步骤（最简单）

### 选择 Expo 方式：

1. **安装 Expo Go 应用**
   - iOS: App Store 搜索 "Expo Go"
   - Android: Google Play 搜索 "Expo Go"

2. **创建简化版本**
   ```bash
   npx create-expo-app WalkMini6Demo --template typescript
   cd WalkMini6Demo
   ```

3. **复制核心代码**
   - 复制我们的 `src/` 目录
   - 适配 Expo 的传感器 API

4. **启动开发服务器**
   ```bash
   npx expo start
   ```

5. **手机扫码运行**
   - 用 Expo Go 扫描二维码
   - 应用立即在手机上运行

## 📋 需要注意的事项

### 传感器API差异
- **GPS**: 需要适配 `expo-location`
- **IMU**: 需要适配 `expo-sensors`
- **相机**: 需要适配 `expo-camera`

### 权限处理
- 使用 `expo-permissions` 处理权限请求
- 在 `app.json` 中声明所需权限

## 💡 建议

**对于快速演示**: 使用 Expo + 手机扫码
**对于完整功能**: 使用原生开发环境
**对于分发**: 构建 APK/IPA 文件

是否需要我帮您设置其中某种方式？




