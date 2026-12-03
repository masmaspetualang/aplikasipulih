import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { LogOut, type LucideIcon } from 'lucide-react-native';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

const LOGO = require('../../assets/Logo/Logo.png');

export interface SidebarItem { label: string; route: string; icon: LucideIcon; active: boolean }

export function AdminSidebar({ items }: { items: SidebarItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut, role } = useAuth();
  const { t } = useLanguage();
  const logout = async () => {
    try {
      await signOut();
      router.replace('/auth/login');
    } catch {
      // Keep the active session intact if Supabase cannot sign out.
    }
  };

  return <View style={styles.sidebar}>
    <View style={styles.brand}><View style={styles.logoBadge}><Image source={LOGO} style={styles.logo} resizeMode="contain" /></View><Text style={styles.brandName}>Pulih Apps</Text></View>
    <View style={styles.menu}>{items.map((item) => {
      const Icon = item.icon;
      return <TouchableOpacity key={item.route} onPress={() => {
        if (__DEV__) console.info('[SidebarRoute] navigate', { role, from: pathname, to: item.route, label: item.label, timestamp: new Date().toISOString() });
        router.navigate(item.route as never);
      }} accessibilityRole="button" accessibilityState={{ selected: item.active }} style={StyleSheet.flatten([styles.menuItem, item.active && styles.menuItemActive])}>
          <Icon size={19} color={item.active ? '#063B3A' : '#D1E3DF'} /><Text style={[styles.menuText, item.active && styles.menuTextActive]}>{item.label}</Text>
        </TouchableOpacity>;
    })}</View>
    <View style={styles.footer}><Text style={styles.footerText}>{t.admin.sidebarFooter}</Text><TouchableOpacity onPress={() => void logout()} style={styles.logout} accessibilityRole="button"><LogOut size={17} color="#E7F6F2" /><Text style={styles.logoutText}>{t.admin.logout}</Text></TouchableOpacity></View>
  </View>;
}

const styles = StyleSheet.create({
  sidebar: { width: 248, backgroundColor: '#08776D', paddingHorizontal: 18, paddingTop: 24, paddingBottom: 20, overflow: 'hidden' },
  brand: { height: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, marginBottom: 24 },
  logoBadge: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: '#EAF5D0', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 32, height: 32 }, brandName: { ...Typography.headingM, color: '#FFFFFF' },
  menu: { gap: 6 }, menuItem: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, borderRadius: Radius.md },
  menuItemActive: { backgroundColor: '#D8EF86' }, menuText: { ...Typography.bodyM, color: '#E1F0EC' }, menuTextActive: { color: '#063B3A', fontWeight: '700' },
  footer: { marginTop: 'auto', paddingHorizontal: 8, gap: Spacing.md }, footerText: { ...Typography.caption, color: '#B6D8D1' },
  logout: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 14, borderRadius: Radius.full, backgroundColor: '#168A7E', borderWidth: 1, borderColor: '#50A99F' }, logoutText: { ...Typography.bodyS, color: '#F4FAF8', fontWeight: '700' },
});
