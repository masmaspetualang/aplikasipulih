import React, { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Trash2, X, Pencil } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { EducationArticleRow } from '@/types/database';
import { readStructuredSection, writeStructuredSection, toLines } from '@/utils/articleSections';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useFocusEffect } from 'expo-router';
import { PointListField } from '@/components/PointListField';
import { useLanguage } from '@/context/LanguageContext';
import { useResponsive } from '@/hooks/useResponsive';
import { showAlert } from '@/utils/alert';

const lines = (value: string) => value.split('\n').map((item) => item.trim()).filter(Boolean);

export default function AdminEducationScreen() {
  const insets = useSafeAreaInsets();
  const { wide } = useResponsive();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [articles, setArticles] = useState<EducationArticleRow[]>([]);
  const [editing, setEditing] = useState<EducationArticleRow | null>(null);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Respirasi & Pulmonologi');
  const [summary, setSummary] = useState('');
  const [education, setEducation] = useState('');
  const [causes, setCauses] = useState('');
  const [riskFactors, setRiskFactors] = useState('');
  const [primarySymptoms, setPrimarySymptoms] = useState('');
  const [secondarySymptoms, setSecondarySymptoms] = useState('');
  const [complications, setComplications] = useState('');
  const [lifestyle, setLifestyle] = useState('');
  const [recommendedFoods, setRecommendedFoods] = useState('');
  const [foodsToLimit, setFoodsToLimit] = useState('');
  const [activityRecommendation, setActivityRecommendation] = useState('');
  const [activityCautions, setActivityCautions] = useState('');
  const [routineChecks, setRoutineChecks] = useState('');
  const [pendingDelete, setPendingDelete] = useState<EducationArticleRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [reviewedBy, setReviewedBy] = useState('');
  const [published, setPublished] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('education_articles').select('*').order('updated_at', { ascending: false });
    if (error) showAlert(t.admin.loadFailed, error.message);
    else setArticles((data as EducationArticleRow[] | null) ?? []);
  }, [t.admin.loadFailed]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  React.useEffect(() => {
    const channel = supabase.channel('admin-education-list')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'education_articles' }, () => { void load(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [load]);

  const reset = () => {
    setEditing(null); setName(''); setCategory('Respirasi & Pulmonologi'); setSummary('');
    setEducation(''); setCauses(''); setVideoUrl('');
    setRiskFactors(''); setPrimarySymptoms(''); setSecondarySymptoms(''); setComplications('');
    setLifestyle(''); setRecommendedFoods(''); setFoodsToLimit(''); setActivityRecommendation(''); setActivityCautions(''); setRoutineChecks('');
    setSourceName(''); setSourceUrl(''); setReviewedBy(''); setPublished(false);
  };
  const create = () => { reset(); setVisible(true); };
  const edit = (item: EducationArticleRow) => {
    setEditing(item); setName(item.disease_name); setCategory(item.category); setSummary(item.summary ?? '');
    const e = readStructuredSection(item.section_education?.content);
    const p = readStructuredSection(item.section_prevention?.content);
    setEducation(e ? String(e.definition ?? '') : item.section_education?.content?.[0] ?? '');
    setCauses(toLines(e?.causes ?? item.section_education?.content?.slice(1)));
    setRiskFactors(toLines(e?.riskFactors)); setPrimarySymptoms(toLines(e?.primarySymptoms)); setSecondarySymptoms(toLines(e?.secondarySymptoms)); setComplications(toLines(e?.complications));
    setLifestyle(toLines(p?.lifestyleRecommendations ?? item.section_prevention?.content)); setRecommendedFoods(toLines(p?.recommendedFoods)); setFoodsToLimit(toLines(p?.foodsToLimit));
    setActivityRecommendation(String(p?.activityRecommendation ?? '')); setActivityCautions(toLines(p?.activityCautions)); setRoutineChecks(toLines(p?.routineChecks));
    setVideoUrl(item.video_url ?? ''); setSourceName(item.source_name ?? ''); setSourceUrl(item.source_url ?? '');
    setReviewedBy(item.reviewed_by ?? ''); setPublished(item.is_published); setVisible(true);
  };
  const save = async () => {
    if (!name.trim() || !summary.trim()) { showAlert(t.admin.dataIncomplete, `${t.admin.diseaseName} dan ${t.admin.summary.toLowerCase()} wajib diisi.`); return; }
    setSaving(true);
    const edu = writeStructuredSection('Edukasi Penyakit', { definition: education.trim(), causes: lines(causes), riskFactors: lines(riskFactors), primarySymptoms: lines(primarySymptoms), secondarySymptoms: lines(secondarySymptoms), complications: lines(complications) });
    const prevent = writeStructuredSection('Pencegahan', { lifestyleRecommendations: lines(lifestyle), recommendedFoods: lines(recommendedFoods), foodsToLimit: lines(foodsToLimit), activityRecommendation: activityRecommendation.trim(), activityCautions: lines(activityCautions), routineChecks: lines(routineChecks) });
    const wordCount = [education, causes, riskFactors, primarySymptoms, secondarySymptoms, complications, lifestyle, recommendedFoods, foodsToLimit, activityRecommendation, activityCautions, routineChecks].join(' ').trim().split(/\s+/).filter(Boolean).length;
    const values = {
      author_id: editing?.author_id ?? user?.id ?? null,
      title: name.trim(), disease_name: name.trim(), category: category.trim() || 'Respirasi & Pulmonologi',
      summary: summary.trim(), read_time_minutes: Math.max(1, Math.ceil(wordCount / 200)), is_published: published,
      video_url: videoUrl.trim() || null, source_name: sourceName.trim() || null,
      source_url: sourceUrl.trim() || null, reviewed_by: reviewedBy.trim() || null,
      section_education: edu,
      section_prevention: prevent,
      section_classification: { title: 'Klasifikasi', content: [] },
      section_pharmacotherapy: { title: 'Pengobatan', content: [] },
    };
    const result = editing ? await supabase.from('education_articles').update(values).eq('id', editing.id) : await supabase.from('education_articles').insert(values);
    setSaving(false);
    if (result.error) { showAlert(t.admin.saveFailed, result.error.message); return; }
    setVisible(false); showAlert(t.admin.saveSuccess, t.admin.educationSubtitle); await load();
  };
  const requestSave = () => {
    if (!name.trim() || !summary.trim()) { showAlert(t.admin.dataIncomplete, `${t.admin.diseaseName} dan ${t.admin.summary.toLowerCase()} wajib diisi.`); return; }
    setConfirmSave(true);
  };
  const remove = (item: EducationArticleRow) => setPendingDelete(item);
  const confirmRemove = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const { data, error } = await supabase.from('education_articles').delete().eq('id', pendingDelete.id).select('id').maybeSingle();
    setDeleting(false);
    if (error) { showAlert(t.admin.deleteFailed, error.message); return; }
    if (!data) { showAlert(t.admin.deleteFailed, t.admin.deleteConfirm); return; }
    setPendingDelete(null); showAlert(t.admin.deleteSuccess, pendingDelete.disease_name); await load();
  };

  return <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
    <View style={styles.header}><View style={{ flex: 1 }}><Text style={styles.title}>{t.admin.educationTitle}</Text><Text style={styles.subtitle}>{t.admin.educationSubtitle}</Text></View><TouchableOpacity style={styles.add} onPress={create} accessibilityLabel={t.admin.add}><Plus size={20} color="#fff" /></TouchableOpacity></View>
    <ScrollView contentContainerStyle={styles.list}>{articles.map((item) => <View key={item.id} style={styles.row}>
      <TouchableOpacity onPress={() => edit(item)} style={styles.rowMain}><Text style={styles.rowTitle}>{item.disease_name}</Text><Text style={styles.summary} numberOfLines={2}>{item.summary}</Text><Text style={styles.meta}>{item.is_published ? t.admin.published : t.admin.draft} · {item.source_name || t.admin.sourceMissing}</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => edit(item)} style={styles.delete} accessibilityLabel={`Ubah edukasi ${item.disease_name}`}><Pencil size={17} color={Palette.primary} /></TouchableOpacity>
      <TouchableOpacity onPress={() => remove(item)} style={styles.delete} accessibilityLabel={`Hapus edukasi ${item.disease_name}`}><Trash2 size={18} color={Palette.danger} /></TouchableOpacity>
    </View>)}</ScrollView>

    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
      <Pressable style={[styles.backdrop, { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.sm }]} onPress={() => setVisible(false)}><Pressable style={styles.dialog} onPress={(event) => event.stopPropagation()}>
        <View style={styles.modalHeader}><Text style={styles.modalTitle}>{editing ? t.admin.edit : t.admin.add} {t.admin.educationTitle.toLowerCase()}</Text><TouchableOpacity style={styles.closeButton} onPress={() => setVisible(false)} accessibilityLabel={t.admin.close}><X size={20} color={Palette.textMuted} /></TouchableOpacity></View>
        <ScrollView style={styles.formScroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
          <View style={[styles.fieldRow, wide && styles.fieldRowWide]}><Field inRow={wide} label={t.admin.diseaseName} value={name} onChangeText={setName} /><Field inRow={wide} label={t.admin.category} value={category} onChangeText={setCategory} /></View>
          <Field label={t.admin.summary} value={summary} onChangeText={setSummary} multiline />
          <Text style={styles.modalTitle}>{t.admin.educationSection}</Text>
          <Field label={t.admin.definition} value={education} onChangeText={setEducation} multiline />
          <PointListField label={t.admin.causes} value={causes} onChangeText={setCauses} />
          <PointListField label={t.admin.riskFactors} value={riskFactors} onChangeText={setRiskFactors} />
          <Text style={styles.groupSubTitle}>{t.admin.symptomsSection}</Text>
          <PointListField label={t.admin.primarySymptoms} value={primarySymptoms} onChangeText={setPrimarySymptoms} />
          <PointListField label={t.admin.secondarySymptoms} value={secondarySymptoms} onChangeText={setSecondarySymptoms} />
          <PointListField label={t.admin.complications} value={complications} onChangeText={setComplications} />
          <Text style={styles.modalTitle}>{t.admin.preventionSection}</Text>
          <Text style={styles.groupSubTitle}>{t.admin.dietSection}</Text>
          <PointListField label={t.admin.recommendedFoods} value={recommendedFoods} onChangeText={setRecommendedFoods} />
          <PointListField label={t.admin.foodsToLimit} value={foodsToLimit} onChangeText={setFoodsToLimit} />
          <Text style={styles.groupSubTitle}>{t.admin.activitySection}</Text>
          <Field label={t.admin.activityRecommendation} value={activityRecommendation} onChangeText={setActivityRecommendation} multiline />
          <PointListField label={t.admin.activityCautions} value={activityCautions} onChangeText={setActivityCautions} />
          <PointListField label={t.admin.routineChecks} value={routineChecks} onChangeText={setRoutineChecks} />
          <Field label={t.admin.videoUrl} value={videoUrl} onChangeText={setVideoUrl} />
          <View style={[styles.fieldRow, wide && styles.fieldRowWide]}><Field inRow={wide} label={t.admin.sourceName} value={sourceName} onChangeText={setSourceName} /><Field inRow={wide} label={t.admin.sourceUrl} value={sourceUrl} onChangeText={setSourceUrl} /></View>
          <Field label={t.admin.reviewedBy} value={reviewedBy} onChangeText={setReviewedBy} />
          <View style={styles.publish}><Text style={styles.label}>{t.admin.publishNow}</Text><Switch value={published} onValueChange={setPublished} trackColor={{ true: Palette.primary }} /></View>
        </ScrollView>
        <View style={styles.modalFooter}><TouchableOpacity disabled={saving} onPress={requestSave} style={[styles.save, saving && { opacity: 0.6 }]}><Text style={styles.saveText}>{saving ? t.admin.saving : t.admin.save}</Text></TouchableOpacity></View>
      </Pressable></Pressable>
    </Modal>
    <ConfirmDialog visible={Boolean(pendingDelete)} title={t.admin.delete} message={t.admin.deleteConfirm} busy={deleting} onCancel={() => setPendingDelete(null)} onConfirm={() => void confirmRemove()} />
    <ConfirmDialog visible={confirmSave} title={`${t.admin.save} ${t.admin.educationTitle.toLowerCase()}?`} message={t.admin.saveEducationConfirm} confirmLabel={t.admin.save} intent="primary" busy={saving} onCancel={() => setConfirmSave(false)} onConfirm={() => { setConfirmSave(false); void save(); }} />
  </View>;
}

