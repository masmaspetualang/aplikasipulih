import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { EducationSectionTab } from '@/types/education';

interface EducationSectionTabsProps {
  activeTab: EducationSectionTab;
  onSelectTab: (tab: EducationSectionTab) => void;
}

export const EducationSectionTabs: React.FC<EducationSectionTabsProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const tabs = [
    {
      id: 'education' as EducationSectionTab,
      number: '01',
      label: 'Edukasi',
    },
    {
      id: 'prevention' as EducationSectionTab,
      number: '02',
      label: 'Pencegahan',
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.7}
              onPress={() => onSelectTab(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}>
              <Text style={[styles.tabNumber, isActive && styles.tabNumberActive]}>
                {tab.number}
              </Text>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  tabButtonActive: {
    backgroundColor: Palette.primary,
    borderColor: Palette.primary,
  },
  tabNumber: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textMuted,
    marginRight: 6,
  },
  tabNumberActive: {
    color: Palette.accent,
  },
  tabLabel: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
});
