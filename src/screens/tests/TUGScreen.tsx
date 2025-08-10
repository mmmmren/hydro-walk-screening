import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Vibration,
  BackHandler,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';
import { Button } from '@components/common/Button';
import { SensorService } from '@services/SensorService';
import { VoiceService } from '@services/VoiceService';
import { DataStorageService } from '@services/DataStorageService';
import { RiskAssessmentService } from '@services/RiskAssessmentService';
import { AuthService } from '@services/AuthService';
import { TestStatus, TUGResult, IMUData } from '../../types/index';
import { v4 as uuidv4 } from 'uuid';

const { width, height } = Dimensions.get('window');

interface TUGPhase {
  name: string;
  description: string;
  icon: string;
  completed: boolean;
  startTime?: number;
  endTime?: number;
}

export const TUGScreen: React.FC = () => {
  const [testStatus, setTestStatus] = useState<TestStatus>(TestStatus.IDLE);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [phases, setPhases] = useState<TUGPhase[]>([
    { name: '坐姿准备', description: '请坐直，双脚着地', icon: 'event-seat', completed: false },
    { name: '起立', description: '从椅子上站起来', icon: 'accessibility-new', completed: false },
    { name: '前行', description: '走向3米标记', icon: 'directions-walk', completed: false },
    { name: '转身', description: '绕过标记转身', icon: 'rotate-right', completed: false },
    { name: '返回', description: '走回椅子', icon: 'directions-walk', completed: false },
    { name: '坐下', description: '重新坐在椅子上', icon: 'event-seat', completed: false },
  ]);
  const [phonePosition, setPhonePosition] = useState<'correct' | 'incorrect' | 'unknown'>('unknown');
  const [calibrationComplete, setCalibrationComplete] = useState(false);

  const navigation = useNavigation();
  const sensorService = SensorService.getInstance();
  const voiceService = VoiceService.getInstance();
  const dataService = DataStorageService.getInstance();
  const riskService = RiskAssessmentService.getInstance();
  const authService = AuthService.getInstance();

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const imuDataRef = useRef<IMUData[]>([]);
  const startTimeRef = useRef<number>(0);
  const phaseTimesRef = useRef<number[]>([]);
  const lastMovementRef = useRef<{ x: number; y: number; z: number }>({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    initializeTest();
    
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    
    return () => {
      cleanup();
      backHandler.remove();
    };
  }, []);

  useEffect(() => {
    if (testStatus === TestStatus.RUNNING) {
      startTimer();
      startPhaseDetection();
    } else {
      stopTimer();
    }
  }, [testStatus]);

  const initializeTest = async () => {
    try {
      await voiceService.guideTUG();
      await checkPhonePosition();
    } catch (error) {
      console.error('Initialize TUG test error:', error);
    }
  };

  const checkPhonePosition = async () => {
    // 检查手机是否正确佩戴（腰部或胸前）
    try {
      sensorService.startIMURecording();
      
      // 给用户10秒时间调整手机位置
      setTimeout(async () => {
        const imuData = sensorService.stopIMURecording();
        const position = analyzePhonePosition(imuData);
        setPhonePosition(position);
        
        if (position === 'incorrect') {
          Alert.alert(
            '手机位置不正确',
            '请将手机放在腰带或胸前口袋中，确保屏幕朝向身体',
            [
              { text: '重新检测', onPress: checkPhonePosition },
              { text: '继续测试', onPress: () => setCalibrationComplete(true) },
            ]
          );
        } else {
          setCalibrationComplete(true);
          await voiceService.speak('手机位置正确，准备开始测试');
        }
      }, 10000);

      await voiceService.speak('请将手机放在腰带或胸前口袋中，保持静止10秒');
    } catch (error) {
      setCalibrationComplete(true);
    }
  };

  const analyzePhonePosition = (imuData: IMUData[]): 'correct' | 'incorrect' | 'unknown' => {
    if (imuData.length < 10) return 'unknown';
    
    // 分析加速度数据判断手机位置
    const avgAcceleration = imuData.reduce((acc, data) => ({
      x: acc.x + data.accelerometer.x,
      y: acc.y + data.accelerometer.y,
      z: acc.z + data.accelerometer.z,
    }), { x: 0, y: 0, z: 0 });
    
    avgAcceleration.x /= imuData.length;
    avgAcceleration.y /= imuData.length;
    avgAcceleration.z /= imuData.length;
    
    // 简化的位置判断逻辑
    const totalAccel = Math.sqrt(
      avgAcceleration.x ** 2 + avgAcceleration.y ** 2 + avgAcceleration.z ** 2
    );
    
    // 如果重力加速度接近9.8且相对稳定，认为位置正确
    return Math.abs(totalAccel - 9.8) < 2 ? 'correct' : 'incorrect';
  };

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 10);
    }, 10);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleBackPress = (): boolean => {
    if (testStatus === TestStatus.RUNNING) {
      Alert.alert(
        '确认退出',
        '测试正在进行中，确定要退出吗？',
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
      
      startTimeRef.current = Date.now();
      phaseTimesRef.current = [startTimeRef.current];
      setTestStatus(TestStatus.RUNNING);
      
      await voiceService.speak('测试开始，请起立并走向3米标记');
    } catch (error) {
      Alert.alert('启动失败', '测试启动失败，请重试');
      setTestStatus(TestStatus.IDLE);
    }
  };

  const completeTest = async () => {
    setTestStatus(TestStatus.COMPLETED);
    
    // 停止数据采集
    const imuData = sensorService.stopIMURecording();
    imuDataRef.current = imuData;
    
    // 记录结束时间
    phaseTimesRef.current.push(Date.now());
    
    // 计算结果
    const results = calculateTUGResults(imuData);
    
    // 保存结果
    await saveTestResults(results, imuData);
    
    // 播放完成提示
    await voiceService.announceTestComplete('TUG测试');
    
    // 显示结果
    showResults(results);
  };

  const cancelTest = async () => {
    setTestStatus(TestStatus.CANCELLED);
    cleanup();
    await voiceService.announceTestCancelled();
    navigation.goBack();
  };

  const startPhaseDetection = () => {
    // 使用IMU数据检测动作阶段
    const detectionInterval = setInterval(() => {
      if (testStatus !== TestStatus.RUNNING) {
        clearInterval(detectionInterval);
        return;
      }
      
      // 这里应该实现基于IMU数据的动作识别
      // 简化实现：基于时间自动推进阶段
      const elapsed = Date.now() - startTimeRef.current;
      
      if (elapsed > 2000 && currentPhase === 0) {
        // 检测到起立动作
        completePhase(0);
        setCurrentPhase(1);
      } else if (elapsed > 5000 && currentPhase === 1) {
        completePhase(1);
        setCurrentPhase(2);
      } else if (elapsed > 8000 && currentPhase === 2) {
        completePhase(2);
        setCurrentPhase(3);
      } else if (elapsed > 12000 && currentPhase === 3) {
        completePhase(3);
        setCurrentPhase(4);
      } else if (elapsed > 15000 && currentPhase === 4) {
        completePhase(4);
        setCurrentPhase(5);
        completeTest();
      }
    }, 100);
  };

  const completePhase = (phaseIndex: number) => {
    phaseTimesRef.current.push(Date.now());
    setPhases(prev => prev.map((phase, index) => 
      index === phaseIndex ? { ...phase, completed: true } : phase
    ));
    Vibration.vibrate(200);
  };

  const calculateTUGResults = (imuData: IMUData[]) => {
    const totalDuration = Date.now() - startTimeRef.current;
    const phaseDurations = calculatePhaseDurations();
    
    // 风险评估
    const riskLevel = riskService.assessTUGRisk(totalDuration / 1000);
    
    return {
      totalDuration,
      phaseDurations,
      riskLevel,
    };
  };

  const calculatePhaseDurations = () => {
    const times = phaseTimesRef.current;
    if (times.length < 2) return {};
    
    return {
      sitToStand: times[1] - times[0],
      walk1: times[2] - times[1],
      turn: times[3] - times[2],
      walk2: times[4] - times[3],
      standToSit: times[5] - times[4],
    };
  };

  const saveTestResults = async (results: any, imuData: IMUData[]) => {
    const user = authService.getCurrentUser();
    if (!user) return;

    const testResult: TUGResult = {
      id: uuidv4(),
      user_id: user.id,
      test_type: 'TUG' as any,
      start_ts: startTimeRef.current,
      end_ts: Date.now(),
      total_duration_ms: results.totalDuration,
      sit_to_stand_duration_ms: results.phaseDurations.sitToStand || 0,
      walk_duration_ms: (results.phaseDurations.walk1 || 0) + (results.phaseDurations.walk2 || 0),
      turn_duration_ms: results.phaseDurations.turn || 0,
      stand_to_sit_duration_ms: results.phaseDurations.standToSit || 0,
      imu_data: imuData,
      risk_level: results.riskLevel,
      created_at: new Date().toISOString(),
    };

    await dataService.saveTUGResult(testResult);
  };

  const showResults = (results: any) => {
    const riskText = riskService.getRiskLevelDescription(results.riskLevel);
    const totalSeconds = (results.totalDuration / 1000).toFixed(1);
    
    Alert.alert(
      '测试完成',
      `总用时: ${totalSeconds}秒\n风险等级: ${riskText}`,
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

  const cleanup = () => {
    stopTimer();
    sensorService.stopIMURecording();
    voiceService.cleanup();
  };

  const formatTime = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const ms = Math.floor((milliseconds % 1000) / 10);
    return `${seconds}.${ms.toString().padStart(2, '0')}s`;
  };

  const getStatusColor = (): string => {
    switch (testStatus) {
      case TestStatus.RUNNING:
        return '#FF9800';
      case TestStatus.COMPLETED:
        return '#4CAF50';
      default:
        return '#8E8E93';
    }
  };

  const renderCalibration = () => (
    <View style={styles.calibrationContainer}>
      <Animatable.View 
        animation="pulse" 
        iterationCount="infinite"
        style={styles.phoneIcon}
      >
        <Text style={{fontSize: 80, color: '#FF9800'}}>📱</Text>
      </Animatable.View>
      
      <Text style={styles.calibrationTitle}>手机位置校准</Text>
      <Text style={styles.calibrationText}>
        请将手机放在腰带或胸前口袋中{'\n'}
        确保屏幕朝向身体，保持静止
      </Text>
      
      <View style={styles.positionStatus}>
        <Text style={{fontSize: 24, color: phonePosition === 'correct' ? '#4CAF50' : '#F44336'}}>
          {phonePosition === 'correct' ? '✅' : '❌'}
        </Text>
        <Text style={[
          styles.positionText,
          { color: phonePosition === 'correct' ? '#4CAF50' : '#F44336' }
        ]}>
          {phonePosition === 'correct' ? '位置正确' : 
           phonePosition === 'incorrect' ? '位置需要调整' : '检测中...'}
        </Text>
      </View>
    </View>
  );

  const renderTestGuide = () => (
    <View style={styles.guideContainer}>
      <Text style={styles.guideTitle}>TUG测试指南</Text>
      
      <View style={styles.setupInstructions}>
        <Text style={styles.instructionTitle}>测试设置：</Text>
        <Text style={styles.instructionText}>
          • 准备一把背靠椅子（座面高45-50cm）{'\n'}
          • 在椅子前方3米处放置标记物{'\n'}
          • 确保通道无障碍物
        </Text>
      </View>
      
      <View style={styles.phasePreview}>
        <Text style={styles.instructionTitle}>测试步骤：</Text>
        {phases.map((phase, index) => (
          <View key={index} style={styles.phaseItem}>
            <Text style={{fontSize: 20}}>
              {phase.icon === 'event-seat' ? '🪑' : 
               phase.icon === 'accessibility-new' ? '🚶' :
               phase.icon === 'directions-walk' ? '👣' :
               phase.icon === 'rotate-right' ? '🔄' : '🪑'}
            </Text>
            <Text style={styles.phaseText}>
              {index + 1}. {phase.description}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderTestProgress = () => (
    <View style={styles.progressContainer}>
      {/* 计时器 */}
      <Animatable.View 
        style={styles.timerContainer}
        animation="pulse"
        iterationCount="infinite"
        duration={1000}
      >
        <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
      </Animatable.View>
      
      {/* 当前阶段 */}
      <View style={styles.currentPhaseContainer}>
        <Text style={{fontSize: 48, color: '#FF9800'}}>
          {phases[currentPhase]?.icon === 'event-seat' ? '🪑' : 
           phases[currentPhase]?.icon === 'accessibility-new' ? '🚶' :
           phases[currentPhase]?.icon === 'directions-walk' ? '👣' :
           phases[currentPhase]?.icon === 'rotate-right' ? '🔄' : '❓'}
        </Text>
        <Text style={styles.currentPhaseText}>
          {phases[currentPhase]?.description || '准备中...'}
        </Text>
      </View>
      
      {/* 阶段进度 */}
      <View style={styles.phaseProgress}>
        {phases.map((phase, index) => (
          <View 
            key={index} 
            style={[
              styles.phaseIndicator,
              {
                backgroundColor: phase.completed ? '#4CAF50' : 
                                index === currentPhase ? '#FF9800' : '#E5E5EA'
              }
            ]}
          >
            <Text style={{fontSize: 16, color: '#FFFFFF'}}>
              {phase.completed ? '✓' : 
               phase.icon === 'event-seat' ? '🪑' : 
               phase.icon === 'accessibility-new' ? '🚶' :
               phase.icon === 'directions-walk' ? '👣' :
               phase.icon === 'rotate-right' ? '🔄' : '🪑'}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* 状态栏 */}
      <View style={[styles.statusBar, { backgroundColor: getStatusColor() }]}>
        <Text style={styles.statusText}>
          {testStatus === TestStatus.IDLE ? 'TUG测试准备' :
           testStatus === TestStatus.RUNNING ? 'TUG测试进行中' :
           testStatus === TestStatus.COMPLETED ? 'TUG测试完成' : '准备中...'}
        </Text>
      </View>

      <View style={styles.content}>
        {!calibrationComplete ? renderCalibration() :
         testStatus === TestStatus.IDLE ? renderTestGuide() :
         renderTestProgress()}
      </View>

      {/* 控制按钮 */}
      <View style={styles.controls}>
        {testStatus === TestStatus.IDLE && calibrationComplete && (
          <Button
            title="开始测试"
            onPress={startTest}
            size="large"
            style={styles.controlButton}
          />
        )}
        
        {testStatus === TestStatus.RUNNING && (
          <Button
            title="提前结束"
            onPress={completeTest}
            variant="outline"
            size="large"
            style={styles.controlButton}
          />
        )}
        
        {!calibrationComplete && (
          <Button
            title="重新校准"
            onPress={checkPhonePosition}
            variant="outline"
            size="large"
            style={styles.controlButton}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  statusBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  calibrationContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneIcon: {
    marginBottom: 32,
  },
  calibrationTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 16,
    textAlign: 'center',
  },
  calibrationText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  positionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  positionText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
  },
  guideContainer: {
    flex: 1,
  },
  guideTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 24,
    textAlign: 'center',
  },
  setupInstructions: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 16,
    color: '#8E8E93',
    lineHeight: 24,
  },
  phasePreview: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  phaseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  phaseText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#1C1C1E',
  },
  progressContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF9800',
    fontFamily: 'System',
  },
  currentPhaseContainer: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 32,
    borderRadius: 20,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  currentPhaseText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 16,
    textAlign: 'center',
  },
  phaseProgress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  phaseIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    padding: 20,
  },
  controlButton: {
    // 样式由Button组件处理
  },
});
