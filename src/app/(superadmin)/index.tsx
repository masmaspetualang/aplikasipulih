import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Users, UserCheck, Stethoscope, BookOpen, LogOut, Pill, Activity, X } from 'lucide-react-native';
import { Palette, Typography, Spacing, Radius, Shadows } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { ProfileRow } from '@/types/database';
import { useAuth } from '@/context/AuthContext';
import { useResponsive } from '@/hooks/useResponsive';
import { showAlert } from '@/utils/alert';
import { PageLoading } from '@/components/PageLoading';

interface StatsData {
  totalUsers: number;
  totalPatients: number;
  totalAdmins: number;
  totalArticles: number;
}

function RoleBadge({ role }: { role: string }) {
  const styles = getBadgeStyle(role);
  const label = getRoleLabel(role);
  return (
    <View style={[badgeStyles.container, { backgroundColor: styles.bg }]}>
      <Text style={[badgeStyles.text, { color: styles.text }]}>{label}</Text>
    </View>
  );
}

function getBadgeStyle(role: string) {
  switch (role) {
    case 'patient':
      return { bg: Palette.infoLight, text: Palette.info };
    case 'admin':
      return { bg: Palette.warningLight, text: Palette.warning };
    case 'superadmin':
      return { bg: Palette.successLight, text: Palette.success };
    default:
      return { bg: Palette.border, text: Palette.textMuted };
  }
}

function getRoleLabel(role: string) {
  switch (role) {
    case 'patient': return 'Pasien';
    case 'admin': return 'Admin';
    case 'superadmin': return 'Super Admin';
    default: return role;
  }
}

