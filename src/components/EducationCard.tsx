import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Clock, ChevronRight, ShieldCheck } from 'lucide-react-native';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { DiseaseEducation } from '@/types/education';
import { useLanguage } from '@/context/LanguageContext';

interface EducationCardProps {
  disease: DiseaseEducation;
  onPress: () => void;
  featured?: boolean;
}

export const EducationCard: React.FC<EducationCardProps> = ({
  disease,
  onPress,
  featured = false,
}) => {
  const { t } = useLanguage();

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Health guide: ${disease.name}`}
      style={[styles.card, featured && styles.featuredCard]}>
      <View style={styles.topRow}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{disease.category}</Text>
        </View>

        <View style={styles.readTime}>
          <Clock size={12} color={Palette.textSecondary} style={{ marginRight: 4 }} />
          <Text style={styles.readTimeText}>
            {disease.readTimeMinutes} {t.common.minRead}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{disease.name}</Text>
      <Text style={styles.medicalName}>{disease.medicalName}</Text>
      <Text style={styles.summary} numberOfLines={2}>
        {disease.summary}
      </Text>

      <View style={styles.footerRow}>
        <View style={styles.reviewBadge}>
          <ShieldCheck size={12} color={Palette.secondary} style={{ marginRight: 4 }} />
          <Text style={styles.reviewerText} numberOfLines={1}>
            {disease.reviewedBy}
          </Text>
        </View>

        <View style={styles.exploreAction}>
          <Text style={styles.actionText}>{t.education.read4Sections}</Text>
          <ChevronRight size={14} color={Palette.primary} />
        </View>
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
  featuredCard: {
    borderColor: Palette.accent,
    backgroundColor: '#FAFCFA',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  categoryBadge: {
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  categoryText: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.primary,
  },
  readTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readTimeText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  title: {
    ...Typography.headingM,
    color: Palette.textPrimary,
  },
  medicalName: {
    ...Typography.caption,
    color: Palette.secondary,
    fontStyle: 'italic',
    marginTop: 2,
    marginBottom: 6,
  },
  summary: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    lineHeight: 19,
    marginBottom: Spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Palette.borderLight,
  },
  reviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  reviewerText: {
    ...Typography.caption,
    color: Palette.textMuted,
    fontSize: 11,
  },
  exploreAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.primary,
    marginRight: 2,
  },
});
