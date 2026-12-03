import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing, Typography } from '@/constants/theme';

const LOGO = require('../../assets/Logo/Logo.png');

export function PageLoading({ label = 'Memuat halaman...', fullScreen = false, onRetry, retryLabel = 'Coba lagi' }: { label?: string; fullScreen?: boolean; onRetry?: () => void; retryLabel?: string }) {
  return (
    <View style={[styles.container, fullScreen && styles.fullScreen]} accessibilityRole="progressbar" accessibilityLabel={label}>
      {fullScreen && <Image source={LOGO} style={styles.logo} resizeMode="contain" />}
      <ActivityIndicator size="small" color={fullScreen ? Palette.accent : Palette.primary} />
      <Text style={[styles.label, fullScreen && styles.fullScreenLabel]}>{label}</Text>
      {onRetry && <TouchableOpacity onPress={onRetry} accessibilityRole="button" style={styles.retry}><Text style={[styles.retryLabel, fullScreen && styles.fullScreenLabel]}>{retryLabel}</Text></TouchableOpacity>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, padding: Spacing.base },
  fullScreen: { backgroundColor: Palette.primary },
  logo: { width: 68, height: 68, marginBottom: Spacing.sm },
  label: { ...Typography.bodyS, color: Palette.textSecondary },
  fullScreenLabel: { ...Typography.bodyS, color: '#FFFFFF' },
  retry: { marginTop: Spacing.xs, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs },
  retryLabel: { ...Typography.bodyS, color: Palette.primary, fontWeight: '700' },
});
