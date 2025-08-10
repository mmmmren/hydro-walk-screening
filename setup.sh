#!/bin/bash

# Walk-Mini 6′ 项目安装脚本
# 适用于 macOS 和 Linux

set -e

echo "🏥 Walk-Mini 6′ 脑积水早期筛查应用"
echo "========================================"
echo ""

# 检查 Node.js
echo "📦 检查 Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js (推荐 v16+)"
    echo "   下载地址: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✅ Node.js 版本: $NODE_VERSION"

# 检查 npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装"
    exit 1
fi

NPM_VERSION=$(npm --version)
echo "✅ npm 版本: $NPM_VERSION"

# 检查 React Native CLI
echo ""
echo "🔧 检查 React Native CLI..."
if ! command -v react-native &> /dev/null; then
    echo "📥 安装 React Native CLI..."
    npm install -g react-native-cli
else
    echo "✅ React Native CLI 已安装"
fi

# 安装项目依赖
echo ""
echo "📦 安装项目依赖..."
npm install

# 检查操作系统并安装对应依赖
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo ""
    echo "🍎 检测到 macOS，安装 iOS 依赖..."
    
    # 检查 CocoaPods
    if ! command -v pod &> /dev/null; then
        echo "📥 安装 CocoaPods..."
        sudo gem install cocoapods
    fi
    
    # 安装 iOS 依赖
    echo "📱 安装 iOS Pods..."
    cd ios
    pod install
    cd ..
    echo "✅ iOS 依赖安装完成"
fi

# 检查 Android 开发环境
echo ""
echo "🤖 检查 Android 开发环境..."
if [ -z "$ANDROID_HOME" ]; then
    echo "⚠️  ANDROID_HOME 环境变量未设置"
    echo "   请安装 Android Studio 并设置 ANDROID_HOME"
    echo "   参考: https://reactnative.dev/docs/environment-setup"
else
    echo "✅ Android 开发环境已配置"
fi

# 创建必要的目录
echo ""
echo "📁 创建必要的目录..."
mkdir -p src/assets/sounds
mkdir -p src/assets/images
mkdir -p android/app/src/main/res/raw
mkdir -p ios/WalkMini6/Resources

# 设置权限
echo ""
echo "🔐 设置脚本权限..."
chmod +x setup.sh

echo ""
echo "🎉 安装完成！"
echo ""
echo "📱 运行应用:"
echo "   iOS:     npm run ios"
echo "   Android: npm run android"
echo ""
echo "🛠  开发命令:"
echo "   启动:    npm start"
echo "   测试:    npm test"
echo "   检查:    npm run lint"
echo ""
echo "📚 更多信息请查看 README.md"
echo ""
echo "⚠️  注意事项:"
echo "   1. 确保手机已连接并启用开发者模式"
echo "   2. 首次运行可能需要较长时间"
echo "   3. 如遇问题请查看 React Native 官方文档"
echo ""
echo "🏥 祝您使用愉快！"
