import Tts from 'react-native-tts';
import Sound from 'react-native-sound';

export class VoiceService {
  private static instance: VoiceService;
  private isInitialized = false;
  private currentSound: Sound | null = null;

  public static getInstance(): VoiceService {
    if (!VoiceService.instance) {
      VoiceService.instance = new VoiceService();
    }
    return VoiceService.instance;
  }

  // 初始化语音服务
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // 初始化TTS
      await Tts.getInitStatus();
      
      // 设置TTS参数
      Tts.setDefaultLanguage('zh-CN');
      Tts.setDefaultRate(0.5);
      Tts.setDefaultPitch(1.0);
      
      // 启用音频类别
      Sound.setCategory('Playback');
      
      this.isInitialized = true;
    } catch (error) {
      console.error('Voice service initialization failed:', error);
    }
  }

  // 语音播报
  public async speak(text: string, options?: {
    rate?: number;
    pitch?: number;
    language?: string;
  }): Promise<void> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      // 停止当前播放
      await this.stop();

      // 设置参数
      if (options?.rate) {
        Tts.setDefaultRate(options.rate);
      }
      if (options?.pitch) {
        Tts.setDefaultPitch(options.pitch);
      }
      if (options?.language) {
        Tts.setDefaultLanguage(options.language);
      }

      // 开始播报
      Tts.speak(text);
    } catch (error) {
      console.error('TTS speak error:', error);
    }
  }

  // 停止语音播报
  public async stop(): Promise<void> {
    try {
      Tts.stop();
    } catch (error) {
      console.error('TTS stop error:', error);
    }
  }

  // 播放音效
  public playSound(soundName: string): void {
    try {
      if (this.currentSound) {
        this.currentSound.stop();
        this.currentSound.release();
      }

      // 根据音效名称加载对应的音频文件
      const soundFile = this.getSoundFile(soundName);
      
      this.currentSound = new Sound(soundFile, Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.error('Sound loading error:', error);
          return;
        }
        
        this.currentSound?.play((success) => {
          if (!success) {
            console.error('Sound play failed');
          }
          this.currentSound?.release();
          this.currentSound = null;
        });
      });
    } catch (error) {
      console.error('Play sound error:', error);
    }
  }

  // 获取音效文件名
  private getSoundFile(soundName: string): string {
    const soundMap: { [key: string]: string } = {
      'countdown': 'countdown.mp3',
      'start': 'start_beep.mp3',
      'finish': 'finish_chime.mp3',
      'warning': 'warning_tone.mp3',
      'success': 'success_sound.mp3',
      'error': 'error_sound.mp3'
    };

    return soundMap[soundName] || 'default_beep.mp3';
  }

  // 6分钟步行测试语音指导
  public async guide6MWT(): Promise<void> {
    const instructions = [
      '欢迎使用6分钟步行测试',
      '请确保您在空旷的区域进行测试',
      '测试开始后，请以正常速度持续步行6分钟',
      '如需休息，可以停下来，但请不要坐下',
      '准备好后，点击开始按钮'
    ];

    for (const instruction of instructions) {
      await this.speak(instruction);
      await this.delay(2000); // 2秒间隔
    }
  }

  // TUG测试语音指导
  public async guideTUG(): Promise<void> {
    const instructions = [
      '欢迎使用起立行走测试',
      '请坐在椅子上，双脚平放在地面',
      '听到开始指令后，起立并走向3米外的标记',
      '绕过标记后返回，重新坐下',
      '请将手机放在腰带或胸前口袋中',
      '准备好后，点击开始按钮'
    ];

    for (const instruction of instructions) {
      await this.speak(instruction);
      await this.delay(2000);
    }
  }

  // MMSE测试语音指导
  public async guideMMSE(): Promise<void> {
    await this.speak('欢迎使用简易智能精神状态检查');
    await this.delay(1000);
    await this.speak('请仔细听题目并按要求回答');
    await this.delay(1000);
    await this.speak('每题限时30秒，请尽快作答');
  }

  // 6分钟步行测试实时播报
  public async announce6MWTProgress(elapsedMinutes: number, currentSpeed: number): Promise<void> {
    const message = `您已步行${elapsedMinutes}分钟，当前速度${currentSpeed.toFixed(1)}米每秒`;
    await this.speak(message);
  }

  // 测试完成播报
  public async announceTestComplete(testType: string): Promise<void> {
    this.playSound('finish');
    await this.delay(1000);
    await this.speak(`${testType}测试完成，正在分析结果`);
  }

  // 风险等级播报
  public async announceRiskLevel(riskLevel: string, recommendations: string[]): Promise<void> {
    await this.speak(`您的风险等级为${riskLevel}`);
    await this.delay(1000);
    
    if (recommendations.length > 0) {
      await this.speak('建议如下：');
      for (const recommendation of recommendations.slice(0, 3)) { // 只播报前3条建议
        await this.speak(recommendation);
        await this.delay(1500);
      }
    }
  }

  // 倒计时播报
  public async countdown(seconds: number): Promise<void> {
    for (let i = seconds; i > 0; i--) {
      this.playSound('countdown');
      await this.speak(i.toString());
      await this.delay(1000);
    }
    
    this.playSound('start');
    await this.speak('开始');
  }

  // 暂停提醒
  public async announcePause(): Promise<void> {
    this.playSound('warning');
    await this.speak('检测到您已停止，是否继续测试？');
  }

  // 测试中断播报
  public async announceTestCancelled(): Promise<void> {
    this.playSound('error');
    await this.speak('测试已取消');
  }

  // 鼓励语音
  public async encourageUser(): Promise<void> {
    const encouragements = [
      '您做得很好，请继续',
      '保持当前节奏',
      '加油，您可以的',
      '请保持正常步速'
    ];
    
    const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
    await this.speak(randomEncouragement);
  }

  // 检查TTS是否可用
  public async isTTSAvailable(): Promise<boolean> {
    try {
      const voices = await Tts.voices();
      return voices.length > 0;
    } catch (error) {
      return false;
    }
  }

  // 获取可用语音列表
  public async getAvailableVoices(): Promise<any[]> {
    try {
      return await Tts.voices();
    } catch (error) {
      return [];
    }
  }

  // 设置语音参数
  public setVoiceSettings(settings: {
    rate?: number;
    pitch?: number;
    volume?: number;
  }): void {
    if (settings.rate) {
      Tts.setDefaultRate(settings.rate);
    }
    if (settings.pitch) {
      Tts.setDefaultPitch(settings.pitch);
    }
    // 音量通过系统音量控制
  }

  // 延迟函数
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 清理资源
  public cleanup(): void {
    this.stop();
    if (this.currentSound) {
      this.currentSound.stop();
      this.currentSound.release();
      this.currentSound = null;
    }
  }
}
