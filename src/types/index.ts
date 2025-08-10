// 用户相关类型
export interface UserProfile {
  id: string;
  phone?: string;
  email?: string;
  age: number;
  gender: 'male' | 'female';
  height_cm: number;
  disease_history: string[];
  medication_history: string[];
  created_at: string;
  updated_at: string;
}

// 测试类型枚举
export enum TestType {
  SIX_MWT = '6MWT',
  TUG = 'TUG',
  MMSE = 'MMSE'
}

// 风险等级
export enum RiskLevel {
  LOW = 0,
  MEDIUM = 1,
  HIGH = 2
}

// 6分钟步行测试结果
export interface SixMWTResult {
  id: string;
  user_id: string;
  test_type: TestType.SIX_MWT;
  start_ts: number;
  end_ts: number;
  total_distance_m: number;
  duration_ms: number;
  avg_speed_ms: number;
  step_count: number;
  step_frequency: number;
  step_length: number;
  gait_variability: number;
  gps_coordinates: GPSCoordinate[];
  imu_data: IMUData[];
  risk_level: RiskLevel;
  created_at: string;
}

// TUG测试结果
export interface TUGResult {
  id: string;
  user_id: string;
  test_type: TestType.TUG;
  start_ts: number;
  end_ts: number;
  total_duration_ms: number;
  sit_to_stand_duration_ms: number;
  walk_duration_ms: number;
  turn_duration_ms: number;
  stand_to_sit_duration_ms: number;
  imu_data: IMUData[];
  risk_level: RiskLevel;
  created_at: string;
}

// MMSE测试结果
export interface MMSEResult {
  id: string;
  user_id: string;
  test_type: TestType.MMSE;
  start_ts: number;
  end_ts: number;
  total_score: number;
  question_scores: number[];
  question_details: MMSEQuestionDetail[];
  risk_level: RiskLevel;
  created_at: string;
}

// MMSE题目详情
export interface MMSEQuestionDetail {
  question_id: number;
  question_type: 'choice' | 'voice' | 'drawing';
  score: number;
  user_answer?: string;
  drawing_data?: string; // Base64编码的绘图数据
  duration_ms: number;
}

// GPS坐标
export interface GPSCoordinate {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy: number;
  timestamp: number;
}

// IMU数据
export interface IMUData {
  timestamp: number;
  accelerometer: {
    x: number;
    y: number;
    z: number;
  };
  gyroscope: {
    x: number;
    y: number;
    z: number;
  };
  magnetometer?: {
    x: number;
    y: number;
    z: number;
  };
}

// 综合风险评估
export interface ComprehensiveRiskAssessment {
  id: string;
  user_id: string;
  six_mwt_result_id?: string;
  tug_result_id?: string;
  mmse_result_id?: string;
  six_mwt_risk: RiskLevel;
  tug_risk: RiskLevel;
  mmse_risk: RiskLevel;
  overall_score: number;
  overall_risk: RiskLevel;
  recommendations: string[];
  created_at: string;
}

// 家庭成员
export interface FamilyMember {
  id: string;
  main_user_id: string;
  name: string;
  relationship: string;
  profile: UserProfile;
  created_at: string;
}

// 医生信息
export interface Doctor {
  id: string;
  name: string;
  hospital: string;
  department: string;
  license_number: string;
  patients: string[]; // 患者ID列表
}

// API响应格式
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 导航参数类型
export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Login: undefined;
  Register: undefined;
  Main: undefined;
  Profile: undefined;
  SixMWTTest: undefined;
  TUGTest: undefined;
  MMSETest: undefined;
  TestHistory: undefined;
  RiskReport: { assessmentId: string };
  FamilyManagement: undefined;
  Settings: undefined;
};

// 测试状态
export enum TestStatus {
  IDLE = 'idle',
  PREPARING = 'preparing',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

// 权限状态
export interface PermissionStatus {
  location: boolean;
  camera: boolean;
  microphone: boolean;
  storage: boolean;
}
