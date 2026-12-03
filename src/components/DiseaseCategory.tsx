import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { EducationCategory as CategoryType } from '@/types/education';

interface DiseaseCategoryProps {
  categories: CategoryType[];
  selectedCategory: CategoryType;
  onSelectCategory: (category: CategoryType) => void;
}

export const DiseaseCategory: React.FC<DiseaseCategoryProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>
      {categories.map((cat) => {
        const isSelected = selectedCategory === cat;
        return (
          <TouchableOpacity
            key={cat}
            activeOpacity={0.7}
            onPress={() => onSelectCategory(cat)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            style={[styles.pill, isSelected ? styles.pillSelected : styles.pillUnselected]}>
            <Text
              style={[
                styles.pillText,
                isSelected ? styles.pillTextSelected : styles.pillTextUnselected,
              ]}>
              {cat}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    gap: Spacing.xs,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  pillSelected: {
    backgroundColor: Palette.primary,
    borderColor: Palette.primary,
  },
  pillUnselected: {
    backgroundColor: Palette.surface,
    borderColor: Palette.border,
  },
  pillText: {
    ...Typography.bodyS,
    fontWeight: '600',
  },
  pillTextSelected: {
    color: '#FFFFFF',
  },
  pillTextUnselected: {
    color: Palette.textSecondary,
  },
});