function getInitials(name: string) {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(role: string) {
  switch (role) {
    case 'patient': return Palette.info;
    case 'admin': return Palette.warning;
    case 'superadmin': return Palette.success;
    default: return Palette.textMuted;
  }
}

function formatDate(isoString: string) {
  return new Date(isoString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  iconBg: string;
  onPress?: () => void;
  desktop?: boolean;
}

function StatCard({ icon, label, value, iconBg, onPress, desktop }: StatCardProps) {
  return (
    <TouchableOpacity disabled={!onPress} onPress={onPress} activeOpacity={0.75} style={[statStyles.card, desktop && { minWidth: 0 }]}>
      <View style={[statStyles.iconContainer, { backgroundColor: iconBg }]}>
        {icon}
      </View>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function SuperAdminDashboard() {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { hydrated, desktop } = useResponsive();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [stats, setStats] = useState<StatsData>({ totalUsers: 0, totalPatients: 0, totalAdmins: 0, totalArticles: 0 });
  const [recentUsers, setRecentUsers] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [monthlyActivity, setMonthlyActivity] = useState<{ id: string; created_at: string }[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [
        { count: totalUsers },
        { count: totalPatients },
        { count: totalAdmins },
        { count: totalArticles },
        { data: recent },
        { data: medicines },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'patient'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'admin'),
        supabase.from('education_articles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('medications').select('id, created_at').order('created_at', { ascending: false }).limit(120),
      ]);

      setStats({
        totalUsers: totalUsers ?? 0,
        totalPatients: totalPatients ?? 0,
        totalAdmins: totalAdmins ?? 0,
        totalArticles: totalArticles ?? 0,
      });
      setRecentUsers((recent as ProfileRow[]) ?? []);
      setMonthlyActivity((medicines ?? []) as { id: string; created_at: string }[]);
    } catch {
      setError('Gagal memuat data. Silakan coba lagi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void fetchData(); }, [fetchData]));

  const monthlyChart = useMemo(() => {
    if (!hydrated) {
      return Array.from({ length: 12 }, (_, index) => ({ key: index, count: 0, label: '', pct: 8 }));
    }
    const now = new Date();
    const counts = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
      const count = monthlyActivity.filter((item) => {
        const d = new Date(item.created_at);
        return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth();
      }).length;
      return {
        key: index,
        count,
        label: date.toLocaleDateString('id-ID', { month: 'short' }),
      };
    });
    const max = Math.max(1, ...counts.map((c) => c.count));
    return counts.map((c) => ({ ...c, pct: Math.max(8, (c.count / max) * 100) }));
  }, [hydrated, monthlyActivity]);

  const onRefresh = useCallback(() => {
    setError(null);
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  if (loading) {
    return <PageLoading label="Memuat dasbor..." />;
  }

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Palette.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
        <Text style={styles.headerTitle}>Panel Super Admin</Text>
        <Text style={styles.headerSubtitle}>Ringkasan sistem Pulih</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Logout cepat" style={styles.logoutButton} onPress={() => setLogoutVisible(true)}>
          <LogOut size={17} color={Palette.danger} /><Text style={styles.logoutLabel}>Keluar</Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Stats Grid */}
      <View style={[styles.statsGrid, desktop && styles.statsGridDesktop]}>
        <StatCard
          icon={<Users size={22} color={Palette.info} />}
          label="Total Pengguna"
          value={stats.totalUsers}
          iconBg={Palette.infoLight}
          desktop={desktop}
        />
        <StatCard
          icon={<UserCheck size={22} color={Palette.success} />}
          label="Total Pasien"
          value={stats.totalPatients}
          iconBg={Palette.successLight}
          desktop={desktop}
          onPress={() => router.push('/(superadmin)/users')}
        />
        <StatCard
          icon={<Stethoscope size={22} color={Palette.warning} />}
          label="Tenaga Medis"
          value={stats.totalAdmins}
          iconBg={Palette.warningLight}
          desktop={desktop}
        />
        <StatCard
          icon={<BookOpen size={22} color={Palette.primary} />}
          label="Total Konten"
          value={stats.totalArticles}
          iconBg={Palette.primaryLight}
          desktop={desktop}
        />
      </View>

      <View style={[styles.dashboardColumns, desktop && styles.dashboardColumnsDesktop]}>
      <View style={[styles.section, desktop && styles.mainColumn]}>
        <View style={styles.chartHeader}><View><Text style={styles.sectionTitle}>Aktivitas obat</Text><Text style={styles.chartSubtitle}>Resep dibuat per bulan</Text></View><Activity size={19} color={Palette.primary} /></View>
        <View style={styles.chart}>
          {monthlyChart.map((bar) => (
            <View key={bar.key} style={styles.chartColumn}>
              <View style={styles.barTrack}>
                <View style={[styles.bar, { height: `${bar.pct}%` }]} />
              </View>
              <Text style={styles.chartLabel}>{bar.label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.chartLegend}><Pill size={14} color={Palette.primary} /><Text style={styles.chartSubtitle}>{monthlyActivity.length} resep terbaru dimuat untuk grafik</Text></View>
      </View>
      <View style={[styles.section, desktop && styles.sideColumn]}>
        <Text style={styles.sectionTitle}>Pendaftaran Terbaru</Text>
        {recentUsers.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada pengguna terdaftar.</Text>
        ) : (
          recentUsers.map((user) => (
            <TouchableOpacity key={user.id} activeOpacity={user.role === 'patient' ? 0.7 : 1} onPress={() => user.role === 'patient' && router.push({ pathname: '/(superadmin)/medications', params: { patientId: user.id } })} style={styles.userRow}>
              <View style={[styles.avatar, { backgroundColor: getAvatarColor(user.role) }]}>
                <Text style={styles.avatarText}>{getInitials(user.full_name)}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName} numberOfLines={1}>{user.full_name}</Text>
                <Text style={styles.userDate}>{formatDate(user.created_at)}</Text>
              </View>
              <RoleBadge role={user.role} />
            </TouchableOpacity>
          ))
        )}
      </View>
      </View>
      <Modal visible={logoutVisible} transparent animationType="fade" onRequestClose={() => setLogoutVisible(false)}>
        <View style={styles.confirmBackdrop}><View style={styles.confirmCard}><TouchableOpacity style={styles.confirmClose} onPress={() => setLogoutVisible(false)} accessibilityLabel="Tutup"><X size={20} color={Palette.textMuted} /></TouchableOpacity><Text style={styles.confirmTitle}>Keluar dari akun?</Text><Text style={styles.confirmBody}>Anda perlu masuk kembali untuk mengelola Pulih.</Text><View style={styles.confirmActions}><TouchableOpacity style={styles.confirmCancel} onPress={() => setLogoutVisible(false)}><Text style={styles.confirmCancelText}>Batal</Text></TouchableOpacity><TouchableOpacity style={styles.confirmLogout} onPress={async () => { try { await signOut(); setLogoutVisible(false); router.replace('/auth/login'); } catch (logoutError) { showAlert('Gagal keluar', logoutError instanceof Error ? logoutError.message : 'Silakan coba lagi.'); } }}><LogOut size={16} color="#fff" /><Text style={styles.confirmLogoutText}>Keluar</Text></TouchableOpacity></View></View></View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.background },
  content: { paddingBottom: Spacing.xxxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.background },
  loadingText: { ...Typography.bodyM, color: Palette.textSecondary, marginTop: Spacing.sm },
  header: { paddingHorizontal: Spacing.base, paddingTop: Spacing.lg, paddingBottom: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { ...Typography.headingL, color: Palette.textPrimary },
  headerSubtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: Spacing.xs },
  errorBanner: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    backgroundColor: Palette.dangerLight,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  errorText: { ...Typography.bodyS, color: Palette.danger },
  logoutButton: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, paddingHorizontal: 14, paddingVertical: 10, borderRadius: Radius.md },
  logoutLabel: { ...Typography.bodyS, color: Palette.danger, fontWeight: '700' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statsGridDesktop: { flexWrap: 'nowrap' },
  dashboardColumns: { gap: Spacing.md },
  dashboardColumnsDesktop: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: Spacing.base },
  mainColumn: { flex: 2, marginHorizontal: 0 },
  sideColumn: { flex: 1, marginHorizontal: 0 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartSubtitle: { ...Typography.caption, color: Palette.textMuted, marginTop: 3 },
  chart: { height: 190, flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: Spacing.lg },
  chartColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  barTrack: { flex: 1, width: '72%', backgroundColor: Palette.background, borderRadius: Radius.full, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', minHeight: 8, backgroundColor: Palette.primary, borderRadius: Radius.full },
  chartLabel: { ...Typography.caption, color: Palette.textMuted, fontSize: 9, marginTop: 5 },
  chartLegend: { flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: Spacing.md },
  confirmBackdrop: { flex: 1, backgroundColor: '#0008', alignItems: 'center', justifyContent: 'center', padding: Spacing.lg },
  confirmCard: { width: '100%', maxWidth: 420, padding: Spacing.lg, borderRadius: Radius.lg, backgroundColor: Palette.surface },
  confirmClose: { alignSelf: 'flex-end', padding: 4 },
  confirmTitle: { ...Typography.headingM, color: Palette.textPrimary, marginTop: Spacing.sm },
  confirmBody: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: Spacing.xs },
  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm, marginTop: Spacing.lg },
  confirmCancel: { paddingHorizontal: Spacing.md, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Palette.background },
  confirmCancelText: { ...Typography.bodyS, color: Palette.textPrimary, fontWeight: '600' },
  confirmLogout: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Palette.danger },
  confirmLogoutText: { ...Typography.bodyS, color: '#fff', fontWeight: '700' },
  section: {
    marginHorizontal: Spacing.base,
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadows.card,
  },
  sectionTitle: { ...Typography.headingS, marginBottom: Spacing.md },
  emptyText: { ...Typography.bodyS, color: Palette.textMuted, textAlign: 'center', paddingVertical: Spacing.md },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.borderLight,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: { ...Typography.headingS, color: Palette.surface, fontSize: 15 },
  userInfo: { flex: 1, marginRight: Spacing.sm },
  userName: { ...Typography.bodyM, fontWeight: '600', color: Palette.textPrimary },
  userDate: { ...Typography.caption, marginTop: 2 },
});

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    alignItems: 'flex-start',
    ...Shadows.card,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  value: { ...Typography.headingL, color: Palette.textPrimary, marginBottom: Spacing.xs },
  label: { ...Typography.bodyS, color: Palette.textSecondary },
});

const badgeStyles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  text: { ...Typography.badge },
});
