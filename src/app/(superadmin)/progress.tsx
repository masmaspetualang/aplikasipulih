import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import type { MedicationLogRow, MedicationRow, ProfileRow } from '@/types/database';
import { PageLoading } from '@/components/PageLoading';

type PatientProgress = {
  patient: ProfileRow;
  logs: MedicationLogRow[];
  medicationCount: number;
};

function dateString(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function SuperAdminProgressScreen() {
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<PatientProgress[]>([]);
  const [medicineNames, setMedicineNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadProgress = useCallback(async () => {
    setLoadError(null);
    const since = new Date();
    since.setDate(since.getDate() - 30);
    const [patientsResult, medicationsResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'patient').order('full_name'),
      supabase.from('medications').select('id, patient_id, name'),
    ]);
    const error = patientsResult.error ?? medicationsResult.error;
    if (error) throw error;

    const logs: MedicationLogRow[] = [];
    for (let start = 0; ; start += 1000) {
      const { data, error: logsError } = await supabase
        .from('medication_logs')
        .select('*')
        .gte('scheduled_date', dateString(since))
        .order('scheduled_date', { ascending: false })
        .order('scheduled_time', { ascending: false })
        .range(start, start + 999);
      if (logsError) throw logsError;
      const page = (data as MedicationLogRow[] | null) ?? [];
      logs.push(...page);
      if (page.length < 1000) break;
    }

    const patients = (patientsResult.data as ProfileRow[] | null) ?? [];
    const medications = (medicationsResult.data as Pick<MedicationRow, 'id' | 'patient_id' | 'name'>[] | null) ?? [];
    const names: Record<string, string> = {};
    const medicationCountByPatient: Record<string, number> = {};
    medications.forEach((medication) => {
      names[medication.id] = medication.name;
      medicationCountByPatient[medication.patient_id] = (medicationCountByPatient[medication.patient_id] ?? 0) + 1;
    });
    const logsByPatient = new Map<string, MedicationLogRow[]>();
    logs.forEach((log) => logsByPatient.set(log.patient_id, [...(logsByPatient.get(log.patient_id) ?? []), log]));

    setMedicineNames(names);
    setRows(patients.map((patient) => ({
      patient,
      logs: logsByPatient.get(patient.id) ?? [],
      medicationCount: medicationCountByPatient[patient.id] ?? 0,
    })));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void loadProgress().catch((error: unknown) => {
        if (active) {
          const message = error instanceof Error ? error.message : String(error);
          console.error('[SuperAdminProgress] Load failed:', message);
          setLoadError(message);
        }
      }).finally(() => {
        if (active) setLoading(false);
      });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadProgress]);

  const totals = useMemo(() => rows.reduce((result, row) => {
    result.patients += 1;
    result.logs += row.logs.length;
    result.taken += row.logs.filter((log) => log.status === 'taken').length;
    result.missed += row.logs.filter((log) => log.status === 'missed').length;
    return result;
  }, { patients: 0, logs: 0, taken: 0, missed: 0 }), [rows]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await loadProgress();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[SuperAdminProgress] Refresh failed:', message);
      setLoadError(message);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Progres pasien</Text>
          <Text style={styles.subtitle}>Rekap jadwal obat 30 hari terakhir</Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} onPress={() => void refresh()} accessibilityLabel="Muat ulang progres">
          <RefreshCw size={18} color={Palette.primary} />
        </TouchableOpacity>
      </View>
      <View style={styles.summary}>
        <Metric label="Pasien" value={totals.patients} />
        <Metric label="Dosis tercatat" value={totals.logs} />
        <Metric label="Diminum" value={totals.taken} />
        <Metric label="Terlewat" value={totals.missed} />
      </View>
      {loading ? <PageLoading label="Memuat progres..." /> : loadError ? (
        <View style={styles.errorBox}>
          <Text style={styles.empty}>Progres gagal dimuat: {loadError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => void refresh()}><Text style={styles.retryText}>Coba lagi</Text></TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.patient.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={Palette.primary} />}
          ListEmptyComponent={<Text style={styles.empty}>Belum ada pasien terdaftar.</Text>}
          renderItem={({ item }) => {
            const taken = item.logs.filter((log) => log.status === 'taken').length;
            const missed = item.logs.filter((log) => log.status === 'missed').length;
            const recorded = taken + missed;
            const adherence = recorded ? Math.round((taken / recorded) * 100) : 0;
            const expanded = expandedId === item.patient.id;
            return (
              <View style={styles.card}>
                <TouchableOpacity style={styles.patientHeader} onPress={() => setExpandedId(expanded ? null : item.patient.id)}>
                  <View style={styles.patientInfo}>
                    <Text style={styles.patientName}>{item.patient.full_name}</Text>
                    <Text style={styles.patientEmail}>{item.patient.email}</Text>
                    <Text style={styles.patientMeta}>{item.medicationCount} resep · {taken} diminum · {missed} terlewat · kepatuhan {adherence}%</Text>
                  </View>
                  {expanded ? <ChevronUp size={20} color={Palette.textMuted} /> : <ChevronDown size={20} color={Palette.textMuted} />}
                </TouchableOpacity>
                {expanded && (
                  <View style={styles.logList}>
                    {item.logs.length === 0 ? <Text style={styles.emptyLog}>Belum ada catatan dosis dalam 30 hari terakhir.</Text> : item.logs.slice(0, 25).map((log) => (
                      <View key={log.id} style={styles.logRow}>
                        <View style={styles.logInfo}>
                          <Text style={styles.logName}>{medicineNames[log.medication_id] ?? 'Obat'}</Text>
                          <Text style={styles.logDate}>{log.scheduled_date} · {log.scheduled_time.slice(0, 5)}</Text>
                        </View>
                        <Text style={[styles.logStatus, log.status === 'taken' ? styles.taken : log.status === 'missed' ? styles.missed : styles.pending]}>{statusLabel(log.status)}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

function statusLabel(status: MedicationLogRow['status']) {
  if (status === 'taken') return 'Diminum';
  if (status === 'missed') return 'Terlewat';
  if (status === 'snoozed') return 'Ditunda';
  return 'Menunggu';
}

function Metric({ label, value }: { label: string; value: number }) {
  return <View style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingBottom: Spacing.md },
  headerText: { flex: 1 },
  title: { ...Typography.headingL, color: Palette.textPrimary },
  subtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 2 },
  refreshButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.surface, borderRadius: Radius.md },
  summary: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, paddingHorizontal: Spacing.base, paddingBottom: Spacing.md },
  metric: { flexGrow: 1, minWidth: '22%', backgroundColor: Palette.surface, borderRadius: Radius.md, padding: Spacing.sm, alignItems: 'center' },
  metricValue: { ...Typography.headingM, color: Palette.primary },
  metricLabel: { ...Typography.caption, color: Palette.textSecondary, textAlign: 'center' },
  loader: { marginTop: Spacing.xl },
  list: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xl, gap: Spacing.sm },
  card: { backgroundColor: Palette.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, overflow: 'hidden' },
  patientHeader: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  patientInfo: { flex: 1, paddingRight: Spacing.sm },
  patientName: { ...Typography.bodyM, color: Palette.textPrimary, fontWeight: '700' },
  patientEmail: { ...Typography.caption, color: Palette.textSecondary, marginTop: 2 },
  patientMeta: { ...Typography.caption, color: Palette.primary, marginTop: Spacing.xs },
  logList: { borderTopWidth: 1, borderColor: Palette.border, paddingHorizontal: Spacing.md },
  logRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderColor: Palette.borderLight },
  logInfo: { flex: 1 },
  logName: { ...Typography.bodyS, color: Palette.textPrimary },
  logDate: { ...Typography.caption, color: Palette.textMuted, marginTop: 2 },
  logStatus: { ...Typography.caption, fontWeight: '700' },
  taken: { color: Palette.success },
  missed: { color: Palette.danger },
  pending: { color: Palette.warning },
  empty: { ...Typography.bodyS, color: Palette.textSecondary, textAlign: 'center', marginTop: Spacing.xl },
  errorBox: { alignItems: 'center', paddingHorizontal: Spacing.base, paddingTop: Spacing.xl },
  retryButton: { marginTop: Spacing.md, backgroundColor: Palette.primary, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm },
  retryText: { ...Typography.button, color: '#FFFFFF' },
  emptyLog: { ...Typography.caption, color: Palette.textMuted, paddingVertical: Spacing.md, textAlign: 'center' },
});
