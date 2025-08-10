import { accelerometer, gyroscope, magnetometer } from 'react-native-sensors';
import Geolocation from '@react-native-community/geolocation';
import { PermissionService } from './PermissionService';
import { IMUData, GPSCoordinate } from '../types/index';

export class SensorService {
  private static instance: SensorService;
  private imuSubscription: any = null;
  private gpsWatchId: number | null = null;
  private imuDataBuffer: IMUData[] = [];
  private gpsDataBuffer: GPSCoordinate[] = [];
  private isRecording = false;
  private permissionService = PermissionService.getInstance();

  public static getInstance(): SensorService {
    if (!SensorService.instance) {
      SensorService.instance = new SensorService();
    }
    return SensorService.instance;
  }

  // 开始IMU数据采集 (50Hz)
  public startIMURecording(): void {
    if (this.isRecording) return;

    this.isRecording = true;
    this.imuDataBuffer = [];

    // 合并加速度计、陀螺仪和磁力计数据
    const accelerometerSubscription = accelerometer.subscribe(
      ({ x, y, z, timestamp }) => {
        this.updateIMUBuffer('accelerometer', { x, y, z }, timestamp);
      },
      { updateInterval: 20 } // 50Hz = 20ms
    );

    const gyroscopeSubscription = gyroscope.subscribe(
      ({ x, y, z, timestamp }) => {
        this.updateIMUBuffer('gyroscope', { x, y, z }, timestamp);
      },
      { updateInterval: 20 }
    );

    const magnetometerSubscription = magnetometer.subscribe(
      ({ x, y, z, timestamp }) => {
        this.updateIMUBuffer('magnetometer', { x, y, z }, timestamp);
      },
      { updateInterval: 20 }
    );

    this.imuSubscription = {
      accelerometer: accelerometerSubscription,
      gyroscope: gyroscopeSubscription,
      magnetometer: magnetometerSubscription,
    };
  }

  // 停止IMU数据采集
  public stopIMURecording(): IMUData[] {
    if (!this.isRecording) return [];

    this.isRecording = false;

    if (this.imuSubscription) {
      this.imuSubscription.accelerometer?.unsubscribe();
      this.imuSubscription.gyroscope?.unsubscribe();
      this.imuSubscription.magnetometer?.unsubscribe();
      this.imuSubscription = null;
    }

    const data = [...this.imuDataBuffer];
    this.imuDataBuffer = [];
    return data;
  }

  // 开始GPS数据采集 (1Hz)（带权限检查）
  public async startGPSRecording(): Promise<boolean> {
    // 先检查权限
    const hasPermission = await this.checkGPSPermission();
    if (!hasPermission) {
      const permissionGranted = await this.requestGPSPermission();
      if (!permissionGranted) {
        throw new Error('GPS权限被拒绝，无法开始记录');
      }
    }

    this.gpsDataBuffer = [];

    this.gpsWatchId = Geolocation.watchPosition(
      (position) => {
        const gpsData: GPSCoordinate = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          altitude: position.coords.altitude || undefined,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };
        this.gpsDataBuffer.push(gpsData);
      },
      (error) => {
        console.error('GPS Error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 1000,
        distanceFilter: 1, // 1米变化才更新
      }
    );

    return true;
  }

  // 停止GPS数据采集
  public stopGPSRecording(): GPSCoordinate[] {
    if (this.gpsWatchId !== null) {
      Geolocation.clearWatch(this.gpsWatchId);
      this.gpsWatchId = null;
    }

    const data = [...this.gpsDataBuffer];
    this.gpsDataBuffer = [];
    return data;
  }

  // 检查GPS权限
  public async checkGPSPermission(): Promise<boolean> {
    return await this.permissionService.checkLocationPermission();
  }

  // 请求GPS权限
  public async requestGPSPermission(): Promise<boolean> {
    return await this.permissionService.requestLocationPermission();
  }

