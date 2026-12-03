import React, { useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { History, Calendar, CheckCircle2, Clock, AlertCircle } from 'lucide-react-native';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useMedication } from '@/context/MedicationContext';
import { useLanguage } from '@/context/LanguageContext';
import { HistoryDateFilter } from '@/types/history';
import { DoseStatus } from '@/types/medication';
import { MedicationStatusBadge } from '@/components/MedicationStatusBadge';
import { EmptyState } from '@/components/EmptyState';

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { history } = useMedication();
  const { t } = useLanguage();

  const [dateFilter, setDateFilter] = useState<HistoryDateFilter>('all');
  const [statusFilter, setStatusFilter] = useState<DoseStatus | 'all'>('all');

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

  const sevenDaysAgoDate = new Date();
  sevenDaysAgoDate.setDate(sevenDaysAgoDate.getDate() - 7);
  const sevenDaysAgoStr = sevenDaysAgoDate.toISOString().split('T')[0];

  const filteredHistory = history.filter((item) => {
    // Status filter
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }

    // Date filter
    if (dateFilter === 'today') {
      return item.date === todayStr;
    }
    if (dateFilter === 'yesterday') {
      return item.date === yesterdayStr;
    }
    if (dateFilter === '7days') {
      return item.date >= sevenDaysAgoStr;
    }
    return true;
  });

  const totalDoses = history.length;
  const takenCount = history.filter((h) => h.status === 'taken').length;
  const missedCount = history.filter((h) => h.status === 'missed').length;
  const adherenceRate = totalDoses > 0 ? Math.round((takenCount / totalDoses) * 100) : 100;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t.history.title}</Text>
        <Text style={styles.subtitle}>{t.history.subtitle}</Text>
      </View>

      {/* Adherence Summary Bar */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryMetric}>
          <Text style={styles.metricValue}>{adherenceRate}%</Text>
          <Text style={styles.metricLabel}>{t.history.adherenceRate}</Text>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryMetric}>
          <Text style={[styles.metricValue, { color: Palette.success }]}>{takenCount}</Text>
          <Text style={styles.metricLabel}>{t.history.dosesTaken}</Text>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryMetric}>
          <Text style={[styles.metricValue, { color: Palette.danger }]}>{missedCount}</Text>
          <Text style={styles.metricLabel}>{t.history.dosesMissed}</Text>
        </View>
      </View>

      {/* Date Filter Tabs */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity
            onPress={() => setDateFilter('all')}
            style={[styles.dateFilterBtn, dateFilter === 'all' && styles.dateFilterBtnActive]}>
            <Text style={[styles.dateFilterText, dateFilter === 'all' && styles.dateFilterTextActive]}>
              {t.history.allTime}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setDateFilter('today')}
            style={[styles.dateFilterBtn, dateFilter === 'today' && styles.dateFilterBtnActive]}>
            <Text style={[styles.dateFilterText, dateFilter === 'today' && styles.dateFilterTextActive]}>
              {t.history.today}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setDateFilter('yesterday')}
            style={[styles.dateFilterBtn, dateFilter === 'yesterday' && styles.dateFilterBtnActive]}>
            <Text style={[styles.dateFilterText, dateFilter === 'yesterday' && styles.dateFilterTextActive]}>
              {t.history.yesterday}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setDateFilter('7days')}
            style={[styles.dateFilterBtn, dateFilter === '7days' && styles.dateFilterBtnActive]}>
            <Text style={[styles.dateFilterText, dateFilter === '7days' && styles.dateFilterTextActive]}>
              {t.history.last7Days}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Status Filter Chips */}
        <View style={styles.statusChipsRow}>
          <TouchableOpacity
            onPress={() => setStatusFilter('all')}
            style={[styles.statusChip, statusFilter === 'all' && styles.statusChipActive]}>
            <Text style={[styles.statusChipText, statusFilter === 'all' && styles.statusChipTextActive]}>
              {t.common.all} ({history.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setStatusFilter('taken')}
            style={[styles.statusChip, statusFilter === 'taken' && styles.statusChipActive]}>
            <Text style={[styles.statusChipText, statusFilter === 'taken' && styles.statusChipTextActive]}>
              {t.common.taken} ({takenCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setStatusFilter('missed')}
            style={[styles.statusChip, statusFilter === 'missed' && styles.statusChipActive]}>
            <Text style={[styles.statusChipText, statusFilter === 'missed' && styles.statusChipTextActive]}>
              {t.common.missed} ({missedCount})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* History Log List */}
      <FlatList
        data={filteredHistory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isTaken = item.status === 'taken';
          const isMissed = item.status === 'missed';

          return (
            <View style={styles.historyCard}>
              <View style={styles.cardHeader}>
                <View style={styles.medTitleGroup}>
                  <Text style={styles.medName}>{item.medicationName}</Text>
                  <Text style={styles.dosageText}>
                    {item.dosage} • {item.form}
                  </Text>
                </View>
                <MedicationStatusBadge status={item.status} size="sm" />
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.cardMetaRow}>
                <View style={styles.metaItem}>
                  <Calendar size={13} color={Palette.textSecondary} style={{ marginRight: 4 }} />
                  <Text style={styles.metaText}>{item.date}</Text>
                </View>

                <View style={styles.metaItem}>
                  <Clock size={13} color={Palette.textSecondary} style={{ marginRight: 4 }} />
                  <Text style={styles.metaText}>{t.history.scheduled} {item.scheduledTime}</Text>
                </View>
              </View>

              {isTaken && item.confirmationTime && (
                <View style={styles.confirmationRow}>
                  <CheckCircle2 size={13} color={Palette.success} style={{ marginRight: 4 }} />
                  <Text style={styles.confirmedText}>
                    {t.history.confirmedTakenAt} {item.confirmationTime}
                  </Text>
                </View>
              )}

              {isMissed && (
                <View style={styles.missedRow}>
                  <AlertCircle size={13} color={Palette.danger} style={{ marginRight: 4 }} />
                  <Text style={styles.missedText}>{t.history.missedNotice}</Text>
                </View>
              )}

              {item.notes ? (
                <Text style={styles.notesText}>{t.history.note} {item.notes}</Text>
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={History}
            title={t.history.noRecordsTitle}
            description={t.history.noRecordsDesc}
            actionLabel={t.history.resetFilters}
            onAction={() => {
              setDateFilter('all');
              setStatusFilter('all');
            }}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  title: {
    ...Typography.headingL,
    fontSize: 22,
    color: Palette.textPrimary,
  },
  subtitle: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Palette.surface,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  summaryMetric: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    ...Typography.headingM,
    color: Palette.primary,
  },
  metricLabel: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 26,
    backgroundColor: Palette.border,
  },
  filterSection: {
    backgroundColor: Palette.surface,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  filterScroll: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.xs,
    paddingBottom: Spacing.xs,
  },
  dateFilterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  dateFilterBtnActive: {
    backgroundColor: Palette.primary,
    borderColor: Palette.primary,
  },
  dateFilterText: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  dateFilterTextActive: {
    color: '#FFFFFF',
  },
  statusChipsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.xs,
    gap: Spacing.xs,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surface,
  },
  statusChipActive: {
    backgroundColor: Palette.primaryLight,
    borderColor: Palette.accent,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  statusChipTextActive: {
    color: Palette.primary,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl * 2,
  },
  historyCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  medTitleGroup: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  medName: {
    ...Typography.headingS,
    color: Palette.textPrimary,
  },
  dosageText: {
    ...Typography.caption,
    color: Palette.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  cardDivider: {
    height: 1,
    backgroundColor: Palette.borderLight,
    marginVertical: Spacing.sm,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  confirmationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    backgroundColor: Palette.successLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    alignSelf: 'flex-start',
  },
  confirmedText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.success,
  },
  missedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    backgroundColor: Palette.dangerLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    alignSelf: 'flex-start',
  },
  missedText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.danger,
  },
  notesText: {
    ...Typography.caption,
    color: Palette.textMuted,
    marginTop: 6,
    fontStyle: 'italic',
  },
});
