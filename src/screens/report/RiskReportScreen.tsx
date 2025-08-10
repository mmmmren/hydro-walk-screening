import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LineChart, RadarChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { Button } from '@components/common/Button';
import { DataStorageService } from '@services/DataStorageService';
import { RiskAssessmentService } from '@services/RiskAssessmentService';
import { AuthService } from '@services/AuthService';
import { 
  ComprehensiveRiskAssessment, 
  SixMWTResult, 
  TUGResult, 
  MMSEResult,
  RiskLevel 
} from '../../types/index';

const { width } = Dimensions.get('window');
const chartConfig = {
  backgroundColor: '#FFFFFF',
  backgroundGradientFrom: '#FFFFFF',
  backgroundGradientTo: '#FFFFFF',
  decimalPlaces: 1,
  color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(28, 28, 30, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '6',
    strokeWidth: '2',
    stroke: '#007AFF',
  },
};

export const RiskReportScreen: React.FC = () => {
  const [assessment, setAssessment] = useState<ComprehensiveRiskAssessment | null>(null);
  const [sixMWTResult, setSixMWTResult] = useState<SixMWTResult | null>(null);
  const [tugResult, setTUGResult] = useState<TUGResult | null>(null);
  const [mmseResult, setMMSEResult] = useState<MMSEResult | null>(null);
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation();
  const route = useRoute();
  const { assessmentId } = route.params as { assessmentId?: string };

  const dataService = DataStorageService.getInstance();
  const riskService = RiskAssessmentService.getInstance();
  const authService = AuthService.getInstance();

  useEffect(() => {
    loadReportData();
  }, [assessmentId]);

  const loadReportData = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return;

      // 加载最新的风险评估或指定的评估
      let targetAssessment: ComprehensiveRiskAssessment | null = null;
      
      if (assessmentId) {
        const assessments = await dataService.getRiskAssessments(user.id);
        targetAssessment = assessments.data?.find(a => a.id === assessmentId) || null;
      } else {
        const latestResult = await dataService.getLatestRiskAssessment(user.id);
        targetAssessment = latestResult.data;
      }

      if (!targetAssessment) {
        // 如果没有现有评估，创建一个新的
        targetAssessment = await createNewAssessment(user.id);
      }

      setAssessment(targetAssessment);

      // 加载相关的测试结果
      if (targetAssessment.six_mwt_result_id) {
        const sixMWTResults = await dataService.get6MWTResults(user.id);
        const result = sixMWTResults.data?.find(r => r.id === targetAssessment.six_mwt_result_id);
        setSixMWTResult(result || null);
      }

      if (targetAssessment.tug_result_id) {
        const tugResults = await dataService.getTUGResults(user.id);
        const result = tugResults.data?.find(r => r.id === targetAssessment.tug_result_id);
        setTUGResult(result || null);
      }

      if (targetAssessment.mmse_result_id) {
        const mmseResults = await dataService.getMMSEResults(user.id);
        const result = mmseResults.data?.find(r => r.id === targetAssessment.mmse_result_id);
        setMMSEResult(result || null);
      }

      // 加载历史数据
      await loadHistoricalData(user.id);

    } catch (error) {
      console.error('Load report data error:', error);
      Alert.alert('错误', '加载报告数据失败');
    } finally {
      setLoading(false);
    }
  };

  const createNewAssessment = async (userId: string): Promise<ComprehensiveRiskAssessment> => {
    // 获取最新的测试结果
    const [sixMWTResults, tugResults, mmseResults] = await Promise.all([
      dataService.get6MWTResults(userId),
      dataService.getTUGResults(userId),
      dataService.getMMSEResults(userId)
    ]);

    const latestSixMWT = sixMWTResults.data?.[0];
    const latestTUG = tugResults.data?.[0];
    const latestMMSE = mmseResults.data?.[0];

    // 创建综合评估
    const newAssessment = riskService.assessComprehensiveRisk(
      userId,
      latestSixMWT,
      latestTUG,
      latestMMSE
    );

    // 保存评估结果
    await dataService.saveRiskAssessment(newAssessment);
    
    return newAssessment;
  };

  const loadHistoricalData = async (userId: string) => {
    try {
      const assessments = await dataService.getRiskAssessments(userId);
      const data = assessments.data || [];
      
      // 转换为图表数据格式
      const chartData = data.slice(0, 7).reverse().map((assessment, index) => ({
        date: new Date(assessment.created_at).toLocaleDateString('zh-CN', { 
          month: 'short', 
          day: 'numeric' 
        }),
        overall: 2 - assessment.overall_risk, // 反转分数用于显示（高风险显示为低分）
        sixMWT: 2 - assessment.six_mwt_risk,
        tug: 2 - assessment.tug_risk,
        mmse: 2 - assessment.mmse_risk,
      }));

      setHistoricalData(chartData);
    } catch (error) {
      console.error('Load historical data error:', error);
    }
  };

  const getRiskLevelInfo = (risk: RiskLevel) => {
    const info = {
      [RiskLevel.LOW]: { 
        text: '低风险', 
        color: '#4CAF50', 
        bgColor: '#E8F5E8',
        icon: 'check-circle'
      },
      [RiskLevel.MEDIUM]: { 
        text: '中风险', 
        color: '#FF9800', 
        bgColor: '#FFF3E0',
        icon: 'warning'
      },
      [RiskLevel.HIGH]: { 
        text: '高风险', 
        color: '#F44336', 
        bgColor: '#FFEBEE',
        icon: 'error'
      },
    };
    return info[risk];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleShare = async () => {
    if (!assessment) return;

    const riskInfo = getRiskLevelInfo(assessment.overall_risk);
    const shareContent = `Walk-Mini 6′ 健康评估报告

评估时间：${formatDate(assessment.created_at)}
综合风险等级：${riskInfo.text}

详细结果：
• 6分钟步行测试：${riskService.getRiskLevelDescription(assessment.six_mwt_risk)}
• TUG测试：${riskService.getRiskLevelDescription(assessment.tug_risk)}  
• MMSE测试：${riskService.getRiskLevelDescription(assessment.mmse_risk)}

建议：
${assessment.recommendations.slice(0, 3).join('\n')}

*本报告仅供参考，如有异常请及时就医`;

    try {
      await Share.share({
        message: shareContent,
        title: 'Walk-Mini 6′ 健康评估报告',
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const renderOverallRisk = () => {
    if (!assessment) return null;

    const riskInfo = getRiskLevelInfo(assessment.overall_risk);

    return (
      <Animatable.View 
        animation="fadeInUp" 
        delay={300}
        style={styles.overallRiskCard}
      >
        <LinearGradient
          colors={[riskInfo.color, `${riskInfo.color}DD`]}
          style={styles.riskCardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.riskCardContent}>
            <Icon name={riskInfo.icon} size={48} color="#FFFFFF" />
            <View style={styles.riskCardText}>
              <Text style={styles.riskCardTitle}>综合风险评估</Text>
              <Text style={styles.riskCardLevel}>{riskInfo.text}</Text>
              <Text style={styles.riskCardScore}>
                评分：{assessment.overall_score.toFixed(1)}/2.0
              </Text>
            </View>
          </View>
        </LinearGradient>
      </Animatable.View>
    );
  };

  const renderDetailedResults = () => {
    if (!assessment) return null;

    const results = [
      {
        title: '6分钟步行测试',
        risk: assessment.six_mwt_risk,
        icon: 'directions-walk',
        data: sixMWTResult,
        details: sixMWTResult ? [
          `距离：${sixMWTResult.total_distance_m.toFixed(1)}米`,
          `平均速度：${sixMWTResult.avg_speed_ms.toFixed(2)}米/秒`,
          `步数：${sixMWTResult.step_count}步`,
        ] : ['暂无测试数据']
      },
      {
        title: 'TUG测试',
        risk: assessment.tug_risk,
        icon: 'accessibility',
        data: tugResult,
        details: tugResult ? [
          `总用时：${(tugResult.total_duration_ms / 1000).toFixed(1)}秒`,
          `起立用时：${(tugResult.sit_to_stand_duration_ms / 1000).toFixed(1)}秒`,
          `步行用时：${(tugResult.walk_duration_ms / 1000).toFixed(1)}秒`,
        ] : ['暂无测试数据']
      },
      {
        title: 'MMSE测试',
        risk: assessment.mmse_risk,
        icon: 'psychology',
        data: mmseResult,
        details: mmseResult ? [
          `总分：${mmseResult.total_score}/30分`,
          `用时：${Math.round((mmseResult.end_ts - mmseResult.start_ts) / 60000)}分钟`,
          `正确率：${Math.round((mmseResult.total_score / 30) * 100)}%`,
        ] : ['暂无测试数据']
      },
    ];

    return (
      <View style={styles.detailsSection}>
        <Text style={styles.sectionTitle}>详细结果</Text>
        {results.map((result, index) => {
          const riskInfo = getRiskLevelInfo(result.risk);
          return (
            <Animatable.View
              key={index}
              animation="fadeInUp"
              delay={500 + index * 100}
              style={styles.detailCard}
            >
              <View style={styles.detailHeader}>
                <View style={styles.detailTitleContainer}>
                  <Icon name={result.icon} size={24} color="#007AFF" />
                  <Text style={styles.detailTitle}>{result.title}</Text>
                </View>
                <View style={[styles.riskBadge, { backgroundColor: riskInfo.bgColor }]}>
                  <Text style={[styles.riskBadgeText, { color: riskInfo.color }]}>
                    {riskInfo.text}
                  </Text>
                </View>
              </View>
              <View style={styles.detailContent}>
                {result.details.map((detail, detailIndex) => (
                  <Text key={detailIndex} style={styles.detailText}>
                    • {detail}
                  </Text>
                ))}
              </View>
            </Animatable.View>
          );
        })}
      </View>
    );
  };

  const renderRadarChart = () => {
    if (!assessment) return null;

    const data = {
      labels: ['6分钟步行', 'TUG测试', 'MMSE测试'],
      datasets: [
        {
          data: [
            2 - assessment.six_mwt_risk,
            2 - assessment.tug_risk,
            2 - assessment.mmse_risk,
          ],
        },
      ],
    };

    return (
      <Animatable.View 
        animation="fadeInUp" 
        delay={800}
        style={styles.chartSection}
      >
        <Text style={styles.sectionTitle}>能力雷达图</Text>
        <View style={styles.chartContainer}>
          <RadarChart
            data={data}
            width={width - 40}
            height={220}
            chartConfig={{
              ...chartConfig,
              color: (opacity = 1) => `rgba(156, 39, 176, ${opacity})`,
            }}
            accessor="data"
            absolute={false}
          />
        </View>
      </Animatable.View>
    );
  };

  const renderTrendChart = () => {
    if (historicalData.length < 2) return null;

    const data = {
      labels: historicalData.map(item => item.date),
      datasets: [
        {
          data: historicalData.map(item => item.overall),
          color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
          strokeWidth: 3,
        },
      ],
    };

    return (
      <Animatable.View 
        animation="fadeInUp" 
        delay={1000}
        style={styles.chartSection}
      >
        <Text style={styles.sectionTitle}>风险趋势</Text>
        <View style={styles.chartContainer}>
          <LineChart
            data={data}
            width={width - 40}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </View>
      </Animatable.View>
    );
  };

  const renderRecommendations = () => {
    if (!assessment || !assessment.recommendations.length) return null;

    return (
      <Animatable.View 
        animation="fadeInUp" 
        delay={1200}
        style={styles.recommendationsSection}
      >
        <Text style={styles.sectionTitle}>专业建议</Text>
        <View style={styles.recommendationsContainer}>
          {assessment.recommendations.map((recommendation, index) => (
            <View key={index} style={styles.recommendationItem}>
              <Icon name="lightbulb-outline" size={20} color="#FF9800" />
              <Text style={styles.recommendationText}>{recommendation}</Text>
            </View>
          ))}
        </View>
      </Animatable.View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Animatable.View animation="pulse" iterationCount="infinite">
            <Icon name="assessment" size={80} color="#007AFF" />
          </Animatable.View>
          <Text style={styles.loadingText}>正在生成报告...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!assessment) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Icon name="error-outline" size={80} color="#F44336" />
          <Text style={styles.errorText}>暂无评估数据</Text>
          <Button
            title="返回首页"
            onPress={() => navigation.navigate('Main' as never)}
            style={styles.errorButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 总体风险 */}
        {renderOverallRisk()}

        {/* 详细结果 */}
        {renderDetailedResults()}

        {/* 雷达图 */}
        {renderRadarChart()}

        {/* 趋势图 */}
        {renderTrendChart()}

        {/* 建议 */}
        {renderRecommendations()}

        {/* 报告信息 */}
        <Animatable.View 
          animation="fadeInUp" 
          delay={1400}
          style={styles.reportInfo}
        >
          <Text style={styles.reportInfoText}>
            报告生成时间：{formatDate(assessment.created_at)}
          </Text>
          <Text style={styles.disclaimer}>
            * 本报告仅供健康筛查参考，不能替代专业医疗诊断
          </Text>
        </Animatable.View>
      </ScrollView>

      {/* 底部操作栏 */}
      <View style={styles.bottomActions}>
        <Button
          title="分享报告"
          onPress={handleShare}
          variant="outline"
          size="medium"
          style={styles.actionButton}
          icon={<Icon name="share" size={20} color="#007AFF" />}
        />
        <Button
          title="新测试"
          onPress={() => navigation.navigate('Main' as never)}
          size="medium"
          style={styles.actionButton}
          icon={<Icon name="add" size={20} color="#FFFFFF" />}
        />
      </View>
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
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#F44336',
    marginTop: 16,
    marginBottom: 32,
  },
  errorButton: {
    minWidth: 120,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  overallRiskCard: {
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  riskCardGradient: {
    padding: 24,
  },
  riskCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  riskCardText: {
    flex: 1,
    marginLeft: 20,
  },
  riskCardTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 4,
  },
  riskCardLevel: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  riskCardScore: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  detailsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginLeft: 8,
  },
  riskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailContent: {
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
  chartSection: {
    marginBottom: 32,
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
  recommendationsSection: {
    marginBottom: 32,
  },
  recommendationsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  recommendationText: {
    flex: 1,
    fontSize: 16,
    color: '#1C1C1E',
    lineHeight: 24,
    marginLeft: 12,
  },
  reportInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  reportInfoText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  disclaimer: {
    fontSize: 12,
    color: '#FF9800',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  bottomActions: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
