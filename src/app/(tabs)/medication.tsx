import React, { useCallback, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Pill, CalendarDays, RefreshCw } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useMedication } from '@/context/MedicationContext';
import { useLanguage } from '@/context/LanguageContext';
import { MedicationCard } from '@/components/MedicationCard';
import { SearchBar } from '@/components/SearchBar';
import { EmptyState } from '@/components/EmptyState';
import { ScheduleTimeline } from '@/components/ScheduleTimeline';

type ViewTab = 'inventory' | 'schedule';
type StockFilter = 'all' | 'active' | 'low-stock';

export default function MedicationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { medications, todayDoses, confirmDoseTaken, refreshPatientData } = useMedication();
  const { t } = useLanguage();

  useFocusEffect(useCallback(() => { refreshPatientData(); }, [refreshPatientData]));

  const [activeTab, setActiveTab] = useState<ViewTab>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');

  const filteredMedications = medications.filter((med) => {
    const matchesSearch =
      med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.dosage.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (stockFilter === 'low-stock') {
      return med.remainingDoses <= 5;
    }
    return true;
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* App Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.screenTitle}>{t.medication.title}</Text>
          <Text style={styles.screenSubtitle}>{t.medication.subtitle}</Text>
        </View>
        <TouchableOpacity onPress={refreshPatientData} style={styles.refreshButton} accessibilityLabel="Refresh medication data">
          <RefreshCw size={18} color={Palette.primary} />
        </TouchableOpacity>

      </View>

      {/* Segmented Mode Switcher */}
      <View style={styles.tabSwitcher}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setActiveTab('inventory')}
          style={[styles.tabButton, activeTab === 'inventory' && styles.tabButtonActive]}>
          <Pill
            size={16}
            color={activeTab === 'inventory' ? Palette.primary : Palette.textSecondary}
            style={{ marginRight: 6 }}
          />
          <Text
            style={[styles.tabButtonText, activeTab === 'inventory' && styles.tabButtonTextActive]}>
            {t.medication.prescriptionsTab} ({medications.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setActiveTab('schedule')}
          style={[styles.tabButton, activeTab === 'schedule' && styles.tabButtonActive]}>
          <CalendarDays
            size={16}
            color={activeTab === 'schedule' ? Palette.primary : Palette.textSecondary}
            style={{ marginRight: 6 }}
          />
          <Text
            style={[styles.tabButtonText, activeTab === 'schedule' && styles.tabButtonTextActive]}>
            {t.medication.scheduleTab} ({todayDoses.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'inventory' ? (
        <View style={{ flex: 1 }}>
          {/* Search Bar & Filter Strip */}
          <View style={styles.filterSection}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t.medication.searchPlaceholder}
            />

            <View style={styles.chipFilterRow}>
              <TouchableOpacity
                onPress={() => setStockFilter('all')}
                style={[styles.filterChip, stockFilter === 'all' && styles.filterChipActive]}>
                <Text
                  style={[
                    styles.filterChipText,
                    stockFilter === 'all' && styles.filterChipTextActive,
                  ]}>
                  {t.medication.allMedications}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setStockFilter('low-stock')}
                style={[
                  styles.filterChip,
                  stockFilter === 'low-stock' && styles.filterChipActive,
                ]}>
                <Text
                  style={[
                    styles.filterChipText,
                    stockFilter === 'low-stock' && styles.filterChipTextActive,
                  ]}>
                  {t.medication.needsRefill}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Medications List */}
          <FlatList
            data={filteredMedications}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <MedicationCard
                medication={item}
                onPress={() => router.push(`/medication/${item.id}` as any)}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                icon={Pill}
                title={t.medication.noMedicationsFound}
                description={
                  searchQuery
                    ? `${t.medication.noMedicationsFound}: "${searchQuery}".`
                    : t.medication.emptyCabinet
                }
              />
            }
          />
        </View>
      ) : (
        /* Schedule Timeline View */
        <FlatList
          data={[1]}
          keyExtractor={() => 'schedule-view'}
          contentContainerStyle={styles.scheduleScrollContent}
          renderItem={() => (
            <View>
              <View style={styles.scheduleNotice}>
                <CalendarDays size={16} color={Palette.primary} style={{ marginRight: 8 }} />
                <Text style={styles.scheduleNoticeText}>
                  {t.medication.scheduleNotice}
                </Text>
              </View>

              <ScheduleTimeline
                doses={todayDoses}
                onTakeDose={(doseId) => confirmDoseTaken(doseId)}
                onSelectDose={(doseId) => router.push(`/medication/reminder/${doseId}` as any)}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  headerTitleGroup: {
    flex: 1,
  },
  refreshButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.background,
    borderRadius: Radius.md,
  },
  screenTitle: {
    ...Typography.headingL,
    fontSize: 22,
    color: Palette.textPrimary,
  },
  screenSubtitle: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: Palette.surface,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: Palette.primary,
  },
  tabButtonText: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  tabButtonTextActive: {
    color: Palette.primary,
  },
  filterSection: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  chipFilterRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  filterChipActive: {
    backgroundColor: Palette.primaryLight,
    borderColor: Palette.accent,
  },
  filterChipText: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  filterChipTextActive: {
    color: Palette.primary,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl * 2,
  },
  scheduleScrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl * 2,
  },
  scheduleNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    borderWidth: 1,
    borderColor: Palette.accent,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  scheduleNoticeText: {
    ...Typography.caption,
    color: Palette.textPrimary,
    flex: 1,
    lineHeight: 18,
  },
});
