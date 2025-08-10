import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from './src/screens/main/HomeScreen';
import { TestScreen } from './src/screens/tests/TestScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'Walk-Mini 6′' }}
        />
        <Stack.Screen 
          name="Test" 
          component={TestScreen}
          options={{ title: '测试中心' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