function Field(props: { inRow?: boolean; label: string; value: string; onChangeText: (value: string) => void; multiline?: boolean }) {
  return <View style={[styles.field, props.inRow && styles.fieldInRow]}><Text style={styles.label}>{props.label}</Text><TextInput value={props.value} onChangeText={props.onChangeText} multiline={props.multiline} textAlignVertical={props.multiline ? 'top' : 'center'} style={[styles.input, props.multiline && styles.multiline]} /></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.background }, header: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base },
  title: { ...Typography.headingL, color: Palette.textPrimary }, subtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 3 },
  add: { width: 44, height: 44, borderRadius: Radius.md, backgroundColor: Palette.primary, alignItems: 'center', justifyContent: 'center' },
  list: { padding: Spacing.base, paddingTop: 0, gap: Spacing.sm }, row: { flexDirection: 'row', alignItems: 'center', backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, padding: Spacing.md },
  rowMain: { flex: 1, paddingRight: Spacing.sm }, rowTitle: { ...Typography.bodyM, fontWeight: '700', color: Palette.textPrimary }, summary: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 3 }, meta: { ...Typography.caption, color: Palette.textMuted, marginTop: 5 }, delete: { padding: Spacing.sm },
  backdrop: { flex: 1, backgroundColor: '#0008', alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.base }, dialog: { width: '100%', maxWidth: 860, maxHeight: '92%', borderRadius: Radius.lg, backgroundColor: Palette.background, overflow: 'hidden' },
  modalHeader: { minHeight: 56, paddingHorizontal: Spacing.base, borderBottomWidth: 1, borderColor: Palette.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, modalTitle: { ...Typography.headingM, color: Palette.textPrimary }, close: { ...Typography.bodyM, color: Palette.primary }, closeButton: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.background }, formScroll: { flexShrink: 1 }, form: { padding: Spacing.base },
  field: { marginBottom: Spacing.md }, fieldInRow: { flex: 1, minWidth: 0 }, fieldRow: { flexDirection: 'column' }, fieldRowWide: { flexDirection: 'row', gap: Spacing.md }, groupSubTitle: { ...Typography.bodyM, color: Palette.textPrimary, fontWeight: '700', marginTop: Spacing.sm, marginBottom: Spacing.xs }, label: { ...Typography.caption, color: Palette.textSecondary, marginBottom: 6 }, input: { minHeight: 44, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, color: Palette.textPrimary, backgroundColor: Palette.surface }, multiline: { minHeight: 80, paddingVertical: Spacing.sm }, publish: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, modalFooter: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderTopWidth: 1, borderColor: Palette.border, backgroundColor: Palette.background },
  save: { borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center', backgroundColor: Palette.primary }, saveText: { ...Typography.button, color: '#fff' },
});
