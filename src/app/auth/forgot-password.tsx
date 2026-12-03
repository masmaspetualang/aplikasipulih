import React, { useState } from 'react';
import {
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
import { ChevronLeft, Mail, CheckCircle2, ArrowRight, Globe } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { showAlert } from '@/utils/alert';

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { forgotPassword } = useAuth();
  const { language, t } = useLanguage();

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);


  const handleSubmit = async () => {
    if (!email.trim()) {
      showAlert(
        t.common.required,
        language === 'id'
          ? 'Silakan masukkan alamat email yang terdaftar.'
          : 'Please enter your registered email address.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await forgotPassword(email);
      if (error) {
        showAlert(language === 'id' ? 'Gagal' : 'Error', error);
        return;
      }
      setSubmitted(true);
    } catch {
      showAlert(
        language === 'id' ? 'Gagal' : 'Error',
        language === 'id'
          ? 'Tidak dapat mengirim instruksi pemulihan. Coba lagi.'
          : 'Unable to send recovery email. Try again.'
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
        <View style={styles.topNav}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <ChevronLeft size={22} color={Palette.textPrimary} />
          </TouchableOpacity>

          <View style={styles.langPill}>
            <Globe size={13} color={Palette.primary} style={{ marginRight: 5 }} />
            <Text style={styles.langPillText}>Bahasa Indonesia</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {submitted ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconCircle}>
                <CheckCircle2 size={44} color={Palette.success} />
              </View>
              <Text style={styles.successTitle}>
                {language === 'id' ? 'Tautan Pemulihan Terkirim' : 'Recovery Link Dispatched'}
              </Text>
              <Text style={styles.successSubtitle}>
                {language === 'id'
                  ? 'Kami telah mengirim instruksi pengaturan ulang kata sandi ke '
                  : 'We have sent secure password reset instructions to '}
                <Text style={{ fontWeight: '700', color: Palette.textPrimary }}>{email}</Text>.{' '}
                {language === 'id' ? 'Silakan periksa kotak masuk email Anda.' : 'Please check your inbox.'}
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.replace('/auth/login')}
                style={styles.submitBtn}>
                <Text style={styles.submitBtnText}>
                  {language === 'id' ? 'Kembali ke Halaman Masuk' : 'Back to Sign In'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <Text style={styles.title}>
                {language === 'id' ? 'Atur Ulang Kata Sandi' : 'Reset Password'}
              </Text>
              <Text style={styles.subtitle}>
                {language === 'id'
                  ? 'Masukkan alamat email pasien yang terdaftar untuk menerima tautan pemulihan akun yang aman.'
                  : 'Enter your registered patient email address and we will provide a secure recovery link.'}
              </Text>

              <View style={styles.formContainer}>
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

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleSubmit}
                  disabled={loading}
                  style={styles.submitBtn}>
                  <Text style={styles.submitBtnText}>
                    {loading
                      ? (language === 'id' ? 'Mengirim Tautan...' : 'Sending Link...')
                      : (language === 'id' ? 'Kirim Instruksi Pemulihan' : 'Send Recovery Instructions')}
                  </Text>
                  {!loading && <ArrowRight size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => router.back()}
                  style={styles.cancelLinkContainer}>
                  <Text style={styles.cancelLink}>
                    {language === 'id' ? 'Batal dan Kembali Masuk' : 'Cancel and Return to Sign In'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.surface,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  langPillText: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.primary,
    fontSize: 12,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  title: {
    ...Typography.headingL,
    color: Palette.textPrimary,
  },
  subtitle: {
    ...Typography.bodyM,
    color: Palette.textSecondary,
    marginTop: 6,
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  formContainer: {
    gap: Spacing.base,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Typography.bodyM,
    color: Palette.textPrimary,
  },
  submitBtn: {
    height: 50,
    backgroundColor: Palette.primary,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  submitBtnText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  cancelLinkContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  cancelLink: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
  },
  successContainer: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
  },
  successIconCircle: {
    width: 80,
    height: 80,
    borderRadius: Radius.full,
    backgroundColor: Palette.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
  },
  successTitle: {
    ...Typography.headingM,
    color: Palette.textPrimary,
    marginBottom: Spacing.xs,
  },
  successSubtitle: {
    ...Typography.bodyM,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
    maxWidth: 290,
  },
});
