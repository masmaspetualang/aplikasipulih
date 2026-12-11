import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera, ChevronLeft, ChevronRight, LogOut, Pencil, Trash2, UserRound, X } from 'lucide-react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/lib/supabase';
import { uploadStorageFileWithProgress } from '@/lib/storageUpload';
import type { PatientDetailsRow } from '@/types/database';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useResponsive } from '@/hooks/useResponsive';
import { showAlert } from '@/utils/alert';
import { scheduleTestMedicationNotification } from '@/lib/medicationNotifications';

const PROFESSIONS = ['Dokter', 'Perawat', 'Apoteker', 'Lainnya'] as const;
const GENDERS = ['Perempuan', 'Laki-laki', 'Memilih tidak menjawab'] as const;

export function AccountProfileManager() {
  const insets = useSafeAreaInsets();
  const { wide } = useResponsive();
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { t } = useLanguage();
  const isPatient = profile?.role === 'patient';
  const [details, setDetails] = useState<PatientDetailsRow | null>(null);
  const [emergencyContact, setEmergencyContact] = useState<{ full_name: string; phone: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [allergies, setAllergies] = useState('');
  const [profession, setProfession] = useState('');
  const [customProfession, setCustomProfession] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [testingNotification, setTestingNotification] = useState(false);

  const load = useCallback(async () => {
    if (!user?.id || !profile) return;
    const [patientResult, contactResult] = await Promise.all([
      isPatient
        ? supabase.from('patient_details').select('*').eq('patient_id', user.id).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      isPatient
        ? supabase.rpc('get_emergency_superadmin_contact')
        : Promise.resolve({ data: null, error: null }),
    ]);
    if (patientResult.error) showAlert(t.profile.loadFailed, patientResult.error.message);
    setDetails((patientResult.data as PatientDetailsRow | null) ?? null);
    const contacts = contactResult.data as { full_name: string; phone: string | null }[] | null;
    setEmergencyContact(contacts?.[0] ?? null);
    setFullName(profile.full_name ?? '');
    setPhone(profile.phone ?? '');
    setAddress(profile.address ?? '');
    setGender(profile.gender ?? '');
    setBirthDate(patientResult.data?.date_of_birth ?? '');
    setAllergies(((patientResult.data as PatientDetailsRow | null)?.allergies ?? []).join('\n'));
    const title = profile.professional_title ?? '';
    setProfession(PROFESSIONS.includes(title as typeof PROFESSIONS[number]) ? title : title ? 'Lainnya' : '');
    setCustomProfession(PROFESSIONS.includes(title as typeof PROFESSIONS[number]) ? '' : title);
    setAvatarUri(null);
    setAvatarRemoved(false);
    setLoading(false);
  }, [isPatient, profile, t.profile.loadFailed, user]);

  useEffect(() => {
    const timer = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const displayedAvatar = avatarUri ?? profile?.avatar_url;
  const displayProfession = profile?.professional_title || '';

  const openEditor = () => {
    setFullName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? '');
    setAddress(profile?.address ?? '');
    setGender(profile?.gender ?? '');
    setBirthDate(details?.date_of_birth ?? '');
    setAllergies((details?.allergies ?? []).join('\n'));
    const title = profile?.professional_title ?? '';
    setProfession(PROFESSIONS.includes(title as typeof PROFESSIONS[number]) ? title : title ? 'Lainnya' : '');
    setCustomProfession(PROFESSIONS.includes(title as typeof PROFESSIONS[number]) ? '' : title);
    setAvatarUri(null);
    setAvatarRemoved(false);
    const selectedDate = details?.date_of_birth ? new Date(`${details.date_of_birth}T12:00:00`) : new Date();
    setCalendarMonth(Number.isNaN(selectedDate.getTime()) ? new Date() : selectedDate);
    setCalendarVisible(false);
    setVisible(true);
  };

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert(t.profile.photoPermissionTitle, t.profile.photoPermissionMessage);
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
      if (!result.canceled && result.assets[0]) {
        setAvatarUri(result.assets[0].uri);
        setAvatarRemoved(false);
      }
    } catch (error) {
      showAlert(t.profile.saveFailed, error instanceof Error ? error.message : t.profile.saveFailed);
    }
  };

  const save = async () => {
    if (!user?.id) return;
    if (isPatient && birthDate.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate.trim())) {
      showAlert(t.profile.dataIncomplete, t.profile.dateFormat);
      return;
    }
    setSaving(true);
    let saveStage = 'menyiapkan perubahan profil';
    if (__DEV__) console.info('[PatientProfileSave] mulai', { patient: isPatient, profileId: user.id });
    try {
      let avatarUrl = avatarRemoved ? null : profile?.avatar_url ?? null;
      if (avatarUri) {
        saveStage = 'mengunggah foto profil';
        const extensionFromUri = avatarUri.split('.').pop()?.split('?')[0]?.toLowerCase();
        const extension = extensionFromUri === 'png' ? 'png' : extensionFromUri === 'webp' ? 'webp' : 'jpg';
        const mime = extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg';
        avatarUrl = await uploadStorageFileWithProgress({ uri: avatarUri, bucket: 'pulih-avatars', path: `${user.id}/${Date.now()}.${extension}`, contentType: mime, onProgress: () => undefined });
      }
      const values = {
        full_name: fullName.trim() || profile?.full_name || '',
        phone: phone.trim() || null,
        address: address.trim() || null,
        gender: isPatient ? gender || null : profile?.gender ?? null,
        avatar_url: avatarUrl,
        professional_title: isPatient ? profile?.professional_title ?? null : profession === 'Lainnya' ? customProfession.trim() : profession,
        updated_at: new Date().toISOString(),
      };
      if (isPatient) {
        saveStage = 'menyimpan data pasien';
        const { error } = await supabase.from('patient_details').upsert({
          patient_id: user.id,
          gender: gender || null,
          date_of_birth: birthDate.trim() || null,
          allergies: allergies.split('\n').map((item) => item.trim()).filter(Boolean),
        }, { onConflict: 'patient_id' });
        if (error) throw error;
      }
      saveStage = 'memperbarui profil';
      const { data: updatedProfile, error } = await supabase.from('profiles').update(values).eq('id', user.id).select('id').maybeSingle();
      if (error) throw error;
      if (!updatedProfile) throw new Error('Profil tidak berubah. Periksa izin akses database dan pastikan migrasi Supabase terbaru sudah diterapkan.');
      saveStage = 'memuat ulang profil';
      await refreshProfile();
      setVisible(false);
      setAvatarRemoved(false);
      setAvatarUri(null);
      await load();
      if (__DEV__) console.info('[PatientProfileSave] berhasil', { profileId: user.id });
      showAlert(t.profile.savedTitle, t.profile.savedMessage);
    } catch (error) {
      const saveError = error as { code?: string; message?: string; details?: string; hint?: string };
      const message = saveError?.message ?? String(error);
      console.error('[PatientProfileSave] gagal', {
        stage: saveStage,
        code: saveError?.code,
        message,
        details: saveError?.details,
        hint: saveError?.hint,
      });
      showAlert(`${t.profile.saveFailed} (${saveStage})`, message);
    } finally {
      setSaving(false);
    }
  };

  const requestSave = () => {
    Keyboard.dismiss();
    void save();
  };

  const chooseDate = (day: number) => {
    setBirthDate(`${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    setCalendarVisible(false);
  };

  const monthStartOffset = (calendarMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();

  const logout = async () => {
    try {
      await signOut();
      router.replace(isPatient ? '/auth/welcome' : '/auth/login');
    } catch (error) {
      showAlert(t.profile.signOutFailed, error instanceof Error ? error.message : t.profile.signOutFailed);
    }
  };

  const testMedicationNotification = async () => {
    setTestingNotification(true);
    try {
      await scheduleTestMedicationNotification();
      showAlert('Notifikasi uji dijadwalkan', 'Notifikasi dengan suara akan muncul dalam 10 detik. Kunci layar atau buka aplikasi lain untuk mengujinya.');
    } catch (error) {
      showAlert('Notifikasi belum aktif', error instanceof Error ? error.message : 'Tidak dapat menjadwalkan notifikasi.');
    } finally {
      setTestingNotification(false);
    }
  };

  if (loading) return <View style={[styles.loading, { paddingTop: insets.top }]}><ActivityIndicator color={Palette.primary} /></View>;

  return <View style={[styles.screen, { paddingTop: insets.top + Spacing.base }]}>
    <View style={styles.header}><View style={styles.headerCopy}><Text style={styles.title}>{t.profile.title}</Text><Text style={styles.subtitle}>{isPatient ? t.profile.subtitle : t.profile.adminSubtitle}</Text></View>
      <TouchableOpacity onPress={openEditor} style={styles.editButton} accessibilityRole="button"><Pencil size={16} color="#fff" /><Text style={styles.editButtonText}>{t.profile.editProfile}</Text></TouchableOpacity>
    </View>
    <ScrollView contentContainerStyle={[styles.content, wide && styles.contentWide]}>
      <View style={[styles.card, wide && styles.cardWide]}>
        <View style={styles.identity}>
          {displayedAvatar ? <Image source={{ uri: displayedAvatar }} style={styles.avatar} /> : <View style={styles.avatarPlaceholder}><UserRound size={30} color={Palette.primary} /></View>}
          <View style={styles.identityInfo}><Text style={styles.name}>{profile?.full_name || user?.email}</Text><Text style={styles.email}>{profile?.email || user?.email}</Text>
            {!isPatient && displayProfession ? <Text style={styles.profession}>{displayProfession}</Text> : null}
          </View>
        </View>
        <View style={styles.divider} />
        <View style={[styles.detailGrid, wide && styles.detailGridWide]}>
          <Detail label={t.profile.phone} value={profile?.phone || '—'} />
          {isPatient ? <>
            <Detail label={t.profile.gender} value={profile?.gender || '—'} />
            <Detail label={t.profile.dob} value={details?.date_of_birth || '—'} />
            {details?.blood_type ? <Detail label={t.profile.bloodType} value={details.blood_type} /> : null}
            <Detail label={t.profile.address} value={profile?.address || '—'} />
          </> : <Detail label={t.profile.professionLabel} value={displayProfession || '—'} />}
        </View>
      </View>
      {isPatient ? <>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Notifikasi obat</Text>
          <Text style={styles.muted}>Pengingat mengikuti jam obat yang tercatat. Uji suara dan izin notifikasi di ponsel ini.</Text>
          <TouchableOpacity style={{ minHeight: 44, marginTop: Spacing.md, paddingHorizontal: Spacing.md, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.md, backgroundColor: Palette.primary, opacity: testingNotification ? 0.55 : 1 }} disabled={testingNotification} onPress={() => void testMedicationNotification()} accessibilityRole="button">
            {testingNotification ? <ActivityIndicator color="#fff" /> : <Text style={{ ...Typography.button, color: '#fff' }}>Uji notifikasi (10 detik)</Text>}
          </TouchableOpacity>
        </View>
        <View style={styles.card}><Text style={styles.sectionTitle}>{t.profile.allergiesTitle}</Text>
          {details?.allergies?.length ? details.allergies.map((allergy, i) => <Text key={`${allergy}-${i}`} style={styles.listItem}>•  {allergy}</Text>) : <Text style={styles.muted}>{t.profile.noAllergies}</Text>}
        </View>
        <View style={styles.card}><Text style={styles.sectionTitle}>{t.profile.emergencyContactTitle}</Text>
          <Text style={styles.name}>{emergencyContact?.full_name || t.profile.emergencyContactFallback}</Text>
          <Text style={styles.muted}>{emergencyContact?.phone || t.profile.emergencyPhoneMissing}</Text>
        </View>
      </> : null}
      <TouchableOpacity style={styles.logoutButton} onPress={() => setConfirmLogout(true)}><LogOut size={17} color={Palette.danger} /><Text style={styles.logoutText}>{t.profile.signOut}</Text></TouchableOpacity>
    </ScrollView>

    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardAvoiding}>
      <Pressable style={[styles.backdrop, { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.sm }]} onPress={() => setVisible(false)}>
        <Pressable style={[styles.modal, wide && styles.modalWide]} onPress={(event) => event.stopPropagation()}>
          <View style={styles.modalHeader}><Text style={styles.modalTitle}>{t.profile.editProfile}</Text><TouchableOpacity onPress={() => setVisible(false)} style={styles.close} accessibilityLabel={t.profile.close}><X size={20} color={Palette.textMuted} /></TouchableOpacity></View>
          <ScrollView style={styles.formScroll} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
            <View style={styles.photoPickerRow}>
              {!avatarRemoved && (avatarUri || profile?.avatar_url) ? <Image source={{ uri: avatarUri ?? profile?.avatar_url ?? undefined }} style={styles.photoPreview} /> : <View style={styles.photoPreviewPlaceholder}><UserRound size={28} color={Palette.primary} /></View>}
              <TouchableOpacity style={styles.photoButton} onPress={() => void choosePhoto()}><Camera size={17} color={Palette.primary} /><Text style={styles.photoButtonText}>{t.profile.choosePhoto}</Text></TouchableOpacity>
              {!avatarRemoved && (avatarUri || profile?.avatar_url) ? <TouchableOpacity style={styles.removePhotoButton} onPress={() => { setAvatarUri(null); setAvatarRemoved(true); }} accessibilityRole="button"><Trash2 size={16} color={Palette.danger} /><Text style={styles.removePhotoText}>{t.profile.removePhoto}</Text></TouchableOpacity> : null}
            </View>
            <View style={[styles.formRow, wide && styles.formRowWide]}>
              <Field inRow={wide} label={t.profile.fullName} value={fullName} onChangeText={setFullName} />
              <Field inRow={wide} label={t.profile.emailReadOnly} value={profile?.email || user?.email || ''} editable={false} />
            </View>
            <View style={[styles.formRow, wide && styles.formRowWide]}>
              <Field inRow={wide} label={t.profile.phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              {isPatient ? <Field inRow={wide} label={t.profile.address} value={address} onChangeText={setAddress} /> : wide ? <View style={styles.fieldInRow} /> : null}
            </View>
            {isPatient ? <>
              <Text style={styles.label}>{t.profile.gender}</Text><View style={styles.options}>{GENDERS.map((item) => <Choice key={item} label={t.profile.genderOptions[item]} selected={gender === item} onPress={() => setGender(item)} />)}</View>
              <View style={styles.field}>
                <Text style={styles.label}>{t.profile.dob}</Text>
                <View style={styles.dateActions}>
                  <TouchableOpacity style={styles.dateButton} onPress={() => setCalendarVisible((open) => !open)} accessibilityRole="button">
                    <Text style={[styles.dateText, !birthDate && styles.datePlaceholder]}>{birthDate ? new Date(`${birthDate}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : t.profile.chooseDate}</Text>
                    <Text style={styles.calendarIcon}>▦</Text>
                  </TouchableOpacity>
                  {!!birthDate && <TouchableOpacity style={styles.clearDateButton} onPress={() => setBirthDate('')} accessibilityLabel={t.profile.clearDate}><X size={18} color={Palette.textMuted} /></TouchableOpacity>}
                </View>
                {calendarVisible && <View style={styles.calendar}>
                  <View style={styles.calendarHeader}>
                    <TouchableOpacity style={styles.calendarArrow} onPress={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}><ChevronLeft size={20} color={Palette.primary} /></TouchableOpacity>
                    <Text style={styles.calendarTitle}>{calendarMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</Text>
                    <TouchableOpacity style={styles.calendarArrow} onPress={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}><ChevronRight size={20} color={Palette.primary} /></TouchableOpacity>
                  </View>
                  <View style={styles.calendarGrid}>{['S', 'S', 'R', 'K', 'J', 'S', 'M'].map((day, index) => <Text key={`${day}-${index}`} style={styles.weekday}>{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][index]}</Text>)}</View>
                  <View style={styles.calendarGrid}>
                    {Array.from({ length: monthStartOffset }, (_, index) => <View key={`empty-${index}`} style={styles.calendarDay} />)}
                    {Array.from({ length: daysInMonth }, (_, index) => { const day = index + 1; const value = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`; return <TouchableOpacity key={value} style={[styles.calendarDay, birthDate === value && styles.calendarDaySelected]} onPress={() => chooseDate(day)}><Text style={[styles.calendarDayText, birthDate === value && styles.calendarDayTextSelected]}>{day}</Text></TouchableOpacity>; })}
                  </View>
                </View>}
              </View>
              <Field label={t.profile.allergiesInput} value={allergies} onChangeText={setAllergies} multiline placeholder={t.profile.allergiesPlaceholder} />
            </> : <>
              <Text style={styles.label}>{t.profile.professionLabel}</Text><View style={styles.options}>{PROFESSIONS.map((item) => <Choice key={item} label={t.profile.professionOptions[item]} selected={profession === item} onPress={() => setProfession(item)} />)}</View>
              {profession === 'Lainnya' ? <Field label={t.profile.customProfession} value={customProfession} onChangeText={setCustomProfession} /> : null}
              <Text style={styles.helper}>{t.profile.emailCannotChange}</Text>
            </>}
          </ScrollView>
          <View style={styles.modalFooter}><TouchableOpacity disabled={saving} onPress={requestSave} style={[styles.saveButton, saving && styles.disabled]}><Text style={styles.saveText}>{saving ? t.profile.saving : t.profile.save}</Text></TouchableOpacity></View>
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
    </Modal>
    <ConfirmDialog visible={confirmLogout} title={t.profile.signOutConfirmTitle} message={t.profile.signOutConfirmMsg} confirmLabel={t.profile.signOut} busy={false} onCancel={() => setConfirmLogout(false)} onConfirm={() => { setConfirmLogout(false); void logout(); }} />
  </View>;
}

function Detail({ label, value }: { label: string; value: string }) { return <View style={styles.detail}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value}</Text></View>; }
function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) { return <TouchableOpacity onPress={onPress} style={[styles.choice, selected && styles.choiceSelected]}><Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text></TouchableOpacity>; }
function Field(props: { inRow?: boolean; label: string; value: string; onChangeText?: (value: string) => void; placeholder?: string; multiline?: boolean; editable?: boolean; keyboardType?: 'default' | 'phone-pad' }) { return <View style={[styles.field, props.inRow && styles.fieldInRow]}><Text style={styles.label}>{props.label}</Text><TextInput value={props.value} onChangeText={props.onChangeText} editable={props.editable ?? true} placeholder={props.placeholder} placeholderTextColor={Palette.textMuted} multiline={props.multiline} keyboardType={props.keyboardType} textAlignVertical={props.multiline ? 'top' : 'center'} style={[styles.input, props.multiline && styles.inputMultiline, props.editable === false && styles.readOnly]} /></View>; }

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.background }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingBottom: Spacing.md, gap: Spacing.md }, headerCopy: { flex: 1 }, title: { ...Typography.headingL, color: Palette.textPrimary }, subtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 3 },
  editButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: Spacing.md, borderRadius: Radius.md, backgroundColor: Palette.primary }, editButtonText: { ...Typography.bodyS, color: '#fff', fontWeight: '700' },
  content: { padding: Spacing.base, paddingTop: 0, paddingBottom: Spacing.xxxl, gap: Spacing.md }, contentWide: { maxWidth: 1120, width: '100%', alignSelf: 'center' }, card: { padding: Spacing.base, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.lg }, cardWide: { padding: Spacing.lg }, identity: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md }, avatar: { width: 68, height: 68, borderRadius: 34, backgroundColor: Palette.primaryLight }, avatarPlaceholder: { width: 68, height: 68, borderRadius: 34, backgroundColor: Palette.primaryLight, alignItems: 'center', justifyContent: 'center' }, identityInfo: { flex: 1 }, name: { ...Typography.headingM, color: Palette.textPrimary }, email: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 3 }, profession: { ...Typography.bodyS, color: Palette.primary, marginTop: 5, fontWeight: '700' }, divider: { height: 1, backgroundColor: Palette.border, marginVertical: Spacing.md }, detailGrid: { gap: Spacing.md }, detailGridWide: { flexDirection: 'row', flexWrap: 'wrap' }, detail: { minWidth: 180, flex: 1 }, detailLabel: { ...Typography.caption, color: Palette.textMuted }, detailValue: { ...Typography.bodyM, color: Palette.textPrimary, marginTop: 3 }, sectionTitle: { ...Typography.headingS, color: Palette.textPrimary, marginBottom: Spacing.sm }, muted: { ...Typography.bodyS, color: Palette.textSecondary }, listItem: { ...Typography.bodyS, color: Palette.textPrimary, marginTop: Spacing.xs }, logoutButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Palette.dangerLight, borderRadius: Radius.md }, logoutText: { ...Typography.bodyS, color: Palette.danger, fontWeight: '700' },
  keyboardAvoiding: { flex: 1 }, backdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.base, backgroundColor: '#0008' }, modal: { width: '100%', maxWidth: 600, maxHeight: '94%', overflow: 'hidden', backgroundColor: Palette.background, borderRadius: Radius.lg }, modalWide: { maxWidth: 900 }, modalHeader: { minHeight: 58, paddingHorizontal: Spacing.base, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: Palette.border }, modalTitle: { ...Typography.headingM, color: Palette.textPrimary }, close: { width: 38, height: 38, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.surface }, formScroll: { flexShrink: 1 }, form: { padding: Spacing.base, paddingBottom: Spacing.lg }, formRow: { flexDirection: 'column', gap: Spacing.md }, formRowWide: { flexDirection: 'row' }, field: { marginTop: Spacing.md }, fieldInRow: { flex: 1, minWidth: 0 }, label: { ...Typography.caption, color: Palette.textSecondary, marginBottom: 6 }, input: { minHeight: 46, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, backgroundColor: Palette.surface, color: Palette.textPrimary }, inputMultiline: { minHeight: 100, paddingVertical: Spacing.sm }, readOnly: { opacity: 0.65 }, options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.sm }, choice: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, alignSelf: 'flex-start', justifyContent: 'center', borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, backgroundColor: Palette.surface }, choiceSelected: { borderColor: Palette.primary, backgroundColor: Palette.primaryLight }, choiceText: { ...Typography.caption, color: Palette.textSecondary }, choiceTextSelected: { color: Palette.primary, fontWeight: '700' }, photoPickerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.md }, photoPreview: { width: 68, height: 68, borderRadius: 34 }, photoPreviewPlaceholder: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.primaryLight }, photoButton: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: Radius.md, backgroundColor: Palette.primaryLight }, photoButtonText: { ...Typography.bodyS, color: Palette.primary, fontWeight: '700' }, removePhotoButton: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm }, removePhotoText: { ...Typography.caption, color: Palette.danger, fontWeight: '700' }, dateActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs }, dateButton: { flex: 1, minHeight: 46, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, backgroundColor: Palette.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, dateText: { ...Typography.bodyS, color: Palette.textPrimary }, datePlaceholder: { color: Palette.textMuted }, calendarIcon: { color: Palette.primary, fontSize: 18 }, clearDateButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' }, calendar: { marginTop: Spacing.sm, padding: Spacing.sm, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, backgroundColor: Palette.surface }, calendarHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm }, calendarArrow: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.md, backgroundColor: Palette.background }, calendarTitle: { ...Typography.bodyM, color: Palette.textPrimary, fontWeight: '700', textTransform: 'capitalize' }, calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' }, weekday: { width: '14.2857%', textAlign: 'center', paddingVertical: Spacing.xs, ...Typography.caption, color: Palette.textMuted }, calendarDay: { width: '14.2857%', height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.full }, calendarDaySelected: { backgroundColor: Palette.primary }, calendarDayText: { ...Typography.bodyS, color: Palette.textPrimary }, calendarDayTextSelected: { color: '#FFFFFF', fontWeight: '700' }, helper: { ...Typography.caption, color: Palette.textMuted, marginTop: Spacing.md }, modalFooter: { padding: Spacing.md, borderTopWidth: 1, borderColor: Palette.border, backgroundColor: Palette.background }, saveButton: { minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.md, backgroundColor: Palette.primary }, saveText: { ...Typography.button, color: '#fff' }, disabled: { opacity: 0.55 },
});
