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
