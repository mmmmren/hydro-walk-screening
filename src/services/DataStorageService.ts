import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  SixMWTResult, 
  TUGResult, 
  MMSEResult, 
  ComprehensiveRiskAssessment,
  FamilyMember,
  APIResponse 
} from '../types/index';
import { v4 as uuidv4 } from 'uuid';

export class DataStorageService {
  private static instance: DataStorageService;

  public static getInstance(): DataStorageService {
    if (!DataStorageService.instance) {
      DataStorageService.instance = new DataStorageService();
    }
    return DataStorageService.instance;
  }

  // 保存6分钟步行测试结果
  public async save6MWTResult(result: SixMWTResult): Promise<APIResponse<string>> {
    try {
      const key = `6mwt_${result.user_id}`;
      const existingResults = await this.get6MWTResults(result.user_id);
      
      const updatedResults = [...existingResults.data || [], result];
      await AsyncStorage.setItem(key, JSON.stringify(updatedResults));

      return {
        success: true,
        data: result.id,
        message: '6分钟步行测试结果保存成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '保存失败'
      };
    }
  }

  // 获取6分钟步行测试结果
  public async get6MWTResults(userId: string): Promise<APIResponse<SixMWTResult[]>> {
    try {
      const key = `6mwt_${userId}`;
      const resultsStr = await AsyncStorage.getItem(key);
      const results = resultsStr ? JSON.parse(resultsStr) : [];

      return {
        success: true,
        data: results.sort((a: SixMWTResult, b: SixMWTResult) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      };
    } catch (error) {
      return {
        success: false,
        error: '获取数据失败'
      };
    }
  }

  // 保存TUG测试结果
  public async saveTUGResult(result: TUGResult): Promise<APIResponse<string>> {
    try {
      const key = `tug_${result.user_id}`;
      const existingResults = await this.getTUGResults(result.user_id);
      
      const updatedResults = [...existingResults.data || [], result];
      await AsyncStorage.setItem(key, JSON.stringify(updatedResults));

      return {
        success: true,
        data: result.id,
        message: 'TUG测试结果保存成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '保存失败'
      };
    }
  }

  // 获取TUG测试结果
  public async getTUGResults(userId: string): Promise<APIResponse<TUGResult[]>> {
    try {
      const key = `tug_${userId}`;
      const resultsStr = await AsyncStorage.getItem(key);
      const results = resultsStr ? JSON.parse(resultsStr) : [];

      return {
        success: true,
        data: results.sort((a: TUGResult, b: TUGResult) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      };
    } catch (error) {
      return {
        success: false,
        error: '获取数据失败'
      };
    }
  }

  // 保存MMSE测试结果
  public async saveMMSEResult(result: MMSEResult): Promise<APIResponse<string>> {
    try {
      const key = `mmse_${result.user_id}`;
      const existingResults = await this.getMMSEResults(result.user_id);
      
      const updatedResults = [...existingResults.data || [], result];
      await AsyncStorage.setItem(key, JSON.stringify(updatedResults));

      return {
        success: true,
        data: result.id,
        message: 'MMSE测试结果保存成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '保存失败'
      };
    }
  }

  // 获取MMSE测试结果
  public async getMMSEResults(userId: string): Promise<APIResponse<MMSEResult[]>> {
    try {
      const key = `mmse_${userId}`;
      const resultsStr = await AsyncStorage.getItem(key);
      const results = resultsStr ? JSON.parse(resultsStr) : [];

      return {
        success: true,
        data: results.sort((a: MMSEResult, b: MMSEResult) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      };
    } catch (error) {
      return {
        success: false,
        error: '获取数据失败'
      };
    }
  }

  // 保存综合风险评估结果
  public async saveRiskAssessment(assessment: ComprehensiveRiskAssessment): Promise<APIResponse<string>> {
    try {
      const key = `risk_${assessment.user_id}`;
      const existingAssessments = await this.getRiskAssessments(assessment.user_id);
      
      const updatedAssessments = [...existingAssessments.data || [], assessment];
      await AsyncStorage.setItem(key, JSON.stringify(updatedAssessments));

      return {
        success: true,
        data: assessment.id,
        message: '风险评估结果保存成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '保存失败'
      };
    }
  }

  // 获取综合风险评估结果
  public async getRiskAssessments(userId: string): Promise<APIResponse<ComprehensiveRiskAssessment[]>> {
    try {
      const key = `risk_${userId}`;
      const assessmentsStr = await AsyncStorage.getItem(key);
      const assessments = assessmentsStr ? JSON.parse(assessmentsStr) : [];

      return {
        success: true,
        data: assessments.sort((a: ComprehensiveRiskAssessment, b: ComprehensiveRiskAssessment) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      };
    } catch (error) {
      return {
        success: false,
        error: '获取数据失败'
      };
    }
  }

  // 获取最新的风险评估
  public async getLatestRiskAssessment(userId: string): Promise<APIResponse<ComprehensiveRiskAssessment | null>> {
    try {
      const assessments = await this.getRiskAssessments(userId);
      const latestAssessment = assessments.data?.[0] || null;

      return {
        success: true,
        data: latestAssessment
      };
    } catch (error) {
      return {
        success: false,
        error: '获取数据失败'
      };
    }
  }

  // 保存家庭成员
  public async saveFamilyMember(member: FamilyMember): Promise<APIResponse<string>> {
    try {
      const key = `family_${member.main_user_id}`;
      const existingMembers = await this.getFamilyMembers(member.main_user_id);
      
      const updatedMembers = [...existingMembers.data || [], member];
      await AsyncStorage.setItem(key, JSON.stringify(updatedMembers));

      return {
        success: true,
        data: member.id,
        message: '家庭成员添加成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '保存失败'
      };
    }
  }

  // 获取家庭成员
  public async getFamilyMembers(mainUserId: string): Promise<APIResponse<FamilyMember[]>> {
    try {
      const key = `family_${mainUserId}`;
      const membersStr = await AsyncStorage.getItem(key);
      const members = membersStr ? JSON.parse(membersStr) : [];

      return {
        success: true,
        data: members
      };
    } catch (error) {
      return {
        success: false,
        error: '获取数据失败'
      };
    }
  }

  // 删除家庭成员
  public async deleteFamilyMember(mainUserId: string, memberId: string): Promise<APIResponse<string>> {
    try {
      const key = `family_${mainUserId}`;
      const members = await this.getFamilyMembers(mainUserId);
      
      const updatedMembers = members.data?.filter(m => m.id !== memberId) || [];
      await AsyncStorage.setItem(key, JSON.stringify(updatedMembers));

      return {
        success: true,
        message: '家庭成员删除成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '删除失败'
      };
    }
  }

  // 获取用户所有测试历史
  public async getAllTestHistory(userId: string): Promise<APIResponse<{
    sixMWT: SixMWTResult[];
    tug: TUGResult[];
    mmse: MMSEResult[];
    risk: ComprehensiveRiskAssessment[];
  }>> {
    try {
      const [sixMWTResults, tugResults, mmseResults, riskAssessments] = await Promise.all([
        this.get6MWTResults(userId),
        this.getTUGResults(userId),
        this.getMMSEResults(userId),
        this.getRiskAssessments(userId)
      ]);

      return {
        success: true,
        data: {
          sixMWT: sixMWTResults.data || [],
          tug: tugResults.data || [],
          mmse: mmseResults.data || [],
          risk: riskAssessments.data || []
        }
      };
    } catch (error) {
      return {
        success: false,
        error: '获取历史数据失败'
      };
    }
  }

  // 获取指定时间范围内的测试数据
  public async getTestHistoryByDateRange(
    userId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<APIResponse<{
    sixMWT: SixMWTResult[];
    tug: TUGResult[];
    mmse: MMSEResult[];
  }>> {
    try {
      const allHistory = await this.getAllTestHistory(userId);
      
      if (!allHistory.success || !allHistory.data) {
        return {
          success: false,
          error: '获取数据失败'
        };
      }

      const filterByDate = (items: any[]) => 
        items.filter(item => {
          const itemDate = new Date(item.created_at);
          return itemDate >= startDate && itemDate <= endDate;
        });

      return {
        success: true,
        data: {
          sixMWT: filterByDate(allHistory.data.sixMWT),
          tug: filterByDate(allHistory.data.tug),
          mmse: filterByDate(allHistory.data.mmse)
        }
      };
    } catch (error) {
      return {
        success: false,
        error: '获取数据失败'
      };
    }
  }

  // 清除用户所有数据
  public async clearUserData(userId: string): Promise<APIResponse<string>> {
    try {
      const keys = [
        `6mwt_${userId}`,
        `tug_${userId}`,
        `mmse_${userId}`,
        `risk_${userId}`,
        `family_${userId}`
      ];

      await AsyncStorage.multiRemove(keys);

      return {
        success: true,
        message: '用户数据清除成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '数据清除失败'
      };
    }
  }

  // 导出用户数据
  public async exportUserData(userId: string): Promise<APIResponse<any>> {
    try {
      const allHistory = await this.getAllTestHistory(userId);
      const familyMembers = await this.getFamilyMembers(userId);

      if (!allHistory.success) {
        return {
          success: false,
          error: '导出数据失败'
        };
      }

      const exportData = {
        userId,
        exportDate: new Date().toISOString(),
        testHistory: allHistory.data,
        familyMembers: familyMembers.data || [],
        version: '1.0.0'
      };

      return {
        success: true,
        data: exportData,
        message: '数据导出成功'
      };
    } catch (error) {
      return {
        success: false,
        error: '导出数据失败'
      };
    }
  }

  // 数据加密存储
  private async encryptAndStore(key: string, data: any): Promise<void> {
    // 简单的Base64编码，实际应用中应使用更强的加密算法
    const encrypted = Buffer.from(JSON.stringify(data)).toString('base64');
    await AsyncStorage.setItem(key, encrypted);
  }

  // 数据解密读取
  private async decryptAndRetrieve(key: string): Promise<any> {
    try {
      const encrypted = await AsyncStorage.getItem(key);
      if (!encrypted) return null;
      
      const decrypted = Buffer.from(encrypted, 'base64').toString();
      return JSON.parse(decrypted);
    } catch (error) {
      return null;
    }
  }
}
