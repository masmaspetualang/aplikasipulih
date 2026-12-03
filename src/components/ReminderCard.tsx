import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Bell, Check, Clock, ShieldCheck, ChevronRight } from 'lucide-react-native';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { TodayDose } from '@/types/medication';
import { useLanguage } from '@/context/LanguageContext';
import { medicationFormLabel, medicationInstructionLabel } from '@/utils/medication';

interface ReminderCardProps {
  dose?: TodayDose;
  onTakeDose: (doseId: string) => void;
  onSnoozeDose: (doseId: string) => void;
  onPressCard?: (doseId: string) => void;
}

export const ReminderCard: React.FC<ReminderCardProps> = ({
  dose,
  onTakeDose,
  onSnoozeDose,
  onPressCard,
}) => {
  const { t } = useLanguage();

  if (!dose) {
    return (
      <View style={styles.completedCard}>
        <View style={styles.completedIconContainer}>
          <ShieldCheck size={28} color={Palette.success} strokeWidth={2.2} />
        </View>
        <View style={styles.completedTextContainer}>
          <Text style={styles.completedTitle}>{t.dashboard.allDosesCompleted}</Text>
          <Text style={styles.completedSubtitle}>{t.dashboard.allDosesCompletedSub}</Text>
        </View>
      </View>
    );
  }

  const isSnoozed = dose.status === 'snoozed';

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onPressCard && onPressCard(dose.id)}
        style={styles.header}>
        <View style={styles.reminderBadge}>
          <Bell size={13} color={Palette.primary} strokeWidth={2.4} />
          <Text style={styles.reminderBadgeText}>
            {isSnoozed
              ? `${t.dashboard.snoozedUntil} ${dose.snoozedUntil}`
              : t.dashboard.upcomingReminder}
          </Text>
        </View>
        <View style={styles.timeTag}>
          <Clock size={13} color={Palette.primary} style={{ marginRight: 4 }} />
          <Text style={styles.timeText}>{dose.scheduledTime}</Text>
          {onPressCard && <ChevronRight size={14} color={Palette.textSecondary} style={{ marginLeft: 4 }} />}
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onPressCard && onPressCard(dose.id)}
        style={styles.body}>
        <Text style={styles.medName}>{dose.medicationName}</Text>
        <Text style={styles.medDetails}>
          {dose.dosage} · {medicationFormLabel(dose.form)}{dose.concentration ? ` · ${dose.concentration}` : ''} · <Text style={styles.instructionHighlight}>{medicationInstructionLabel(dose.instructions)}</Text>
        </Text>
        {dose.notes ? <Text style={styles.notesText}>{dose.notes}</Text> : null}
      </TouchableOpacity>

      <View style={styles.actionRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSnoozeDose(dose.id)}
          style={styles.snoozeButton}>
          <Clock size={16} color={Palette.textSecondary} style={{ marginRight: 6 }} />
          <Text style={styles.snoozeButtonText}>{t.dashboard.snooze15m}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onTakeDose(dose.id)}
          style={styles.takeButton}>
          <Check size={16} color="#FFFFFF" strokeWidth={2.5} style={{ marginRight: 6 }} />
          <Text style={styles.takeButtonText}>{t.dashboard.confirmTaken}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Palette.accent,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  reminderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    gap: 4,
  },
  reminderBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    ...Typography.headingM,
    color: Palette.primary,
  },
  body: {
    marginVertical: Spacing.xs,
  },
  medName: {
    ...Typography.headingM,
    color: Palette.textPrimary,
  },
  medDetails: {
    ...Typography.bodyM,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  instructionHighlight: {
    color: Palette.secondary,
    fontWeight: '600',
  },
  notesText: {
    ...Typography.caption,
    color: Palette.textMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Palette.borderLight,
  },
  snoozeButton: {
    flex: 1,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  snoozeButtonText: {
    ...Typography.button,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  takeButton: {
    flex: 1.4,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Palette.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  takeButtonText: {
    ...Typography.button,
    fontSize: 13,
    color: '#FFFFFF',
  },
  completedCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#C3E7D6',
    padding: Spacing.base,
    marginBottom: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadows.card,
  },
  completedIconContainer: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: Palette.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  completedTextContainer: {
    flex: 1,
  },
  completedTitle: {
    ...Typography.headingS,
    color: Palette.success,
  },
  completedSubtitle: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    marginTop: 2,
  },
});
