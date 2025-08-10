import React, { useState, useEffect } from 'react';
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

export const LoginScreen: React.FC = () => {
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isCodeLogin, setIsCodeLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const navigation = useNavigation();
  const authService = AuthService.getInstance();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const validateForm = (): boolean => {
    const newErrors: {[key: string]: string} = {};

    if (loginMethod === 'phone') {
      if (!phone.trim()) {
        newErrors.phone = '请输入手机号';
      } else if (!authService.validatePhone(phone)) {
        newErrors.phone = '手机号格式不正确';
      }
    } else {
      if (!email.trim()) {
        newErrors.email = '请输入邮箱地址';
      } else if (!authService.validateEmail(email)) {
        newErrors.email = '邮箱格式不正确';
      }
    }

    if (isCodeLogin) {
      if (!verificationCode.trim()) {
        newErrors.verificationCode = '请输入验证码';
      } else if (verificationCode.length !== 6) {
        newErrors.verificationCode = '验证码应为6位数字';
      }
    } else {
      if (!password.trim()) {
        newErrors.password = '请输入密码';
      } else if (password.length < 6) {
        newErrors.password = '密码至少6位字符';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendCode = async () => {
    if (!phone.trim()) {
      setErrors({ phone: '请先输入手机号' });
      return;
    }

    if (!authService.validatePhone(phone)) {
      setErrors({ phone: '手机号格式不正确' });
      return;
    }

    setSendingCode(true);
    try {
      const result = await authService.sendVerificationCode(phone);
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

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const credentials = loginMethod === 'phone' 
        ? { phone, password: isCodeLogin ? verificationCode : password }
        : { email, password };

      const result = await authService.login(credentials);
      
      if (result.success) {
        Alert.alert('成功', '登录成功', [
          {
            text: '确定',
            onPress: () => navigation.navigate('Main' as never),
          },
        ]);
      } else {
        Alert.alert('登录失败', result.error || '用户名或密码错误');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleThirdPartyLogin = async (provider: 'wechat' | 'alipay') => {
    try {
      // 模拟第三方登录
      const result = await authService.thirdPartyLogin(provider, 'mock_code');
      if (result.success) {
        if (!authService.isProfileComplete()) {
          navigation.navigate('Profile' as never);
        } else {
          navigation.navigate('Main' as never);
        }
      }
    } catch (error) {
      Alert.alert('错误', '第三方登录失败');
    }
  };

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
            <Text style={styles.title}>欢迎回来</Text>
            <Text style={styles.subtitle}>登录您的 Walk-Mini 6′ 账户</Text>
          </View>

          {/* Login Method Toggle */}
          <View style={styles.methodToggle}>
            <TouchableOpacity
              style={[
                styles.methodButton,
                loginMethod === 'phone' && styles.methodButtonActive,
              ]}
              onPress={() => setLoginMethod('phone')}
            >
              <Text
                style={[
                  styles.methodButtonText,
                  loginMethod === 'phone' && styles.methodButtonTextActive,
                ]}
              >
                手机号登录
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.methodButton,
                loginMethod === 'email' && styles.methodButtonActive,
              ]}
              onPress={() => setLoginMethod('email')}
            >
              <Text
                style={[
                  styles.methodButtonText,
                  loginMethod === 'email' && styles.methodButtonTextActive,
                ]}
              >
                邮箱登录
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {loginMethod === 'phone' ? (
              <Input
                label="手机号"
                placeholder="请输入手机号"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                leftIcon="phone"
                error={errors.phone}
                required
              />
            ) : (
              <Input
                label="邮箱地址"
                placeholder="请输入邮箱地址"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="email"
                error={errors.email}
                required
              />
            )}

            {loginMethod === 'phone' && (
              <View style={styles.codeLoginToggle}>
                <TouchableOpacity
                  onPress={() => setIsCodeLogin(!isCodeLogin)}
                  style={styles.codeLoginButton}
                >
                  <Icon
                    name={isCodeLogin ? 'check-box' : 'check-box-outline-blank'}
                    size={20}
                    color="#007AFF"
                  />
                  <Text style={styles.codeLoginText}>使用验证码登录</Text>
                </TouchableOpacity>
              </View>
            )}

            {isCodeLogin && loginMethod === 'phone' ? (
              <View style={styles.codeInputContainer}>
                <Input
                  label="验证码"
                  placeholder="请输入6位验证码"
                  value={verificationCode}
                  onChangeText={setVerificationCode}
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
            ) : (
              <Input
                label="密码"
                placeholder="请输入密码"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                leftIcon="lock"
                error={errors.password}
                required
              />
            )}
          </View>

          {/* Forgot Password */}
          <TouchableOpacity
            style={styles.forgotPassword}
            onPress={() => navigation.navigate('ForgotPassword' as never)}
          >
            <Text style={styles.forgotPasswordText}>忘记密码？</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <Button
            title="登录"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginButton}
          />

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>或</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Third Party Login */}
          <View style={styles.thirdPartyContainer}>
            <TouchableOpacity
              style={[styles.thirdPartyButton, styles.wechatButton]}
              onPress={() => handleThirdPartyLogin('wechat')}
            >
              <Icon name="wechat" size={24} color="#07C160" />
              <Text style={styles.thirdPartyButtonText}>微信登录</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.thirdPartyButton, styles.alipayButton]}
              onPress={() => handleThirdPartyLogin('alipay')}
            >
              <Icon name="account-balance-wallet" size={24} color="#1677FF" />
              <Text style={styles.thirdPartyButtonText}>支付宝登录</Text>
            </TouchableOpacity>
          </View>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>还没有账户？</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register' as never)}>
              <Text style={styles.registerLink}>立即注册</Text>
            </TouchableOpacity>
          </View>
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
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
  methodToggle: {
    flexDirection: 'row',
    backgroundColor: '#E5E5EA',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  methodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  methodButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  methodButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#8E8E93',
  },
  methodButtonTextActive: {
    color: '#007AFF',
  },
  form: {
    marginBottom: 16,
  },
  codeLoginToggle: {
    marginBottom: 16,
  },
  codeLoginButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeLoginText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#007AFF',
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 16,
    color: '#007AFF',
  },
  loginButton: {
    marginBottom: 24,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5EA',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#8E8E93',
  },
  thirdPartyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  thirdPartyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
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
  wechatButton: {
    borderWidth: 1,
    borderColor: '#07C160',
  },
  alipayButton: {
    borderWidth: 1,
    borderColor: '#1677FF',
  },
  thirdPartyButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  registerLink: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 4,
  },
});
