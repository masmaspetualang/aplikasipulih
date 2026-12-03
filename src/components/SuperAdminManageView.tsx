import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Trash2, X, Pencil, Video } from 'lucide-react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { EducationArticleRow, MedicationRow, ProfileRow } from '@/types/database';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { readStructuredSection, writeStructuredSection, toLines } from '@/utils/articleSections';
import { useFocusEffect, useLocalSearchParams, usePathname } from 'expo-router';
import { PointListField } from '@/components/PointListField';
import { uploadStorageFileWithProgress } from '@/lib/storageUpload';
import { useLanguage } from '@/context/LanguageContext';
import { useResponsive } from '@/hooks/useResponsive';
import { showAlert } from '@/utils/alert';

export type ManageMode = 'medications' | 'education';

const splitLines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const expectedScheduleCount = (frequency: string) => ({ 'Sekali sehari': 1, '1 kali sehari': 1, 'Once daily': 1, '2 kali sehari': 2, 'Twice daily': 2, '3 kali sehari': 3, 'Three times daily': 3, '4 kali sehari': 4, 'Four times daily': 4, 'Setiap 8 jam': 3, 'Every 8 hours': 3, 'Setiap 12 jam': 2, 'Every 12 hours': 2 } as Record<string, number>)[frequency];
const isDirectVideoUrl = (url: string) => !/(youtube\.com|youtu\.be|vimeo\.com)/i.test(url);

function DirectVideoPreview({ url }: { url: string }) {
  const player = useVideoPlayer(url);

  return <VideoView player={player} style={styles.videoPreview} nativeControls contentFit="contain" />;
}

