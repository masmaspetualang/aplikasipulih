import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Lock, Mail, ArrowRight } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { showAlert } from '@/utils/alert';
import { useResponsive } from '@/hooks/useResponsive';
import { AuthAmbientBackground } from '@/components/AuthAmbientBackground';

const LOGO = require('../../../assets/Logo/Logo.png');

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn } = useAuth();
  const { language, t } = useLanguage();
  const { wide } = useResponsive();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);


  const handleLogin = async () => {
    if (!email.trim()) {
      showAlert(
        t.common.required,
        language === 'id' ? 'Silakan masukkan alamat email Anda.' : 'Please enter your email address.'
      );
      return;
    }
    if (!password) {
      showAlert(
        t.common.required,
        language === 'id' ? 'Silakan masukkan kata sandi Anda.' : 'Please enter your password.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await signIn(email, password);
      if (error) {
        const isInvalid = error.toLowerCase().includes('invalid') || error.toLowerCase().includes('credentials');
        showAlert(
          language === 'id' ? 'Gagal Masuk' : 'Sign In Failed',
          language === 'id'
            ? isInvalid
              ? 'Email atau kata sandi salah. Silakan coba lagi.'
              : `Tidak dapat masuk: ${error}`
            : isInvalid
              ? 'Invalid email or password. Please try again.'
              : `Unable to sign in: ${error}`
        );
        return;
      }
      router.replace('/');
    } catch {
      showAlert(
        language === 'id' ? 'Kesalahan' : 'Error',
        language === 'id' ? 'Terjadi kesalahan. Silakan coba lagi.' : 'An error occurred. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: Palette.surface }}>
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <AuthAmbientBackground />
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={[styles.contentColumn, wide && styles.contentColumnWide]}>
          {/* Logo */}
          <View style={styles.brandBadge}>
            <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
          </View>

          <Text style={styles.title}>{t.auth.loginTitle}</Text>
          <Text style={styles.subtitle}>{t.auth.loginSubtitle}</Text>

          <View style={styles.formContainer}>
            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t.auth.emailLabel}</Text>
              <View style={styles.inputWrapper}>
                <Mail size={18} color={Palette.textSecondary} style={styles.inputIcon} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t.auth.emailPlaceholder}
                  placeholderTextColor={Palette.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>{t.auth.passwordLabel}</Text>
                <TouchableOpacity onPress={() => router.push('/auth/forgot-password')}>
                  <Text style={styles.forgotLink}>{t.auth.forgotPasswordLink}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.inputWrapper}>
                <Lock size={18} color={Palette.textSecondary} style={styles.inputIcon} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder={t.auth.passwordPlaceholder}
                  placeholderTextColor={Palette.textMuted}
                  secureTextEntry
                  style={styles.input}
                />
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleLogin}
              disabled={loading}
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}>
              <Text style={styles.submitBtnText}>
                {loading
                  ? (language === 'id' ? 'Memproses...' : 'Signing In...')
                  : t.auth.signIn}
              </Text>
              {!loading && <ArrowRight size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />}
            </TouchableOpacity>

            {/* Register Link */}
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>{t.auth.dontHaveAccount} </Text>
              <TouchableOpacity onPress={() => router.push('/auth/register')}>
                <Text style={styles.signupLink}>{t.auth.signUpLink}</Text>
              </TouchableOpacity>
            </View>
          </View>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EAF2ED', overflow: 'hidden' },
  scrollContent: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.xxl, justifyContent: 'center' },
  contentColumn: { width: '100%', padding: Spacing.lg, borderRadius: 24, borderWidth: 1, borderColor: '#D8E5DC', backgroundColor: 'rgba(255,255,255,0.96)', shadowColor: '#183D35', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.12, shadowRadius: 30, elevation: 4 },
  contentColumnWide: { maxWidth: 480, alignSelf: 'center', padding: Spacing.xl },
  brandBadge: {
    width: 56, height: 56, borderRadius: Radius.md,
    backgroundColor: Palette.primaryLight,
    borderWidth: 1, borderColor: Palette.accent,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.base, overflow: 'hidden',
  },
  logoImg: { width: 44, height: 44 },
  title: { ...Typography.headingL, color: Palette.textPrimary },
  subtitle: {
    ...Typography.bodyM, color: Palette.textSecondary,
    marginTop: 6, marginBottom: Spacing.xl, lineHeight: 22,
  },
  formContainer: { gap: Spacing.base },
  inputGroup: { gap: 6 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...Typography.bodyS, fontWeight: '600', color: Palette.textPrimary },
  forgotLink: { ...Typography.caption, color: Palette.secondary, fontWeight: '600' },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Palette.background,
    borderWidth: 1, borderColor: Palette.border,
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, height: 48,
  },
  inputIcon: { marginRight: Spacing.sm },
  input: { flex: 1, ...Typography.bodyM, color: Palette.textPrimary },
  submitBtn: {
    height: 50, backgroundColor: Palette.primary,
    borderRadius: Radius.md, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', marginTop: Spacing.sm,
  },
  submitBtnDisabled: { opacity: 0.65 },
  submitBtnText: { ...Typography.button, color: '#FFFFFF' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: Spacing.md },
  footerText: { ...Typography.bodyS, color: Palette.textSecondary },
  signupLink: { ...Typography.bodyS, fontWeight: '700', color: Palette.primary },
});
