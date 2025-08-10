import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, APIResponse } from '../types/index';
import { v4 as uuidv4 } from 'uuid';

export class AuthService {
  private static instance: AuthService;
  private currentUser: UserProfile | null = null;
  private authToken: string | null = null;

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // 初始化认证服务
  public async initialize(): Promise<void> {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userStr = await AsyncStorage.getItem('currentUser');
      
      if (token && userStr) {
        this.authToken = token;
        this.currentUser = JSON.parse(userStr);
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
    }
  }

  // 用户注册
  public async register(userData: {
    phone?: string;
    email?: string;
    password: string;
    age: number;
    gender: 'male' | 'female';
    height_cm: number;
    disease_history: string[];
    medication_history: string[];
  }): Promise<APIResponse<{ user: UserProfile; token: string }>> {
    try {
      // 模拟API调用
      const userId = uuidv4();
      const user: UserProfile = {
        id: userId,
        phone: userData.phone,
        email: userData.email,
        age: userData.age,
        gender: userData.gender,
        height_cm: userData.height_cm,
        disease_history: userData.disease_history,
        medication_history: userData.medication_history,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const token = this.generateToken(userId);

      // 存储到本地
      await this.saveUserData(user, token);
      
      this.currentUser = user;
      this.authToken = token;

      return {
        success: true,
        data: { user, token },
        message: '注册成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '注册失败，请重试'
      };
    }
  }

  // 用户登录
  public async login(credentials: {
    phone?: string;
    email?: string;
    password: string;
  }): Promise<APIResponse<{ user: UserProfile; token: string }>> {
    try {
      // 模拟API调用 - 实际应用中应该调用后端API
      const storedUsers = await AsyncStorage.getItem('registeredUsers');
      const users: UserProfile[] = storedUsers ? JSON.parse(storedUsers) : [];
      
      const user = users.find(u => 
        (credentials.phone && u.phone === credentials.phone) ||
        (credentials.email && u.email === credentials.email)
      );

      if (!user) {
        return {
          success: false,
          error: '用户不存在'
        };
      }

      const token = this.generateToken(user.id);
      await this.saveUserData(user, token);
      
      this.currentUser = user;
      this.authToken = token;

      return {
        success: true,
        data: { user, token },
        message: '登录成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '登录失败，请重试'
      };
    }
  }

  // 第三方登录（微信、支付宝等）
  public async thirdPartyLogin(provider: 'wechat' | 'alipay', code: string): Promise<APIResponse<{ user: UserProfile; token: string }>> {
    try {
      // 模拟第三方登录
      const userId = uuidv4();
      const user: UserProfile = {
        id: userId,
        age: 0, // 需要用户后续完善
        gender: 'male',
        height_cm: 170,
        disease_history: [],
        medication_history: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const token = this.generateToken(userId);
      await this.saveUserData(user, token);
      
      this.currentUser = user;
      this.authToken = token;

      return {
        success: true,
        data: { user, token },
        message: '登录成功，请完善个人信息'
      };
    } catch (error) {
      return {
        success: false,
        error: '第三方登录失败'
      };
    }
  }

  // 用户登出
  public async logout(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(['authToken', 'currentUser']);
      this.currentUser = null;
      this.authToken = null;
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // 更新用户资料
  public async updateProfile(updates: Partial<UserProfile>): Promise<APIResponse<UserProfile>> {
    try {
      if (!this.currentUser) {
        return {
          success: false,
          error: '用户未登录'
        };
      }

      const updatedUser: UserProfile = {
        ...this.currentUser,
        ...updates,
        updated_at: new Date().toISOString()
      };

      await this.saveUserData(updatedUser, this.authToken!);
      this.currentUser = updatedUser;

      return {
        success: true,
        data: updatedUser,
        message: '资料更新成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '资料更新失败'
      };
    }
  }

  // 获取当前用户
  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  // 获取认证token
  public getAuthToken(): string | null {
    return this.authToken;
  }

  // 检查是否已登录
  public isAuthenticated(): boolean {
    return this.currentUser !== null && this.authToken !== null;
  }

  // 检查用户资料是否完整
  public isProfileComplete(): boolean {
    if (!this.currentUser) return false;
    
    return (
      this.currentUser.age > 0 &&
      this.currentUser.height_cm > 0 &&
      !!(this.currentUser.phone || this.currentUser.email)
    );
  }

  // 验证手机号
  public validatePhone(phone: string): boolean {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  }

  // 验证邮箱
  public validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // 发送验证码
  public async sendVerificationCode(phone: string): Promise<APIResponse<string>> {
    try {
      if (!this.validatePhone(phone)) {
        return {
          success: false,
          error: '手机号格式不正确'
        };
      }

      // 模拟发送验证码
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      await AsyncStorage.setItem(`verificationCode_${phone}`, code);
      
      return {
        success: true,
        data: code,
        message: '验证码发送成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '验证码发送失败'
      };
    }
  }

  // 验证验证码
  public async verifyCode(phone: string, code: string): Promise<boolean> {
    try {
      const storedCode = await AsyncStorage.getItem(`verificationCode_${phone}`);
      return storedCode === code;
    } catch (error) {
      return false;
    }
  }

  // 重置密码
  public async resetPassword(phone: string, code: string, newPassword: string): Promise<APIResponse<string>> {
    try {
      const isCodeValid = await this.verifyCode(phone, code);
      if (!isCodeValid) {
        return {
          success: false,
          error: '验证码错误'
        };
      }

      // 模拟重置密码
      return {
        success: true,
        message: '密码重置成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '密码重置失败'
      };
    }
  }

  // 注销账户
  public async deleteAccount(): Promise<APIResponse<string>> {
    try {
      if (!this.currentUser) {
        return {
          success: false,
          error: '用户未登录'
        };
      }

      // 删除用户数据（72小时后物理删除）
      await AsyncStorage.multiRemove(['authToken', 'currentUser']);
      
      // 标记账户为待删除状态
      const deletionRecord = {
        userId: this.currentUser.id,
        deletionTime: new Date().toISOString(),
        scheduledDeletion: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()
      };
      
      await AsyncStorage.setItem('accountDeletion', JSON.stringify(deletionRecord));
      
      this.currentUser = null;
      this.authToken = null;

      return {
        success: true,
        message: '账户将在72小时后永久删除'
      };
    } catch (error) {
      return {
        success: false,
        error: '账户注销失败'
      };
    }
  }

  // 私有方法：生成token
  private generateToken(userId: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    return `${userId}_${timestamp}_${random}`;
  }

  // 私有方法：保存用户数据
  private async saveUserData(user: UserProfile, token: string): Promise<void> {
    await AsyncStorage.setItem('currentUser', JSON.stringify(user));
    await AsyncStorage.setItem('authToken', token);
    
    // 同时保存到注册用户列表
    const storedUsers = await AsyncStorage.getItem('registeredUsers');
    const users: UserProfile[] = storedUsers ? JSON.parse(storedUsers) : [];
    
    const existingUserIndex = users.findIndex(u => u.id === user.id);
    if (existingUserIndex >= 0) {
      users[existingUserIndex] = user;
    } else {
      users.push(user);
    }
    
    await AsyncStorage.setItem('registeredUsers', JSON.stringify(users));
  }
}
