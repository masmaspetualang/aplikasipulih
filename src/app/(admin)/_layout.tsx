import React from 'react';
import { Tabs, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { LayoutDashboard, Users, BookOpen, UserCircle, Pill } from 'lucide-react-native';
import { Palette, Typography } from '@/constants/theme';
import { AdminSidebar, SidebarItem } from '@/components/AdminSidebar';
import { useLanguage } from '@/context/LanguageContext';
import { useResponsive } from '@/hooks/useResponsive';

export default function AdminLayout() {
  const { desktop } = useResponsive();
  const pathname = usePathname();
  const { t } = useLanguage();

  const menu: SidebarItem[] = [
    {
      label: t.admin.dashboard,
      route: '/(admin)',
      icon: LayoutDashboard,
      active: pathname === '/' || pathname.endsWith('/(admin)'),
    },
    {
      label: t.admin.manageMedication,
      route: '/(admin)/patients',
      icon: Pill,
      active: pathname.endsWith('/patients'),
    },
    {
      label: t.admin.manageEducation,
      route: '/(admin)/education',
      icon: BookOpen,
      active: pathname.endsWith('/education'),
    },
    {
      label: t.admin.profile,
      route: '/(admin)/profile',
      icon: UserCircle,
      active: pathname.endsWith('/profile'),
    },
  ];

  return (
    <View style={{ flex: 1, flexDirection: desktop ? 'row' : 'column', backgroundColor: Palette.background }}>
      {desktop && <AdminSidebar items={menu} />}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: [styles.tabBar, desktop && { display: 'none' }],
          tabBarActiveTintColor: Palette.primary,
          tabBarInactiveTintColor: Palette.textMuted,
          tabBarLabelStyle: styles.tabLabel,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dasbor',
            tabBarIcon: ({ color, size }) => (
              <LayoutDashboard color={color} size={size} strokeWidth={1.8} />
            ),
          }}
        />
        <Tabs.Screen
          name="patients"
          options={{
            title: 'Pasien',
            tabBarIcon: ({ color, size }) => (
              <Users color={color} size={size} strokeWidth={1.8} />
            ),
          }}
        />
        <Tabs.Screen
          name="education"
          options={{
            title: 'Edukasi',
            tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} strokeWidth={1.8} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size }) => <UserCircle color={color} size={size} strokeWidth={1.8} />,
          }}
        />
        {/* Hidden screens — not shown as tabs */}
        <Tabs.Screen name="create-article" options={{ href: null }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Palette.surface,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    height: 60,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabLabel: {
    ...Typography.caption,
    fontSize: 11,
  },
});
