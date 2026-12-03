import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { X, Trash2, Check } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';

export function ConfirmDialog({ visible, title, message, confirmLabel = 'Hapus', busy = false, intent = 'danger', onCancel, onConfirm }: {
  visible: boolean; title: string; message: string; confirmLabel?: string; busy?: boolean; intent?: 'danger' | 'primary'; onCancel: () => void; onConfirm: () => void;
}) {
  const color = intent === 'danger' ? Palette.danger : Palette.primary;
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.backdrop}><View style={styles.card}>
      <TouchableOpacity accessibilityLabel="Tutup" style={styles.close} onPress={onCancel}><X size={20} color={Palette.textMuted} /></TouchableOpacity>
      <View style={[styles.icon, { backgroundColor: intent === 'danger' ? Palette.dangerLight : Palette.primaryLight }]}>{intent === 'danger' ? <Trash2 size={20} color={color} /> : <Check size={20} color={color} />}</View>
      <Text style={styles.title}>{title}</Text><Text style={styles.message}>{message}</Text>
      <View style={styles.actions}><TouchableOpacity disabled={busy} style={styles.cancel} onPress={onCancel}><Text style={styles.cancelText}>Batal</Text></TouchableOpacity><TouchableOpacity disabled={busy} style={[styles.confirm, { backgroundColor: color }]} onPress={onConfirm}><Text style={styles.confirmText}>{busy ? 'Memproses…' : confirmLabel}</Text></TouchableOpacity></View>
    </View></View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', alignItems: 'center', padding: Spacing.base },
  card: { width: '100%', maxWidth: 440, padding: Spacing.lg, backgroundColor: Palette.surface, borderRadius: Radius.lg },
  close: { alignSelf: 'flex-end', padding: 4 }, icon: { width: 42, height: 42, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.sm },
  title: { ...Typography.headingM, color: Palette.textPrimary, marginTop: Spacing.md }, message: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: Spacing.xs, lineHeight: 21 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm, marginTop: Spacing.lg }, cancel: { paddingHorizontal: Spacing.md, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Palette.background }, cancelText: { ...Typography.bodyS, color: Palette.textPrimary, fontWeight: '600' },
  confirm: { paddingHorizontal: Spacing.md, paddingVertical: 10, borderRadius: Radius.md }, confirmText: { ...Typography.bodyS, color: '#fff', fontWeight: '700' },
});