export function SuperAdminManageView({ mode }: { mode: ManageMode }) {
  const params = useLocalSearchParams<{ patientId?: string }>();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { wide } = useResponsive();
  const { t } = useLanguage();
  const { user } = useAuth();

  const [patients, setPatients] = useState<ProfileRow[]>([]);
  const [medications, setMedications] = useState<MedicationRow[]>([]);
  const [articles, setArticles] = useState<EducationArticleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMedication, setEditingMedication] = useState<MedicationRow | null>(null);
  const [editingArticle, setEditingArticle] = useState<EducationArticleRow | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ kind: ManageMode; id: string; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingSave, setPendingSave] = useState<ManageMode | null>(null);

  const [patientId, setPatientId] = useState('');
  const [medicineName, setMedicineName] = useState('');
  const [medicineCategory, setMedicineCategory] = useState('');
  const [medicineDosage, setMedicineDosage] = useState('');
  const [medicineConcentration, setMedicineConcentration] = useState('');
  const [medicineForm, setMedicineForm] = useState('Tablet');
  const [medicineFrequency, setMedicineFrequency] = useState('Sekali sehari');
  const [medicineTimes, setMedicineTimes] = useState('08:00');
  const [medicineStock, setMedicineStock] = useState('30');
  const [medicineTotalStock, setMedicineTotalStock] = useState('30');
  const [medicineInstructions, setMedicineInstructions] = useState('Sesudah makan');
  const [medicineNotes, setMedicineNotes] = useState('');
  const [medicinePicker, setMedicinePicker] = useState<{ title: string; options: string[]; apply: (value: string) => void } | null>(null);

  const [diseaseName, setDiseaseName] = useState('');
  const [articleCategory, setArticleCategory] = useState('Pernapasan');
  const [articleSummary, setArticleSummary] = useState('');
  const [educationText, setEducationText] = useState('');
  const [causes, setCauses] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoThumbnailUrl, setVideoThumbnailUrl] = useState('');
  const [videoDuration, setVideoDuration] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [reviewedBy, setReviewedBy] = useState('');
  const [published, setPublished] = useState(false);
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

  useEffect(() => {
    if (__DEV__) {
      console.info('[SuperAdminManage] route rendered', {
        pathname,
        mode,
        patientSelected: Boolean(params.patientId),
        timestamp: new Date().toISOString(),
      });
    }
  }, [pathname, params.patientId, mode]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [patientsResult, medicinesResult, articlesResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'patient').order('full_name'),
      supabase.from('medications').select('*').order('created_at', { ascending: false }),
      supabase.from('education_articles').select('*').order('updated_at', { ascending: false }),
    ]);
    const loadError = patientsResult.error ?? medicinesResult.error ?? articlesResult.error;
    if (loadError) showAlert(t.admin.loadFailed, loadError.message);
    const loadedPatients = (patientsResult.data as ProfileRow[] | null) ?? [];
    setPatients(loadedPatients);
    if (params.patientId && loadedPatients.some((patient) => patient.id === params.patientId)) {
      setPatientId(params.patientId);
    }
    setMedications((medicinesResult.data as MedicationRow[] | null) ?? []);
    setArticles((articlesResult.data as EducationArticleRow[] | null) ?? []);
    setLoading(false);
  }, [params.patientId, t.admin.loadFailed]);

  useFocusEffect(useCallback(() => { void loadData(); }, [loadData]));

  useEffect(() => {
    const channel = supabase.channel(`superadmin-manage-${mode}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medications' }, () => { void loadData(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'education_articles' }, () => { void loadData(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => { void loadData(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loadData, mode]);

  const resetForm = () => {
    setEditingMedication(null);
    setEditingArticle(null);
    const defaultPatient = params.patientId && patients.some((p) => p.id === params.patientId)
      ? params.patientId
      : (patients[0]?.id ?? '');
    setPatientId(defaultPatient);
    setMedicineName('');
    setMedicineCategory('');
    setMedicineDosage('');
    setMedicineConcentration('');
    setMedicineForm('Tablet');
    setMedicineFrequency('Sekali sehari');
    setMedicineTimes('08:00');
    setMedicineStock('30');
    setMedicineTotalStock('30');
    setMedicineInstructions('Sesudah makan');
    setMedicineNotes('');
    setDiseaseName('');
    setArticleCategory('Pernapasan');
    setArticleSummary('');
    setEducationText('');
    setCauses('');
    setVideoUrl('');
    setVideoPreviewUrl(null);
    setVideoProgress(0);
    setVideoThumbnailUrl('');
    setVideoDuration('');
    setSourceName('');
    setSourceUrl('');
    setReviewedBy('');
    setPublished(false);
    setRiskFactors('');
    setPrimarySymptoms('');
    setSecondarySymptoms('');
    setComplications('');
    setLifestyle('');
    setRecommendedFoods('');
    setFoodsToLimit('');
    setActivityRecommendation('');
    setActivityCautions('');
    setRoutineChecks('');
  };

  const newItem = () => {
    resetForm();
    setModalVisible(true);
  };

  const editMedicine = (item: MedicationRow) => {
    resetForm();
    setEditingMedication(item);
    setPatientId(item.patient_id);
    setMedicineName(item.name);
    setMedicineCategory(item.category ?? '');
    setMedicineDosage(item.dosage);
    setMedicineConcentration(item.concentration ?? '');
    setMedicineForm(item.form === 'Liquid' ? 'Cairan' : item.form);
    setMedicineFrequency(item.frequency === 'Once daily' ? 'Sekali sehari' : item.frequency);
    setMedicineTimes(item.schedule_times.join(', '));
    setMedicineStock(String(item.current_stock));
    setMedicineTotalStock(String(item.total_stock));
    setMedicineInstructions(item.instructions === 'After food' ? 'Sesudah makan' : item.instructions ?? '');
    setMedicineNotes(item.notes ?? '');
    setModalVisible(true);
  };

  const editArticle = (item: EducationArticleRow) => {
    resetForm();
    setEditingArticle(item);
    setDiseaseName(item.disease_name);
    setArticleCategory(item.category === 'Respiratory' ? 'Pernapasan' : item.category);
    setArticleSummary(item.summary ?? '');
    const e = readStructuredSection(item.section_education?.content);
    const p = readStructuredSection(item.section_prevention?.content);
    setEducationText(e ? String(e.definition ?? '') : item.section_education?.content?.[0] ?? '');
    setCauses(toLines(e?.causes ?? item.section_education?.content?.slice(1)));
    setRiskFactors(toLines(e?.riskFactors));
    setPrimarySymptoms(toLines(e?.primarySymptoms));
    setSecondarySymptoms(toLines(e?.secondarySymptoms));
    setComplications(toLines(e?.complications));
    setLifestyle(toLines(p?.lifestyleRecommendations ?? item.section_prevention?.content));
    setRecommendedFoods(toLines(p?.recommendedFoods));
    setFoodsToLimit(toLines(p?.foodsToLimit));
    setActivityRecommendation(String(p?.activityRecommendation ?? ''));
    setActivityCautions(toLines(p?.activityCautions));
    setRoutineChecks(toLines(p?.routineChecks));
    setVideoUrl(item.video_url ?? '');
    setVideoPreviewUrl(item.video_url ?? null);
    setVideoThumbnailUrl(item.video_thumbnail_url ?? '');
    setVideoDuration(item.video_duration_seconds ? String(item.video_duration_seconds) : '');
    setSourceName(item.source_name ?? '');
    setSourceUrl(item.source_url ?? '');
    setReviewedBy(item.reviewed_by ?? '');
    setPublished(item.is_published);
    setModalVisible(true);
  };

  const pickAndUploadVideo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert(t.admin.permissionRequired, t.admin.videoPermission);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsEditing: false,
      videoExportPreset: ImagePicker.VideoExportPreset.Passthrough,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    if (asset.fileSize && asset.fileSize > 50 * 1024 * 1024) {
      showAlert(t.admin.videoTooLarge, t.admin.videoLimit);
      return;
    }
    setVideoPreviewUrl(asset.uri);
    setVideoProgress(0);
    setVideoUploading(true);
    try {
      const extension = asset.fileName?.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || (asset.mimeType === 'video/quicktime' ? 'mov' : 'mp4');
      const path = `${user?.id ?? 'staff'}/${Date.now()}.${extension}`;
      const publicUrl = await uploadStorageFileWithProgress({
        uri: asset.uri,
        bucket: 'pulih-education',
        path,
        contentType: asset.mimeType ?? 'video/mp4',
        onProgress: setVideoProgress,
      });
      setVideoUrl(publicUrl);
      setVideoPreviewUrl(publicUrl);
      if (asset.duration) setVideoDuration(String(Math.round(asset.duration / 1000)));
      showAlert(t.admin.videoUploaded, t.admin.videoUploadSuccess);
    } catch (error) {
      setVideoProgress(0);
      showAlert(t.admin.videoUploadFailed, error instanceof Error ? error.message : t.admin.saveFailed);
    } finally {
      setVideoUploading(false);
    }
  };

  const saveMedicine = async () => {
    const scheduleTimes = [...new Set(medicineTimes.split(',').map((time) => time.trim()).filter((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)))].sort();
    const stock = Number.parseFloat(medicineStock.replace(',', '.'));
    const totalStock = Number.parseFloat(medicineTotalStock.replace(',', '.'));
    if (!patientId || !medicineName.trim() || !medicineDosage.trim() || !scheduleTimes.length || (expectedScheduleCount(medicineFrequency) !== undefined && scheduleTimes.length !== expectedScheduleCount(medicineFrequency)) || !Number.isFinite(stock) || stock < 0 || !Number.isFinite(totalStock) || totalStock < stock || (medicineForm === 'Cairan' && !/^\s*\d+([.,]\d+)?\s*ml\b/i.test(medicineDosage))) {
      showAlert(t.admin.dataIncomplete, t.admin.medicationRequired);
      return;
    }
    setSaving(true);
    const values = {
      patient_id: patientId,
      prescribed_by: user?.id ?? null,
      name: medicineName.trim(),
      category: medicineCategory.trim() || 'Umum',
      dosage: medicineDosage.trim(),
      concentration: medicineConcentration.trim() || null,
      form: medicineForm.trim() || 'Tablet',
      frequency: medicineFrequency.trim() || 'Once daily',
      schedule_times: scheduleTimes,
      instructions: medicineInstructions.trim(),
      start_date: editingMedication?.start_date ?? today(),
      end_date: editingMedication?.end_date ?? null,
      current_stock: stock,
      total_stock: totalStock,
      notes: medicineNotes.trim() || null,
    };
    const result = editingMedication
      ? await supabase.from('medications').update(values).eq('id', editingMedication.id).select('id').single()
      : await supabase.from('medications').insert(values).select('id').single();
    if (result.error) {
      setSaving(false);
      showAlert(t.admin.saveFailed, result.error.message);
      return;
    }
    if (values.start_date <= today() && (!values.end_date || values.end_date >= today())) {
      const { error: scheduleError } = await supabase.from('medication_logs').upsert(
        scheduleTimes.map((scheduledTime) => ({
          medication_id: result.data.id,
          patient_id: patientId,
          scheduled_date: today(),
          scheduled_time: scheduledTime,
          status: 'pending' as const,
        })),
        { onConflict: 'medication_id,scheduled_date,scheduled_time', ignoreDuplicates: true }
      );
      if (scheduleError) {
        showAlert(t.admin.scheduleCreateFailed, scheduleError.message);
      }
    }
    setSaving(false);
    setModalVisible(false);
    showAlert(t.admin.saveSuccess, t.admin.medicationSaved);
    await loadData();
  };

  const saveArticle = async () => {
    if (!diseaseName.trim() || !articleSummary.trim()) {
      showAlert(t.admin.dataIncomplete, `${t.admin.diseaseName} dan ${t.admin.summary.toLowerCase()} wajib diisi.`);
      return;
    }
    const education = writeStructuredSection('Edukasi Penyakit', {
      definition: educationText.trim(),
      causes: splitLines(causes),
      riskFactors: splitLines(riskFactors),
      primarySymptoms: splitLines(primarySymptoms),
      secondarySymptoms: splitLines(secondarySymptoms),
      complications: splitLines(complications),
    });
    const prevention = writeStructuredSection('Pencegahan', {
      lifestyleRecommendations: splitLines(lifestyle),
      recommendedFoods: splitLines(recommendedFoods),
      foodsToLimit: splitLines(foodsToLimit),
      activityRecommendation: activityRecommendation.trim(),
      activityCautions: splitLines(activityCautions),
      routineChecks: splitLines(routineChecks),
    });
    const classification = { title: 'Klasifikasi', content: [] as string[] };
    const pharmacotherapy = { title: 'Pengobatan', content: [] as string[] };
    const wordCount = [
      educationText,
      causes,
      riskFactors,
      primarySymptoms,
      secondarySymptoms,
      complications,
      lifestyle,
      recommendedFoods,
      foodsToLimit,
      activityRecommendation,
      activityCautions,
      routineChecks,
    ]
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const values = {
      author_id: editingArticle?.author_id ?? user?.id ?? null,
      title: diseaseName.trim(),
      disease_name: diseaseName.trim(),
      category: articleCategory.trim() || 'Respiratory',
      read_time_minutes: Math.max(1, Math.ceil(wordCount / 200)),
      is_published: published,
      summary: articleSummary.trim(),
      video_url: videoUrl.trim() || null,
      video_thumbnail_url: videoThumbnailUrl.trim() || null,
      video_duration_seconds: Number.parseInt(videoDuration, 10) || 0,
      source_name: sourceName.trim() || null,
      source_url: sourceUrl.trim() || null,
      reviewed_by: reviewedBy.trim() || null,
      section_education: education,
      section_prevention: prevention,
      section_classification: classification,
      section_pharmacotherapy: pharmacotherapy,
    };
    setSaving(true);
    const result = editingArticle
      ? await supabase.from('education_articles').update(values).eq('id', editingArticle.id)
      : await supabase.from('education_articles').insert(values);
    setSaving(false);
    if (result.error) {
      showAlert(t.admin.saveFailed, result.error.message);
      return;
    }
    setModalVisible(false);
    showAlert(t.admin.saveSuccess, t.admin.educationSaved);
    await loadData();
  };

  const deleteRow = (kind: ManageMode, id: string, label: string) => setPendingDelete({ kind, id, label });
  const requestSave = (kind: ManageMode) => {
    if (kind === 'medications') {
      const times = medicineTimes.split(',').map((item) => item.trim()).filter((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time));
      const current = Number.parseFloat(medicineStock.replace(',', '.'));
      const total = Number.parseFloat(medicineTotalStock.replace(',', '.'));
      if (!patientId || !medicineName.trim() || !medicineDosage.trim() || !times.length || (expectedScheduleCount(medicineFrequency) !== undefined && times.length !== expectedScheduleCount(medicineFrequency)) || !Number.isFinite(current) || current < 0 || !Number.isFinite(total) || total < current || (medicineForm === 'Cairan' && !/^\s*\d+([.,]\d+)?\s*ml\b/i.test(medicineDosage))) {
        showAlert(t.admin.dataIncomplete, t.admin.medicationRequired);
        return;
      }
    } else if (!diseaseName.trim() || !articleSummary.trim()) {
      showAlert(t.admin.dataIncomplete, `${t.admin.diseaseName} dan ${t.admin.summary.toLowerCase()} wajib diisi.`);
      return;
    }
    setPendingSave(kind);
  };
  const confirmSave = async () => {
    const kind = pendingSave;
    setPendingSave(null);
    if (kind === 'medications') await saveMedicine();
    if (kind === 'education') await saveArticle();
  };
  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const result = pendingDelete.kind === 'medications'
      ? await supabase.from('medications').delete().eq('id', pendingDelete.id).select('id').maybeSingle()
      : await supabase.from('education_articles').delete().eq('id', pendingDelete.id).select('id').maybeSingle();
    setDeleting(false);
    if (result.error) {
      showAlert(t.admin.deleteFailed, result.error.message);
      return;
    }
    if (!result.data) {
      showAlert(t.admin.deleteFailed, t.admin.deleteNoRows);
      return;
    }
    setPendingDelete(null);
    await loadData();
  };

  const pageTitle = mode === 'medications' ? t.admin.manageMedication : t.admin.manageEducation;
  const pageSubtitle = mode === 'medications' ? t.admin.medicationSubtitle : t.admin.educationSubtitle;
  const effectiveVideoPreview = videoPreviewUrl || (videoUrl.trim() ? videoUrl.trim() : null);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{pageTitle}</Text>
          <Text style={styles.subtitle}>{pageSubtitle}</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={newItem} accessibilityRole="button" accessibilityLabel={t.admin.add}>
          <Plus size={19} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator style={styles.loader} color={Palette.primary} /> : (
        <ScrollView contentContainerStyle={styles.list}>
          {mode === 'medications' ? medications.map((item) => (
            <View key={item.id} style={styles.card}>
              <TouchableOpacity style={styles.cardMain} onPress={() => editMedicine(item)}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardSub}>{patients.find((patient) => patient.id === item.patient_id)?.full_name ?? 'Pasien'} · {item.dosage}</Text>
                <Text style={styles.cardMeta}>{item.schedule_times.join(', ')} · stok {item.current_stock}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => editMedicine(item)} style={styles.deleteButton} accessibilityLabel={`Ubah ${item.name}`}><Pencil size={17} color={Palette.primary} /></TouchableOpacity>
              <TouchableOpacity onPress={() => deleteRow('medications', item.id, item.name)} style={styles.deleteButton} accessibilityLabel={`Hapus ${item.name}`}>
                <Trash2 size={18} color={Palette.danger} />
              </TouchableOpacity>
            </View>
          )) : articles.map((item) => (
            <View key={item.id} style={styles.card}>
              <TouchableOpacity style={styles.cardMain} onPress={() => editArticle(item)}>
                <Text style={styles.cardTitle}>{item.disease_name}</Text>
                <Text style={styles.cardSub}>{item.summary || 'Belum ada ringkasan'}</Text>
                <Text style={styles.cardMeta}>{item.category} · {item.is_published ? 'Terbit' : 'Draf'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => editArticle(item)} style={styles.deleteButton} accessibilityLabel={`Ubah edukasi ${item.disease_name}`}><Pencil size={17} color={Palette.primary} /></TouchableOpacity>
              <TouchableOpacity onPress={() => deleteRow('education', item.id, item.disease_name)} style={styles.deleteButton} accessibilityLabel={`Hapus ${item.disease_name}`}>
                <Trash2 size={18} color={Palette.danger} />
              </TouchableOpacity>
            </View>
          ))}
          {(mode === 'medications' ? medications.length : articles.length) === 0 && (
            <Text style={styles.empty}>Belum ada data. Tekan tombol + untuk menambahkan.</Text>
          )}
        </ScrollView>
      )}

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={[styles.modalBackdrop, { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.sm }]} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.modal} onPress={(event) => event.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {mode === 'medications'
                  ? editingMedication ? `${t.admin.edit} ${t.admin.medicationTitle.toLowerCase()}` : `${t.admin.add} ${t.admin.medicationTitle.toLowerCase()}`
                  : editingArticle ? `${t.admin.edit} ${t.admin.educationTitle.toLowerCase()}` : `${t.admin.add} ${t.admin.educationTitle.toLowerCase()}`}
              </Text>
              <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)} accessibilityLabel={t.admin.close}><X size={20} color={Palette.textMuted} /></TouchableOpacity>
            </View>
            <ScrollView style={styles.formScroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
              {mode === 'medications' ? (
                <>
                  <Text style={styles.label}>{t.admin.patientLabel}</Text>
                  {patients.length === 0 ? <Text style={styles.cardMeta}>{t.admin.registerPatientFirst}</Text> : (
                    <View style={styles.patientChoices}>
                      {patients.map((patient) => (
                        <TouchableOpacity
                          key={patient.id}
                          activeOpacity={0.75}
                          onPress={() => setPatientId(patient.id)}
                          style={[styles.choice, patientId === patient.id && styles.choiceActive]}>
                          <Text style={[styles.choiceText, patientId === patient.id && styles.choiceTextActive]}>{patient.full_name}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <Field inRow={wide} label={t.admin.medicineName} value={medicineName} onChangeText={setMedicineName} />
                    <SelectField inRow={wide} label={t.admin.category} value={medicineCategory || 'Umum'} onPress={() => setMedicinePicker({ title: t.admin.category, options: ['Umum', 'Antibiotik', 'Asma', 'Alergi', 'Pereda gejala', 'Suplemen', 'Lainnya'], apply: setMedicineCategory })} />
                  </View>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <Field inRow={wide} label={medicineForm === 'Cairan' ? 'Dosis per minum (ml)' : t.admin.dosage} value={medicineDosage} onChangeText={setMedicineDosage} placeholder={medicineForm === 'Cairan' ? 'Contoh: 5 ml' : undefined} keyboardType={medicineForm === 'Cairan' ? 'decimal-pad' : 'default'} />
                    <Field inRow={wide} label={t.admin.concentration} value={medicineConcentration} onChangeText={setMedicineConcentration} />
                  </View>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <SelectField inRow={wide} label={t.admin.form} value={medicineForm} onPress={() => setMedicinePicker({ title: t.admin.form, options: ['Tablet', 'Kapsul', 'Cairan', 'Inhaler', 'Tetes', 'Injeksi', 'Lainnya'], apply: setMedicineForm })} />
                    <SelectField inRow={wide} label={t.admin.frequency} value={medicineFrequency} onPress={() => setMedicinePicker({ title: t.admin.frequency, options: ['Sekali sehari', '2 kali sehari', '3 kali sehari', '4 kali sehari', 'Setiap 8 jam', 'Setiap 12 jam', 'Sesuai kebutuhan'], apply: setMedicineFrequency })} />
                  </View>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <SelectField inRow={wide} label={t.admin.schedule} value={medicineTimes} onPress={() => setMedicinePicker({ title: t.admin.schedule, options: Array.from({ length: 24 }, (_, index) => `${String(index).padStart(2, '0')}:00`), apply: (time) => setMedicineTimes((old) => { const selected = old.split(',').map((value) => value.trim()).filter(Boolean); return (selected.includes(time) ? selected.filter((value) => value !== time) : [...selected, time]).sort().join(', '); }) })} />
                    <SelectField inRow={wide} label={t.admin.instructions} value={medicineInstructions} onPress={() => setMedicinePicker({ title: t.admin.instructions, options: ['Sebelum makan', 'Sesudah makan', 'Bersama makanan', 'Saat perut kosong', 'Sebelum tidur', 'Sesuai resep dokter'], apply: setMedicineInstructions })} />
                  </View>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <Field inRow={wide} label={medicineForm === 'Cairan' ? 'Sisa stok (ml)' : t.admin.stock} value={medicineStock} onChangeText={setMedicineStock} keyboardType={medicineForm === 'Cairan' ? 'decimal-pad' : 'number-pad'} />
                    <Field inRow={wide} label={medicineForm === 'Cairan' ? 'Isi botol total (ml)' : t.admin.totalStock} value={medicineTotalStock} onChangeText={setMedicineTotalStock} keyboardType={medicineForm === 'Cairan' ? 'decimal-pad' : 'number-pad'} />
                  </View>
                  <Field label={t.admin.notes} value={medicineNotes} onChangeText={setMedicineNotes} multiline />
                </>
              ) : (
                <>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <Field inRow={wide} label={t.admin.diseaseName} value={diseaseName} onChangeText={setDiseaseName} />
                    <Field inRow={wide} label={t.admin.category} value={articleCategory} onChangeText={setArticleCategory} />
                  </View>
                  <Field label={t.admin.summary} value={articleSummary} onChangeText={setArticleSummary} multiline />
                  <TouchableOpacity disabled={videoUploading} onPress={() => void pickAndUploadVideo()} style={[styles.uploadButton, videoUploading && styles.disabled]}>
                    <Text style={styles.uploadText}>{videoUploading ? `${t.admin.uploadingVideo}… ${videoProgress}%` : t.admin.chooseVideo}</Text>
                  </TouchableOpacity>
                  <View style={styles.previewCard}>
                    <Text style={styles.previewTitle}>{t.admin.videoPreview}</Text>
                    {videoThumbnailUrl ? (
                      <Image source={{ uri: videoThumbnailUrl }} style={styles.videoPreview} resizeMode="cover" />
                    ) : modalVisible && effectiveVideoPreview && isDirectVideoUrl(effectiveVideoPreview) ? (
                      <DirectVideoPreview url={effectiveVideoPreview} />
                    ) : effectiveVideoPreview ? (
                      <View style={[styles.videoPreview, styles.videoPlaceholder]}>
                        <Video size={26} color={Palette.primary} />
                        <Text style={styles.helperText} numberOfLines={2}>{effectiveVideoPreview}</Text>
                      </View>
                    ) : (
                      <View style={[styles.videoPreview, styles.videoPlaceholder]}>
                        <Text style={styles.helperText}>{t.admin.noVideo}</Text>
                      </View>
                    )}
                    {videoUploading ? (
                      <View style={styles.progressWrap}>
                        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${videoProgress}%` }]} /></View>
                        <Text style={styles.progressText}>{videoProgress}%</Text>
                      </View>
                    ) : null}
                    <Text style={styles.helperText}>{t.admin.videoLimit}</Text>
                  </View>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <Field inRow={wide} label={t.admin.videoUrl} value={videoUrl} onChangeText={setVideoUrl} keyboardType="url" autoCapitalize="none" />
                    <Field inRow={wide} label={t.admin.thumbnailUrl} value={videoThumbnailUrl} onChangeText={setVideoThumbnailUrl} keyboardType="url" autoCapitalize="none" />
                  </View>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <Field inRow={wide} label={t.admin.videoDuration} value={videoDuration} onChangeText={setVideoDuration} keyboardType="number-pad" />
                    <Field inRow={wide} label={t.admin.sourceName} value={sourceName} onChangeText={setSourceName} />
                  </View>
                  <View style={[styles.fieldRow, wide && styles.fieldRowWide]}>
                    <Field inRow={wide} label={t.admin.sourceUrl} value={sourceUrl} onChangeText={setSourceUrl} keyboardType="url" autoCapitalize="none" />
                    <Field inRow={wide} label={t.admin.reviewedBy} value={reviewedBy} onChangeText={setReviewedBy} />
                  </View>
                  <Text style={styles.groupTitle}>{t.admin.educationSection}</Text>
                  <Field label={t.admin.definition} value={educationText} onChangeText={setEducationText} multiline />
                  <PointListField label={t.admin.causes} value={causes} onChangeText={setCauses} />
                  <PointListField label={t.admin.riskFactors} value={riskFactors} onChangeText={setRiskFactors} />
                  <Text style={styles.groupSubTitle}>{t.admin.symptomsSection}</Text>
                  <PointListField label={t.admin.primarySymptoms} value={primarySymptoms} onChangeText={setPrimarySymptoms} />
                  <PointListField label={t.admin.secondarySymptoms} value={secondarySymptoms} onChangeText={setSecondarySymptoms} />
                  <PointListField label={t.admin.complications} value={complications} onChangeText={setComplications} />
                  <Text style={styles.groupTitle}>{t.admin.preventionSection}</Text>
                  <Text style={styles.groupSubTitle}>{t.admin.dietSection}</Text>
                  <PointListField label={t.admin.recommendedFoods} value={recommendedFoods} onChangeText={setRecommendedFoods} />
                  <PointListField label={t.admin.foodsToLimit} value={foodsToLimit} onChangeText={setFoodsToLimit} />
                  <Text style={styles.groupSubTitle}>{t.admin.activitySection}</Text>
                  <Field label={t.admin.activityRecommendation} value={activityRecommendation} onChangeText={setActivityRecommendation} multiline />
                  <PointListField label={t.admin.activityCautions} value={activityCautions} onChangeText={setActivityCautions} />
                  <PointListField label={t.admin.routineChecks} value={routineChecks} onChangeText={setRoutineChecks} />
                  <View style={styles.publishRow}>
                    <Text style={styles.label}>{t.admin.publishNow}</Text>
                    <Switch value={published} onValueChange={setPublished} trackColor={{ true: Palette.primary }} />
                  </View>
                </>
              )}
            </ScrollView>
            <View style={styles.modalFooter}>
              <PrimaryButton label={saving ? t.admin.saving : t.admin.save} disabled={saving || (mode === 'medications' && !patients.length)} onPress={() => requestSave(mode)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      <Modal visible={Boolean(medicinePicker)} transparent animationType="fade" onRequestClose={() => setMedicinePicker(null)}><Pressable style={styles.modalBackdrop} onPress={() => setMedicinePicker(null)}><Pressable style={[styles.modal, { maxWidth: 420, maxHeight: '75%', padding: Spacing.base }]} onPress={(event) => event.stopPropagation()}><Text style={styles.modalTitle}>{medicinePicker?.title}</Text><ScrollView>{medicinePicker?.options.map((option) => <TouchableOpacity key={option} onPress={() => { medicinePicker.apply(option); setMedicinePicker(null); }} style={{ paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Palette.border }}><Text style={styles.choiceText}>{option}</Text></TouchableOpacity>)}</ScrollView></Pressable></Pressable></Modal>
      <ConfirmDialog visible={Boolean(pendingDelete)} title={t.admin.confirmDeleteTitle} message={`${pendingDelete?.label ?? ''}. ${t.admin.deleteConfirm}`} busy={deleting} onCancel={() => setPendingDelete(null)} onConfirm={() => void confirmDelete()} />
      <ConfirmDialog visible={Boolean(pendingSave)} title={pendingSave === 'medications' ? t.admin.confirmSaveMedication : t.admin.confirmSaveEducation} message={pendingSave === 'medications' ? t.admin.saveMedicationConfirm : t.admin.saveEducationConfirm} confirmLabel={t.admin.save} intent="primary" busy={saving} onCancel={() => setPendingSave(null)} onConfirm={() => void confirmSave()} />
    </View>
  );
}

