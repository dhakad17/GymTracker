import React from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, borderRadius } from '../theme/colors';
import { useWorkout } from '../context/WorkoutContext';

// Screens
import FeedScreen from '../screens/FeedScreen';
import WorkoutSessionScreen from '../screens/WorkoutSessionScreen';
import WorkoutSummaryScreen from '../screens/WorkoutSummaryScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FriendsScreen from '../screens/FriendsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const formatTime = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

// Tab icon mapping
const tabIcons = {
  Feed: { focused: 'home', unfocused: 'home-outline' },
  AddWorkout: { focused: 'add-circle', unfocused: 'add-circle-outline' },
  Leaderboard: { focused: 'podium', unfocused: 'podium-outline' },
  Profile: { focused: 'person', unfocused: 'person-outline' },
};

const TabNavigator = () => {
  const { isActive, seconds } = useWorkout();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = tabIcons[route.name];
          const iconName = focused ? iconSet.focused : iconSet.unfocused;
          return <Ionicons name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Feed"
        component={FeedScreen}
        options={{ tabBarLabel: 'Feed' }}
      />
      <Tab.Screen
        name="AddWorkout"
        component={WorkoutSessionScreen}
        options={{ 
          tabBarLabel: isActive ? formatTime(seconds) : 'Workout',
          tabBarLabelStyle: [styles.tabLabel, isActive && { color: colors.primary, fontWeight: '800' }]
        }}
      />
      <Tab.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{ tabBarLabel: 'Rank' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="Friends" component={FriendsScreen} />
      <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.bgCard,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    height: 64,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
});

export default AppNavigator;
