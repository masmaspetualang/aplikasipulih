import React from 'react';
import { Tabs, useLocalSearchParams, usePathname } from 'expo-router';
import { Platform, View } from 'react-native';
import { LayoutDashboard, Users, UserCircle, Pill, ChartNoAxesCombined, BookOpen } from 'lucide-react-native';
import { Palette, Typography } from '@/constants/theme';
import { AdminSidebar, SidebarItem } from '@/components/AdminSidebar';
import { useLanguage } from '@/context/LanguageContext';
import { useResponsive } from '@/hooks/useResponsive';

export default function SuperAdminLayout() {
  const { desktop } = useResponsive();
  const pathname = usePathname();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { t } = useLanguage();

  const menu: SidebarItem[] = [
    {
      label: t.admin.dashboard,
      route: '/(superadmin)',
      icon: LayoutDashboard,
      active: pathname === '/' || pathname.endsWith('/(superadmin)'),
    },
    {
      label: t.admin.users,
      route: '/(superadmin)/users',
      icon: Users,
      active: pathname.endsWith('/users'),
    },
    {
      label: t.admin.manageMedication,
      route: '/(superadmin)/medications',
      icon: Pill,
      active: pathname.endsWith('/medications') || (pathname.endsWith('/manage') && mode !== 'education'),
    },
    {
      label: t.admin.manageEducation,
      route: '/(superadmin)/manage-education',
      icon: BookOpen,
      active: pathname.endsWith('/manage-education') || (pathname.endsWith('/manage') && mode === 'education'),
    },
    {
      label: t.admin.progress,
      route: '/(superadmin)/progress',
      icon: ChartNoAxesCombined,
      active: pathname.endsWith('/progress'),
    },
    {
      label: t.admin.profile,
      route: '/(superadmin)/profile',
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
          tabBarActiveTintColor: Palette.primary,
          tabBarInactiveTintColor: Palette.textMuted,
          tabBarStyle: {
            backgroundColor: Palette.surface,
            borderTopColor: Palette.border,
            borderTopWidth: 1,
            height: Platform.OS === 'ios' ? 84 : 64,
            paddingBottom: Platform.OS === 'ios' ? 24 : 8,
            paddingTop: 8,
            ...(desktop ? { display: 'none' as const } : {}),
          },
          tabBarLabelStyle: {
            ...Typography.caption,
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dasbor',
            tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="users"
          options={{
            title: 'Pengguna',
            tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="medications"
          options={{
            title: 'Obat',
            tabBarIcon: ({ color, size }) => <Pill size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="manage-education"
          options={{
            title: 'Edukasi',
            tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="progress"
          options={{
            title: 'Progres',
            tabBarIcon: ({ color, size }) => <ChartNoAxesCombined size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size }) => <UserCircle size={size} color={color} />,
          }}
        />
        <Tabs.Screen name="manage" options={{ href: null }} />
      </Tabs>
    </View>
  );
}
