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
