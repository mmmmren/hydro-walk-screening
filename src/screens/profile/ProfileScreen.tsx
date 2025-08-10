import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button } from '@components/common/Button';
import { Input } from '@components/common/Input';
import { AuthService } from '@services/AuthService';
import { UserProfile } from '../../types/index';

interface ProfileItem {
  id: string;
  title: string;
  icon: string;
  value?: string;
  editable?: boolean;
  type?: 'text' | 'select' | 'switch' | 'action';
  options?: string[];
}

export const ProfileScreen: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation();
  const authService = AuthService.getInstance();

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = () => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setFormData(currentUser);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const result = await authService.updateProfile(formData);
      if (result.success) {
        setUser(result.data!);
        setEditing(false);
        Alert.alert('成功', '个人资料已更新');
      } else {
        Alert.alert('失败', result.error || '更新失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      '确认退出',
      '确定要退出登录吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '退出',
          style: 'destructive',
          onPress: async () => {
            await authService.logout();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Auth' as never }],
            });
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      '删除账户',
      '此操作不可恢复，确定要删除账户吗？账户数据将在72小时后永久删除。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认删除',
          style: 'destructive',
          onPress: async () => {
            const result = await authService.deleteAccount();
            if (result.success) {
              Alert.alert('账户删除', result.message, [
                {
                  text: '确定',
                  onPress: () => {
                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'Auth' as never }],
                    });
                  },
                },
              ]);
            } else {
              Alert.alert('失败', result.error || '删除失败');
            }
          },
        },
      ]
    );
  };

  const profileItems: ProfileItem[] = [
    {
      id: 'phone',
      title: '手机号',
      icon: 'phone',
      value: user?.phone || '未设置',
      editable: false,
    },
    {
      id: 'email',
      title: '邮箱',
      icon: 'email',
      value: user?.email || '未设置',
      editable: true,
      type: 'text',
    },
    {
      id: 'age',
      title: '年龄',
      icon: 'cake',
      value: user?.age ? `${user.age}岁` : '未设置',
      editable: true,
      type: 'text',
    },
    {
      id: 'gender',
      title: '性别',
      icon: 'person',
      value: user?.gender === 'male' ? '男' : user?.gender === 'female' ? '女' : '未设置',
      editable: true,
      type: 'select',
      options: ['男', '女'],
    },
    {
      id: 'height',
      title: '身高',
      icon: 'height',
      value: user?.height_cm ? `${user.height_cm}cm` : '未设置',
      editable: true,
      type: 'text',
    },
  ];

  const settingItems = [
    {
      id: 'notifications',
      title: '推送通知',
      icon: 'notifications',
      type: 'switch',
      value: true,
    },
    {
      id: 'voice',
      title: '语音播报',
      icon: 'volume-up',
      type: 'switch',
      value: true,
    },
    {
      id: 'privacy',
      title: '隐私设置',
      icon: 'privacy-tip',
      type: 'action',
    },
    {
      id: 'about',
      title: '关于应用',
      icon: 'info',
      type: 'action',
    },
  ];

  const renderProfileItem = (item: ProfileItem) => {
    if (editing && item.editable) {
      if (item.type === 'select') {
        return (
          <View key={item.id} style={styles.profileItem}>
            <Icon name={item.icon} size={24} color="#007AFF" />
            <View style={styles.profileItemContent}>
              <Text style={styles.profileItemTitle}>{item.title}</Text>
              <View style={styles.genderButtons}>
                {item.options?.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.genderButton,
                      (option === '男' ? formData.gender === 'male' : formData.gender === 'female') &&
                        styles.genderButtonActive,
                    ]}
                    onPress={() => setFormData({
                      ...formData,
                      gender: option === '男' ? 'male' : 'female'
                    })}
                  >
                    <Text
                      style={[
                        styles.genderButtonText,
                        (option === '男' ? formData.gender === 'male' : formData.gender === 'female') &&
                          styles.genderButtonTextActive,
                      ]}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        );
      } else {
        const getInputValue = () => {
          switch (item.id) {
            case 'email':
              return formData.email || '';
            case 'age':
              return formData.age?.toString() || '';
            case 'height':
              return formData.height_cm?.toString() || '';
            default:
              return '';
          }
        };

        const handleInputChange = (value: string) => {
          switch (item.id) {
            case 'email':
              setFormData({ ...formData, email: value });
              break;
            case 'age':
              setFormData({ ...formData, age: parseInt(value) || 0 });
              break;
            case 'height':
              setFormData({ ...formData, height_cm: parseInt(value) || 0 });
              break;
          }
        };

        return (
          <View key={item.id} style={styles.editItem}>
            <Input
              label={item.title}
              value={getInputValue()}
              onChangeText={handleInputChange}
              keyboardType={item.id === 'email' ? 'email-address' : 'numeric'}
              leftIcon={item.icon}
            />
          </View>
        );
      }
    }

    return (
      <View key={item.id} style={styles.profileItem}>
        <Icon name={item.icon} size={24} color="#007AFF" />
        <View style={styles.profileItemContent}>
          <Text style={styles.profileItemTitle}>{item.title}</Text>
          <Text style={styles.profileItemValue}>{item.value}</Text>
        </View>
      </View>
    );
  };

  const renderSettingItem = (item: any) => {
    return (
      <TouchableOpacity key={item.id} style={styles.settingItem}>
        <Icon name={item.icon} size={24} color="#8E8E93" />
        <View style={styles.settingItemContent}>
          <Text style={styles.settingItemTitle}>{item.title}</Text>
        </View>
        {item.type === 'switch' ? (
          <Switch
            value={item.value}
            onValueChange={(value) => {
              // Handle switch change
            }}
            trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
            thumbColor="#FFFFFF"
          />
        ) : (
          <Icon name="chevron-right" size={24} color="#C7C7CC" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Icon name="account-circle" size={80} color="#007AFF" />
          </View>
          <Text style={styles.userName}>
            {user?.phone ? `${user.phone.slice(-4)}用户` : '用户'}
          </Text>
          <Text style={styles.userInfo}>
            {user?.age && user?.gender ? `${user.age}岁 ${user.gender === 'male' ? '男' : '女'}` : '请完善个人信息'}
          </Text>
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>个人信息</Text>
            <TouchableOpacity
              onPress={() => {
                if (editing) {
                  setFormData(user || {});
                }
                setEditing(!editing);
              }}
            >
              <Text style={styles.editButton}>
                {editing ? '取消' : '编辑'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sectionContent}>
            {profileItems.map(renderProfileItem)}
          </View>
          {editing && (
            <Button
              title="保存"
              onPress={handleSave}
              loading={loading}
              style={styles.saveButton}
            />
          )}
        </View>

        {/* Disease History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>既往病史</Text>
          <View style={styles.sectionContent}>
            <Text style={styles.diseaseHistory}>
              {user?.disease_history && user.disease_history.length > 0
                ? user.disease_history.join('、')
                : '无'}
            </Text>
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>设置</Text>
          <View style={styles.sectionContent}>
            {settingItems.map(renderSettingItem)}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            title="退出登录"
            onPress={handleLogout}
            variant="outline"
            style={styles.actionButton}
          />
          <Button
            title="删除账户"
            onPress={handleDeleteAccount}
            variant="danger"
            style={styles.actionButton}
          />
        </View>

        {/* Version Info */}
        <View style={styles.versionInfo}>
          <Text style={styles.versionText}>Walk-Mini 6′ v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  userInfo: {
    fontSize: 16,
    color: '#8E8E93',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  editButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  profileItemContent: {
    flex: 1,
    marginLeft: 16,
  },
  profileItemTitle: {
    fontSize: 16,
    color: '#1C1C1E',
    marginBottom: 2,
  },
  profileItemValue: {
    fontSize: 14,
    color: '#8E8E93',
  },
  editItem: {
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  genderButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    backgroundColor: '#FFFFFF',
  },
  genderButtonActive: {
    backgroundColor: '#007AFF',
  },
  genderButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  saveButton: {
    marginTop: 16,
  },
  diseaseHistory: {
    fontSize: 16,
    color: '#1C1C1E',
    padding: 16,
    lineHeight: 24,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  settingItemContent: {
    flex: 1,
    marginLeft: 16,
  },
  settingItemTitle: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  actionButtons: {
    gap: 12,
    marginBottom: 32,
  },
  actionButton: {
    // 样式由Button组件处理
  },
  versionInfo: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  versionText: {
    fontSize: 14,
    color: '#8E8E93',
  },
});
