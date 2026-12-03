import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { CalendarDays } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useMedication } from '@/context/MedicationContext';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/lib/supabase';
import type { EducationArticleRow } from '@/types/database';
import type { DiseaseEducation } from '@/types/education';
import { rowToDisease } from '@/utils/education';
import { useHydrated } from '@/hooks/useResponsive';
import { showAlert } from '@/utils/alert';
import { ReminderCard } from '@/components/ReminderCard';
import { ProgressIndicator } from '@/components/ProgressIndicator';
import { ScheduleTimeline } from '@/components/ScheduleTimeline';
import { SectionHeader } from '@/components/SectionHeader';
import { EducationCard } from '@/components/EducationCard';

export default function HomeDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const hydrated = useHydrated();
  const { profile } = useAuth();
  const { language, t } = useLanguage();
  const {
    todayDoses,
    medications,
    confirmDoseTaken,
    refreshPatientData,
    snoozeDose,
    getNextDose,
    getTodayProgress,
  } = useMedication();
  const [featuredDisease, setFeaturedDisease] = useState<DiseaseEducation | null>(null);

  useFocusEffect(useCallback(() => {
    refreshPatientData();
    let active = true;
    void supabase.from('education_articles').select('*').eq('is_published', true).order('updated_at', { ascending: false }).limit(1)
      .then(({ data, error }) => {
        if (!active || error || !data?.[0]) return;
        setFeaturedDisease(rowToDisease(data[0] as EducationArticleRow));
      });
    return () => { active = false; };
  }, [refreshPatientData]));

  const nextDose = getNextDose();
  const progress = getTodayProgress();

  const currentDateFormatted = hydrated
    ? new Date().toLocaleDateString(
        language === 'id' ? 'id-ID' : 'en-US',
        {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }
      )
    : '';

  const getGreeting = () => {
    if (!hydrated) return t.dashboard.greetingMorning;
    const hour = new Date().getHours();
    if (language === 'id') {
      if (hour < 11) return t.dashboard.greetingMorning;
      if (hour < 15) return t.dashboard.greetingAfternoon;
      if (hour < 18) return 'Selamat sore';
      return t.dashboard.greetingEvening;
    }
    if (hour < 12) return t.dashboard.greetingMorning;
    if (hour < 17) return t.dashboard.greetingAfternoon;
    return t.dashboard.greetingEvening;
  };

  const handleTakeDose = (doseId: string) => {
    confirmDoseTaken(doseId);
  };

  const handleSnoozeDose = (doseId: string) => {
    snoozeDose(doseId, 15);
    showAlert(
      t.dashboard.upcomingReminder,
      `${t.medication.reminderPostponed} 15 ${t.medication.mins}.`
    );
  };

  const handleOpenReminder = (doseId: string) => {
    router.push(`/medication/reminder/${doseId}` as any);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Greeting Header */}
      <View style={styles.topHeader}>
        <View style={styles.greetingContainer}>
          <View style={styles.dateRow}>
            <CalendarDays size={13} color={Palette.textSecondary} style={{ marginRight: 4 }} />
            <Text style={styles.dateText}>{currentDateFormatted}</Text>
          </View>
          <Text style={styles.greetingTitle}>
            {getGreeting()}, {profile?.full_name ? profile.full_name.split(' ')[0] : t.dashboard.patient}
          </Text>
        </View>

      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Next Scheduled Reminder Highlight */}
        <ReminderCard
          dose={nextDose}
          onTakeDose={handleTakeDose}
          onSnoozeDose={handleSnoozeDose}
          onPressCard={handleOpenReminder}
        />

        {/* Medication Progress Bar */}
        <ProgressIndicator
          taken={progress.taken}
          total={progress.total}
          percentage={progress.percentage}
        />

        {/* Medication Summary Quick Strip */}
        <View style={styles.summaryStrip}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{medications.length}</Text>
            <Text style={styles.summaryLabel}>{t.dashboard.activePrescriptions}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{todayDoses.length}</Text>
            <Text style={styles.summaryLabel}>{t.dashboard.scheduledDoses}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: Palette.secondary }]}>
              {todayDoses.filter((d) => d.status === 'pending' || d.status === 'snoozed').length}
            </Text>
            <Text style={styles.summaryLabel}>{t.dashboard.remainingDoses}</Text>
          </View>
        </View>

        {/* Today's Medication Schedule (Prioritized) */}
        <SectionHeader
          title={t.dashboard.todaySchedule}
          subtitle={t.dashboard.todayScheduleSub}
          actionText={t.dashboard.viewMedications}
          onAction={() => router.push('/(tabs)/medication')}
        />

        <ScheduleTimeline
          doses={todayDoses}
          onTakeDose={handleTakeDose}
          onSelectDose={handleOpenReminder}
        />

        {/* Featured Health Education Section */}
        <SectionHeader
          title={t.dashboard.clinicalKnowledge}
          subtitle={t.dashboard.clinicalKnowledgeSub}
          actionText={t.dashboard.exploreLibrary}
          onAction={() => router.push('/(tabs)/education')}
          style={{ marginTop: Spacing.lg }}
        />

        {featuredDisease ? <EducationCard
          disease={featuredDisease}
          featured
          onPress={() => router.push(`/education/${featuredDisease.id}` as any)}
        /> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  greetingContainer: {
    flex: 1,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  dateText: {
    ...Typography.caption,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  greetingTitle: {
    ...Typography.headingL,
    fontSize: 20,
    color: Palette.textPrimary,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl * 2,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.base,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    ...Typography.headingM,
    color: Palette.primary,
  },
  summaryLabel: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
    fontSize: 11,
    textAlign: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: Palette.border,
  },
});
