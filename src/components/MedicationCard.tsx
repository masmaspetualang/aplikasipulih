import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Pill, ChevronRight, Clock, AlertCircle } from 'lucide-react-native';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { Medication } from '@/types/medication';
import { useLanguage } from '@/context/LanguageContext';
import { medicationFormLabel, medicationFrequencyLabel } from '@/utils/medication';

interface MedicationCardProps {
  medication: Medication;
  onPress: () => void;
}

export const MedicationCard: React.FC<MedicationCardProps> = ({ medication, onPress }) => {
  const { t } = useLanguage();
  const stockUnit = medication.form === 'Liquid' ? 'ml' : t.medication.dosesLeft;
  const isLowStock = medication.remainingDoses <= (medication.form === 'Liquid' ? Math.max(5, Number(medication.dosage.match(/[\d.,]+/)?.[0]?.replace(',', '.') ?? 0) * 2) : 5);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Medication ${medication.name}, dosage ${medication.dosage}`}
      style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconBox}>
          <Pill size={20} color={Palette.primary} strokeWidth={2.2} />
        </View>

        <View style={styles.mainInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.name} numberOfLines={1}>
              {medication.name}
            </Text>
            <ChevronRight size={18} color={Palette.textSecondary} />
          </View>
          <Text style={styles.dosage}>
            {medication.dosage} · {medicationFormLabel(medication.form)}{medication.concentration ? ` · ${medication.concentration}` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.metaRow}>
        <View style={styles.scheduleInfo}>
          <Clock size={13} color={Palette.textSecondary} style={{ marginRight: 4 }} />
          <Text style={styles.frequencyText}>
            {medicationFrequencyLabel(medication.frequency)} ({medication.scheduleTimes.join(', ')})
          </Text>
        </View>

        <View style={styles.instructionPill}>
          <Text style={styles.instructionText}>{medication.instructions}</Text>
        </View>
      </View>

      {/* Stock status indicator */}
      <View style={styles.stockRow}>
        <Text style={styles.stockLabel}>{t.medication.stockBalance}</Text>
        <Text style={[styles.stockValue, isLowStock && styles.lowStockText]}>
          {medication.remainingDoses} / {medication.totalDoses} {stockUnit}
        </Text>
        {isLowStock && (
          <View style={styles.lowStockWarning}>
            <AlertCircle size={12} color={Palette.danger} style={{ marginRight: 3 }} />
            <Text style={styles.lowStockLabel}>{t.medication.refillSoon}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Palette.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  mainInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    ...Typography.headingS,
    color: Palette.textPrimary,
    flex: 1,
    marginRight: Spacing.xs,
  },
  dosage: {
    ...Typography.bodyS,
    color: Palette.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.borderLight,
    marginVertical: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  scheduleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  frequencyText: {
    ...Typography.caption,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  instructionPill: {
    backgroundColor: Palette.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  instructionText: {
    fontSize: 11,
    fontWeight: '500',
    color: Palette.textPrimary,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  stockLabel: {
    ...Typography.caption,
    color: Palette.textMuted,
    marginRight: 4,
  },
  stockValue: {
    ...Typography.caption,
    color: Palette.textSecondary,
    fontWeight: '600',
  },
  lowStockText: {
    color: Palette.danger,
  },
  lowStockWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    backgroundColor: Palette.dangerLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  lowStockLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Palette.danger,
  },
});
