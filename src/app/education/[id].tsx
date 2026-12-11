import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Clock, ShieldCheck, ChevronRight, BookOpen, ExternalLink } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { DiseaseEducation, EducationSectionTab } from '@/types/education';
import { useLanguage } from '@/context/LanguageContext';
import { AppHeader } from '@/components/AppHeader';
import { EducationSectionTabs } from '@/components/EducationSectionTabs';
import { ArticleContent } from '@/components/ArticleContent';
import { supabase } from '@/lib/supabase';
import { EducationArticleRow } from '@/types/database';
import { rowToDisease } from '@/utils/education';

const TAB_ORDER: EducationSectionTab[] = [
  'education',
  'prevention',
];

const isDirectVideoUrl = (url: string) => !/(youtube\.com|youtu\.be|vimeo\.com)/i.test(url);

function DirectArticleVideo({ url }: { url: string }) {
  const player = useVideoPlayer(url);

  return (
    <VideoView
      player={player}
      style={styles.videoPlayer}
      nativeControls
      contentFit="contain"
    />
  );
}

export default function DiseaseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<EducationSectionTab>('education');
  const [articleResult, setArticleResult] = useState<{ id: string; article: DiseaseEducation | null } | null>(null);
  const article = articleResult?.id === id ? articleResult.article : null;
  const loading = articleResult?.id !== id;
  const disease = article;

  useEffect(() => {
    let active = true;
    const loadArticle = async () => {
      try {
        const { data, error } = await supabase
          .from('education_articles')
          .select('*')
          .eq('id', id)
          .eq('is_published', true)
          .maybeSingle();
        if (active) setArticleResult({ id, article: !error && data ? rowToDisease(data as EducationArticleRow) : null });
      } catch {
        if (active) setArticleResult({ id, article: null });
      }
    };
    void loadArticle();
    return () => { active = false; };
  }, [id]);

  const tabTitles: Record<EducationSectionTab, string> = {
    education: t.education.section1,
    prevention: t.education.section2,
  };

  if (!disease) {
    return (
      <View style={styles.container}>
        <AppHeader title="Edukasi kesehatan" showBack />
        <View style={styles.notFound}>
          {loading ? <ActivityIndicator size="large" color={Palette.primary} /> : null}
          {!loading ? <>
          <Text style={styles.notFoundTitle}>Edukasi tidak ditemukan</Text>
          <Text style={styles.notFoundSubtitle}>
            Materi ini tidak tersedia atau belum diterbitkan.
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Kembali ke daftar edukasi</Text>
          </TouchableOpacity>
          </> : null}
        </View>
      </View>
    );
  }

  const currentTabIndex = TAB_ORDER.indexOf(activeTab);
  const nextTab = currentTabIndex < TAB_ORDER.length - 1 ? TAB_ORDER[currentTabIndex + 1] : null;

  const handleNextSection = () => {
    if (nextTab) {
      setActiveTab(nextTab);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={disease.name}
        subtitle={disease.category}
        showBack
      />

      {/* Disease Monograph Meta Header */}
      <View style={styles.monographHeader}>
        <View style={styles.tagRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{disease.category}</Text>
          </View>
          <View style={styles.readTimeBadge}>
            <Clock size={12} color={Palette.textSecondary} style={{ marginRight: 4 }} />
            <Text style={styles.readTimeText}>{disease.readTimeMinutes} menit baca</Text>
          </View>
        </View>

        <Text style={styles.monographTitle}>{disease.name}</Text>
        <Text style={styles.medicalName}>{disease.medicalName}</Text>

        <View style={styles.reviewerRow}>
          <ShieldCheck size={14} color={Palette.secondary} style={{ marginRight: 6 }} />
          <Text style={styles.reviewerText}>Ditinjau oleh {disease.reviewedBy}</Text>
        </View>
        <View style={styles.sourceBox}>
          <Text style={styles.sourceTitle}>Sumber edukasi</Text>
          <Text style={styles.sourceText}>{disease.sourceName || 'Sumber belum dicantumkan'}</Text>
          {disease.sourceUrl ? (
            <TouchableOpacity onPress={() => void Linking.openURL(disease.sourceUrl!)} accessibilityRole="link" style={styles.sourceLinkButton}>
              <ExternalLink size={13} color={Palette.primary} />
              <Text selectable style={styles.sourceLink}>Buka referensi</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* 4-Section Segmented Tab Control */}
      <EducationSectionTabs activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Section Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {disease.videoUrl ? (
          <View style={styles.videoSection}>
            <Text style={styles.videoTitle}>Video edukasi</Text>
            {isDirectVideoUrl(disease.videoUrl) ? (
              <DirectArticleVideo url={disease.videoUrl} />
            ) : (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => void Linking.openURL(disease.videoUrl!)}
                style={styles.externalVideoButton}>
                <ExternalLink size={16} color={Palette.primary} />
                <Text style={styles.externalVideoText}>Tonton video edukasi</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}
        <ArticleContent disease={disease} activeTab={activeTab} />

        {/* Section Navigation Footer */}
        <View style={styles.footerNav}>
          {nextTab ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleNextSection}
              style={styles.nextSectionButton}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nextSectionLabel}>{t.education.nextModule}</Text>
                <Text style={styles.nextSectionTitle}>{tabTitles[nextTab]}</Text>
              </View>
              <ChevronRight size={18} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <View style={styles.completedMonographBanner}>
              <BookOpen size={20} color={Palette.success} style={{ marginBottom: 4 }} />
              <Text style={styles.completedTitle}>{t.education.monographCompleted}</Text>
              <Text style={styles.completedDesc}>{t.education.monographCompletedDesc}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  monographHeader: {
    backgroundColor: Palette.surface,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  categoryBadge: {
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  categoryText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.primary,
  },
  readTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readTimeText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  monographTitle: {
    ...Typography.headingL,
    fontSize: 22,
    color: Palette.textPrimary,
  },
  medicalName: {
    ...Typography.bodyS,
    color: Palette.secondary,
    fontStyle: 'italic',
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  reviewerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Palette.borderLight,
  },
  reviewerText: {
    ...Typography.caption,
    color: Palette.textSecondary,
    fontSize: 11,
  },
  sourceBox: { paddingTop: Spacing.sm },
  sourceTitle: { ...Typography.caption, color: Palette.textMuted, fontWeight: '700' },
  sourceText: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 2 },
  sourceLink: { ...Typography.caption, color: Palette.primary, marginTop: 2 },
  sourceLinkButton: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 2 },
  scrollContent: {
    paddingBottom: Spacing.xxxl * 2,
  },
  videoSection: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md, gap: Spacing.sm },
  videoTitle: { ...Typography.headingS, color: Palette.textPrimary },
  videoPlayer: { width: '100%', height: 220, backgroundColor: '#000000', borderRadius: Radius.md },
  externalVideoButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: Spacing.md, borderRadius: Radius.md, backgroundColor: Palette.primaryLight, borderWidth: 1, borderColor: Palette.accent },
  externalVideoText: { ...Typography.bodyS, color: Palette.primary, fontWeight: '700' },
  footerNav: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.sm,
  },
  nextSectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  nextSectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  nextSectionTitle: {
    ...Typography.bodyM,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  completedMonographBanner: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: '#C3E7D6',
    borderRadius: Radius.md,
    padding: Spacing.base,
  },
  completedTitle: {
    ...Typography.headingS,
    color: Palette.success,
  },
  completedDesc: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  notFound: {
    padding: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundTitle: {
    ...Typography.headingM,
    color: Palette.textPrimary,
  },
  notFoundSubtitle: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  backButton: {
    backgroundColor: Palette.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  backButtonText: {
    ...Typography.button,
    color: '#FFFFFF',
    fontSize: 13,
  },
});
