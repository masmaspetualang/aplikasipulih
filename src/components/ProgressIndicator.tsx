import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

interface ProgressIndicatorProps {
  taken: number;
  total: number;
  percentage: number;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  taken,
  total,
  percentage,
}) => {
  const { t } = useLanguage();

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.labelGroup}>
          <Text style={styles.title}>{t.dashboard.adherenceTitle}</Text>
          <Text style={styles.subtitle}>
            {taken} / {total} {t.dashboard.adherenceSub}
          </Text>
        </View>

        <View style={styles.percentageBadge}>
          <CheckCircle2 size={16} color={Palette.primary} style={{ marginRight: 4 }} />
          <Text style={styles.percentageText}>{percentage}%</Text>
        </View>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(100, Math.max(0, percentage))}%` }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  labelGroup: {
    flex: 1,
  },
  title: {
    ...Typography.headingS,
    color: Palette.textPrimary,
  },
  subtitle: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    marginTop: 2,
  },
  percentageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  percentageText: {
    ...Typography.headingS,
    fontSize: 14,
    color: Palette.primary,
  },
  track: {
    height: 8,
    backgroundColor: Palette.borderLight,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: Palette.primary,
    borderRadius: Radius.full,
  },
});
