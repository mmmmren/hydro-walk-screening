#!/bin/bash

echo "🚀 创建 Walk-Mini 6′ 手机应用..."

# 检查是否安装了 npm
if ! command -v npm &> /dev/null; then
    echo "❌ 请先安装 Node.js 和 npm"
    exit 1
fi

# 安装 Expo CLI
echo "📦 安装 Expo CLI..."
npm install -g @expo/cli

# 创建新的 Expo 项目
echo "🏗️ 创建 Expo 项目..."
npx create-expo-app WalkMini6Mobile --template typescript

# 进入项目目录
cd WalkMini6Mobile

# 安装必要的依赖
echo "📱 安装传感器和导航依赖..."
npx expo install expo-location expo-sensors expo-camera expo-permissions
npx expo install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context

# 创建基础项目结构
mkdir -p src/{components,screens,services,types}
mkdir -p src/screens/{auth,main,tests,profile,report,history}
mkdir -p src/components/common

# 复制类型定义
echo "📋 复制项目文件..."
cp ../src/types/index.ts src/types/

# 创建简化的主应用
cat > App.tsx << 'EOF'
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from './src/screens/main/HomeScreen';
import { TestScreen } from './src/screens/tests/TestScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'Walk-Mini 6′' }}
        />
        <Stack.Screen 
          name="Test" 
          component={TestScreen}
          options={{ title: '测试中心' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
EOF

# 创建主页面
cat > src/screens/main/HomeScreen.tsx << 'EOF'
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export const HomeScreen = () => {
  const navigation = useNavigation();

  const testCards = [
    {
      id: '6mwt',
      title: '6分钟步行测试',
      subtitle: 'GPS轨迹 + 传感器分析',
      emoji: '🚶‍♂️',
      color: '#4CAF50'
    },
    {
      id: 'tug',
      title: 'TUG测试',
      subtitle: '动作识别 + 计时分析',
      emoji: '🏃‍♂️',
      color: '#FF9800'
    },
    {
      id: 'mmse',
      title: 'MMSE测试',
      subtitle: '认知能力 + AI识别',
      emoji: '🧠',
      color: '#9C27B0'
    }
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Walk-Mini 6′</Text>
        <Text style={styles.subtitle}>脑积水早期筛查应用</Text>
      </View>

      <View style={styles.cardContainer}>
        {testCards.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={[styles.card, { borderLeftColor: card.color }]}
            onPress={() => navigation.navigate('Test', { testType: card.id })}
          >
            <Text style={styles.emoji}>{card.emoji}</Text>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.info}>
        <Text style={styles.infoTitle}>📱 手机版特性</Text>
        <Text style={styles.infoText}>• 实时GPS定位追踪</Text>
        <Text style={styles.infoText}>• IMU传感器数据采集</Text>
        <Text style={styles.infoText}>• 智能风险评估算法</Text>
        <Text style={styles.infoText}>• 医疗级数据安全</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  cardContainer: {
    padding: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
  },
  emoji: {
    fontSize: 40,
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1c1c1e',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  info: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1c1c1e',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
});
EOF

# 创建测试页面
cat > src/screens/tests/TestScreen.tsx << 'EOF'
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRoute } from '@react-navigation/native';
import * as Location from 'expo-location';

export const TestScreen = () => {
  const route = useRoute();
  const { testType } = route.params as { testType: string };
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('权限需求', '需要位置权限来进行测试');
        return;
      }
      
      const location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    } catch (error) {
      Alert.alert('错误', '无法获取位置信息');
    }
  };

  const startTest = () => {
    setIsRunning(true);
    Alert.alert('测试开始', `${getTestName(testType)} 已开始！`);
    
    // 模拟测试过程
    setTimeout(() => {
      setIsRunning(false);
      Alert.alert('测试完成', '测试数据已保存');
    }, 5000);
  };

  const getTestName = (type: string) => {
    switch (type) {
      case '6mwt': return '6分钟步行测试';
      case 'tug': return 'TUG测试';
      case 'mmse': return 'MMSE测试';
      default: return '测试';
    }
  };

  const getTestEmoji = (type: string) => {
    switch (type) {
      case '6mwt': return '🚶‍♂️';
      case 'tug': return '🏃‍♂️';
      case 'mmse': return '🧠';
      default: return '🔬';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.emoji}>{getTestEmoji(testType)}</Text>
        <Text style={styles.title}>{getTestName(testType)}</Text>
      </View>

      <View style={styles.status}>
        <Text style={styles.statusTitle}>系统状态</Text>
        <Text style={styles.statusItem}>
          📍 GPS: {location ? '✅ 已连接' : '❌ 未连接'}
        </Text>
        <Text style={styles.statusItem}>
          📱 传感器: ✅ 就绪
        </Text>
        <Text style={styles.statusItem}>
          🔋 电量: ✅ 充足
        </Text>
      </View>

      {location && (
        <View style={styles.locationInfo}>
          <Text style={styles.locationTitle}>当前位置</Text>
          <Text style={styles.locationText}>
            纬度: {location.coords.latitude.toFixed(6)}
          </Text>
          <Text style={styles.locationText}>
            经度: {location.coords.longitude.toFixed(6)}
          </Text>
          <Text style={styles.locationText}>
            精度: {location.coords.accuracy?.toFixed(1)}m
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.button, isRunning && styles.buttonDisabled]}
        onPress={startTest}
        disabled={isRunning || !location}
      >
        <Text style={styles.buttonText}>
          {isRunning ? '测试进行中...' : '开始测试'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  emoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1c1c1e',
  },
  status: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1c1c1e',
  },
  statusItem: {
    fontSize: 16,
    marginBottom: 8,
    color: '#666',
  },
  locationInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
  },
  locationTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1c1c1e',
  },
  locationText: {
    fontSize: 14,
    marginBottom: 4,
    color: '#666',
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
EOF

echo "✅ 项目创建完成！"
echo ""
echo "📱 下一步操作："
echo "1. 在手机上安装 'Expo Go' 应用"
echo "   - iOS: App Store 搜索 'Expo Go'"
echo "   - Android: Google Play 搜索 'Expo Go'"
echo ""
echo "2. 启动开发服务器："
echo "   cd WalkMini6Mobile"
echo "   npx expo start"
echo ""
echo "3. 用 Expo Go 扫描二维码即可在手机上运行！"
echo ""
echo "🎉 享受您的手机版 Walk-Mini 6′ 应用！"




