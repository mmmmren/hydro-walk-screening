import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  BackHandler,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';
import { Button } from '@components/common/Button';
import { Input } from '@components/common/Input';
import { DrawingCanvas } from '@components/drawing/DrawingCanvas';
import { VoiceService } from '@services/VoiceService';
import { DataStorageService } from '@services/DataStorageService';
import { RiskAssessmentService } from '@services/RiskAssessmentService';
import { DrawingAnalysisService } from '@services/DrawingAnalysisService';
import { AuthService } from '@services/AuthService';
import { TestStatus, MMSEResult, MMSEQuestionDetail } from '../../types/index';
import { v4 as uuidv4 } from 'uuid';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface MMSEQuestion {
  id: number;
  category: string;
  question: string;
  type: 'choice' | 'voice' | 'drawing';
  options?: string[];
  correctAnswer?: string | number;
  maxScore: number;
  timeLimit: number; // 秒
}

// MMSE 30题标准量表
const MMSE_QUESTIONS: MMSEQuestion[] = [
  // 定向力 - 时间 (5分)
  { id: 1, category: '时间定向', question: '今年是哪一年？', type: 'choice', options: ['2021', '2022', '2023', '2024'], correctAnswer: new Date().getFullYear().toString(), maxScore: 1, timeLimit: 30 },
  { id: 2, category: '时间定向', question: '现在是什么季节？', type: 'choice', options: ['春季', '夏季', '秋季', '冬季'], correctAnswer: getCurrentSeason(), maxScore: 1, timeLimit: 30 },
  { id: 3, category: '时间定向', question: '今天是几月？', type: 'choice', options: Array.from({length: 12}, (_, i) => `${i + 1}月`), correctAnswer: `${new Date().getMonth() + 1}月`, maxScore: 1, timeLimit: 30 },
  { id: 4, category: '时间定向', question: '今天是星期几？', type: 'choice', options: ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'], correctAnswer: getWeekday(), maxScore: 1, timeLimit: 30 },
  { id: 5, category: '时间定向', question: '今天是几号？', type: 'voice', maxScore: 1, timeLimit: 30 },
  
  // 定向力 - 地点 (5分)
  { id: 6, category: '地点定向', question: '我们现在在哪个国家？', type: 'choice', options: ['中国', '美国', '日本', '韩国'], correctAnswer: '中国', maxScore: 1, timeLimit: 30 },
  { id: 7, category: '地点定向', question: '我们现在在哪个省/直辖市？', type: 'voice', maxScore: 1, timeLimit: 30 },
  { id: 8, category: '地点定向', question: '我们现在在哪个城市？', type: 'voice', maxScore: 1, timeLimit: 30 },
  { id: 9, category: '地点定向', question: '这是什么地方？', type: 'choice', options: ['医院', '家里', '办公室', '学校'], correctAnswer: '家里', maxScore: 1, timeLimit: 30 },
  { id: 10, category: '地点定向', question: '我们在几楼？', type: 'voice', maxScore: 1, timeLimit: 30 },
  
  // 记忆力 - 即刻记忆 (3分)
  { id: 11, category: '即刻记忆', question: '请记住这三个词：苹果、钥匙、书本。现在请重复一遍。', type: 'voice', maxScore: 3, timeLimit: 60 },
  
  // 注意力和计算 (5分)
  { id: 12, category: '注意力计算', question: '100减7等于多少？', type: 'voice', correctAnswer: 93, maxScore: 1, timeLimit: 30 },
  { id: 13, category: '注意力计算', question: '93减7等于多少？', type: 'voice', correctAnswer: 86, maxScore: 1, timeLimit: 30 },
  { id: 14, category: '注意力计算', question: '86减7等于多少？', type: 'voice', correctAnswer: 79, maxScore: 1, timeLimit: 30 },
  { id: 15, category: '注意力计算', question: '79减7等于多少？', type: 'voice', correctAnswer: 72, maxScore: 1, timeLimit: 30 },
  { id: 16, category: '注意力计算', question: '72减7等于多少？', type: 'voice', correctAnswer: 65, maxScore: 1, timeLimit: 30 },
  
  // 回忆 (3分)
  { id: 17, category: '延迟回忆', question: '刚才我让您记住的三个词是什么？', type: 'voice', maxScore: 3, timeLimit: 60 },
  
  // 语言能力 (9分)
  { id: 18, category: '命名', question: '这是什么？（显示手表图片）', type: 'choice', options: ['手表', '时钟', '闹钟', '计时器'], correctAnswer: '手表', maxScore: 1, timeLimit: 30 },
  { id: 19, category: '命名', question: '这是什么？（显示铅笔图片）', type: 'choice', options: ['笔', '铅笔', '钢笔', '圆珠笔'], correctAnswer: '铅笔', maxScore: 1, timeLimit: 30 },
  { id: 20, category: '复述', question: '请重复这句话："四十四只石狮子"', type: 'voice', maxScore: 1, timeLimit: 30 },
  { id: 21, category: '理解', question: '用右手拿起这张纸', type: 'choice', options: ['已完成', '无法完成'], maxScore: 1, timeLimit: 30 },
  { id: 22, category: '理解', question: '把纸对折', type: 'choice', options: ['已完成', '无法完成'], maxScore: 1, timeLimit: 30 },
  { id: 23, category: '理解', question: '把纸放到地上', type: 'choice', options: ['已完成', '无法完成'], maxScore: 1, timeLimit: 30 },
  { id: 24, category: '阅读', question: '请读出这句话并照着做："闭上眼睛"', type: 'choice', options: ['已完成', '无法完成'], maxScore: 1, timeLimit: 30 },
  { id: 25, category: '写作', question: '请写一个完整的句子', type: 'voice', maxScore: 1, timeLimit: 60 },
  { id: 26, category: '绘图', question: '请画出两个相交的五边形', type: 'drawing', maxScore: 1, timeLimit: 120 },
];

function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return '春季';
  if (month >= 6 && month <= 8) return '夏季';
  if (month >= 9 && month <= 11) return '秋季';
  return '冬季';
}

