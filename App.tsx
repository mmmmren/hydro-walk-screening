import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, Platform, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Services
import { AuthService } from '@services/AuthService';
import { PermissionService } from '@services/PermissionService';
import { VoiceService } from '@services/VoiceService';

// Screens
import { LoginScreen } from '@screens/auth/LoginScreen';
import { RegisterScreen } from '@screens/auth/RegisterScreen';
import { HomeScreen } from '@screens/main/HomeScreen';
import { ProfileScreen } from '@screens/profile/ProfileScreen';
import { SixMWTScreen } from '@screens/tests/SixMWTScreen';
import { TUGScreen } from '@screens/tests/TUGScreen';
import { MMSEScreen } from '@screens/tests/MMSEScreen';
import { RiskReportScreen } from '@screens/report/RiskReportScreen';
import { TestHistoryScreen } from '@screens/history/TestHistoryScreen';

// Types
import { RootStackParamList } from '@types/index';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

// 启动屏组件
const SplashScreen: React.FC = () => {
  return null; // 简化实现，实际应用中可以添加启动动画
};

// 主标签导航
const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'TestHistory':
              iconName = 'history';
              break;
            case 'Profile':
              iconName = 'person';
              break;
            default:
              iconName = 'help';
              break;
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E5EA',
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          height: Platform.OS === 'ios' ? 88 : 68,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: '首页',
        }}
      />
      <Tab.Screen
        name="TestHistory"
        component={TestHistoryScreen}
        options={{
          tabBarLabel: '历史',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: '我的',
        }}
      />
    </Tab.Navigator>
  );
};

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // 初始化服务
      const authService = AuthService.getInstance();
      const permissionService = PermissionService.getInstance();
      const voiceService = VoiceService.getInstance();

      // 初始化认证服务
      await authService.initialize();
      setIsAuthenticated(authService.isAuthenticated());

      // 初始化语音服务
      await voiceService.initialize();

      // 检查权限
      await checkPermissions();

    } catch (error) {
      console.error('App initialization error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkPermissions = async () => {
    try {
      const permissionService = PermissionService.getInstance();
      const permissions = await permissionService.checkAllPermissions();

      // 检查关键权限
      if (!permissions.location) {
        Alert.alert(
          '权限提醒',
          '应用需要定位权限来进行6分钟步行测试，请在设置中授权。',
          [
            { text: '稍后设置', style: 'cancel' },
            {
              text: '去设置',
              onPress: () => permissionService.openAppSettings(),
            },
          ]
        );
      }
    } catch (error) {
      console.error('Permission check error:', error);
    }
  };

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={Platform.OS === 'ios' ? 'dark-content' : 'light-content'}
        backgroundColor="#007AFF"
      />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={isAuthenticated ? 'Main' : 'Auth'}
          screenOptions={{
            headerShown: false,
            gestureEnabled: true,
            cardStyleInterpolator: ({ current, layouts }) => {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.width, 0],
                      }),
                    },
                  ],
                },
              };
            },
          }}
        >
          {/* 认证流程 */}
          <Stack.Screen name="Auth" component={LoginScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />

          {/* 主应用 */}
          <Stack.Screen name="Main" component={MainTabNavigator} />
          
          {/* 独立页面 */}
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{
              headerShown: true,
              headerTitle: '个人资料',
              headerStyle: {
                backgroundColor: '#007AFF',
              },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />

          {/* 测试页面 */}
          <Stack.Screen
            name="SixMWTTest"
            component={SixMWTScreen}
            options={{
              headerShown: true,
              headerTitle: '6分钟步行测试',
              headerStyle: {
                backgroundColor: '#4CAF50',
              },
              headerTintColor: '#FFFFFF',
            }}
          />

          <Stack.Screen
            name="TUGTest"
            component={TUGScreen}
            options={{
              headerShown: true,
              headerTitle: 'TUG测试',
              headerStyle: {
                backgroundColor: '#FF9800',
              },
              headerTintColor: '#FFFFFF',
            }}
          />

          <Stack.Screen
            name="MMSETest"
            component={MMSEScreen}
            options={{
              headerShown: true,
              headerTitle: 'MMSE测试',
              headerStyle: {
                backgroundColor: '#9C27B0',
              },
              headerTintColor: '#FFFFFF',
            }}
          />

          <Stack.Screen
            name="TestHistory"
            component={TestHistoryScreen}
            options={{
              headerShown: true,
              headerTitle: '测试历史',
              headerStyle: {
                backgroundColor: '#007AFF',
              },
              headerTintColor: '#FFFFFF',
            }}
          />

          <Stack.Screen
            name="RiskReport"
            component={RiskReportScreen}
            options={{
              headerShown: true,
              headerTitle: '风险报告',
              headerStyle: {
                backgroundColor: '#007AFF',
              },
              headerTintColor: '#FFFFFF',
            }}
          />

          <Stack.Screen
            name="FamilyManagement"
            component={HomeScreen} // 临时使用
            options={{
              headerShown: true,
              headerTitle: '家庭账号',
              headerStyle: {
                backgroundColor: '#007AFF',
              },
              headerTintColor: '#FFFFFF',
            }}
          />

          <Stack.Screen
            name="Settings"
            component={HomeScreen} // 临时使用
            options={{
              headerShown: true,
              headerTitle: '设置',
              headerStyle: {
                backgroundColor: '#007AFF',
              },
              headerTintColor: '#FFFFFF',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
