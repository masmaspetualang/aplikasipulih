import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Users, Pill, BookOpen, FilePlus, PenLine, Clock, Stethoscope, Activity } from 'lucide-react-native';
import { Palette, Typography, Spacing, Radius, Shadows } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useResponsive } from '@/hooks/useResponsive';

interface Stats {
  patients: number;
  medications: number;
  articles: number;
}

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const { hydrated, desktop } = useResponsive();
  const { profile } = useAuth();
  const [stats, setStats] = useState<Stats>({ patients: 0, medications: 0, articles: 0 });
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState<{ id: string; name: string; created_at: string }[]>([]);

  const loadStats = useCallback(async () => {
    try {
      const [patientsRes, medsRes, articlesRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'patient'),
        supabase.from('medications').select('id', { count: 'exact', head: true }),
        supabase.from('education_articles').select('id', { count: 'exact', head: true }),
      ]);
      setStats({
        patients: patientsRes.count ?? 0,
        medications: medsRes.count ?? 0,
        articles: articlesRes.count ?? 0,
      });
      const { data: recentMeds } = await supabase.from('medications').select('id, name, created_at').order('created_at', { ascending: false }).limit(120);
      setActivity((recentMeds ?? []) as { id: string; name: string; created_at: string }[]);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadStats(); }, [loadStats]));

  const monthlyChart = useMemo(() => {
    if (!hydrated) {
      return Array.from({ length: 12 }, (_, index) => ({ key: index, count: 0, label: '', pct: 7 }));
    }
    const now = new Date();
    const counts = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
      const count = activity.filter((item) => {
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
    return counts.map((c) => ({ ...c, pct: Math.max(7, (c.count / max) * 100) }));
  }, [activity, hydrated]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.base }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Selamat datang,</Text>
          <Text style={styles.name}>{profile?.full_name ?? 'Administrator'}</Text>
        </View>
        <View style={styles.roleChip}>
          <Stethoscope size={12} color={Palette.primary} strokeWidth={2} />
          <Text style={styles.roleText}>Tenaga Medis</Text>
        </View>
      </View>

      {/* Stats Cards */}
      <Text style={styles.sectionHeader}>RINGKASAN</Text>
      {loading ? (
        <ActivityIndicator color={Palette.primary} style={{ marginVertical: Spacing.xl }} />
      ) : (
      <View style={[styles.statsRow, desktop && styles.statsRowDesktop]}>
          <StatCard
            icon={<Users size={20} color={Palette.primary} strokeWidth={1.8} />}
            count={stats.patients}
            label="Total Pasien"
          />
          <StatCard
            icon={<Pill size={20} color={Palette.secondary} strokeWidth={1.8} />}
            count={stats.medications}
            label="Resep Aktif"
            tint={Palette.secondary}
          />
          <StatCard
            icon={<BookOpen size={20} color={Palette.info} strokeWidth={1.8} />}
            count={stats.articles}
            label="Konten Edukasi"
            tint={Palette.info}
          />
        </View>
      )}

      <View style={styles.chartCard}>
        <View style={styles.chartHeader}><View><Text style={styles.chartTitle}>Aktivitas resep</Text><Text style={styles.chartSub}>Perbandingan jumlah resep 12 bulan terakhir</Text></View><Activity size={20} color={Palette.primary} /></View>
        <View style={styles.chart}>
          {monthlyChart.map((bar) => (
            <View key={bar.key} style={styles.chartCol}>
              <View style={styles.chartTrack}>
                <View style={[styles.chartBar, { height: `${bar.pct}%` }]} />
              </View>
              <Text style={styles.chartMonth}>{bar.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionHeader}>AKSI CEPAT</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push('/(admin)/patients')}
          activeOpacity={0.75}
        >
          <View style={[styles.actionIcon, { backgroundColor: Palette.primaryLight }]}>
            <FilePlus size={20} color={Palette.primary} strokeWidth={1.8} />
          </View>
          <Text style={styles.actionLabel}>Tambah Resep</Text>
          <Text style={styles.actionSub}>Pilih pasien terlebih dahulu</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push('/(admin)/education')}
          activeOpacity={0.75}
        >
          <View style={[styles.actionIcon, { backgroundColor: Palette.infoLight }]}>
            <PenLine size={20} color={Palette.info} strokeWidth={1.8} />
          </View>
          <Text style={styles.actionLabel}>Tambah Artikel</Text>
          <Text style={styles.actionSub}>Buat konten edukasi baru</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Activity */}
      <Text style={styles.sectionHeader}>AKTIVITAS TERBARU</Text>
      <View style={styles.card}>
        {activity.slice(0, 5).map((item, index) => (
          <View key={item.id}>
            <View style={styles.activityRow}>
              <View style={styles.activityIconWrap}>
                <Pill size={16} color={Palette.secondary} strokeWidth={1.8} />
              </View>
              <View style={styles.activityText}>
                <Text style={styles.activityLabel}>Resep ditambahkan</Text>
                <Text style={styles.activitySub}>{item.name}</Text>
              </View>
              <View style={styles.activityTime}>
                <Clock size={11} color={Palette.textMuted} strokeWidth={1.8} />
                <Text style={styles.activityTimeText}>{new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</Text>
              </View>
            </View>
            {index < Math.min(activity.length, 5) - 1 && <View style={styles.divider} />}
          </View>
        ))}
        {!activity.length && <Text style={styles.activitySub}>Belum ada resep terbaru.</Text>}
      </View>

      <View style={{ height: Spacing.xxl }} />
    </ScrollView>
  );
}

function StatCard({
  icon,
  count,
  label,
  tint = Palette.primary,
}: {
  icon: React.ReactNode;
  count: number;
  label: string;
  tint?: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIconWrap, { backgroundColor: tint + '15' }]}>{icon}</View>
      <Text style={[styles.statCount, { color: tint }]}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.background },
  content: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxl },
  chartCard: { backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, padding: Spacing.base, marginTop: Spacing.base, ...Shadows.card },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartTitle: { ...Typography.headingS, color: Palette.textPrimary }, chartSub: { ...Typography.caption, color: Palette.textMuted, marginTop: 3 },
  chart: { height: 160, flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: Spacing.md },
  chartCol: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' }, chartTrack: { flex: 1, width: '70%', backgroundColor: Palette.background, borderRadius: Radius.full, justifyContent: 'flex-end', overflow: 'hidden' }, chartBar: { minHeight: 7, backgroundColor: Palette.primary, width: '100%', borderRadius: Radius.full }, chartMonth: { ...Typography.caption, fontSize: 9, color: Palette.textMuted, marginTop: 4 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  greeting: { ...Typography.bodyS, color: Palette.textMuted },
  name: { ...Typography.headingM, marginTop: 2 },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  roleText: { ...Typography.badge, color: Palette.primary, fontSize: 11 },

  sectionHeader: {
    ...Typography.caption,
    color: Palette.textMuted,
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: Spacing.sm,
    marginTop: Spacing.base,
  },

  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  statsRowDesktop: { gap: Spacing.md },
  statCard: {
    flex: 1,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.card,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  statCount: { fontSize: 22, fontWeight: '700', lineHeight: 28 },
  statLabel: { ...Typography.caption, textAlign: 'center', marginTop: 2 },

  actionsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  actionBtn: {
    flex: 1,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    ...Shadows.card,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  actionLabel: { ...Typography.headingS, fontSize: 14 },
  actionSub: { ...Typography.bodyS, marginTop: 2, lineHeight: 16 },

  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    overflow: 'hidden',
    ...Shadows.card,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  activityIconWrap: {
    width: 32,
    height: 32,
    backgroundColor: Palette.background,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityText: { flex: 1 },
  activityLabel: { ...Typography.bodyM, fontWeight: '500' },
  activitySub: { ...Typography.bodyS, marginTop: 1 },
  activityTime: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  activityTimeText: { ...Typography.caption, color: Palette.textMuted, fontSize: 11 },
  divider: { height: 1, backgroundColor: Palette.border, marginHorizontal: Spacing.base },
});
