import { RiskLevel, SixMWTResult, TUGResult, MMSEResult, ComprehensiveRiskAssessment } from '../types/index';
import { v4 as uuidv4 } from 'uuid';

export class RiskAssessmentService {
  private static instance: RiskAssessmentService;

  public static getInstance(): RiskAssessmentService {
    if (!RiskAssessmentService.instance) {
      RiskAssessmentService.instance = new RiskAssessmentService();
    }
    return RiskAssessmentService.instance;
  }

  // 6分钟步行测试风险评估
  public assess6MWTRisk(avgSpeed: number): RiskLevel {
    if (avgSpeed <= 0.68) {
      return RiskLevel.HIGH;
    } else if (avgSpeed <= 0.80) {
      return RiskLevel.MEDIUM;
    } else {
      return RiskLevel.LOW;
    }
  }

  // TUG测试风险评估
  public assessTUGRisk(totalDurationSeconds: number): RiskLevel {
    if (totalDurationSeconds >= 10) {
      return RiskLevel.HIGH;
    } else if (totalDurationSeconds >= 8) {
      return RiskLevel.MEDIUM;
    } else {
      return RiskLevel.LOW;
    }
  }

  // MMSE测试风险评估
  public assessMMSERisk(totalScore: number): RiskLevel {
    if (totalScore <= 24) {
      return RiskLevel.HIGH;
    } else if (totalScore <= 27) {
      return RiskLevel.MEDIUM;
    } else {
      return RiskLevel.LOW;
    }
  }

  // 综合风险评估
  public assessComprehensiveRisk(
    userId: string,
    sixMWTResult?: SixMWTResult,
    tugResult?: TUGResult,
    mmseResult?: MMSEResult
  ): ComprehensiveRiskAssessment {
    // 权重：6-MWT 35%、TUG 35%、MMSE 30%
    const weights = {
      sixMWT: 0.35,
      tug: 0.35,
      mmse: 0.30
    };

    let sixMWTRisk = RiskLevel.LOW;
    let tugRisk = RiskLevel.LOW;
    let mmseRisk = RiskLevel.LOW;

    // 计算各项风险等级
    if (sixMWTResult) {
      sixMWTRisk = this.assess6MWTRisk(sixMWTResult.avg_speed_ms);
    }

    if (tugResult) {
      tugRisk = this.assessTUGRisk(tugResult.total_duration_ms / 1000);
    }

    if (mmseResult) {
      mmseRisk = this.assessMMSERisk(mmseResult.total_score);
    }

    // 计算综合评分
    const overallScore = 
      weights.sixMWT * sixMWTRisk + 
      weights.tug * tugRisk + 
      weights.mmse * mmseRisk;

    // 确定综合风险等级
    let overallRisk: RiskLevel;
    if (overallScore <= 0.5) {
      overallRisk = RiskLevel.LOW;
    } else if (overallScore <= 1.0) {
      overallRisk = RiskLevel.MEDIUM;
    } else {
      overallRisk = RiskLevel.HIGH;
    }

    // 生成建议
    const recommendations = this.generateRecommendations(
      overallRisk,
      sixMWTRisk,
      tugRisk,
      mmseRisk
    );

    return {
      id: uuidv4(),
      user_id: userId,
      six_mwt_result_id: sixMWTResult?.id,
      tug_result_id: tugResult?.id,
      mmse_result_id: mmseResult?.id,
      six_mwt_risk: sixMWTRisk,
      tug_risk: tugRisk,
      mmse_risk: mmseRisk,
      overall_score: overallScore,
      overall_risk: overallRisk,
      recommendations,
      created_at: new Date().toISOString()
    };
  }

