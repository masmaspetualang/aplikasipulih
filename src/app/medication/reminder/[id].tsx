import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertCircle,
  Pill,
  ChevronRight,
  ShieldCheck,
  CornerDownRight,
} from 'lucide-react-native';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useMedication } from '@/context/MedicationContext';
import { useLanguage } from '@/context/LanguageContext';
import { AppHeader } from '@/components/AppHeader';
import { MedicationStatusBadge } from '@/components/MedicationStatusBadge';
import { showAlert } from '@/utils/alert';

export default function MedicationReminderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const {
    getDoseById,
    getMedicationById,
    confirmDoseTaken,
    snoozeDose,
    skipDose,
  } = useMedication();

  const dose = getDoseById(id);
  const medication = dose ? getMedicationById(dose.medicationId) : undefined;

  if (!dose) {
    return (
      <View style={styles.container}>
        <AppHeader title={t.medication.reminderDetailTitle} showBack />
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>{t.medication.noPendingDoses}</Text>
        </View>
      </View>
    );
  }

  const isTaken = dose.status === 'taken';

  const handleConfirmTaken = () => {
    confirmDoseTaken(dose.id);
    showAlert(t.medication.doseRecorded, t.medication.doseConfirmedSuccess, [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  const handleSnooze = (minutes: number) => {
    snoozeDose(dose.id, minutes);
    showAlert(
      t.dashboard.upcomingReminder,
      `${t.medication.reminderPostponed} ${minutes} ${t.medication.mins}.`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  const handleSkip = () => {
    showAlert(
      t.medication.skipDoseConfirmTitle,
      t.medication.skipDoseConfirmMsg,
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: t.common.skip,
          style: 'destructive',
          onPress: () => {
            skipDose(dose.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title={t.medication.reminderDetailTitle} subtitle={dose.scheduledTime} showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Alert Card */}
        <View style={styles.alertCard}>
          <View style={styles.badgeRow}>
            <View style={styles.bellIconContainer}>
              <Bell size={24} color={Palette.primary} strokeWidth={2.2} />
            </View>
            <MedicationStatusBadge status={dose.status} size="md" />
          </View>

          <Text style={styles.scheduledTimeBig}>{dose.scheduledTime}</Text>
          <Text style={styles.scheduledTimeSub}>{t.medication.scheduledAdminTime}</Text>

          <View style={styles.divider} />

          <Text style={styles.medName}>{dose.medicationName}</Text>
          <Text style={styles.dosageText}>
            {dose.dosage} • {dose.form} • {dose.category}
          </Text>

          {/* Instructions Box */}
          <View style={styles.instructionsBox}>
            <CornerDownRight size={16} color={Palette.secondary} style={{ marginRight: 6 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.instructionsTitle}>{t.medication.administrationGuidance}</Text>
              <Text style={styles.instructionsValue}>{dose.instructions}</Text>
            </View>
          </View>

          {dose.notes ? (
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>{t.medication.doctorNote}</Text>
              <Text style={styles.notesValue}>{dose.notes}</Text>
            </View>
          ) : null}

          {isTaken && dose.confirmedAt && (
            <View style={styles.confirmedBanner}>
              <CheckCircle2 size={16} color={Palette.success} style={{ marginRight: 6 }} />
              <Text style={styles.confirmedBannerText}>
                {t.history.confirmedTakenAt} {dose.confirmedAt}
              </Text>
            </View>
          )}

          {dose.status === 'snoozed' && dose.snoozedUntil && (
            <View style={styles.snoozeBanner}>
              <Clock size={16} color={Palette.warning} style={{ marginRight: 6 }} />
              <Text style={styles.snoozeBannerText}>
                {t.dashboard.snoozedUntil} {dose.snoozedUntil}.
              </Text>
            </View>
          )}
        </View>

        {/* Action Controls */}
        {!isTaken ? (
          <View style={styles.actionSection}>
            {/* Primary Confirm Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleConfirmTaken}
              style={styles.confirmBtn}>
              <CheckCircle2 size={20} color="#FFFFFF" strokeWidth={2.4} style={{ marginRight: 8 }} />
              <Text style={styles.confirmBtnText}>{t.medication.confirmTaken}</Text>
            </TouchableOpacity>

            {/* Snooze Presets */}
            <View style={styles.snoozeCard}>
              <Text style={styles.snoozeSectionTitle}>{t.medication.needMoreTime}</Text>
              <View style={styles.snoozeBtnRow}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleSnooze(15)}
                  style={styles.snoozeOptionBtn}>
                  <Clock size={14} color={Palette.textPrimary} style={{ marginRight: 4 }} />
                  <Text style={styles.snoozeOptionText}>15 {t.medication.mins}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleSnooze(30)}
                  style={styles.snoozeOptionBtn}>
                  <Clock size={14} color={Palette.textPrimary} style={{ marginRight: 4 }} />
                  <Text style={styles.snoozeOptionText}>30 {t.medication.mins}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => handleSnooze(60)}
                  style={styles.snoozeOptionBtn}>
                  <Clock size={14} color={Palette.textPrimary} style={{ marginRight: 4 }} />
                  <Text style={styles.snoozeOptionText}>{t.medication.oneHour}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Skip Button */}
            <TouchableOpacity activeOpacity={0.7} onPress={handleSkip} style={styles.skipBtn}>
              <AlertCircle size={16} color={Palette.danger} style={{ marginRight: 6 }} />
              <Text style={styles.skipBtnText}>{t.medication.skipDoseBtn}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.completedNoticeCard}>
            <ShieldCheck size={28} color={Palette.success} style={{ marginBottom: 6 }} />
            <Text style={styles.completedNoticeTitle}>{t.medication.doseLoggedSuccess}</Text>
            <Text style={styles.completedNoticeDesc}>{t.medication.doseLoggedDesc}</Text>
          </View>
        )}

        {/* Prescription Reference Card */}
        {medication && (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => router.push(`/medication/${medication.id}` as any)}
            style={styles.prescriptionLinkCard}>
            <View style={styles.prescriptionLinkIcon}>
              <Pill size={18} color={Palette.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.prescriptionLinkTitle}>{t.medication.viewFullPrescription}</Text>
              <Text style={styles.prescriptionLinkSub}>
                {t.medication.dosesLeft}: {medication.remainingDoses}
              </Text>
            </View>
            <ChevronRight size={18} color={Palette.textSecondary} />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl * 2,
    gap: Spacing.md,
  },
  alertCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Palette.accent,
    padding: Spacing.base,
    ...Shadows.card,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  bellIconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Palette.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduledTimeBig: {
    ...Typography.headingXL,
    fontSize: 34,
    color: Palette.primary,
    marginTop: Spacing.xs,
  },
  scheduledTimeSub: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginBottom: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.borderLight,
    marginVertical: Spacing.sm,
  },
  medName: {
    ...Typography.headingL,
    color: Palette.textPrimary,
  },
  dosageText: {
    ...Typography.bodyM,
    color: Palette.secondary,
    fontWeight: '600',
    marginTop: 2,
  },
  instructionsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginTop: Spacing.md,
  },
  instructionsTitle: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.secondary,
    marginBottom: 2,
  },
  instructionsValue: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  notesContainer: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Palette.background,
    borderRadius: Radius.sm,
  },
  notesLabel: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.textSecondary,
    marginBottom: 2,
  },
  notesValue: {
    ...Typography.caption,
    color: Palette.textPrimary,
    fontStyle: 'italic',
  },
  confirmedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.successLight,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: Spacing.md,
  },
  confirmedBannerText: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.success,
  },
  snoozeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.warningLight,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: Spacing.md,
  },
  snoozeBannerText: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.warning,
  },
  actionSection: {
    gap: Spacing.md,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary,
    height: 52,
    borderRadius: Radius.md,
  },
  confirmBtnText: {
    ...Typography.button,
    color: '#FFFFFF',
    fontSize: 15,
  },
  snoozeCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.md,
  },
  snoozeSectionTitle: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.textPrimary,
    marginBottom: Spacing.sm,
  },
  snoozeBtnRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  snoozeOptionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  snoozeOptionText: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.danger,
    height: 44,
    borderRadius: Radius.md,
  },
  skipBtnText: {
    ...Typography.button,
    color: Palette.danger,
    fontSize: 13,
  },
  completedNoticeCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#C3E7D6',
    padding: Spacing.lg,
    alignItems: 'center',
  },
  completedNoticeTitle: {
    ...Typography.headingS,
    color: Palette.success,
  },
  completedNoticeDesc: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  prescriptionLinkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
  },
  prescriptionLinkIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Palette.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  prescriptionLinkTitle: {
    ...Typography.headingS,
    fontSize: 14,
    color: Palette.textPrimary,
  },
  prescriptionLinkSub: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  notFound: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  notFoundText: {
    ...Typography.bodyM,
    color: Palette.textSecondary,
  },
});
