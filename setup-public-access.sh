#!/bin/bash

echo "🌍 Walk-Mini 6′ 公共访问设置"
echo "================================"

# 检查是否安装了 ngrok
if ! command -v ngrok &> /dev/null; then
    echo "📥 正在安装 ngrok..."
    
    # macOS 使用 Homebrew 安装
    if command -v brew &> /dev/null; then
        brew install ngrok/ngrok/ngrok
    else
        echo "请手动安装 ngrok："
        echo "1. 访问 https://ngrok.com/download"
        echo "2. 下载并安装 ngrok"
        echo "3. 注册账号获取认证令牌"
        exit 1
    fi
fi

echo "✅ ngrok 已安装"

# 检查 ngrok 是否已认证
if ! ngrok config check &> /dev/null; then
    echo "⚠️  请先设置 ngrok 认证令牌："
    echo "1. 访问 https://dashboard.ngrok.com/get-started/your-authtoken"
    echo "2. 复制您的认证令牌"
    echo "3. 运行：ngrok config add-authtoken YOUR_TOKEN"
    echo ""
    read -p "已完成认证设置？(y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo "🚀 启动公共访问隧道..."

# 启动 ngrok 隧道
echo "正在创建公共访问链接..."
echo "请保持此窗口打开..."
echo ""
echo "🔗 公共访问地址将显示在下方："
echo "================================"

# 启动 ngrok，指向本地 3000 端口
ngrok http 3000 --region=ap
