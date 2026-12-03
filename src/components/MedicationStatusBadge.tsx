import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Check, Clock, AlertCircle } from 'lucide-react-native';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { DoseStatus } from '@/types/medication';
import { useLanguage } from '@/context/LanguageContext';

interface MedicationStatusBadgeProps {
  status: DoseStatus;
  size?: 'sm' | 'md';
  showIcon?: boolean;
}

export const MedicationStatusBadge: React.FC<MedicationStatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const { t } = useLanguage();

  const getBadgeConfig = () => {
    switch (status) {
      case 'taken':
        return {
          label: t.common.taken,
          backgroundColor: Palette.successLight,
          textColor: Palette.success,
          borderColor: '#C3E7D6',
          icon: <Check size={size === 'sm' ? 12 : 14} color={Palette.success} strokeWidth={2.5} />,
        };
      case 'snoozed':
        return {
          label: t.common.snoozed,
          backgroundColor: Palette.warningLight,
          textColor: Palette.warning,
          borderColor: '#F9DFB8',
          icon: <Clock size={size === 'sm' ? 12 : 14} color={Palette.warning} strokeWidth={2.5} />,
        };
      case 'missed':
        return {
          label: t.common.missed,
          backgroundColor: Palette.dangerLight,
          textColor: Palette.danger,
          borderColor: '#F9C8C7',
          icon: <AlertCircle size={size === 'sm' ? 12 : 14} color={Palette.danger} strokeWidth={2.5} />,
        };
      case 'pending':
      default:
        return {
          label: t.common.pending,
          backgroundColor: Palette.primaryLight,
          textColor: Palette.primary,
          borderColor: Palette.accent,
          icon: <Clock size={size === 'sm' ? 12 : 14} color={Palette.primary} strokeWidth={2.5} />,
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.borderColor,
        },
      ]}>
      {showIcon && <View style={styles.iconContainer}>{config.icon}</View>}
      <Text
        style={[
          styles.text,
          size === 'sm' ? styles.textSm : styles.textMd,
          { color: config.textColor },
        ]}>
        {config.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  iconContainer: {
    marginRight: 4,
  },
  text: {
    fontWeight: '600',
  },
  textSm: {
    fontSize: 11,
    lineHeight: 14,
  },
  textMd: {
    fontSize: 12,
    lineHeight: 16,
  },
});
