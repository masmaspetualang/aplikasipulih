import React from 'react';
import { Tabs } from 'expo-router';
import { Home, Pill, BookOpen, History, UserRound, ClipboardList } from 'lucide-react-native';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

export default function TabLayout() {
  const { t } = useLanguage();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Palette.primary,
        tabBarInactiveTintColor: Palette.textSecondary,
        tabBarStyle: {
          backgroundColor: Palette.surface,
          borderTopWidth: 1,
          borderTopColor: Palette.border,
          height: 64,
          paddingBottom: Spacing.sm,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          ...Typography.caption,
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.home,
          tabBarLabel: t.tabs.home,
          tabBarIcon: ({ color }) => <Home size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="medication"
        options={{
          title: t.tabs.medication,
          tabBarLabel: t.tabs.medication,
          tabBarIcon: ({ color }) => <Pill size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="education"
        options={{
          title: t.tabs.education,
          tabBarLabel: t.tabs.education,
          tabBarIcon: ({ color }) => <BookOpen size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="quizzes"
        options={{
          title: t.tabs.quizzes,
          tabBarLabel: t.tabs.quizzes,
          tabBarIcon: ({ color }) => <ClipboardList size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t.tabs.history,
          tabBarLabel: t.tabs.history,
          tabBarIcon: ({ color }) => <History size={22} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t.tabs.profile,
          tabBarLabel: t.tabs.profile,
          tabBarIcon: ({ color }) => <UserRound size={22} color={color} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}