function getWeekday(): string {
  const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  return days[new Date().getDay()];
}

export const MMSEScreen: React.FC = () => {
  const [testStatus, setTestStatus] = useState<TestStatus>(TestStatus.IDLE);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<MMSEQuestionDetail[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [totalScore, setTotalScore] = useState(0);
  const [drawingData, setDrawingData] = useState<string>('');

  const navigation = useNavigation();
  const voiceService = VoiceService.getInstance();
  const dataService = DataStorageService.getInstance();
  const riskService = RiskAssessmentService.getInstance();
  const drawingAnalysisService = DrawingAnalysisService.getInstance();
  const authService = AuthService.getInstance();

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const questionStartTimeRef = useRef<number>(0);

  const currentQuestion = MMSE_QUESTIONS[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === MMSE_QUESTIONS.length - 1;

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
      startQuestionTimer();
    } else {
      stopQuestionTimer();
    }
  }, [testStatus, currentQuestionIndex]);

  const initializeTest = async () => {
    try {
      await voiceService.guideMMSE();
    } catch (error) {
      console.error('Initialize MMSE test error:', error);
    }
  };

  const startQuestionTimer = () => {
    if (!currentQuestion) return;
    
    setTimeRemaining(currentQuestion.timeLimit);
    questionStartTimeRef.current = Date.now();
    
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // 时间到，自动提交答案
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopQuestionTimer = () => {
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
      setTestStatus(TestStatus.RUNNING);
      startTimeRef.current = Date.now();
      
      await voiceService.speak('MMSE测试开始，请仔细听题并回答');
      await voiceService.speak(currentQuestion.question);
    } catch (error) {
      Alert.alert('启动失败', '测试启动失败，请重试');
      setTestStatus(TestStatus.IDLE);
    }
  };

  const handleTimeOut = () => {
    // 时间到，记录空答案
    submitAnswer('');
  };

  const submitAnswer = async (answer: string = currentAnswer) => {
    stopQuestionTimer();
    
    const questionDuration = Date.now() - questionStartTimeRef.current;
    let score = 0;
    
    // 计算得分
    if (currentQuestion.type === 'drawing') {
      const analysisResult = drawingAnalysisService.analyzeDrawing(drawingData);
      score = analysisResult.score;
      answer = drawingData;
    } else {
      score = calculateQuestionScore(answer);
    }
    
    // 记录答案
    const questionDetail: MMSEQuestionDetail = {
      question_id: currentQuestion.id,
      question_type: currentQuestion.type,
      score,
      user_answer: answer,
      drawing_data: currentQuestion.type === 'drawing' ? drawingData : undefined,
      duration_ms: questionDuration,
    };
    
    setAnswers(prev => [...prev, questionDetail]);
    setTotalScore(prev => prev + score);
    
    // 移到下一题或结束测试
    if (isLastQuestion) {
      completeTest();
    } else {
      nextQuestion();
    }
  };

  const calculateQuestionScore = (answer: string): number => {
    if (!answer.trim()) return 0;
    
    const question = currentQuestion;
    
    if (question.type === 'choice' && question.correctAnswer) {
      return answer === question.correctAnswer ? question.maxScore : 0;
    }
    
    if (question.type === 'voice') {
      // 语音答案的评分需要更复杂的逻辑
      // 这里简化为基于关键词匹配
      return evaluateVoiceAnswer(answer, question);
    }
    
    return 0;
  };

  const evaluateVoiceAnswer = (answer: string, question: MMSEQuestion): number => {
    const lowerAnswer = answer.toLowerCase().trim();
    
    // 根据题目ID进行特定评分
    switch (question.id) {
      case 5: // 日期
        const today = new Date().getDate();
        const answerNum = parseInt(lowerAnswer);
        return Math.abs(answerNum - today) <= 1 ? 1 : 0;
        
      case 11: // 即刻记忆：苹果、钥匙、书本
        const words = ['苹果', '钥匙', '书本'];
        let score = 0;
        words.forEach(word => {
          if (lowerAnswer.includes(word)) score++;
        });
        return score;
        
      case 12: case 13: case 14: case 15: case 16: // 计算题
        const expectedAnswer = question.correctAnswer as number;
        const userAnswer = parseInt(lowerAnswer);
        return userAnswer === expectedAnswer ? 1 : 0;
        
      case 17: // 延迟回忆
        const memoryWords = ['苹果', '钥匙', '书本'];
        let memoryScore = 0;
        memoryWords.forEach(word => {
          if (lowerAnswer.includes(word)) memoryScore++;
        });
        return memoryScore;
        
      case 20: // 复述
        return lowerAnswer.includes('四十四') && lowerAnswer.includes('石狮子') ? 1 : 0;
        
      case 25: // 写句子
        return lowerAnswer.length > 5 && (lowerAnswer.includes('。') || lowerAnswer.includes('.')) ? 1 : 0;
        
      default:
        return lowerAnswer.length > 0 ? 1 : 0;
    }
  };

  const nextQuestion = async () => {
    setCurrentQuestionIndex(prev => prev + 1);
    setCurrentAnswer('');
    setDrawingData('');
    
    // 播放下一题
    const nextQ = MMSE_QUESTIONS[currentQuestionIndex + 1];
    if (nextQ) {
      await voiceService.speak(nextQ.question);
    }
  };

  const completeTest = async () => {
    setTestStatus(TestStatus.COMPLETED);
    
    // 计算最终结果
    const results = {
      totalScore,
      riskLevel: riskService.assessMMSERisk(totalScore),
    };
    
    // 保存结果
    await saveTestResults(results);
    
    // 播放完成提示
    await voiceService.announceTestComplete('MMSE测试');
    
    // 显示结果
    showResults(results);
  };

  const cancelTest = async () => {
    setTestStatus(TestStatus.CANCELLED);
    cleanup();
    await voiceService.announceTestCancelled();
    navigation.goBack();
  };

  const saveTestResults = async (results: any) => {
    const user = authService.getCurrentUser();
    if (!user) return;

    const testResult: MMSEResult = {
      id: uuidv4(),
      user_id: user.id,
      test_type: 'MMSE' as any,
      start_ts: startTimeRef.current,
      end_ts: Date.now(),
      total_score: totalScore,
      question_scores: answers.map(a => a.score),
      question_details: answers,
      risk_level: results.riskLevel,
      created_at: new Date().toISOString(),
    };

    await dataService.saveMMSEResult(testResult);
  };

  const showResults = (results: any) => {
    const riskText = riskService.getRiskLevelDescription(results.riskLevel);
    
    Alert.alert(
      '测试完成',
      `总分: ${totalScore}/30分\n风险等级: ${riskText}`,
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
    stopQuestionTimer();
    voiceService.cleanup();
  };

  const renderQuestionContent = () => {
    if (currentQuestion.type === 'choice') {
      return (
        <View style={styles.choiceContainer}>
          {currentQuestion.options?.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.choiceOption,
                currentAnswer === option && styles.choiceOptionSelected,
              ]}
              onPress={() => setCurrentAnswer(option)}
            >
              <Text
                style={[
                  styles.choiceOptionText,
                  currentAnswer === option && styles.choiceOptionTextSelected,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }
    
    if (currentQuestion.type === 'voice') {
      return (
        <View style={styles.voiceContainer}>
          <Input
            placeholder="请输入您的答案"
            value={currentAnswer}
            onChangeText={setCurrentAnswer}
            multiline={currentQuestion.id === 25} // 写句子题允许多行
            numberOfLines={currentQuestion.id === 25 ? 3 : 1}
            style={styles.voiceInput}
          />
        </View>
      );
    }
    
    if (currentQuestion.type === 'drawing') {
      return (
        <View style={styles.drawingContainer}>
          <Text style={styles.drawingInstruction}>
            请在下方画布中绘制两个相交的五边形
          </Text>
          <DrawingCanvas
            onDrawingComplete={setDrawingData}
            onClear={() => setDrawingData('')}
            disabled={testStatus !== TestStatus.RUNNING}
          />
        </View>
      );
    }
    
    return null;
  };

  if (testStatus === TestStatus.IDLE) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.introContainer}>
          <Icon name="psychology" size={80} color="#9C27B0" />
          <Text style={styles.introTitle}>MMSE认知测试</Text>
          <Text style={styles.introText}>
            简易智能精神状态检查量表{'\n'}
            共30题，预计用时15-20分钟{'\n'}
            请在安静的环境中完成测试
          </Text>
          
          <View style={styles.testInfo}>
            <View style={styles.infoItem}>
              <Icon name="quiz" size={24} color="#9C27B0" />
              <Text style={styles.infoText}>30道题目</Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="timer" size={24} color="#9C27B0" />
              <Text style={styles.infoText}>每题限时30-120秒</Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="score" size={24} color="#9C27B0" />
              <Text style={styles.infoText}>总分30分</Text>
            </View>
          </View>
          
          <Button
            title="开始测试"
            onPress={startTest}
            size="large"
            style={styles.startButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 进度栏 */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentQuestionIndex + 1) / MMSE_QUESTIONS.length) * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {currentQuestionIndex + 1} / {MMSE_QUESTIONS.length}
        </Text>
      </View>

      {/* 时间倒计时 */}
      <View style={styles.timerContainer}>
        <Animatable.View
          animation={timeRemaining <= 10 ? 'pulse' : undefined}
          iterationCount="infinite"
          duration={1000}
        >
          <Text
            style={[
              styles.timerText,
              { color: timeRemaining <= 10 ? '#F44336' : '#FF9800' },
            ]}
          >
            {timeRemaining}s
          </Text>
        </Animatable.View>
      </View>

      {/* 题目内容 */}
      <ScrollView style={styles.questionContainer}>
        <View style={styles.questionHeader}>
          <Text style={styles.categoryText}>{currentQuestion.category}</Text>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
        </View>

        {renderQuestionContent()}
      </ScrollView>

      {/* 控制按钮 */}
      <View style={styles.controls}>
        <Button
          title="重听题目"
          onPress={() => voiceService.speak(currentQuestion.question)}
          variant="outline"
          size="medium"
          style={styles.controlButton}
        />
        <Button
          title={isLastQuestion ? '完成测试' : '下一题'}
          onPress={() => submitAnswer()}
          disabled={!currentAnswer && currentQuestion.type !== 'drawing'}
          size="medium"
          style={styles.controlButton}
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
  introContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  introTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginTop: 20,
    marginBottom: 16,
  },
  introText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  testInfo: {
    alignSelf: 'stretch',
    marginBottom: 32,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  infoText: {
    marginLeft: 16,
    fontSize: 16,
    color: '#1C1C1E',
  },
  startButton: {
    alignSelf: 'stretch',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#E5E5EA',
    borderRadius: 2,
    marginRight: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#9C27B0',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  timerContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  timerText: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  questionContainer: {
    flex: 1,
    padding: 20,
  },
  questionHeader: {
    marginBottom: 24,
  },
  categoryText: {
    fontSize: 14,
    color: '#9C27B0',
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  questionText: {
    fontSize: 20,
    color: '#1C1C1E',
    fontWeight: '600',
    lineHeight: 28,
  },
  choiceContainer: {
    gap: 12,
  },
  choiceOption: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E5EA',
  },
  choiceOptionSelected: {
    borderColor: '#9C27B0',
    backgroundColor: '#F3E5F5',
  },
  choiceOptionText: {
    fontSize: 16,
    color: '#1C1C1E',
    textAlign: 'center',
  },
  choiceOptionTextSelected: {
    color: '#9C27B0',
    fontWeight: '600',
  },
  voiceContainer: {
    // Input组件自带样式
  },
  voiceInput: {
    minHeight: 48,
  },
  drawingContainer: {
    alignItems: 'center',
  },
  drawingInstruction: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  controls: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    gap: 12,
  },
  controlButton: {
    flex: 1,
  },
});
