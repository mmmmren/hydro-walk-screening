# Walk-Mini 6′ 安装指南

## 📱 快速开始

### 方法一：使用自动安装脚本（推荐）

1. **运行安装脚本**
   ```bash
   cd /Users/machiyuan/Desktop/trae软件
   ./setup.sh
   ```

2. **启动应用**
   ```bash
   # iOS
   npm run ios
   
   # Android  
   npm run android
   ```

### 方法二：手动安装

#### 1. 环境检查

确保您的系统已安装：
- **Node.js** v16+ 
- **npm** 或 **yarn**
- **React Native CLI**
- **Android Studio**（Android开发）
- **Xcode**（iOS开发，仅macOS）

#### 2. 安装依赖

```bash
# 安装JavaScript依赖
npm install

# iOS依赖（仅macOS）
cd ios && pod install && cd ..
```

#### 3. 配置环境变量

**Android配置：**
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

**iOS配置：**
确保Xcode Command Line Tools已安装：
```bash
xcode-select --install
```

#### 4. 运行应用

```bash
# 启动Metro bundler
npm start

# 在新终端运行
npm run ios     # iOS
npm run android # Android
```

## 🔧 开发环境详细配置

### Android Studio 配置

1. **下载安装 Android Studio**
   - 访问 [Android Developer](https://developer.android.com/studio)
   - 下载并安装最新版本

2. **安装 SDK**
   - 打开 Android Studio
   - 进入 Settings → Appearance & Behavior → System Settings → Android SDK
   - 安装 Android 8.0 (API Level 26) 及以上版本

3. **配置虚拟设备**
   - 打开 AVD Manager
   - 创建新虚拟设备
   - 选择 Pixel 4 或类似设备
   - 下载系统镜像（推荐 Android 11+）

### Xcode 配置（仅macOS）

1. **安装 Xcode**
   ```bash
   # 从 App Store 安装 Xcode
   # 或使用命令行工具
   xcode-select --install
   ```

2. **配置开发者账户**
   - 打开 Xcode
   - Preferences → Accounts
   - 添加 Apple ID（免费开发者账户即可）

3. **配置模拟器**
   - Xcode → Open Developer Tool → Simulator
   - 选择 iPhone 12 或更新机型

## 📋 权限配置

### Android 权限 (android/app/src/main/AndroidManifest.xml)

```xml
<!-- 定位权限 -->
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

<!-- 传感器权限 -->
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CAMERA" />

<!-- 存储权限 -->
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />

<!-- 网络权限 -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

### iOS 权限 (ios/WalkMini6/Info.plist)

```xml
<!-- 定位权限 -->
<key>NSLocationWhenInUseUsageDescription</key>
<string>应用需要定位权限进行6分钟步行测试，记录您的行走轨迹</string>

<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>应用需要定位权限进行步行测试</string>

<!-- 麦克风权限 -->
<key>NSMicrophoneUsageDescription</key>
<string>应用需要麦克风权限进行MMSE测试中的语音交互</string>

<!-- 相机权限 -->
<key>NSCameraUsageDescription</key>
<string>应用需要相机权限进行TUG测试中的AR引导功能</string>

<!-- 运动权限 -->
<key>NSMotionUsageDescription</key>
<string>应用需要访问运动传感器进行步态分析</string>
```

## 🚀 首次运行

### 1. 启动应用

```bash
# 启动开发服务器
npm start

# 在新终端窗口运行
npm run ios     # iOS模拟器
npm run android # Android模拟器/设备
```

### 2. 功能测试

**基础功能检查：**
- ✅ 用户注册/登录
- ✅ 权限申请（定位、麦克风、相机）
- ✅ 语音播报
- ✅ GPS定位

**核心测试功能：**
- ✅ 6分钟步行测试（需要GPS信号）
- ✅ TUG测试（需要IMU传感器）
- ✅ MMSE测试（需要麦克风权限）

### 3. 常见问题排查

**Metro bundler 启动失败：**
```bash
# 清除缓存
npm start -- --reset-cache
```

**Android 构建失败：**
```bash
cd android
./gradlew clean
cd ..
npm run android
```

**iOS 构建失败：**
```bash
cd ios
pod install
cd ..
npm run ios
```

**权限被拒绝：**
- Android: 设置 → 应用 → Walk-Mini 6′ → 权限
- iOS: 设置 → 隐私与安全性 → 对应权限项

## 📱 真机测试

### Android 真机

1. **开启开发者选项**
   - 设置 → 关于手机 → 连续点击"版本号"7次
   - 返回设置 → 开发者选项 → 开启"USB调试"

2. **连接设备**
   ```bash
   adb devices  # 检查设备连接
   npm run android
   ```

### iOS 真机

1. **配置开发证书**
   - Xcode → 打开项目 ios/WalkMini6.xcworkspace
   - Signing & Capabilities → 选择开发团队

2. **运行到设备**
   ```bash
   npm run ios --device
   ```

## 🔍 调试工具

### React Native Debugger

```bash
# 安装
npm install -g react-native-debugger

# 启动（需要先启动应用）
open "rndebugger://set-debugger-loc?host=localhost&port=8081"
```

### Flipper

1. **下载 Flipper**
   - 访问 [Flipper.fb.com](https://fbflipper.com/)
   - 下载并安装

2. **连接应用**
   - 启动应用后，Flipper会自动检测
   - 可查看网络请求、数据库、日志等

## 📦 打包发布

### Android APK

```bash
cd android
./gradlew assembleRelease

# APK位置：android/app/build/outputs/apk/release/app-release.apk
```

### iOS App Store

1. **Archive构建**
   - Xcode → Product → Archive
   - 等待构建完成

2. **上传App Store Connect**
   - Window → Organizer
   - 选择Archive → Distribute App

## 🆘 故障排除

### 常见错误及解决方案

**错误：`Command failed: xcrun instruments`**
```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
```

**错误：`ENOSPC: System limit for number of file watchers reached`**
```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

**错误：`Unable to load script from assets`**
```bash
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle
```

**Metro bundler 端口被占用：**
```bash
sudo lsof -i :8081
kill -9 <PID>
npm start
```

### 性能优化建议

1. **开启Hermes引擎**（Android）
   ```javascript
   // android/app/build.gradle
   project.ext.react = [
     enableHermes: true
   ]
   ```

2. **启用ProGuard**（Android Release）
   ```gradle
   android {
     buildTypes {
       release {
         minifyEnabled true
         proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
       }
     }
   }
   ```

## 📞 技术支持

如果您在安装过程中遇到问题，请：

1. **查看日志**
   ```bash
   npx react-native log-android  # Android
   npx react-native log-ios      # iOS
   ```

2. **重置项目**
   ```bash
   npm run clean
   npm install
   cd ios && pod install && cd ..
   ```

3. **联系支持**
   - 邮箱：support@walkmini.com
   - GitHub Issues：[项目地址]/issues
   - 文档：查看 README.md

---

**🎉 安装完成后，您就可以开始使用 Walk-Mini 6′ 进行健康筛查了！**




