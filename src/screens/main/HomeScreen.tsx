import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { AuthService } from '@services/AuthService';
import { DataStorageService } from '@services/DataStorageService';
import { RiskAssessmentService } from '@services/RiskAssessmentService';
import { UserProfile, ComprehensiveRiskAssessment, RiskLevel } from '../../types/index';

interface TestCard {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  route: string;
  lastTest?: string;
}

export const HomeScreen: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [latestAssessment, setLatestAssessment] = useState<ComprehensiveRiskAssessment | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');

  const navigation = useNavigation();
  const authService = AuthService.getInstance();
  const dataService = DataStorageService.getInstance();
  const riskService = RiskAssessmentService.getInstance();

  const testCards: TestCard[] = [
    {
      id: '6mwt',
      title: '6分钟步行测试',
      subtitle: '评估步行能力和耐力',
      icon: 'directions-walk',
      color: '#4CAF50',
      route: 'SixMWTTest',
    },
    {
      id: 'tug',
      title: 'TUG测试',
      subtitle: '评估平衡和转换能力',
      icon: 'accessibility',
      color: '#FF9800',
      route: 'TUGTest',
    },
    {
      id: 'mmse',
      title: 'MMSE测试',
      subtitle: '评估认知功能状态',
      icon: 'psychology',
      color: '#9C27B0',
      route: 'MMSETest',
    },
  ];

  useEffect(() => {
    initializeData();
    setGreeting(getGreeting());
  }, []);

  const initializeData = async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        await loadLatestAssessment(currentUser.id);
      }
    } catch (error) {
      console.error('Initialize data error:', error);
    }
  };

  const loadLatestAssessment = async (userId: string) => {
    try {
      const result = await dataService.getLatestRiskAssessment(userId);
      if (result.success && result.data) {
        setLatestAssessment(result.data);
      }
    } catch (error) {
      console.error('Load assessment error:', error);
    }
  };

  const getGreeting = (): string => {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 12) return '早上好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    return '晚上好';
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await initializeData();
    setRefreshing(false);
  };

  const handleTestPress = (route: string) => {
    if (!user) {
      Alert.alert('提示', '请先登录');
      return;
    }

    if (!authService.isProfileComplete()) {
      Alert.alert('提示', '请先完善个人资料', [
        {
          text: '去完善',
          onPress: () => navigation.navigate('Profile' as never),
        },
        { text: '取消' },
      ]);
      return;
    }

    navigation.navigate(route as never);
  };

  const getRiskLevelInfo = (risk: RiskLevel) => {
    const info = {
      [RiskLevel.LOW]: { text: '低风险', color: '#4CAF50', bgColor: '#E8F5E8' },
      [RiskLevel.MEDIUM]: { text: '中风险', color: '#FF9800', bgColor: '#FFF3E0' },
      [RiskLevel.HIGH]: { text: '高风险', color: '#F44336', bgColor: '#FFEBEE' },
    };
    return info[risk];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return '今天';
    if (diffDays === 2) return '昨天';
    if (diffDays <= 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.userName}>
              {user?.phone ? `${user.phone.slice(-4)}用户` : '用户'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile' as never)}
          >
            <Icon name="account-circle" size={32} color="#007AFF" />
          </TouchableOpacity>
        </View>

        {/* Risk Assessment Card */}
        {latestAssessment && (
          <TouchableOpacity
            style={styles.riskCard}
            onPress={() => navigation.navigate('RiskReport' as never, { assessmentId: latestAssessment.id })}
          >
            <LinearGradient
              colors={['#007AFF', '#0051D5']}
              style={styles.riskCardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.riskCardContent}>
                <View style={styles.riskCardLeft}>
                  <Text style={styles.riskCardTitle}>最新风险评估</Text>
                  <Text style={styles.riskCardDate}>
                    {formatDate(latestAssessment.created_at)}
                  </Text>
                  <View style={[
                    styles.riskBadge,
                    { backgroundColor: getRiskLevelInfo(latestAssessment.overall_risk).bgColor }
                  ]}>
                    <Text style={[
                      styles.riskBadgeText,
                      { color: getRiskLevelInfo(latestAssessment.overall_risk).color }
                    ]}>
                      {getRiskLevelInfo(latestAssessment.overall_risk).text}
                    </Text>
                  </View>
                </View>
                <View style={styles.riskCardRight}>
                  <Icon name="assessment" size={48} color="#FFFFFF" opacity={0.8} />
                  <Icon name="chevron-right" size={24} color="#FFFFFF" />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Test Cards */}
        <View style={styles.testsSection}>
          <Text style={styles.sectionTitle}>健康测试</Text>
          <View style={styles.testCards}>
            {testCards.map((card) => (
              <TouchableOpacity
                key={card.id}
                style={styles.testCard}
                onPress={() => handleTestPress(card.route)}
                activeOpacity={0.8}
              >
                <View style={[styles.testCardIcon, { backgroundColor: `${card.color}15` }]}>
                  <Icon name={card.icon} size={32} color={card.color} />
                </View>
                <View style={styles.testCardContent}>
                  <Text style={styles.testCardTitle}>{card.title}</Text>
                  <Text style={styles.testCardSubtitle}>{card.subtitle}</Text>
                  {card.lastTest && (
                    <Text style={styles.testCardLastTest}>
                      上次测试：{card.lastTest}
                    </Text>
                  )}
                </View>
                <Icon name="chevron-right" size={24} color="#C7C7CC" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>快速功能</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('TestHistory' as never)}
            >
              <Icon name="history" size={24} color="#007AFF" />
              <Text style={styles.actionButtonText}>测试历史</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('FamilyManagement' as never)}
            >
              <Icon name="family-restroom" size={24} color="#007AFF" />
              <Text style={styles.actionButtonText}>家庭账号</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Settings' as never)}
            >
              <Icon name="settings" size={24} color="#007AFF" />
              <Text style={styles.actionButtonText}>设置</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Health Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>健康小贴士</Text>
          <View style={styles.tipCard}>
            <Icon name="lightbulb" size={24} color="#FF9800" />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>定期进行健康测试</Text>
              <Text style={styles.tipText}>
                建议每月进行一次完整的健康测试，及时了解身体状况变化。
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  profileButton: {
    padding: 4,
  },
  riskCard: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  riskCardGradient: {
    padding: 20,
  },
  riskCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  riskCardLeft: {
    flex: 1,
  },
  riskCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  riskCardDate: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 12,
  },
  riskBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  riskBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  riskCardRight: {
    alignItems: 'center',
  },
  testsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  testCards: {
    gap: 12,
  },
  testCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  testCardIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  testCardContent: {
    flex: 1,
  },
  testCardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  testCardSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
  testCardLastTest: {
    fontSize: 12,
    color: '#007AFF',
  },
  quickActions: {
    marginBottom: 32,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
  },
  tipsSection: {
    marginBottom: 20,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipContent: {
    flex: 1,
    marginLeft: 16,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
});
