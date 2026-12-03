import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ShieldCheck, Clock, BookOpen, ChevronRight } from 'lucide-react-native';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { useResponsive } from '@/hooks/useResponsive';
import { AuthAmbientBackground } from '@/components/AuthAmbientBackground';

const LOGO = require('../../../assets/Logo/Logo.png');

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language, t } = useLanguage();
  const { wide } = useResponsive();


  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <AuthAmbientBackground />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.contentColumn, wide && styles.contentColumnWide]}>
        {/* Brand Header */}
        <View style={styles.header}>
          <View style={styles.brandIcon}>
            <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
          </View>
          <Text style={styles.brandTitle}>{t.auth.welcomeTitle}</Text>
          <Text style={styles.brandSubtitle}>{t.auth.welcomeSubtitle}</Text>
        </View>

        {/* Feature Highlights */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <View style={styles.featureIconBox}>
              <Clock size={20} color={Palette.primary} />
            </View>
            <View style={styles.featureTextBox}>
              <Text style={styles.featureTitle}>{t.auth.feature1Title}</Text>
              <Text style={styles.featureDesc}>{t.auth.feature1Desc}</Text>
            </View>
          </View>
          <View style={styles.featureItem}>
            <View style={styles.featureIconBox}>
              <ShieldCheck size={20} color={Palette.primary} />
            </View>
            <View style={styles.featureTextBox}>
              <Text style={styles.featureTitle}>{t.auth.feature2Title}</Text>
              <Text style={styles.featureDesc}>{t.auth.feature2Desc}</Text>
            </View>
          </View>
          <View style={styles.featureItem}>
            <View style={styles.featureIconBox}>
              <BookOpen size={20} color={Palette.primary} />
            </View>
            <View style={styles.featureTextBox}>
              <Text style={styles.featureTitle}>{t.auth.feature3Title}</Text>
              <Text style={styles.featureDesc}>{t.auth.feature3Desc}</Text>
            </View>
          </View>
        </View>

        {/* CTA */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/auth/register')}
            style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>
              {language === 'id' ? 'Daftar Akun Pasien' : 'Create Patient Account'}
            </Text>
            <ChevronRight size={18} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/auth/login')}
            style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>{t.auth.signIn}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.disclaimerText}>
          {language === 'id'
            ? 'Pulih mematuhi pedoman privasi data kesehatan. Akun baru didaftarkan sebagai Pasien.'
            : 'Pulih complies with health data privacy guidelines. New accounts are registered as Patients.'}
        </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EAF2ED', overflow: 'hidden' },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    justifyContent: 'center',
  },
  contentColumn: { width: '100%' },
  contentColumnWide: { maxWidth: 760, alignSelf: 'center' },
  header: {
    alignItems: 'center',
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  brandIcon: {
    width: 80,
    height: 80,
    borderRadius: Radius.lg,
    backgroundColor: Palette.primaryLight,
    borderWidth: 1.5,
    borderColor: Palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
    overflow: 'hidden',
    ...Shadows.card,
  },
  logoImg: { width: 60, height: 60 },
  brandTitle: { ...Typography.headingXL, color: Palette.primary, letterSpacing: -0.5 },
  brandSubtitle: {
    ...Typography.bodyM,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 290,
    lineHeight: 22,
  },
  featuresContainer: { gap: Spacing.md, marginVertical: Spacing.md },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.93)',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
    shadowColor: '#183D35',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.085,
    shadowRadius: 18,
    elevation: 2,
  },
  featureIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  featureTextBox: { flex: 1 },
  featureTitle: { ...Typography.headingS, fontSize: 15, color: Palette.textPrimary },
  featureDesc: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 3, lineHeight: 18 },
  actionContainer: { marginTop: Spacing.lg, gap: Spacing.sm },
  primaryButton: {
    height: 52,
    backgroundColor: Palette.primary,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
  },
  primaryButtonText: { ...Typography.button, color: '#FFFFFF', marginRight: 6 },
  secondaryButton: {
    height: 50,
    backgroundColor: Palette.surface,
    borderWidth: 1.5,
    borderColor: Palette.primary,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: { ...Typography.button, color: Palette.primary },
  disclaimerText: {
    ...Typography.caption,
    color: Palette.textMuted,
    textAlign: 'center',
    marginTop: Spacing.base,
    fontSize: 11,
    lineHeight: 16,
  },
});
