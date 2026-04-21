/**
 * GymRank — Main App Entry Point
 * Sets up the NavigationContainer with dark theme and renders the tab navigator.
 */

import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/theme/colors';
import { AuthProvider } from './src/context/AuthContext';
import { PostProvider } from './src/context/PostContext';
import { WorkoutProvider } from './src/context/WorkoutContext';

// Custom dark navigation theme
const GymRankTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.bg,
    card: colors.bgCard,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.accent,
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PostProvider>
          <WorkoutProvider>
            <NavigationContainer theme={GymRankTheme}>
              <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
              <AppNavigator />
            </NavigationContainer>
          </WorkoutProvider>
        </PostProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
