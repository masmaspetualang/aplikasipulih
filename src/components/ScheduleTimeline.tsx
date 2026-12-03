import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Check, Clock, AlertCircle, ChevronRight, CornerDownRight } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { TodayDose } from '@/types/medication';
import { useLanguage } from '@/context/LanguageContext';
import { MedicationStatusBadge } from './MedicationStatusBadge';

interface ScheduleTimelineProps {
  doses: TodayDose[];
  onTakeDose: (doseId: string) => void;
  onSelectDose: (doseId: string) => void;
}

export const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
  doses,
  onTakeDose,
  onSelectDose,
}) => {
  const { language, t } = useLanguage();

  // Sort doses chronologically
  const sortedDoses = [...doses].sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  return (
    <View style={styles.container}>
      {sortedDoses.map((dose, index) => {
        const isLast = index === sortedDoses.length - 1;
        const isTaken = dose.status === 'taken';
        const isPending = dose.status === 'pending';
        const isSnoozed = dose.status === 'snoozed';
        const isMissed = dose.status === 'missed';

        return (
          <View key={dose.id} style={styles.timelineRow}>
            {/* Left Column: Time & Timeline Axis */}
            <View style={styles.axisColumn}>
              <Text style={styles.timeLabel}>{dose.scheduledTime}</Text>

              <View
                style={[
                  styles.nodeCircle,
                  isTaken && styles.nodeTaken,
                  isSnoozed && styles.nodeSnoozed,
                  isMissed && styles.nodeMissed,
                  isPending && styles.nodePending,
                ]}>
                {isTaken && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                {isPending && <Clock size={11} color={Palette.primary} strokeWidth={2.4} />}
                {isSnoozed && <Clock size={11} color={Palette.warning} strokeWidth={2.4} />}
                {isMissed && <AlertCircle size={11} color={Palette.danger} strokeWidth={2.4} />}
              </View>

              {!isLast && <View style={styles.connectingLine} />}
            </View>

            {/* Right Column: Dose Card */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onSelectDose(dose.id)}
              accessibilityRole="button"
              accessibilityLabel={`${dose.medicationName}, ${dose.dosage}, status ${dose.status}`}
              style={[styles.itemCard, isTaken && styles.itemCardTaken]}>
              <View style={styles.itemHeader}>
                <View style={styles.nameGroup}>
                  <Text style={[styles.medName, isTaken && styles.medNameTaken]}>
                    {dose.medicationName}
                  </Text>
                  <Text style={styles.dosageText}>
                    {dose.dosage} • {dose.form}
                  </Text>
                </View>
                <MedicationStatusBadge status={dose.status} size="sm" />
              </View>

              <View style={styles.instructionRow}>
                <CornerDownRight size={13} color={Palette.textSecondary} style={{ marginRight: 4 }} />
                <Text style={styles.instructionText}>{dose.instructions}</Text>
              </View>

              {isTaken && dose.confirmedAt && (
                <Text style={styles.confirmedText}>
                  {language === 'id' ? 'Dikonfirmasi pukul' : 'Confirmed at'} {dose.confirmedAt}
                </Text>
              )}

              {isSnoozed && dose.snoozedUntil && (
                <Text style={styles.snoozedText}>
                  {language === 'id' ? 'Alarm ditunda hingga' : 'Alarm delayed to'} {dose.snoozedUntil}
                </Text>
              )}

              {/* Action row for pending doses */}
              {(isPending || isSnoozed) && (
                <View style={styles.quickActionRow}>
                  <TouchableOpacity
                    onPress={() => onTakeDose(dose.id)}
                    style={styles.markTakenBtn}>
                    <Check size={13} color="#FFFFFF" strokeWidth={2.5} style={{ marginRight: 4 }} />
                    <Text style={styles.markTakenText}>{t.common.markTaken}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => onSelectDose(dose.id)}
                    style={styles.detailsBtn}>
                    <Text style={styles.detailsBtnText}>{t.common.details}</Text>
                    <ChevronRight size={14} color={Palette.textSecondary} />
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.xs,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  axisColumn: {
    width: 62,
    alignItems: 'center',
    paddingTop: Spacing.xs,
  },
  timeLabel: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.textPrimary,
    marginBottom: 6,
  },
  nodeCircle: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 2,
    borderColor: Palette.border,
    zIndex: 2,
  },
  nodeTaken: {
    backgroundColor: Palette.success,
    borderColor: Palette.success,
  },
  nodePending: {
    backgroundColor: Palette.primaryLight,
    borderColor: Palette.primary,
  },
  nodeSnoozed: {
    backgroundColor: Palette.warningLight,
    borderColor: Palette.warning,
  },
  nodeMissed: {
    backgroundColor: Palette.dangerLight,
    borderColor: Palette.danger,
  },
  connectingLine: {
    width: 2,
    flex: 1,
    backgroundColor: Palette.border,
    marginVertical: 4,
  },
  itemCard: {
    flex: 1,
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
  },
  itemCardTaken: {
    backgroundColor: '#FAFCFA',
    borderColor: Palette.borderLight,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameGroup: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  medName: {
    ...Typography.headingS,
    color: Palette.textPrimary,
  },
  medNameTaken: {
    color: Palette.textSecondary,
  },
  dosageText: {
    ...Typography.caption,
    color: Palette.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  instructionText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  confirmedText: {
    ...Typography.caption,
    color: Palette.success,
    fontWeight: '600',
    marginTop: 6,
  },
  snoozedText: {
    ...Typography.caption,
    color: Palette.warning,
    fontWeight: '600',
    marginTop: 6,
  },
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Palette.borderLight,
  },
  markTakenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  markTakenText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  detailsBtnText: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginRight: 2,
  },
});