function Field(props: { inRow?: boolean; label: string; value: string; onChangeText: (value: string) => void; multiline?: boolean; placeholder?: string; keyboardType?: 'default' | 'number-pad' | 'decimal-pad' | 'url'; autoCapitalize?: 'none' | 'sentences' }) {
  return (
    <View style={[styles.field, props.inRow && styles.fieldInRow]}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        multiline={props.multiline}
        placeholder={props.placeholder}
        keyboardType={props.keyboardType ?? 'default'}
        autoCapitalize={props.autoCapitalize ?? 'sentences'}
        textAlignVertical={props.multiline ? 'top' : 'center'}
        style={[styles.input, props.multiline && styles.inputMultiline]}
      />
    </View>
  );
}

function SelectField(props: { inRow?: boolean; label: string; value: string; onPress: () => void }) {
  return <TouchableOpacity onPress={props.onPress} style={[styles.field, props.inRow && styles.fieldInRow]}><Text style={styles.label}>{props.label}</Text><View style={[styles.input, { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}><Text style={{ ...Typography.bodyM, color: Palette.textPrimary }}>{props.value || 'Pilih'}</Text><Text style={{ ...Typography.bodyM, color: Palette.textMuted }}>⌄</Text></View></TouchableOpacity>;
}

function PrimaryButton({ label, disabled, onPress }: { label: string; disabled: boolean; onPress: () => void }) {
  return <TouchableOpacity disabled={disabled} onPress={onPress} style={[styles.primaryButton, disabled && styles.disabled]}><Text style={styles.primaryText}>{label}</Text></TouchableOpacity>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingBottom: Spacing.md },
  headerText: { flex: 1 },
  title: { ...Typography.headingL, color: Palette.textPrimary },
  subtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 2 },
  addButton: { width: 42, height: 42, backgroundColor: Palette.primary, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  list: { padding: Spacing.base, gap: Spacing.sm },
  loader: { marginTop: Spacing.xl },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Palette.surface, padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border },
  cardMain: { flex: 1, paddingRight: Spacing.sm },
  cardTitle: { ...Typography.bodyM, color: Palette.textPrimary, fontWeight: '700' },
  cardSub: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 3 },
  cardMeta: { ...Typography.caption, color: Palette.textMuted, marginTop: 4 },
  helperText: { ...Typography.caption, color: Palette.textMuted, marginTop: Spacing.xs, paddingHorizontal: Spacing.base, textAlign: 'center' },
  deleteButton: { padding: Spacing.sm },
  empty: { ...Typography.bodyS, color: Palette.textSecondary, textAlign: 'center', marginTop: Spacing.xl },
  modalBackdrop: { flex: 1, backgroundColor: '#0008', alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.base },
  modal: { width: '100%', maxWidth: 960, maxHeight: '92%', backgroundColor: Palette.background, borderRadius: Radius.lg, overflow: 'hidden' },
  modalHeader: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, borderBottomWidth: 1, borderColor: Palette.border },
  modalTitle: { ...Typography.headingM, color: Palette.textPrimary },
  closeButton: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.background },
  groupTitle: { ...Typography.headingS, color: Palette.primary, marginTop: Spacing.lg },
  groupSubTitle: { ...Typography.bodyM, color: Palette.textPrimary, fontWeight: '700', marginTop: Spacing.sm, marginBottom: Spacing.xs },
  formScroll: { flexShrink: 1 },
  form: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md, paddingBottom: Spacing.xl },
  modalFooter: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderTopWidth: 1, borderTopColor: Palette.border, backgroundColor: Palette.background },
  fieldRow: { flexDirection: 'column' },
  fieldRowWide: { flexDirection: 'row', gap: Spacing.md },
  patientChoices: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: Spacing.sm, paddingTop: Spacing.xs, paddingBottom: Spacing.xs },
  choice: {
    minHeight: 40,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  choiceActive: { backgroundColor: Palette.primaryLight, borderColor: Palette.primary },
  choiceText: { ...Typography.caption, color: Palette.textSecondary },
  choiceTextActive: { color: Palette.primary, fontWeight: '700' },
  field: { marginTop: Spacing.md },
  fieldInRow: { flex: 1, minWidth: 0 },
  label: { ...Typography.caption, color: Palette.textSecondary, marginBottom: Spacing.xs },
  input: { minHeight: 44, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, paddingHorizontal: Spacing.md, backgroundColor: Palette.surface, color: Palette.textPrimary },
  inputMultiline: { minHeight: 100, paddingVertical: Spacing.sm },
  publishRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.md },
  primaryButton: { alignItems: 'center', padding: Spacing.md, borderRadius: Radius.md, backgroundColor: Palette.primary },
  primaryText: { ...Typography.button, color: '#FFFFFF' },
  disabled: { opacity: 0.55 },
  uploadButton: { marginTop: Spacing.md, padding: Spacing.md, alignItems: 'center', backgroundColor: Palette.primaryLight, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.primary },
  uploadText: { ...Typography.bodyS, color: Palette.primary, fontWeight: '700' },
  previewCard: { marginTop: Spacing.md, padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface },
  previewTitle: { ...Typography.bodyS, color: Palette.textPrimary, fontWeight: '700', marginBottom: Spacing.sm },
  videoPreview: { width: '100%', height: 220, borderRadius: Radius.sm, backgroundColor: Palette.borderLight },
  videoPlaceholder: { alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.sm },
  progressTrack: { flex: 1, height: 8, backgroundColor: Palette.borderLight, borderRadius: Radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Palette.primary, borderRadius: Radius.full },
  progressText: { ...Typography.caption, color: Palette.primary, minWidth: 36, textAlign: 'right', fontWeight: '700' },
});
