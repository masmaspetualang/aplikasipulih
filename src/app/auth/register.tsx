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
import { ChevronLeft, Lock, Mail, User, CheckSquare, Square, ArrowRight, Globe } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { showAlert } from '@/utils/alert';

const LOGO = require('../../../assets/Logo/Logo.png');

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signUp } = useAuth();
  const { language, t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);


  const handleRegister = async () => {
    if (!fullName.trim()) {
      showAlert(t.common.required, language === 'id' ? 'Silakan masukkan nama lengkap Anda.' : 'Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      showAlert(t.common.required, language === 'id' ? 'Silakan masukkan alamat email Anda.' : 'Please enter your email address.');
      return;
    }
    if (!password) {
      showAlert(t.common.required, language === 'id' ? 'Silakan buat kata sandi.' : 'Please create a password.');
      return;
    }
    if (password.length < 8) {
      showAlert(
        language === 'id' ? 'Kata Sandi Terlalu Pendek' : 'Password Too Short',
        language === 'id' ? 'Kata sandi minimal 8 karakter.' : 'Password must be at least 8 characters.'
      );
      return;
    }
    if (password !== confirmPassword) {
      showAlert(
        language === 'id' ? 'Kata Sandi Tidak Cocok' : 'Password Mismatch',
        language === 'id' ? 'Kata sandi dan konfirmasi tidak cocok.' : 'Passwords do not match.'
      );
      return;
    }
    if (!agreeTerms) {
      showAlert(
        language === 'id' ? 'Persetujuan Diperlukan' : 'Agreement Required',
        language === 'id' ? 'Anda harus menyetujui Syarat & Ketentuan.' : 'You must agree to Terms & Conditions.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error, authenticated } = await signUp(email, password, fullName);
      if (error) {
        const isExisting = error.toLowerCase().includes('already') || error.toLowerCase().includes('registered');
        showAlert(
          language === 'id' ? 'Pendaftaran Gagal' : 'Registration Failed',
          language === 'id'
            ? isExisting
              ? 'Email sudah terdaftar. Silakan gunakan email lain atau masuk.'
              : `Tidak dapat mendaftar: ${error}`
            : isExisting
              ? 'Email already registered. Please use another or sign in.'
              : `Registration failed: ${error}`
        );
        return;
      }
      if (authenticated) {
        showAlert(
          language === 'id' ? 'Pendaftaran Berhasil' : 'Registration Successful',
          language === 'id' ? 'Akun Anda berhasil dibuat dan sudah masuk.' : 'Your account is ready and you are signed in.',
          [{ text: 'OK', onPress: () => router.replace('/') }]
        );
      } else {
        showAlert(
          language === 'id' ? 'Pendaftaran Berhasil' : 'Registration Successful',
          language === 'id'
            ? 'Akun berhasil dibuat. Periksa email untuk verifikasi sebelum masuk.'
            : 'Your account was created. Check your email to verify it before signing in.',
          [{ text: 'OK', onPress: () => router.replace('/auth/login') }]
        );
      }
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
        {/* Header Bar */}
        <View style={styles.topNav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <ChevronLeft size={22} color={Palette.textPrimary} />
          </TouchableOpacity>
          <View style={styles.langPill}>
            <Globe size={13} color={Palette.primary} style={{ marginRight: 5 }} />
            <Text style={styles.langPillText}>Bahasa Indonesia</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Logo */}
          <View style={styles.brandBadge}>
            <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
          </View>

          <Text style={styles.title}>
            {language === 'id' ? 'Daftar Akun Pasien' : 'Create Patient Account'}
          </Text>
          <Text style={styles.subtitle}>
            {language === 'id'
              ? 'Buat akun baru untuk memulai perjalanan kesehatan Anda.'
              : 'Create a new account to start your health journey.'}
          </Text>

          <View style={styles.formContainer}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{language === 'id' ? 'Nama Lengkap' : 'Full Name'}</Text>
              <View style={styles.inputWrapper}>
                <User size={18} color={Palette.textSecondary} style={styles.inputIcon} />
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={language === 'id' ? 'Nama lengkap sesuai KTP' : 'Full name as on ID'}
                  placeholderTextColor={Palette.textMuted}
                  autoCapitalize="words"
                  style={styles.input}
                />
              </View>
            </View>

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
              <Text style={styles.label}>{t.auth.passwordLabel}</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color={Palette.textSecondary} style={styles.inputIcon} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder={language === 'id' ? 'Min. 8 karakter' : 'Min. 8 characters'}
                  placeholderTextColor={Palette.textMuted}
                  secureTextEntry
                  style={styles.input}
                />
              </View>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{language === 'id' ? 'Konfirmasi Kata Sandi' : 'Confirm Password'}</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color={Palette.textSecondary} style={styles.inputIcon} />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder={language === 'id' ? 'Ulangi kata sandi' : 'Repeat password'}
                  placeholderTextColor={Palette.textMuted}
                  secureTextEntry
                  style={styles.input}
                />
              </View>
            </View>

            {/* Terms */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setAgreeTerms(!agreeTerms)}
              style={styles.termsRow}>
              {agreeTerms
                ? <CheckSquare size={20} color={Palette.primary} />
                : <Square size={20} color={Palette.textMuted} />}
              <Text style={styles.termsText}>
                {language === 'id'
                  ? 'Saya menyetujui Syarat & Ketentuan dan Kebijakan Privasi Pulih'
                  : 'I agree to Pulih Terms & Conditions and Privacy Policy'}
              </Text>
            </TouchableOpacity>

            {/* Submit */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleRegister}
              disabled={loading}
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}>
              <Text style={styles.submitBtnText}>
                {loading
                  ? (language === 'id' ? 'Mendaftar...' : 'Registering...')
                  : (language === 'id' ? 'Daftar Sekarang' : 'Register Now')}
              </Text>
              {!loading && <ArrowRight size={18} color="#FFFFFF" style={{ marginLeft: 6 }} />}
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>
                {language === 'id' ? 'Sudah punya akun? ' : 'Already have an account? '}
              </Text>
              <TouchableOpacity onPress={() => router.push('/auth/login')}>
                <Text style={styles.signupLink}>{t.auth.signIn}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.disclaimerText}>
            {language === 'id'
              ? 'Akun baru akan terdaftar sebagai Pasien. Peran Admin/Super Admin hanya ditetapkan oleh administrator sistem.'
              : 'New accounts are registered as Patient. Admin/Super Admin roles are assigned by system administrators only.'}
          </Text>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.surface },
  topNav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: Radius.sm,
    backgroundColor: Palette.background, borderWidth: 1, borderColor: Palette.border,
    alignItems: 'center', justifyContent: 'center',
  },
  langPill: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: Radius.full, backgroundColor: Palette.background,
    borderWidth: 1, borderColor: Palette.border,
  },
  langPillText: { ...Typography.caption, fontWeight: '700', color: Palette.primary, fontSize: 12 },
  scrollContent: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.xxl },
  brandBadge: {
    width: 56, height: 56, borderRadius: Radius.md,
    backgroundColor: Palette.primaryLight, borderWidth: 1, borderColor: Palette.accent,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.base, overflow: 'hidden',
  },
  logoImg: { width: 44, height: 44 },
  title: { ...Typography.headingL, color: Palette.textPrimary },
  subtitle: { ...Typography.bodyM, color: Palette.textSecondary, marginTop: 6, marginBottom: Spacing.xl, lineHeight: 22 },
  formContainer: { gap: Spacing.base },
  inputGroup: { gap: 6 },
  label: { ...Typography.bodyS, fontWeight: '600', color: Palette.textPrimary },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Palette.background, borderWidth: 1, borderColor: Palette.border,
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, height: 48,
  },
  inputIcon: { marginRight: Spacing.sm },
  input: { flex: 1, ...Typography.bodyM, color: Palette.textPrimary },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  termsText: { ...Typography.bodyS, color: Palette.textSecondary, flex: 1, lineHeight: 18 },
  submitBtn: {
    height: 50, backgroundColor: Palette.primary, borderRadius: Radius.md,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.sm,
  },
  submitBtnDisabled: { opacity: 0.65 },
  submitBtnText: { ...Typography.button, color: '#FFFFFF' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: Spacing.md },
  footerText: { ...Typography.bodyS, color: Palette.textSecondary },
  signupLink: { ...Typography.bodyS, fontWeight: '700', color: Palette.primary },
  disclaimerText: {
    ...Typography.caption, color: Palette.textMuted,
    textAlign: 'center', marginTop: Spacing.lg, fontSize: 11, lineHeight: 16,
  },
});