  // 生成个性化建议
  private generateRecommendations(
    overallRisk: RiskLevel,
    sixMWTRisk: RiskLevel,
    tugRisk: RiskLevel,
    mmseRisk: RiskLevel
  ): string[] {
    const recommendations: string[] = [];

    // 整体风险建议
    switch (overallRisk) {
      case RiskLevel.HIGH:
        recommendations.push('建议您在48小时内携带本报告前往神经外科就诊');
        recommendations.push('请避免独自外出，确保有家人陪伴');
        break;
      case RiskLevel.MEDIUM:
        recommendations.push('建议您在一周内前往医院进行进一步检查');
        recommendations.push('请注意日常活动安全，避免摔倒');
        break;
      case RiskLevel.LOW:
        recommendations.push('目前各项指标正常，建议定期复查');
        recommendations.push('保持规律运动和健康生活方式');
        break;
    }

    // 针对6分钟步行测试的建议
    if (sixMWTRisk === RiskLevel.HIGH) {
      recommendations.push('步行速度偏慢，建议进行步态分析');
      recommendations.push('可考虑物理治疗改善步态');
    } else if (sixMWTRisk === RiskLevel.MEDIUM) {
      recommendations.push('步行能力有所下降，建议适量运动锻炼');
    }

    // 针对TUG测试的建议
    if (tugRisk === RiskLevel.HIGH) {
      recommendations.push('平衡能力和转换动作较慢，建议评估跌倒风险');
      recommendations.push('居家环境需要安全改造，增加扶手等设施');
    } else if (tugRisk === RiskLevel.MEDIUM) {
      recommendations.push('平衡能力需要关注，建议进行平衡训练');
    }

    // 针对MMSE测试的建议
    if (mmseRisk === RiskLevel.HIGH) {
      recommendations.push('认知功能存在明显下降，建议神经心理学评估');
      recommendations.push('家属需要关注患者日常生活能力');
    } else if (mmseRisk === RiskLevel.MEDIUM) {
      recommendations.push('认知功能轻度下降，建议认知训练');
      recommendations.push('保持社交活动和智力活动');
    }

    return recommendations;
  }

  // 获取风险等级描述
  public getRiskLevelDescription(risk: RiskLevel): string {
    switch (risk) {
      case RiskLevel.LOW:
        return '低风险';
      case RiskLevel.MEDIUM:
        return '中风险';
      case RiskLevel.HIGH:
        return '高风险';
      default:
        return '未知';
    }
  }

  // 获取风险等级颜色
  public getRiskLevelColor(risk: RiskLevel): string {
    switch (risk) {
      case RiskLevel.LOW:
        return '#4CAF50'; // 绿色
      case RiskLevel.MEDIUM:
        return '#FF9800'; // 黄色
      case RiskLevel.HIGH:
        return '#F44336'; // 红色
      default:
        return '#9E9E9E'; // 灰色
    }
  }

  // 计算步长（基于身高和步数）
  public calculateStepLength(heightCm: number, stepCount: number, totalDistance: number): number {
    if (stepCount === 0) return 0;
    
    // 实际步长 = 总距离 / 步数
    const actualStepLength = totalDistance / stepCount;
    
    // 理论步长 = 身高 * 0.43 (经验公式)
    const theoreticalStepLength = (heightCm / 100) * 0.43;
    
    // 返回实际步长，如果异常则使用理论步长
    return actualStepLength > 0 && actualStepLength < 2.0 ? actualStepLength : theoreticalStepLength;
  }

  // 计算步态变异系数
  public calculateGaitVariability(imuData: any[]): number {
    if (imuData.length < 10) return 0;

    // 计算步态周期的变异系数
    const stepIntervals: number[] = [];
    let lastStepTime = 0;

    // 简化的步态周期检测
    for (let i = 1; i < imuData.length; i++) {
      const acceleration = Math.sqrt(
        Math.pow(imuData[i].accelerometer.x, 2) +
        Math.pow(imuData[i].accelerometer.y, 2) +
        Math.pow(imuData[i].accelerometer.z, 2)
      );

      if (acceleration > 1.2 && (imuData[i].timestamp - lastStepTime) > 300) {
        if (lastStepTime > 0) {
          stepIntervals.push(imuData[i].timestamp - lastStepTime);
        }
        lastStepTime = imuData[i].timestamp;
      }
    }

    if (stepIntervals.length < 3) return 0;

    // 计算平均值和标准差
    const mean = stepIntervals.reduce((sum, interval) => sum + interval, 0) / stepIntervals.length;
    const variance = stepIntervals.reduce((sum, interval) => sum + Math.pow(interval - mean, 2), 0) / stepIntervals.length;
    const standardDeviation = Math.sqrt(variance);

    // 变异系数 = 标准差 / 平均值
    return standardDeviation / mean;
  }
}
