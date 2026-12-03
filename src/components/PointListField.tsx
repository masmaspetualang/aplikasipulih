import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Plus, Trash2 } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';

export function PointListField({ label, value, onChangeText }: { label: string; value: string; onChangeText: (value: string) => void }) {
  const { t } = useLanguage();
  const points = value.split('\n');
  const update = (index: number, next: string) => onChangeText(points.map((point, i) => i === index ? next : point).join('\n'));
  const remove = (index: number) => onChangeText(points.filter((_, i) => i !== index).join('\n'));
  return <View style={styles.container}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.hint}>{t.admin.pointHint}</Text>
    {points.map((point, index) => <View key={index} style={styles.row}>
      <View style={styles.number}><Text style={styles.numberText}>{index + 1}</Text></View>
      <TextInput value={point} onChangeText={(text) => update(index, text)} placeholder={t.admin.pointPlaceholder} placeholderTextColor={Palette.textMuted} style={styles.input} multiline textAlignVertical="top" />
      {points.length > 1 && <TouchableOpacity onPress={() => remove(index)} accessibilityLabel={t.admin.removePoint} style={styles.remove}><Trash2 size={16} color={Palette.danger} /></TouchableOpacity>}
    </View>)}
    <TouchableOpacity onPress={() => onChangeText([...points, ''].join('\n'))} style={styles.add}><Plus size={16} color={Palette.primary} /><Text style={styles.addText}>{t.admin.addPoint}</Text></TouchableOpacity>
  </View>;
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md }, label: { ...Typography.caption, color: Palette.textSecondary, marginBottom: 3 }, hint: { ...Typography.caption, color: Palette.textMuted, marginBottom: Spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing.xs }, number: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.primaryLight }, numberText: { ...Typography.caption, color: Palette.primary, fontWeight: '700' },
  input: { flex: 1, minHeight: 42, paddingHorizontal: Spacing.sm, paddingVertical: 9, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, color: Palette.textPrimary, backgroundColor: Palette.surface }, remove: { padding: 7 },
  add: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6 }, addText: { ...Typography.caption, color: Palette.primary, fontWeight: '700' },
});
