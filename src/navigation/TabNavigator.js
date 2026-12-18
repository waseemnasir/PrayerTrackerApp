import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import HomeScreen from '../features/prayer/screens/HomeScreen';
import WeeklyStatsScreen from '../features/stats/screens/WeeklyStatsScreen';
import MonthlyStatsScreen from '../features/stats/screens/MonthlyStatsScreen';
import AnnualStatsScreen from '../features/stats/screens/AnnualStatsScreen';
import ExportScreen from '../features/export/screens/ExportScreen';
import SettingsScreen from '../features/notification/screens/SettingsScreen';

import { tabBarOptions } from './screenOptions';

const Tab = createBottomTabNavigator();

/**
 * Tab navigator configuration
 * Single Responsibility: Only handles tab-level navigation
 */

const TAB_ICONS = {
  Home: { focused: 'home', unfocused: 'home-outline' },
  Weekly: { focused: 'calendar', unfocused: 'calendar-outline' },
  Monthly: { focused: 'grid', unfocused: 'grid-outline' },
  Annual: { focused: 'bar-chart', unfocused: 'bar-chart-outline' },
  Export: { focused: 'download', unfocused: 'download-outline' },
  Settings: { focused: 'settings', unfocused: 'settings-outline' },
};

const getTabBarIcon = (routeName) => ({ focused, color, size }) => {
  const icons = TAB_ICONS[routeName];
  const iconName = focused ? icons.focused : icons.unfocused;
  return <Ionicons name={iconName} size={size} color={color} />;
};

const TabNavigator = () => {
  return (
    <Tab.Navigator screenOptions={tabBarOptions}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Today',
          tabBarIcon: getTabBarIcon('Home'),
        }}
      />
      <Tab.Screen
        name="Weekly"
        component={WeeklyStatsScreen}
        options={{
          tabBarLabel: 'Weekly',
          tabBarIcon: getTabBarIcon('Weekly'),
        }}
      />
      <Tab.Screen
        name="Monthly"
        component={MonthlyStatsScreen}
        options={{
          tabBarLabel: 'Monthly',
          tabBarIcon: getTabBarIcon('Monthly'),
        }}
      />
      <Tab.Screen
        name="Annual"
        component={AnnualStatsScreen}
        options={{
          tabBarLabel: 'Annual',
          tabBarIcon: getTabBarIcon('Annual'),
        }}
      />
      <Tab.Screen
        name="Export"
        component={ExportScreen}
        options={{
          tabBarLabel: 'Export',
          tabBarIcon: getTabBarIcon('Export'),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: getTabBarIcon('Settings'),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
