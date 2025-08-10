import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@components/common/Button';
import { Input } from '@components/common/Input';
import { AuthService } from '@services/AuthService';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface FormData {
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  verificationCode: string;
  age: string;
  gender: 'male' | 'female';
  height: string;
  diseaseHistory: string[];
  medicationHistory: string[];
}

export const RegisterScreen: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    verificationCode: '',
    age: '',
    gender: 'male',
    height: '',
    diseaseHistory: [],
    medicationHistory: [],
  });
  const [loading, setLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const navigation = useNavigation();
  const authService = AuthService.getInstance();

  const updateFormData = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // 清除对应字段的错误
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep1 = (): boolean => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.phone.trim()) {
      newErrors.phone = '请输入手机号';
    } else if (!authService.validatePhone(formData.phone)) {
      newErrors.phone = '手机号格式不正确';
    }

    if (!formData.verificationCode.trim()) {
      newErrors.verificationCode = '请输入验证码';
    } else if (formData.verificationCode.length !== 6) {
      newErrors.verificationCode = '验证码应为6位数字';
    }

    if (!formData.password.trim()) {
      newErrors.password = '请输入密码';
    } else if (formData.password.length < 6) {
      newErrors.password = '密码至少6位字符';
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = '请确认密码';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '两次输入的密码不一致';
    }

    if (!agreedToTerms) {
      newErrors.terms = '请阅读并同意服务条款和隐私政策';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: {[key: string]: string} = {};

    const age = parseInt(formData.age);
    if (!formData.age.trim()) {
      newErrors.age = '请输入年龄';
    } else if (isNaN(age) || age < 18 || age > 120) {
      newErrors.age = '请输入18-120之间的有效年龄';
    }

    const height = parseInt(formData.height);
    if (!formData.height.trim()) {
      newErrors.height = '请输入身高';
    } else if (isNaN(height) || height < 100 || height > 250) {
      newErrors.height = '请输入100-250cm之间的有效身高';
    }

    if (formData.email && !authService.validateEmail(formData.email)) {
      newErrors.email = '邮箱格式不正确';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendCode = async () => {
    if (!formData.phone.trim()) {
      setErrors({ phone: '请先输入手机号' });
      return;
    }

    if (!authService.validatePhone(formData.phone)) {
      setErrors({ phone: '手机号格式不正确' });
      return;
    }

    setSendingCode(true);
    try {
      const result = await authService.sendVerificationCode(formData.phone);
      if (result.success) {
        Alert.alert('成功', '验证码发送成功');
        setCountdown(60);
      } else {
        Alert.alert('失败', result.error || '验证码发送失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setSendingCode(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      handleRegister();
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const userData = {
        phone: formData.phone,
        email: formData.email || undefined,
        password: formData.password,
        age: parseInt(formData.age),
        gender: formData.gender,
        height_cm: parseInt(formData.height),
        disease_history: formData.diseaseHistory,
        medication_history: formData.medicationHistory,
      };

      const result = await authService.register(userData);
      
      if (result.success) {
        Alert.alert('注册成功', '欢迎使用 Walk-Mini 6′', [
          {
            text: '开始使用',
            onPress: () => navigation.navigate('Main' as never),
          },
        ]);
      } else {
        Alert.alert('注册失败', result.error || '注册失败，请重试');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const toggleDiseaseHistory = (disease: string) => {
    const current = formData.diseaseHistory;
    if (current.includes(disease)) {
      updateFormData('diseaseHistory', current.filter(d => d !== disease));
    } else {
      updateFormData('diseaseHistory', [...current, disease]);
    }
  };

  const toggleMedicationHistory = (medication: string) => {
    const current = formData.medicationHistory;
    if (current.includes(medication)) {
      updateFormData('medicationHistory', current.filter(m => m !== medication));
    } else {
      updateFormData('medicationHistory', [...current, medication]);
    }
  };

  const renderStep1 = () => (
    <>
      <Input
        label="手机号"
        placeholder="请输入手机号"
        value={formData.phone}
        onChangeText={(text) => updateFormData('phone', text)}
        keyboardType="phone-pad"
        leftIcon="phone"
        error={errors.phone}
        required
      />

      <View style={styles.codeInputContainer}>
        <Input
          label="验证码"
          placeholder="请输入6位验证码"
          value={formData.verificationCode}
          onChangeText={(text) => updateFormData('verificationCode', text)}
          keyboardType="numeric"
          maxLength={6}
          leftIcon="security"
          error={errors.verificationCode}
          required
        />
        <Button
          title={countdown > 0 ? `${countdown}s` : '获取验证码'}
          onPress={handleSendCode}
          variant="outline"
          size="small"
          disabled={countdown > 0}
          loading={sendingCode}
          style={styles.codeButton}
        />
      </View>

      <Input
        label="密码"
        placeholder="请设置密码（至少6位）"
        value={formData.password}
        onChangeText={(text) => updateFormData('password', text)}
        secureTextEntry
        leftIcon="lock"
        error={errors.password}
        required
      />

      <Input
        label="确认密码"
        placeholder="请再次输入密码"
        value={formData.confirmPassword}
        onChangeText={(text) => updateFormData('confirmPassword', text)}
        secureTextEntry
        leftIcon="lock"
        error={errors.confirmPassword}
        required
      />

      <TouchableOpacity
        style={styles.termsContainer}
        onPress={() => setAgreedToTerms(!agreedToTerms)}
      >
        <Icon
          name={agreedToTerms ? 'check-box' : 'check-box-outline-blank'}
          size={20}
          color="#007AFF"
        />
        <Text style={styles.termsText}>
          我已阅读并同意
          <Text style={styles.termsLink}>《服务条款》</Text>
          和
          <Text style={styles.termsLink}>《隐私政策》</Text>
        </Text>
      </TouchableOpacity>
      {errors.terms && <Text style={styles.errorText}>{errors.terms}</Text>}
    </>
  );

  const renderStep2 = () => (
    <>
      <Input
        label="年龄"
        placeholder="请输入年龄"
        value={formData.age}
        onChangeText={(text) => updateFormData('age', text)}
        keyboardType="numeric"
        leftIcon="cake"
        error={errors.age}
        required
      />

      <View style={styles.genderContainer}>
        <Text style={styles.genderLabel}>性别 *</Text>
        <View style={styles.genderButtons}>
          <TouchableOpacity
            style={[
              styles.genderButton,
              formData.gender === 'male' && styles.genderButtonActive,
            ]}
            onPress={() => updateFormData('gender', 'male')}
          >
            <Icon
              name="male"
              size={20}
              color={formData.gender === 'male' ? '#FFFFFF' : '#007AFF'}
            />
            <Text
              style={[
                styles.genderButtonText,
                formData.gender === 'male' && styles.genderButtonTextActive,
              ]}
            >
              男
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.genderButton,
              formData.gender === 'female' && styles.genderButtonActive,
            ]}
            onPress={() => updateFormData('gender', 'female')}
          >
            <Icon
              name="female"
              size={20}
              color={formData.gender === 'female' ? '#FFFFFF' : '#007AFF'}
            />
            <Text
              style={[
                styles.genderButtonText,
                formData.gender === 'female' && styles.genderButtonTextActive,
              ]}
            >
              女
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Input
        label="身高"
        placeholder="请输入身高（cm）"
        value={formData.height}
        onChangeText={(text) => updateFormData('height', text)}
        keyboardType="numeric"
        leftIcon="height"
        error={errors.height}
        required
      />

      <Input
        label="邮箱地址（可选）"
        placeholder="请输入邮箱地址"
        value={formData.email}
        onChangeText={(text) => updateFormData('email', text)}
        keyboardType="email-address"
        autoCapitalize="none"
        leftIcon="email"
        error={errors.email}
      />

      {/* 既往病史 */}
      <View style={styles.checkboxSection}>
        <Text style={styles.sectionLabel}>既往病史（可选）</Text>
        {['高血压', '糖尿病', '心脏病', '脑卒中', '帕金森病', '其他神经系统疾病'].map(disease => (
          <TouchableOpacity
            key={disease}
            style={styles.checkboxItem}
            onPress={() => toggleDiseaseHistory(disease)}
          >
            <Icon
              name={formData.diseaseHistory.includes(disease) ? 'check-box' : 'check-box-outline-blank'}
              size={20}
              color="#007AFF"
            />
            <Text style={styles.checkboxText}>{disease}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 用药史 */}
      <View style={styles.checkboxSection}>
        <Text style={styles.sectionLabel}>用药史（可选）</Text>
        {['降压药', '降糖药', '抗凝药', '镇静药', '抗抑郁药', '其他'].map(medication => (
          <TouchableOpacity
            key={medication}
            style={styles.checkboxItem}
            onPress={() => toggleMedicationHistory(medication)}
          >
            <Icon
              name={formData.medicationHistory.includes(medication) ? 'check-box' : 'check-box-outline-blank'}
              size={20}
              color="#007AFF"
            />
            <Text style={styles.checkboxText}>{medication}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => {
                if (currentStep === 1) {
                  navigation.goBack();
                } else {
                  setCurrentStep(1);
                }
              }}
              style={styles.backButton}
            >
              <Icon name="arrow-back" size={24} color="#007AFF" />
            </TouchableOpacity>
            <Text style={styles.title}>创建账户</Text>
            <Text style={styles.subtitle}>
              步骤 {currentStep} / 2
            </Text>
          </View>

          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(currentStep / 2) * 100}%` },
                ]}
              />
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {currentStep === 1 ? renderStep1() : renderStep2()}
          </View>

          {/* Action Button */}
          <Button
            title={currentStep === 1 ? '下一步' : '完成注册'}
            onPress={handleNextStep}
            loading={loading}
            style={styles.actionButton}
          />

          {/* Login Link */}
          {currentStep === 1 && (
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>已有账户？</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
                <Text style={styles.loginLink}>立即登录</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E5EA',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  form: {
    marginBottom: 24,
  },
  codeInputContainer: {
    position: 'relative',
  },
  codeButton: {
    position: 'absolute',
    right: 12,
    top: 36,
    width: 100,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 16,
  },
  termsText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
  termsLink: {
    color: '#007AFF',
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    marginTop: 4,
    marginLeft: 4,
  },
  genderContainer: {
    marginBottom: 16,
  },
  genderLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#007AFF',
    backgroundColor: '#FFFFFF',
  },
  genderButtonActive: {
    backgroundColor: '#007AFF',
  },
  genderButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: '#007AFF',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  checkboxSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkboxText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#1C1C1E',
  },
  actionButton: {
    marginBottom: 24,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  loginLink: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 4,
  },
});