  // 获取当前GPS位置（带权限检查）
  public async getCurrentPosition(): Promise<GPSCoordinate> {
    // 先检查权限
    const hasPermission = await this.checkGPSPermission();
    if (!hasPermission) {
      const permissionGranted = await this.requestGPSPermission();
      if (!permissionGranted) {
        throw new Error('GPS权限被拒绝');
      }
    }

    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude || undefined,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          });
        },
        (error) => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  }

  // 检查GPS信号强度
  public async checkGPSAccuracy(): Promise<number> {
    try {
      const position = await this.getCurrentPosition();
      return position.accuracy;
    } catch (error) {
      return 999; // 返回一个很大的误差值表示无法获取GPS
    }
  }

  // 更新IMU缓冲区
  private updateIMUBuffer(sensorType: string, data: { x: number; y: number; z: number }, timestamp: number): void {
    // 查找同一时间戳的数据
    let existingData = this.imuDataBuffer.find(item => Math.abs(item.timestamp - timestamp) < 5);
    
    if (!existingData) {
      existingData = {
        timestamp,
        accelerometer: { x: 0, y: 0, z: 0 },
        gyroscope: { x: 0, y: 0, z: 0 },
        magnetometer: { x: 0, y: 0, z: 0 },
      };
      this.imuDataBuffer.push(existingData);
    }

    switch (sensorType) {
      case 'accelerometer':
        existingData.accelerometer = data;
        break;
      case 'gyroscope':
        existingData.gyroscope = data;
        break;
      case 'magnetometer':
        existingData.magnetometer = data;
        break;
    }
  }

  // 计算步数（基于加速度计数据）
  public calculateStepCount(imuData: IMUData[]): number {
    if (imuData.length < 2) return 0;

    let stepCount = 0;
    let lastPeak = 0;
    const minPeakDistance = 10; // 最小峰值间距（数据点）
    const threshold = 1.2; // 加速度阈值（g）

    for (let i = 1; i < imuData.length - 1; i++) {
      const current = Math.sqrt(
        Math.pow(imuData[i].accelerometer.x, 2) +
        Math.pow(imuData[i].accelerometer.y, 2) +
        Math.pow(imuData[i].accelerometer.z, 2)
      );
      
      const prev = Math.sqrt(
        Math.pow(imuData[i - 1].accelerometer.x, 2) +
        Math.pow(imuData[i - 1].accelerometer.y, 2) +
        Math.pow(imuData[i - 1].accelerometer.z, 2)
      );
      
      const next = Math.sqrt(
        Math.pow(imuData[i + 1].accelerometer.x, 2) +
        Math.pow(imuData[i + 1].accelerometer.y, 2) +
        Math.pow(imuData[i + 1].accelerometer.z, 2)
      );

      // 检测峰值
      if (current > threshold && current > prev && current > next && (i - lastPeak) > minPeakDistance) {
        stepCount++;
        lastPeak = i;
      }
    }

    return stepCount;
  }

  // 计算总距离（基于GPS数据）
  public calculateTotalDistance(gpsData: GPSCoordinate[]): number {
    if (gpsData.length < 2) return 0;

    let totalDistance = 0;
    for (let i = 1; i < gpsData.length; i++) {
      totalDistance += this.calculateDistance(gpsData[i - 1], gpsData[i]);
    }

    return totalDistance;
  }

  // 计算两点间距离（哈弗辛公式）
  private calculateDistance(point1: GPSCoordinate, point2: GPSCoordinate): number {
    const R = 6371000; // 地球半径（米）
    const dLat = this.toRadians(point2.latitude - point1.latitude);
    const dLon = this.toRadians(point2.longitude - point1.longitude);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(point1.latitude)) * Math.cos(this.toRadians(point2.latitude)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // 检测坐-站转换（基于IMU数据）
  public detectSitToStand(imuData: IMUData[]): { detected: boolean; timestamp: number } {
    for (let i = 1; i < imuData.length; i++) {
      const current = imuData[i];
      const prev = imuData[i - 1];
      
      // 计算俯仰角变化和加速度峰值
      const pitchChange = Math.abs(current.accelerometer.y - prev.accelerometer.y);
      const acceleration = Math.sqrt(
        Math.pow(current.accelerometer.x, 2) +
        Math.pow(current.accelerometer.y, 2) +
        Math.pow(current.accelerometer.z, 2)
      );
      
      // 坐-站检测条件：俯仰角变化 > 30° 且 加速度峰值 > 1.2g
      if (pitchChange > 0.5 && acceleration > 1.2) {
        return { detected: true, timestamp: current.timestamp };
      }
    }
    
    return { detected: false, timestamp: 0 };
  }
}
