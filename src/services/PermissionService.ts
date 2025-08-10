import { Platform } from 'react-native';
import { 
  request, 
  check, 
  PERMISSIONS, 
  RESULTS, 
  requestMultiple,
  openSettings 
} from 'react-native-permissions';
import { PermissionStatus } from '../types/index';

export class PermissionService {
  private static instance: PermissionService;

  public static getInstance(): PermissionService {
    if (!PermissionService.instance) {
      PermissionService.instance = new PermissionService();
    }
    return PermissionService.instance;
  }

  // 检查所有必需权限
  public async checkAllPermissions(): Promise<PermissionStatus> {
    const permissions = await Promise.all([
      this.checkLocationPermission(),
      this.checkCameraPermission(),
      this.checkMicrophonePermission(),
      this.checkStoragePermission()
    ]);

    return {
      location: permissions[0],
      camera: permissions[1],
      microphone: permissions[2],
      storage: permissions[3]
    };
  }

  // 请求所有必需权限
  public async requestAllPermissions(): Promise<PermissionStatus> {
    const locationPermissions = Platform.select({
      ios: [PERMISSIONS.IOS.LOCATION_WHEN_IN_USE, PERMISSIONS.IOS.LOCATION_ALWAYS],
      android: [PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION, PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION]
    }) || [];

    const otherPermissions = Platform.select({
      ios: [
        PERMISSIONS.IOS.CAMERA,
        PERMISSIONS.IOS.MICROPHONE
      ],
      android: [
        PERMISSIONS.ANDROID.CAMERA,
        PERMISSIONS.ANDROID.RECORD_AUDIO,
        PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE,
        PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE
      ]
    }) || [];

    const allPermissions = [...locationPermissions, ...otherPermissions];

    try {
      const results = await requestMultiple(allPermissions);
      
      return {
        location: this.isPermissionGranted(results[locationPermissions[0]]) || 
                 this.isPermissionGranted(results[locationPermissions[1]]),
        camera: this.isPermissionGranted(results[Platform.select({
          ios: PERMISSIONS.IOS.CAMERA,
          android: PERMISSIONS.ANDROID.CAMERA
        })!]),
        microphone: this.isPermissionGranted(results[Platform.select({
          ios: PERMISSIONS.IOS.MICROPHONE,
          android: PERMISSIONS.ANDROID.RECORD_AUDIO
        })!]),
        storage: Platform.OS === 'ios' ? true : (
          this.isPermissionGranted(results[PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE]) ||
          this.isPermissionGranted(results[PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE])
        )
      };
    } catch (error) {
      console.error('Permission request error:', error);
      return {
        location: false,
        camera: false,
        microphone: false,
        storage: false
      };
    }
  }

  // 检查定位权限
  public async checkLocationPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
      });

      if (!permission) return false;

      const result = await check(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 请求定位权限
  public async requestLocationPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
      });

      if (!permission) return false;

      const result = await request(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 检查相机权限
  public async checkCameraPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        android: PERMISSIONS.ANDROID.CAMERA
      });

      if (!permission) return false;

      const result = await check(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 请求相机权限
  public async requestCameraPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        android: PERMISSIONS.ANDROID.CAMERA
      });

      if (!permission) return false;

      const result = await request(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 检查麦克风权限
  public async checkMicrophonePermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.MICROPHONE,
        android: PERMISSIONS.ANDROID.RECORD_AUDIO
      });

      if (!permission) return false;

      const result = await check(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 请求麦克风权限
  public async requestMicrophonePermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.MICROPHONE,
        android: PERMISSIONS.ANDROID.RECORD_AUDIO
      });

      if (!permission) return false;

      const result = await request(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 检查存储权限
  public async checkStoragePermission(): Promise<boolean> {
    try {
      // iOS不需要显式的存储权限
      if (Platform.OS === 'ios') return true;

      const result = await check(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 请求存储权限
  public async requestStoragePermission(): Promise<boolean> {
    try {
      // iOS不需要显式的存储权限
      if (Platform.OS === 'ios') return true;

      const result = await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 检查权限是否已授予
  private isPermissionGranted(result: string): boolean {
    return result === RESULTS.GRANTED;
  }

  // 检查权限是否被拒绝且不再询问
  public isPermissionDeniedForever(result: string): boolean {
    return result === RESULTS.BLOCKED;
  }

  // 打开系统设置页面
  public async openAppSettings(): Promise<void> {
    try {
      await openSettings();
    } catch (error) {
      console.error('Open settings error:', error);
    }
  }

  // 获取权限状态描述
  public getPermissionStatusDescription(result: string): string {
    switch (result) {
      case RESULTS.UNAVAILABLE:
        return '此功能在此设备上不可用';
      case RESULTS.DENIED:
        return '权限被拒绝';
      case RESULTS.LIMITED:
        return '权限受限';
      case RESULTS.GRANTED:
        return '权限已授予';
      case RESULTS.BLOCKED:
        return '权限被永久拒绝';
      default:
        return '未知状态';
    }
  }

  // 检查GPS是否可用
  public async isGPSEnabled(): Promise<boolean> {
    try {
      // 这里应该检查GPS服务是否开启
      // React Native没有直接的API，可能需要原生模块
      return true; // 简化实现
    } catch (error) {
      return false;
    }
  }

  // 检查网络权限（Android）
  public async checkNetworkPermission(): Promise<boolean> {
    if (Platform.OS === 'ios') return true;
    
    try {
      const result = await check(PERMISSIONS.ANDROID.ACCESS_NETWORK_STATE);
      return this.isPermissionGranted(result);
    } catch (error) {
      return false;
    }
  }

  // 检查通知权限
  public async checkNotificationPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.NOTIFICATIONS,
        android: PERMISSIONS.ANDROID.POST_NOTIFICATIONS // Android 13+
      });

      if (!permission) return true; // 旧版本Android默认允许

      const result = await check(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return true; // 默认允许
    }
  }

  // 请求通知权限
  public async requestNotificationPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.NOTIFICATIONS,
        android: PERMISSIONS.ANDROID.POST_NOTIFICATIONS
      });

      if (!permission) return true;

      const result = await request(permission);
      return this.isPermissionGranted(result);
    } catch (error) {
      return true;
    }
  }

  // 批量检查权限状态
  public async checkPermissions(permissionList: string[]): Promise<{[key: string]: string}> {
    try {
      const results: {[key: string]: string} = {};
      
      for (const permission of permissionList) {
        results[permission] = await check(permission as any);
      }
      
      return results;
    } catch (error) {
      return {};
    }
  }

  // 生成权限请求说明
  public getPermissionRationale(permissionType: 'location' | 'camera' | 'microphone' | 'storage'): string {
    const rationales = {
      location: '定位权限用于6分钟步行测试中记录您的行走轨迹和距离，这是测试的核心功能',
      camera: '相机权限用于TUG测试中的AR引导功能，帮助您正确放置测试标记',
      microphone: '麦克风权限用于MMSE测试中的语音输入功能，提升答题体验',
      storage: '存储权限用于保存测试结果和生成PDF报告，方便您查看历史记录'
    };

    return rationales[permissionType];
  }
}
