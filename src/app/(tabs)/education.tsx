import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { BookOpen } from 'lucide-react-native';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/lib/supabase';
import { DiseaseEducation } from '@/types/education';
import { rowToDisease } from '@/utils/education';
import { SearchBar } from '@/components/SearchBar';
import { EducationCard } from '@/components/EducationCard';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState } from '@/components/EmptyState';

export default function EducationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [diseases, setDiseases] = useState<DiseaseEducation[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    let active = true;
    const loadArticles = async () => {
      try {
        const { data, error } = await supabase
          .from('education_articles')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false });
        if (!active) return;
        if (!error && data) setDiseases(data.map(rowToDisease));
        else if (error) setDiseases([]);
      } catch {
        if (active) setDiseases([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadArticles();
    return () => { active = false; };
  }, []));

  const featuredDiseases = diseases.filter((d) => d.featured);

  const filteredDiseases = diseases.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.medicalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.title}>{t.education.title}</Text>
          <Text style={styles.subtitle}>{t.education.subtitle}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Palette.primary} />
          <Text style={styles.loadingText}>Memuat konten edukasi...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t.education.searchPlaceholder}
            style={{ marginBottom: Spacing.sm }}
          />

          {/* Featured */}
          {!searchQuery && featuredDiseases.length > 0 && (
            <View style={styles.featuredSection}>
              <SectionHeader title={t.education.featuredTitle} subtitle={t.education.featuredSub} />
              {featuredDiseases.map((disease) => (
                <EducationCard
                  key={disease.id}
                  disease={disease}
                  featured
                  onPress={() => router.push(`/education/${disease.id}` as any)}
                />
              ))}
            </View>
          )}

          {/* Main List */}
          <SectionHeader
            title={t.education.completeLibrary}
            subtitle={`${t.education.showingTopics} ${filteredDiseases.length} ${
              filteredDiseases.length === 1 ? t.education.monograph : t.education.monographs
            }`}
          />

          {filteredDiseases.length > 0 ? (
            filteredDiseases.map((disease) => (
              <EducationCard
                key={disease.id}
                disease={disease}
                onPress={() => router.push(`/education/${disease.id}` as any)}
              />
            ))
          ) : (
            <EmptyState
              icon={BookOpen}
              title={t.education.noGuidesFound}
              description={t.education.noGuidesDesc}
              actionLabel={t.education.resetSearch}
              onAction={() => setSearchQuery('')}
            />
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.background },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    backgroundColor: Palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  headerTextContainer: {},
  title: { ...Typography.headingL, fontSize: 22, color: Palette.textPrimary },
  subtitle: { ...Typography.caption, color: Palette.textSecondary, marginTop: 2, lineHeight: 16 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  loadingText: { ...Typography.bodyS, color: Palette.textSecondary },
  scrollContent: { padding: Spacing.base, paddingBottom: Spacing.xxxl * 2 },
  featuredSection: { marginBottom: Spacing.sm },
});
