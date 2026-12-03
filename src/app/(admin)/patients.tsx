import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Search, ChevronLeft, ChevronRight, UserCircle2, Pencil } from 'lucide-react-native';
import { Palette, Typography, Spacing, Radius, Shadows } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import type { ProfileRow } from '@/types/database';
import { PatientMedicationManager } from '@/components/PatientMedicationManager';

export default function PatientsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { patientId, name } = useLocalSearchParams<{ patientId?: string; name?: string }>();
  const [patients, setPatients] = useState<ProfileRow[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPatients = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'patient')
      .order('full_name', { ascending: true });
    if (!error && data) setPatients(data as ProfileRow[]);
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { void loadPatients(); }, [loadPatients]));

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return normalizedQuery
      ? patients.filter((patient) => patient.full_name?.toLowerCase().includes(normalizedQuery))
      : patients;
  }, [patients, query]);

  const getInitials = (name: string) =>
    name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();

  const openPatient = useCallback((patient: ProfileRow) => {
    if (__DEV__) console.info('[AdminPatientRoute] open medication editor', { patientSelected: true, to: '/patients?patientId=[selected]', timestamp: new Date().toISOString() });
    router.setParams({ patientId: patient.id, name: patient.full_name });
  }, [router]);

  const renderSkeleton = () => (
    <>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.skeletonRow}>
          <View style={styles.skeletonAvatar} />
          <View style={{ flex: 1, gap: 6 }}>
            <View style={[styles.skeletonLine, { width: '60%' }]} />
            <View style={[styles.skeletonLine, { width: '40%' }]} />
          </View>
        </View>
      ))}
    </>
  );

  const renderItem = useCallback(
    ({ item }: { item: ProfileRow }) => (
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(item.full_name ?? 'P')}</Text>
        </View>
        <TouchableOpacity style={styles.rowText} activeOpacity={0.7} onPress={() => openPatient(item)}>
          <Text style={styles.patientName}>{item.full_name}</Text>
          <Text style={styles.patientEmail} numberOfLines={1}>
            {item.email}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.editPatientButton} accessibilityRole="button" accessibilityLabel={`Ubah obat ${item.full_name}`} onPress={() => openPatient(item)}><Pencil size={15} color={Palette.primary} /><Text style={styles.editPatientText}>Ubah obat</Text><ChevronRight size={16} color={Palette.primary} /></TouchableOpacity>
      </View>
    ),
    [openPatient]
  );

  const renderSeparator = () => <View style={styles.divider} />;

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <UserCircle2 size={48} color={Palette.textMuted} strokeWidth={1.2} />
      <Text style={styles.emptyText}>Belum ada data pasien</Text>
      <Text style={styles.emptySub}>Pasien yang terdaftar akan muncul di sini</Text>
    </View>
  );

  if (patientId) return <View style={[styles.container, { paddingTop: insets.top }]}>
    <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/(admin)/patients')} accessibilityRole="button"><ChevronLeft size={18} color={Palette.primary} /><Text style={styles.backText}>Kembali ke daftar pasien</Text></TouchableOpacity>
    <PatientMedicationManager patientId={patientId} patientName={name ?? 'Pasien'} />
  </View>;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Daftar Pasien</Text>
        <Text style={styles.subtitle}>{patients.length} pasien terdaftar</Text>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Search size={16} color={Palette.textMuted} strokeWidth={1.8} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama pasien..."
          placeholderTextColor={Palette.textMuted}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.listCard}>{renderSkeleton()}</View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={renderSeparator}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          style={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.background },
  header: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.base },
  title: { ...Typography.headingL },
  subtitle: { ...Typography.bodyS, marginTop: 2 },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.base,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.base,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyM,
    color: Palette.textPrimary,
    padding: 0,
  },

  list: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxl },
  listCard: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.base,
    overflow: 'hidden',
    ...Shadows.card,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    backgroundColor: Palette.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.headingS, color: Palette.primary, fontSize: 15 },
  rowText: { flex: 1 },
  editPatientButton: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: Spacing.sm, borderWidth: 1, borderColor: Palette.primaryLight, borderRadius: Radius.md, backgroundColor: Palette.primaryLight },
  editPatientText: { ...Typography.caption, color: Palette.primary, fontWeight: '700' },
  backButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.base }, backText: { ...Typography.bodyS, color: Palette.primary, fontWeight: '600' },
  patientName: { ...Typography.headingS, fontSize: 15 },
  patientEmail: { ...Typography.bodyS, marginTop: 2 },
  divider: { height: 1, backgroundColor: Palette.border },

  emptyWrap: { alignItems: 'center', paddingVertical: Spacing.xxxl },
  emptyText: { ...Typography.headingS, marginTop: Spacing.base, color: Palette.textSecondary },
  emptySub: { ...Typography.bodyS, marginTop: Spacing.xs, textAlign: 'center' },

  // Skeleton
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.md,
  },
  skeletonAvatar: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    backgroundColor: Palette.border,
  },
  skeletonLine: {
    height: 12,
    borderRadius: Radius.sm,
    backgroundColor: Palette.border,
  },
});
