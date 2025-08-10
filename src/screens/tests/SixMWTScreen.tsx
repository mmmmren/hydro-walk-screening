import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Vibration,
  BackHandler,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
// import MapView, { Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Animatable from 'react-native-animatable';
import { Button } from '@components/common/Button';
import { SensorService } from '@services/SensorService';
import { VoiceService } from '@services/VoiceService';
import { DataStorageService } from '@services/DataStorageService';
import { RiskAssessmentService } from '@services/RiskAssessmentService';
import { AuthService } from '@services/AuthService';
import { PermissionService } from '@services/PermissionService';
import { TestStatus, SixMWTResult, GPSCoordinate, IMUData } from '../../types/index';
import { v4 as uuidv4 } from 'uuid';

const { width, height } = Dimensions.get('window');

export const SixMWTScreen: React.FC = () => {
  const [testStatus, setTestStatus] = useState<TestStatus>(TestStatus.IDLE);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [totalDistance, setTotalDistance] = useState(0);
  const [gpsCoordinates, setGpsCoordinates] = useState<GPSCoordinate[]>([]);
  const [currentLocation, setCurrentLocation] = useState<GPSCoordinate | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number>(999);
  const [stepCount, setStepCount] = useState(0);
  const [pauseTime, setPauseTime] = useState(0);
  const [lastMovementTime, setLastMovementTime] = useState(0);

  const navigation = useNavigation();
  const sensorService = SensorService.getInstance();
  const voiceService = VoiceService.getInstance();
  const dataService = DataStorageService.getInstance();
  const riskService = RiskAssessmentService.getInstance();
  const authService = AuthService.getInstance();

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pauseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const imuDataRef = useRef<IMUData[]>([]);
  const startTimeRef = useRef<number>(0);
  const lastAnnouncementRef = useRef<number>(0);

  const TEST_DURATION = 6 * 60 * 1000; // 6分钟
  const PAUSE_THRESHOLD = 5 * 1000; // 5秒停止阈值
  const MIN_GPS_ACCURACY = 10; // 最小GPS精度要求（米）

  useEffect(() => {
    initializeTest();
    
    // 处理返回按键
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    
    return () => {
      cleanup();
      backHandler.remove();
    };
  }, []);

  useEffect(() => {
    if (testStatus === TestStatus.RUNNING) {
      startTimer();
    } else {
      stopTimer();
    }
  }, [testStatus]);

  const initializeTest = async () => {
    try {
      // 首先检查GPS权限
      const hasPermission = await sensorService.checkGPSPermission();
      if (!hasPermission) {
        Alert.alert(
          'GPS权限请求',
          '需要获取您的位置信息来进行步行测试，请允许访问位置权限。',
          [
            { 
              text: '允许', 
              onPress: async () => {
                const granted = await sensorService.requestGPSPermission();
                if (granted) {
                  initializeTest(); // 权限获得后重新初始化
                } else {
                  Alert.alert(
                    '权限被拒绝',
                    '无法获取GPS权限，测试无法进行。请在系统设置中手动开启位置权限。\n\n操作步骤：\n1. 点击"打开设置"\n2. 找到"位置权限"或"定位服务"\n3. 允许本应用访问位置信息',
                    [
                      { text: '重试', onPress: () => initializeTest() },
                      { 
                        text: '打开设置', 
                        onPress: () => {
                          const permissionService = PermissionService.getInstance();
                          permissionService.openAppSettings();
                        }
                      },
                      { text: '取消', onPress: () => navigation.goBack() }
                    ]
                  );
                }
              }
            },
            { text: '取消', onPress: () => navigation.goBack() }
          ]
        );
        return;
      }

      // 检查GPS精度
      const accuracy = await sensorService.checkGPSAccuracy();
      setGpsAccuracy(accuracy);

      if (accuracy > MIN_GPS_ACCURACY) {
        Alert.alert(
          'GPS信号较弱',
          `当前GPS精度为${accuracy.toFixed(1)}米，建议前往空旷区域获得更好的测试精度。`,
          [
            { text: '继续测试', onPress: () => {} },
            { text: '重新检测', onPress: () => initializeTest() },
          ]
        );
      }

      // 获取当前位置
      const position = await sensorService.getCurrentPosition();
      setCurrentLocation(position);

      // 播放指导语音
      await voiceService.guide6MWT();
    } catch (error) {
      console.error('GPS初始化错误:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      
      if (errorMessage.includes('权限')) {
        Alert.alert(
          'GPS权限问题',
          '无法获取GPS权限，请在系统设置中手动开启位置权限后重试。\n\n操作步骤：\n1. 点击"打开设置"\n2. 找到"位置权限"或"定位服务"\n3. 允许本应用访问位置信息',
          [
            { text: '重试', onPress: () => initializeTest() },
            { 
              text: '打开设置', 
              onPress: () => {
                const permissionService = PermissionService.getInstance();
                permissionService.openAppSettings();
              }
            },
            { text: '取消', onPress: () => navigation.goBack() }
          ]
        );
      } else {
        Alert.alert(
          '初始化失败', 
          `无法获取GPS信号：${errorMessage}，请检查定位权限和GPS开关`,
          [
            { text: '重试', onPress: () => initializeTest() },
            { text: '取消', onPress: () => navigation.goBack() }
          ]
        );
      }
    }
  };

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => {
        const newTime = prev + 100;
        
        // 每分钟播报一次进度
        if (newTime % 60000 === 0 && newTime <= TEST_DURATION) {
          const minutes = newTime / 60000;
          if (minutes !== lastAnnouncementRef.current) {
            voiceService.announce6MWTProgress(minutes, currentSpeed);
            lastAnnouncementRef.current = minutes;
          }
        }

        // 测试完成
        if (newTime >= TEST_DURATION) {
          completeTest();
          return TEST_DURATION;
        }

        return newTime;
      });
    }, 100);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleBackPress = (): boolean => {
    if (testStatus === TestStatus.RUNNING || testStatus === TestStatus.PAUSED) {
      Alert.alert(
        '确认退出',
        '测试正在进行中，确定要退出吗？测试数据将不会保存。',
        [
          { text: '继续测试', style: 'cancel' },
          { text: '退出测试', style: 'destructive', onPress: cancelTest },
        ]
      );
      return true;
    }
    return false;
  };

  const startTest = async () => {
    try {
      setTestStatus(TestStatus.PREPARING);
      
      // 倒计时
      await voiceService.countdown(3);
      
      // 开始数据采集
      sensorService.startIMURecording();
      
      // 开始GPS记录（带权限检查）
      try {
        await sensorService.startGPSRecording();
      } catch (gpsError) {
        console.error('GPS启动失败:', gpsError);
        Alert.alert(
          'GPS启动失败',
          'GPS记录无法启动，可能是权限问题。测试将继续但无法记录GPS轨迹。',
          [{ text: '继续', onPress: () => {} }]
        );
      }
      
      startTimeRef.current = Date.now();
      setTestStatus(TestStatus.RUNNING);
      setLastMovementTime(Date.now());
      
      // 开始检测停止状态
      startPauseDetection();
      
      await voiceService.speak('测试开始，请保持正常步速');
    } catch (error) {
      console.error('测试启动错误:', error);
      Alert.alert('启动失败', '测试启动失败，请重试');
      setTestStatus(TestStatus.IDLE);
    }
  };

  const pauseTest = () => {
    setTestStatus(TestStatus.PAUSED);
    setPauseTime(Date.now());
    voiceService.speak('测试已暂停');
  };

  const resumeTest = () => {
    setTestStatus(TestStatus.RUNNING);
    setLastMovementTime(Date.now());
    voiceService.speak('测试继续');
  };

  const cancelTest = async () => {
    setTestStatus(TestStatus.CANCELLED);
    cleanup();
    await voiceService.announceTestCancelled();
    navigation.goBack();
  };

  const completeTest = async () => {
    setTestStatus(TestStatus.COMPLETED);
    
    // 停止数据采集
    const imuData = sensorService.stopIMURecording();
    const gpsData = sensorService.stopGPSRecording();
    
    imuDataRef.current = imuData;
    
    // 计算结果
    const results = calculateResults(imuData, gpsData);
    
    // 保存结果
    await saveTestResults(results, imuData, gpsData);
    
    // 播放完成提示
    await voiceService.announceTestComplete('6分钟步行测试');
    
    // 显示结果
    showResults(results);
  };

  const calculateResults = (imuData: IMUData[], gpsData: GPSCoordinate[]) => {
    const user = authService.getCurrentUser();
    
    // 计算总距离
    const distance = sensorService.calculateTotalDistance(gpsData);
    
    // 计算步数
    const steps = sensorService.calculateStepCount(imuData);
    
    // 计算平均速度
    const avgSpeed = distance / (TEST_DURATION / 1000);
    
    // 计算步频（步/分钟）
    const stepFrequency = (steps / (TEST_DURATION / 1000)) * 60;
    
    // 计算步长
    const stepLength = user ? riskService.calculateStepLength(
      user.height_cm,
      steps,
      distance
    ) : distance / steps;
    
    // 计算步态变异系数
    const gaitVariability = riskService.calculateGaitVariability(imuData);
    
    // 风险评估
    const riskLevel = riskService.assess6MWTRisk(avgSpeed);
    
    return {
      totalDistance: distance,
      stepCount: steps,
      avgSpeed,
      stepFrequency,
      stepLength,
      gaitVariability,
      riskLevel,
    };
  };

  const saveTestResults = async (
    results: any,
    imuData: IMUData[],
    gpsData: GPSCoordinate[]
  ) => {
    const user = authService.getCurrentUser();
    if (!user) return;

    const testResult: SixMWTResult = {
      id: uuidv4(),
      user_id: user.id,
      test_type: '6MWT' as any,
      start_ts: startTimeRef.current,
      end_ts: Date.now(),
      total_distance_m: results.totalDistance,
      duration_ms: TEST_DURATION,
      avg_speed_ms: results.avgSpeed,
      step_count: results.stepCount,
      step_frequency: results.stepFrequency,
      step_length: results.stepLength,
      gait_variability: results.gaitVariability,
      gps_coordinates: gpsData,
      imu_data: imuData,
      risk_level: results.riskLevel,
      created_at: new Date().toISOString(),
    };

    await dataService.save6MWTResult(testResult);
  };

  const showResults = (results: any) => {
    const riskText = riskService.getRiskLevelDescription(results.riskLevel);
    const riskColor = riskService.getRiskLevelColor(results.riskLevel);
    
    Alert.alert(
      '测试完成',
      `总距离: ${results.totalDistance.toFixed(1)}米\n` +
      `平均速度: ${results.avgSpeed.toFixed(2)}米/秒\n` +
      `步数: ${results.stepCount}步\n` +
      `风险等级: ${riskText}`,
      [
        {
          text: '查看详细报告',
          onPress: () => navigation.navigate('RiskReport' as never),
        },
        {
          text: '返回首页',
          onPress: () => navigation.navigate('Main' as never),
        },
      ]
    );
  };

  const startPauseDetection = () => {
    pauseTimerRef.current = setInterval(() => {
      if (testStatus !== TestStatus.RUNNING) return;
      
      const now = Date.now();
      if (now - lastMovementTime > PAUSE_THRESHOLD) {
        // 检测到停止
        Vibration.vibrate(500);
        voiceService.announcePause();
        
        Alert.alert(
          '检测到停止',
          '您已停止超过5秒，是否继续测试？',
          [
            { text: '继续', onPress: resumeTest },
            { text: '暂停', onPress: pauseTest },
            { text: '结束', onPress: completeTest },
          ]
        );
      }
    }, 1000);
  };

  const cleanup = () => {
    stopTimer();
    if (pauseTimerRef.current) {
      clearInterval(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    sensorService.stopIMURecording();
    sensorService.stopGPSRecording();
    voiceService.cleanup();
  };

  const formatTime = (milliseconds: number): string => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    const ms = Math.floor((milliseconds % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (): string => {
    switch (testStatus) {
      case TestStatus.RUNNING:
        return '#4CAF50';
      case TestStatus.PAUSED:
        return '#FF9800';
      case TestStatus.COMPLETED:
        return '#2196F3';
      default:
        return '#8E8E93';
    }
  };

  const getStatusText = (): string => {
    switch (testStatus) {
      case TestStatus.IDLE:
        return '准备开始';
      case TestStatus.PREPARING:
        return '准备中...';
      case TestStatus.RUNNING:
        return '测试进行中';
      case TestStatus.PAUSED:
        return '已暂停';
      case TestStatus.COMPLETED:
        return '测试完成';
      case TestStatus.CANCELLED:
        return '测试取消';
      default:
        return '未知状态';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 状态栏 */}
      <View style={[styles.statusBar, { backgroundColor: getStatusColor() }]}>
        <Text style={styles.statusText}>{getStatusText()}</Text>
        <Text style={styles.gpsAccuracy}>GPS精度: {gpsAccuracy.toFixed(1)}m</Text>
      </View>

      {/* 计时器 */}
      <Animatable.View 
        style={styles.timerContainer}
        animation={testStatus === TestStatus.RUNNING ? 'pulse' : undefined}
        iterationCount="infinite"
        duration={1000}
      >
        <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
        <Text style={styles.progressText}>
          {Math.round((elapsedTime / TEST_DURATION) * 100)}%
        </Text>
      </Animatable.View>

      {/* GPS 路径显示 */}
      <View style={styles.map}>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapTitle}>GPS 轨迹记录</Text>
          <Text style={styles.mapInfo}>
            📍 当前位置: {currentLocation ? 
              `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}` : 
              '定位中...'}
          </Text>
          <Text style={styles.mapInfo}>
            📊 GPS精度: {gpsAccuracy < 999 ? `${gpsAccuracy.toFixed(1)}m` : '获取中...'}
          </Text>
          <Text style={styles.mapInfo}>
            🛤️ 轨迹点数: {gpsCoordinates.length}
          </Text>
          {gpsCoordinates.length > 1 && (
            <View style={styles.pathVisualization}>
              <Text style={styles.pathText}>━━━━━━━━━━━</Text>
              <Text style={styles.pathLabel}>步行路径</Text>
            </View>
          )}
        </View>
      </View>

      {/* 数据仪表盘 */}
      <View style={styles.dashboard}>
        <View style={styles.dashboardItem}>
          <Text style={styles.dashboardLabel}>距离</Text>
          <Text style={styles.dashboardValue}>{totalDistance.toFixed(1)}m</Text>
        </View>
        <View style={styles.dashboardItem}>
          <Text style={styles.dashboardLabel}>速度</Text>
          <Text style={styles.dashboardValue}>{currentSpeed.toFixed(2)}m/s</Text>
        </View>
        <View style={styles.dashboardItem}>
          <Text style={styles.dashboardLabel}>步数</Text>
          <Text style={styles.dashboardValue}>{stepCount}</Text>
        </View>
      </View>

      {/* 控制按钮 */}
      <View style={styles.controls}>
        {testStatus === TestStatus.IDLE && (
          <Button
            title="开始测试"
            onPress={startTest}
            size="large"
            style={styles.controlButton}
          />
        )}
        
        {testStatus === TestStatus.RUNNING && (
          <>
            <Button
              title="暂停"
              onPress={pauseTest}
              variant="outline"
              size="large"
              style={StyleSheet.flatten([styles.controlButton, styles.halfButton])}
            />
            <Button
              title="结束测试"
              onPress={completeTest}
              variant="danger"
              size="large"
              style={StyleSheet.flatten([styles.controlButton, styles.halfButton])}
            />
          </>
        )}
        
        {testStatus === TestStatus.PAUSED && (
          <>
            <Button
              title="继续"
              onPress={resumeTest}
              size="large"
              style={StyleSheet.flatten([styles.controlButton, styles.halfButton])}
            />
            <Button
              title="结束测试"
              onPress={completeTest}
              variant="danger"
              size="large"
              style={StyleSheet.flatten([styles.controlButton, styles.halfButton])}
            />
          </>
        )}
        
        {(testStatus === TestStatus.RUNNING || testStatus === TestStatus.PAUSED) && (
          <Button
            title="取消测试"
            onPress={cancelTest}
            variant="outline"
            size="small"
            style={styles.cancelButton}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  gpsAccuracy: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
  },
  timerContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#1C1C1E',
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'System',
  },
  progressText: {
    fontSize: 18,
    color: '#8E8E93',
    marginTop: 4,
  },
  map: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    margin: 16,
    borderRadius: 12,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  mapInfo: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
    textAlign: 'center',
  },
  pathVisualization: {
    marginTop: 16,
    alignItems: 'center',
  },
  pathText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  pathLabel: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
  },
  dashboard: {
    flexDirection: 'row',
    backgroundColor: '#1C1C1E',
    paddingVertical: 16,
  },
  dashboardItem: {
    flex: 1,
    alignItems: 'center',
  },
  dashboardLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
  dashboardValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  controls: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#1C1C1E',
    gap: 12,
  },
  controlButton: {
    flex: 1,
  },
  halfButton: {
    flex: 0.48,
  },
  cancelButton: {
    position: 'absolute',
    top: -50,
    right: 20,
    width: 100,
  },
});
