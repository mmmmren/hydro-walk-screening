import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Animatable from 'react-native-animatable';
import { Button } from '@components/common/Button';
import { DataStorageService } from '@services/DataStorageService';
import { RiskAssessmentService } from '@services/RiskAssessmentService';
import { AuthService } from '@services/AuthService';
import { 
  SixMWTResult, 
  TUGResult, 
  MMSEResult,
  ComprehensiveRiskAssessment,
  RiskLevel 
} from '../../types/index';

const { width } = Dimensions.get('window');

interface FilterOption {
  key: string;
  label: string;
  value: 'all' | '6MWT' | 'TUG' | 'MMSE';
}

interface TimeRangeOption {
  key: string;
  label: string;
  days: number;
}

export const TestHistoryScreen: React.FC = () => {
  const [testHistory, setTestHistory] = useState<{
    sixMWT: SixMWTResult[];
    tug: TUGResult[];
    mmse: MMSEResult[];
    risk: ComprehensiveRiskAssessment[];
  }>({
    sixMWT: [],
    tug: [],
    mmse: [],
    risk: [],
  });
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'all' | '6MWT' | 'TUG' | 'MMSE'>('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState<number>(30);
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const navigation = useNavigation();
  const dataService = DataStorageService.getInstance();
  const riskService = RiskAssessmentService.getInstance();
  const authService = AuthService.getInstance();

  const filterOptions: FilterOption[] = [
    { key: 'all', label: '全部', value: 'all' },
    { key: '6mwt', label: '6分钟步行', value: '6MWT' },
    { key: 'tug', label: 'TUG测试', value: 'TUG' },
    { key: 'mmse', label: 'MMSE测试', value: 'MMSE' },
  ];

  const timeRangeOptions: TimeRangeOption[] = [
    { key: '7d', label: '7天', days: 7 },
    { key: '30d', label: '30天', days: 30 },
    { key: '90d', label: '90天', days: 90 },
  ];

  useEffect(() => {
    loadTestHistory();
  }, []);

  useEffect(() => {
    filterAndProcessData();
  }, [testHistory, selectedFilter, selectedTimeRange]);

  const loadTestHistory = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return;

      const result = await dataService.getAllTestHistory(user.id);
      if (result.success && result.data) {
        setTestHistory(result.data);
      }
    } catch (error) {
      console.error('Load test history error:', error);
      Alert.alert('错误', '加载历史数据失败');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTestHistory();
    setRefreshing(false);
  };

  const filterAndProcessData = () => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - selectedTimeRange);

    let allData: any[] = [];

    // 根据筛选条件收集数据
    if (selectedFilter === 'all' || selectedFilter === '6MWT') {
      const filtered6MWT = testHistory.sixMWT.filter(
        item => new Date(item.created_at) >= cutoffDate
      ).map(item => ({
        ...item,
        type: '6分钟步行测试',
        icon: 'directions-walk',
        color: '#4CAF50',
        value: item.avg_speed_ms,
        unit: 'm/s',
        riskLevel: item.risk_level,
      }));
      allData = [...allData, ...filtered6MWT];
    }

    if (selectedFilter === 'all' || selectedFilter === 'TUG') {
      const filteredTUG = testHistory.tug.filter(
        item => new Date(item.created_at) >= cutoffDate
      ).map(item => ({
        ...item,
        type: 'TUG测试',
        icon: 'accessibility',
        color: '#FF9800',
        value: item.total_duration_ms / 1000,
        unit: 's',
        riskLevel: item.risk_level,
      }));
      allData = [...allData, ...filteredTUG];
    }

    if (selectedFilter === 'all' || selectedFilter === 'MMSE') {
      const filteredMMSE = testHistory.mmse.filter(
        item => new Date(item.created_at) >= cutoffDate
      ).map(item => ({
        ...item,
        type: 'MMSE测试',
        icon: 'psychology',
        color: '#9C27B0',
        value: item.total_score,
        unit: '分',
        riskLevel: item.risk_level,
      }));
      allData = [...allData, ...filteredMMSE];
    }

    // 按时间排序
    allData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    setFilteredData(allData);
    generateChartData(allData);
  };

  const generateChartData = (data: any[]) => {
    if (data.length === 0) {
      setChartData(null);
      return;
    }

    // 按测试类型分组数据
    const groupedData: { [key: string]: any[] } = {};
    data.forEach(item => {
      if (!groupedData[item.type]) {
        groupedData[item.type] = [];
      }
      groupedData[item.type].push(item);
    });

    // 为每种测试类型生成图表数据
    const chartDatasets: any[] = [];
    const colors = ['#4CAF50', '#FF9800', '#9C27B0'];
    let colorIndex = 0;

    Object.keys(groupedData).forEach(testType => {
      const typeData = groupedData[testType].slice(0, 10).reverse(); // 最近10次，时间正序
      
      if (typeData.length >= 2) {
        chartDatasets.push({
          data: typeData.map(item => item.value),
          color: (opacity = 1) => colors[colorIndex % colors.length] + Math.floor(opacity * 255).toString(16),
          strokeWidth: 3,
        });
        colorIndex++;
      }
    });

    if (chartDatasets.length > 0) {
      const labels = data.slice(0, 10).reverse().map((_, index) => `${index + 1}`);
      
      setChartData({
        labels,
        datasets: chartDatasets,
      });
    } else {
      setChartData(null);
    }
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
    return new Date(dateString).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleTestItemPress = (item: any) => {
    // 根据测试类型跳转到详细页面
    Alert.alert(
      '测试详情',
      `测试类型：${item.type}\n测试时间：${formatDate(item.created_at)}\n测试结果：${item.value}${item.unit}\n风险等级：${getRiskLevelInfo(item.riskLevel).text}`,
      [
        { text: '确定' },
        {
          text: '查看报告',
          onPress: () => navigation.navigate('RiskReport' as never, { assessmentId: item.id }),
        },
      ]
    );
  };

  const renderFilterTabs = () => (
    <View style={styles.filterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {filterOptions.map(option => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.filterTab,
              selectedFilter === option.value && styles.filterTabActive,
            ]}
            onPress={() => setSelectedFilter(option.value)}
          >
            <Text
              style={[
                styles.filterTabText,
                selectedFilter === option.value && styles.filterTabTextActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderTimeRangeTabs = () => (
    <View style={styles.timeRangeContainer}>
      {timeRangeOptions.map(option => (
        <TouchableOpacity
          key={option.key}
          style={[
            styles.timeRangeTab,
            selectedTimeRange === option.days && styles.timeRangeTabActive,
          ]}
          onPress={() => setSelectedTimeRange(option.days)}
        >
          <Text
            style={[
              styles.timeRangeTabText,
              selectedTimeRange === option.days && styles.timeRangeTabTextActive,
            ]}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderChart = () => {
    if (!chartData) return null;

    return (
      <Animatable.View animation="fadeInUp" delay={300} style={styles.chartSection}>
        <Text style={styles.sectionTitle}>趋势图表</Text>
        <View style={styles.chartContainer}>
          <LineChart
            data={chartData}
            width={width - 40}
            height={220}
            chartConfig={{
              backgroundColor: '#FFFFFF',
              backgroundGradientFrom: '#FFFFFF',
              backgroundGradientTo: '#FFFFFF',
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(28, 28, 30, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: {
                r: '4',
                strokeWidth: '2',
                stroke: '#007AFF',
              },
            }}
            bezier
            style={styles.chart}
          />
        </View>
      </Animatable.View>
    );
  };

  const renderTestItem = (item: any, index: number) => {
    const riskInfo = getRiskLevelInfo(item.riskLevel);

    return (
      <Animatable.View
        key={`${item.type}-${item.id}`}
        animation="fadeInUp"
        delay={500 + index * 100}
      >
        <TouchableOpacity
          style={styles.testItem}
          onPress={() => handleTestItemPress(item)}
          activeOpacity={0.7}
        >
          <View style={[styles.testItemIcon, { backgroundColor: `${item.color}15` }]}>
            <Icon name={item.icon} size={24} color={item.color} />
          </View>
          
          <View style={styles.testItemContent}>
            <View style={styles.testItemHeader}>
              <Text style={styles.testItemTitle}>{item.type}</Text>
              <Text style={styles.testItemDate}>{formatDate(item.created_at)}</Text>
            </View>
            
            <View style={styles.testItemDetails}>
              <Text style={styles.testItemValue}>
                {item.value.toFixed(item.type === 'MMSE测试' ? 0 : 2)}{item.unit}
              </Text>
              <View style={[styles.riskBadge, { backgroundColor: riskInfo.bgColor }]}>
                <Text style={[styles.riskBadgeText, { color: riskInfo.color }]}>
                  {riskInfo.text}
                </Text>
              </View>
            </View>
          </View>
          
          <Icon name="chevron-right" size={24} color="#C7C7CC" />
        </TouchableOpacity>
      </Animatable.View>
    );
  };

  const renderEmptyState = () => (
    <Animatable.View animation="fadeIn" style={styles.emptyContainer}>
      <Icon name="history" size={80} color="#C7C7CC" />
      <Text style={styles.emptyTitle}>暂无测试记录</Text>
      <Text style={styles.emptyText}>
        {selectedFilter === 'all' 
          ? '您还没有进行过任何测试'
          : `您还没有进行过${filterOptions.find(f => f.value === selectedFilter)?.label}测试`
        }
      </Text>
      <Button
        title="开始测试"
        onPress={() => navigation.navigate('Main' as never)}
        style={styles.emptyButton}
      />
    </Animatable.View>
  );

  const renderStatistics = () => {
    if (filteredData.length === 0) return null;

    const stats = {
      total: filteredData.length,
      lowRisk: filteredData.filter(item => item.riskLevel === RiskLevel.LOW).length,
      mediumRisk: filteredData.filter(item => item.riskLevel === RiskLevel.MEDIUM).length,
      highRisk: filteredData.filter(item => item.riskLevel === RiskLevel.HIGH).length,
    };

    return (
      <Animatable.View animation="fadeInUp" delay={200} style={styles.statsSection}>
        <Text style={styles.sectionTitle}>统计概览</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>总测试</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#4CAF50' }]}>{stats.lowRisk}</Text>
            <Text style={styles.statLabel}>低风险</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#FF9800' }]}>{stats.mediumRisk}</Text>
            <Text style={styles.statLabel}>中风险</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#F44336' }]}>{stats.highRisk}</Text>
            <Text style={styles.statLabel}>高风险</Text>
          </View>
        </View>
      </Animatable.View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Animatable.View animation="pulse" iterationCount="infinite">
            <Icon name="history" size={80} color="#007AFF" />
          </Animatable.View>
          <Text style={styles.loadingText}>加载历史数据...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 筛选标签 */}
      {renderFilterTabs()}
      
      {/* 时间范围选择 */}
      {renderTimeRangeTabs()}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {filteredData.length === 0 ? (
          renderEmptyState()
        ) : (
          <>
            {/* 统计概览 */}
            {renderStatistics()}

            {/* 趋势图表 */}
            {renderChart()}

            {/* 测试列表 */}
            <View style={styles.listSection}>
              <Text style={styles.sectionTitle}>测试记录</Text>
              {filteredData.map(renderTestItem)}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 16,
  },
  filterContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
  },
  filterTabActive: {
    backgroundColor: '#007AFF',
  },
  filterTabText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  timeRangeTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
    backgroundColor: '#F2F2F7',
  },
  timeRangeTabActive: {
    backgroundColor: '#007AFF',
  },
  timeRangeTabText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  timeRangeTabTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
  },
  chartSection: {
    marginBottom: 24,
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chart: {
    borderRadius: 16,
  },
  listSection: {
    marginBottom: 20,
  },
  testItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  testItemIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  testItemContent: {
    flex: 1,
  },
  testItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  testItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  testItemDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  testItemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  testItemValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  emptyButton: {
    minWidth: 120,
  },
});
