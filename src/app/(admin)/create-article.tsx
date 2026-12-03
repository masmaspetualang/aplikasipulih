import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { showAlert } from '@/utils/alert';

export default function CreateArticleScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [diseaseName, setDiseaseName] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const saveArticle = async () => {
    if (!diseaseName.trim() || !summary.trim()) {
      showAlert('Data belum lengkap', 'Nama penyakit dan ringkasan wajib diisi.');
      return;
    }

    setSaving(true);
    const { error } = await supabase.from('education_articles').insert({
      author_id: user?.id ?? null,
      title: diseaseName.trim(),
      disease_name: diseaseName.trim(),
      category: 'Respiratory',
      read_time_minutes: Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200)),
      summary: summary.trim(),
      is_published: false,
      section_education: { title: 'Edukasi Penyakit', content: content.trim() ? [content.trim()] : [] },
      section_prevention: { title: 'Pencegahan', content: [] },
      section_classification: { title: 'Klasifikasi', content: [] },
      section_pharmacotherapy: { title: 'Pengobatan', content: [] },
    });
    setSaving(false);

    if (error) {
      showAlert('Gagal menyimpan', error.message);
      return;
    }

    showAlert('Artikel tersimpan', 'Artikel disimpan sebagai draf.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingTop: insets.top + Spacing.base }}>
      <Text style={styles.title}>Buat artikel edukasi</Text>
      <Text style={styles.subtitle}>Artikel baru akan disimpan sebagai draf.</Text>
      <Text style={styles.label}>Nama penyakit</Text>
      <TextInput value={diseaseName} onChangeText={setDiseaseName} placeholder="Contoh: Asma" style={styles.input} />
      <Text style={styles.label}>Ringkasan</Text>
      <TextInput value={summary} onChangeText={setSummary} placeholder="Ringkasan singkat artikel" style={styles.input} />
      <Text style={styles.label}>Materi edukasi</Text>
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Tuliskan materi edukasi..."
        multiline
        textAlignVertical="top"
        style={[styles.input, styles.multiline]}
      />
      <TouchableOpacity disabled={saving} onPress={() => void saveArticle()} style={[styles.button, saving && styles.disabled]}>
        <Text style={styles.buttonText}>{saving ? 'Menyimpan…' : 'Simpan draf'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.background, paddingHorizontal: Spacing.base },
  title: { ...Typography.headingL, color: Palette.textPrimary },
  subtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: Spacing.xs, marginBottom: Spacing.lg },
  label: { ...Typography.bodyM, color: Palette.textPrimary, marginBottom: Spacing.xs, marginTop: Spacing.md },
  input: { backgroundColor: Palette.surface, borderColor: Palette.border, borderWidth: 1, borderRadius: Radius.md, padding: Spacing.md, color: Palette.textPrimary },
  multiline: { minHeight: 160 },
  button: { marginTop: Spacing.lg, padding: Spacing.md, borderRadius: Radius.md, backgroundColor: Palette.primary, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  buttonText: { ...Typography.button, color: '#FFFFFF' },
});
