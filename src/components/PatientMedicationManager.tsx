import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, Trash2, X, Pencil } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import type { MedicationRow } from '@/types/database';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useLanguage } from '@/context/LanguageContext';
import { useResponsive } from '@/hooks/useResponsive';
import { showAlert } from '@/utils/alert';

const FORMS = ['Tablet', 'Kapsul', 'Cairan', 'Inhaler', 'Tetes', 'Injeksi', 'Lainnya'];
const FREQUENCIES = ['Sekali sehari', '2 kali sehari', '3 kali sehari', '4 kali sehari', 'Sesuai kebutuhan'];
const INSTRUCTIONS = ['Sebelum makan', 'Sesudah makan', 'Bersama makanan', 'Saat perut kosong', 'Sebelum tidur', 'Sesuai resep dokter'];
const TIME_OPTIONS = Array.from({ length: 24 }, (_, index) => `${String(index).padStart(2, '0')}:00`);
const expectedTimes = (value: string) => ({ 'Sekali sehari': 1, '1 kali sehari': 1, 'Once daily': 1, '2 kali sehari': 2, 'Twice daily': 2, '3 kali sehari': 3, 'Three times daily': 3, '4 kali sehari': 4, 'Four times daily': 4, 'Setiap 8 jam': 3, 'Every 8 hours': 3, 'Setiap 12 jam': 2, 'Every 12 hours': 2 } as Record<string, number>)[value];
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

function estimateActiveIngredient(concentration: string, dose: string) {
  const strength = concentration.match(/([\d.,]+)\s*(mg|mcg|g)\s*\/\s*([\d.,]+)\s*(mL|ml|tablet|butir|kapsul)/i);
  const amount = dose.match(/([\d.,]+)\s*(mL|ml|tablet|butir|kapsul)/i);
  if (!strength || !amount || strength[4].toLowerCase() !== amount[2].toLowerCase()) return null;
  const number = (value: string) => Number(value.replace(',', '.'));
  const result = number(strength[1]) * number(amount[1]) / number(strength[3]);
  if (!Number.isFinite(result)) return null;
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(result)} ${strength[2]} zat aktif per dosis`;
}

export function PatientMedicationManager({ patientId, patientName }: { patientId: string; patientName: string }) {
  const insets = useSafeAreaInsets();
  const { wide } = useResponsive();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [rows, setRows] = useState<MedicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MedicationRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [editing, setEditing] = useState<MedicationRow | null>(null);
  const [name, setName] = useState('');
  const [form, setForm] = useState('Tablet');
  const [dosage, setDosage] = useState('');
  const [concentration, setConcentration] = useState('');
  const [frequency, setFrequency] = useState('1 kali sehari');
  const [times, setTimes] = useState('08:00');
  const [instructions, setInstructions] = useState('Sesuai resep dokter');
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState('');
  const [stock, setStock] = useState('30');
  const [totalStock, setTotalStock] = useState('30');
  const [notes, setNotes] = useState('');
  const [picker, setPicker] = useState<{ title: string; options: string[]; onSelect: (value: string) => void } | null>(null);
  const doseEstimate = estimateActiveIngredient(concentration, dosage);

  const loadRows = useCallback(async () => {
    if (__DEV__) console.info('[AdminPatientMedication] load started', { patientSelected: Boolean(patientId), timestamp: new Date().toISOString() });
    const { data, error } = await supabase.from('medications').select('*').eq('patient_id', patientId).order('created_at', { ascending: false });
    if (error) {
      if (__DEV__) console.error('[AdminPatientMedication] load failed', { code: error.code, message: error.message });
      showAlert(t.admin.loadFailed, error.message);
    } else {
      const list = (data as MedicationRow[] | null) ?? [];
      if (__DEV__) console.info('[AdminPatientMedication] load completed', { medicationCount: list.length, timestamp: new Date().toISOString() });
      setRows(list);
    }
    setLoading(false);
  }, [patientId, t.admin.loadFailed]);

  useEffect(() => {
    const timer = setTimeout(() => { void loadRows(); }, 0);
    return () => clearTimeout(timer);
  }, [loadRows]);
  useEffect(() => {
    const channel = supabase.channel(`patient-medications-${patientId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medications', filter: `patient_id=eq.${patientId}` }, () => { void loadRows(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loadRows, patientId]);

  const reset = () => {
    setEditing(null);
    setName(''); setForm('Tablet'); setDosage(''); setConcentration('');
    setFrequency('1 kali sehari'); setTimes('08:00'); setInstructions('Sesuai resep dokter');
    setStartDate(today()); setEndDate(''); setStock('30'); setTotalStock('30'); setNotes('');
  };

  const openNew = () => { reset(); setVisible(true); };
  const openEdit = (row: MedicationRow) => {
    setEditing(row); setName(row.name); setForm(row.form === 'Liquid' ? 'Cairan' : row.form); setDosage(row.dosage);
    setConcentration(row.concentration ?? ''); setFrequency(row.frequency);
    setTimes(row.schedule_times.join(', ')); setInstructions(row.instructions ?? '');
    setStartDate(row.start_date); setEndDate(row.end_date ?? '');
    setStock(String(row.current_stock)); setTotalStock(String(row.total_stock)); setNotes(row.notes ?? ''); setVisible(true);
  };

  const save = async () => {
    const scheduleTimes = times.split(',').map((time) => time.trim()).filter((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time));
    const currentStock = Number.parseFloat(stock.replace(',', '.'));
    const parsedTotalStock = Number.parseFloat(totalStock.replace(',', '.'));
    if (!name.trim() || !dosage.trim() || !scheduleTimes.length || (expectedTimes(frequency) !== undefined && scheduleTimes.length !== expectedTimes(frequency)) || !Number.isFinite(currentStock) || currentStock < 0 || !Number.isFinite(parsedTotalStock) || parsedTotalStock < currentStock || (form === 'Cairan' && !/^\s*\d+([.,]\d+)?\s*ml\b/i.test(dosage))) {
      showAlert(t.admin.dataIncomplete, t.admin.patientMedicationRequired);
      return;
    }
    setSaving(true);
    const values = {
      patient_id: patientId,
      prescribed_by: user?.id ?? null,
      name: name.trim(),
      category: 'Resep pasien',
      dosage: dosage.trim(),
      concentration: concentration.trim() || null,
      form,
      frequency: frequency.trim() || 'Sesuai jadwal',
      schedule_times: [...new Set(scheduleTimes)].sort(),
      instructions: instructions.trim(),
      start_date: startDate.trim() || today(),
      end_date: endDate.trim() || null,
      current_stock: currentStock,
      total_stock: parsedTotalStock,
      notes: notes.trim() || null,
    };
    const result = editing
      ? await supabase.from('medications').update(values).eq('id', editing.id)
      : await supabase.from('medications').insert(values).select('id').single();
    if (result.error) {
      setSaving(false);
      if (__DEV__) console.error('[AdminPatientMedication] save failed', { patientSelected: Boolean(patientId), code: result.error.code, message: result.error.message });
      showAlert(t.admin.saveFailed, result.error.message);
      return;
    }
    if (__DEV__) console.info('[AdminPatientMedication] save completed', { patientSelected: Boolean(patientId), editing: Boolean(editing), timestamp: new Date().toISOString() });
    const medicationId = editing?.id ?? (result.data as { id: string } | null)?.id;
    if (medicationId && values.start_date <= today() && (!values.end_date || values.end_date >= today())) {
      const { error } = await supabase.from('medication_logs').upsert(
        values.schedule_times.map((scheduled_time) => ({ medication_id: medicationId, patient_id: patientId, scheduled_date: today(), scheduled_time, status: 'pending' as const })),
        { onConflict: 'medication_id,scheduled_date,scheduled_time', ignoreDuplicates: true },
      );
      if (error) showAlert(t.admin.scheduleCreateFailed, error.message);
    }
    setSaving(false); setVisible(false); await loadRows();
  };
  const requestSave = () => {
    const validTimes = times.split(',').map((time) => time.trim()).filter((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time));
    const currentStock = Number.parseFloat(stock.replace(',', '.'));
    const totalStockValue = Number.parseFloat(totalStock.replace(',', '.'));
    if (!name.trim() || !dosage.trim() || !validTimes.length || (expectedTimes(frequency) !== undefined && validTimes.length !== expectedTimes(frequency)) || !Number.isFinite(currentStock) || currentStock < 0 || !Number.isFinite(totalStockValue) || totalStockValue < currentStock || (form === 'Cairan' && !/^\s*\d+([.,]\d+)?\s*ml\b/i.test(dosage))) {
      showAlert(t.admin.dataIncomplete, t.admin.patientMedicationRequired); return;
    }
    setConfirmSave(true);
  };

  const remove = (row: MedicationRow) => setPendingDelete(row);
  const confirmRemove = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    const { data, error } = await supabase.from('medications').delete().eq('id', pendingDelete.id).select('id').maybeSingle();
    setDeleting(false);
    if (error) { showAlert(t.admin.deleteFailed, error.message); return; }
    if (!data) { showAlert(t.admin.deleteFailed, t.admin.deleteNoRows); return; }
    setPendingDelete(null); showAlert(t.admin.deleteSuccess, pendingDelete.name); await loadRows();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.sectionHeader}>
        <View style={styles.headerText}><Text style={styles.title}>Obat pasien</Text><Text style={styles.subtitle}>{patientName}</Text></View>
        <TouchableOpacity style={styles.addButton} onPress={openNew} accessibilityRole="button" accessibilityLabel="Tambah obat"><Plus color="#fff" size={20} /></TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator color={Palette.primary} style={{ marginTop: 28 }} /> : (
        <ScrollView contentContainerStyle={styles.list}>
          {!rows.length ? <Text style={styles.empty}>{t.admin.noPatientMedication}</Text> : rows.map((row) => (
            <View key={row.id} style={styles.card}>
              <TouchableOpacity style={styles.cardContent} onPress={() => openEdit(row)}>
                <Text style={styles.cardTitle}>{row.name}</Text>
                <Text style={styles.body}>{row.dosage} · {row.form}{row.concentration ? ` · ${row.concentration}` : ''}</Text>
                <Text style={styles.meta}>Stok: {row.current_stock} {row.form === 'Cairan' ? 'ml' : 'dosis'}</Text>
                <Text style={styles.meta}>{row.frequency} · {row.schedule_times.join(', ')}</Text>
                <Text style={styles.meta}>{row.instructions || t.admin.noExtraInstructions}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => openEdit(row)} style={styles.editButton} accessibilityRole="button" accessibilityLabel={`Ubah ${row.name}`}><Pencil size={16} color={Palette.primary} /><Text style={styles.editText}>Ubah</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => remove(row)} style={styles.deleteButton} accessibilityLabel={`Hapus ${row.name}`}><Trash2 size={18} color={Palette.danger} /></TouchableOpacity>
            </View>
          ))}
          <Text style={styles.notice}>{t.admin.clinicalDoseNotice}</Text>
        </ScrollView>
      )}

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <Pressable style={[styles.dialog, { maxHeight: '88%', marginTop: insets.top, marginBottom: insets.bottom }]} onPress={(event) => event.stopPropagation()}>
            <View style={styles.dialogHeader}><Text style={styles.dialogTitle}>{editing ? `${t.admin.edit} ${t.admin.medicationTitle.toLowerCase()}` : `${t.admin.add} ${t.admin.medicationTitle.toLowerCase()}`}</Text><TouchableOpacity style={styles.closeButton} onPress={() => setVisible(false)} accessibilityLabel={t.admin.close}><X size={20} color={Palette.textMuted} /></TouchableOpacity></View>
            <ScrollView style={styles.formScroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
              <Field label={t.admin.medicineName} value={name} onChangeText={setName} placeholder={t.admin.medicationNamePlaceholder} />
              <SelectField label={t.admin.form} value={form} onPress={() => setPicker({ title: t.admin.form, options: FORMS, onSelect: setForm })} />
              <View style={[styles.twoColumns, !wide && styles.oneColumn]}><Field inRow={wide} label={form === 'Cairan' ? 'Dosis per minum (ml)' : t.admin.tabletDose} value={dosage} onChangeText={setDosage} placeholder={form === 'Cairan' ? 'Contoh: 5 ml' : undefined} keyboardType={form === 'Cairan' ? 'decimal-pad' : 'default'} /><Field inRow={wide} label={t.admin.concentration} value={concentration} onChangeText={setConcentration} placeholder={t.admin.strengthExample} /></View>
              {form === 'Cairan' ? <Text style={styles.estimate}>Masukkan dosis dengan satuan ml, misalnya 5 ml. Stok botol juga dicatat dalam ml.</Text> : null}
              {doseEstimate ? <Text style={styles.estimate}>{t.admin.estimatedAmount}{doseEstimate}. {t.admin.calculationNotice}</Text> : null}
              <SelectField label={t.admin.frequency} value={frequency} onPress={() => setPicker({ title: t.admin.frequency, options: FREQUENCIES, onSelect: setFrequency })} />
              <View style={styles.field}><Text style={styles.label}>{t.admin.schedule} · pilih jam</Text><View style={styles.chips}>{TIME_OPTIONS.map((time) => { const selected = times.split(',').map((item) => item.trim()).includes(time); return <TouchableOpacity key={time} onPress={() => { const next = selected ? times.split(',').map((item) => item.trim()).filter((item) => item !== time) : [...times.split(',').map((item) => item.trim()).filter(Boolean), time]; setTimes([...new Set(next)].sort().join(', ')); }} style={[styles.chip, selected && styles.chipSelected]}><Text style={[styles.chipText, selected && styles.chipTextSelected]}>{time}</Text></TouchableOpacity>; })}</View></View>
              <SelectField label={t.admin.instructions} value={instructions} onPress={() => setPicker({ title: t.admin.instructions, options: INSTRUCTIONS, onSelect: setInstructions })} />
              <View style={[styles.twoColumns, !wide && styles.oneColumn]}><Field inRow={wide} label={t.admin.startDateShort} value={startDate} onChangeText={setStartDate} /><Field inRow={wide} label={t.admin.endDateShort} value={endDate} onChangeText={setEndDate} /></View>
              <View style={[styles.twoColumns, !wide && styles.oneColumn]}><Field inRow={wide} label={form === 'Cairan' ? 'Sisa stok (ml)' : t.admin.stock} value={stock} onChangeText={setStock} keyboardType={form === 'Cairan' ? 'decimal-pad' : 'number-pad'} /><Field inRow={wide} label={form === 'Cairan' ? 'Total isi botol (ml)' : t.admin.initialStock} value={totalStock} onChangeText={setTotalStock} keyboardType={form === 'Cairan' ? 'decimal-pad' : 'number-pad'} /></View>
              <Field label={t.admin.notes} value={notes} onChangeText={setNotes} multiline />
            </ScrollView>
            <View style={styles.modalFooter}><TouchableOpacity disabled={saving} onPress={requestSave} style={[styles.saveButton, saving && { opacity: 0.6 }]}><Text style={styles.saveText}>{saving ? t.admin.saving : t.admin.save}</Text></TouchableOpacity></View>
          </Pressable>
        </Pressable>
      </Modal>
      <Modal visible={Boolean(picker)} transparent animationType="fade" onRequestClose={() => setPicker(null)}><Pressable style={styles.backdrop} onPress={() => setPicker(null)}><Pressable style={styles.pickerDialog} onPress={(event) => event.stopPropagation()}><Text style={styles.dialogTitle}>{picker?.title}</Text><ScrollView>{picker?.options.map((option) => <TouchableOpacity key={option} style={styles.pickerOption} onPress={() => { picker.onSelect(option); setPicker(null); }}><Text style={styles.pickerOptionText}>{option}</Text></TouchableOpacity>)}</ScrollView><TouchableOpacity onPress={() => setPicker(null)} style={styles.cancelPicker}><Text style={styles.close}>Tutup</Text></TouchableOpacity></Pressable></Pressable></Modal>
      <ConfirmDialog visible={Boolean(pendingDelete)} title={t.admin.confirmDeleteTitle} message={`${pendingDelete?.name ?? ''}. ${t.admin.deleteConfirm}`} busy={deleting} onCancel={() => setPendingDelete(null)} onConfirm={() => void confirmRemove()} />
      <ConfirmDialog visible={confirmSave} title={t.admin.confirmSaveMedication} message={t.admin.saveMedicationConfirm} confirmLabel={t.admin.save} intent="primary" busy={saving} onCancel={() => setConfirmSave(false)} onConfirm={() => { setConfirmSave(false); void save(); }} />
    </View>
  );
}

function Field(props: { inRow?: boolean; label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; keyboardType?: 'default' | 'number-pad' | 'decimal-pad'; multiline?: boolean }) {
  return <View style={[styles.field, props.inRow && styles.fieldInRow]}><Text style={styles.label}>{props.label}</Text><TextInput value={props.value} onChangeText={props.onChangeText} placeholder={props.placeholder} placeholderTextColor={Palette.textMuted} keyboardType={props.keyboardType} multiline={props.multiline} textAlignVertical={props.multiline ? 'top' : 'center'} style={[styles.input, props.multiline && styles.multiline]} /></View>;
}

function SelectField({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return <TouchableOpacity onPress={onPress} style={styles.field}><Text style={styles.label}>{label}</Text><View style={styles.selectInput}><Text style={styles.selectText}>{value || 'Pilih'}</Text><Text style={styles.selectChevron}>⌄</Text></View></TouchableOpacity>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.background },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.base },
  headerText: { flex: 1 }, title: { ...Typography.headingL, color: Palette.textPrimary }, subtitle: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: 3 },
  addButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.md, backgroundColor: Palette.primary },
  list: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxxl, gap: Spacing.sm },
  empty: { ...Typography.bodyM, color: Palette.textSecondary, textAlign: 'center', padding: Spacing.xl },
  card: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, backgroundColor: Palette.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border },
  cardContent: { flex: 1, gap: 4 }, cardTitle: { ...Typography.bodyM, fontWeight: '700', color: Palette.textPrimary }, body: { ...Typography.bodyS, color: Palette.textSecondary }, meta: { ...Typography.caption, color: Palette.textMuted },
  deleteButton: { padding: Spacing.sm }, editButton: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: Spacing.sm, borderWidth: 1, borderColor: Palette.primaryLight, borderRadius: Radius.md, backgroundColor: Palette.primaryLight }, editText: { ...Typography.caption, color: Palette.primary, fontWeight: '700' }, notice: { ...Typography.caption, color: Palette.textMuted, marginTop: Spacing.sm, lineHeight: 18 },
  backdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', alignItems: 'center', padding: Spacing.base },
  dialog: { width: '100%', maxWidth: 560, backgroundColor: Palette.background, borderRadius: Radius.lg, overflow: 'hidden' },
  dialogHeader: { minHeight: 56, paddingHorizontal: Spacing.base, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: Palette.border }, closeButton: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.background },
  dialogTitle: { ...Typography.headingM, color: Palette.textPrimary }, close: { ...Typography.bodyM, color: Palette.primary },
  formScroll: { flexShrink: 1 }, form: { padding: Spacing.base, paddingBottom: Spacing.xl }, field: { marginBottom: Spacing.md }, fieldInRow: { flex: 1, minWidth: 0 }, label: { ...Typography.caption, color: Palette.textSecondary, marginBottom: 6 },
  input: { height: 44, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, color: Palette.textPrimary, backgroundColor: Palette.surface }, multiline: { height: 84, paddingVertical: Spacing.sm }, estimate: { ...Typography.caption, color: Palette.primary, marginTop: -Spacing.xs, marginBottom: Spacing.md },
  twoColumns: { flexDirection: 'row', gap: Spacing.sm }, oneColumn: { flexDirection: 'column' }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.md },
  chip: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, alignSelf: 'flex-start', justifyContent: 'center', borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface }, chipSelected: { borderColor: Palette.primary, backgroundColor: Palette.primaryLight }, chipText: { ...Typography.caption, color: Palette.textSecondary }, chipTextSelected: { color: Palette.primary, fontWeight: '700' },
  modalFooter: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderTopWidth: 1, borderColor: Palette.border, backgroundColor: Palette.background },
  saveButton: { paddingVertical: Spacing.md, alignItems: 'center', borderRadius: Radius.md, backgroundColor: Palette.primary }, saveText: { ...Typography.button, color: '#fff' },
  selectInput: { height: 44, paddingHorizontal: Spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, backgroundColor: Palette.surface }, selectText: { ...Typography.bodyM, color: Palette.textPrimary }, selectChevron: { fontSize: 20, color: Palette.textSecondary },
  pickerDialog: { width: '100%', maxWidth: 420, maxHeight: '75%', backgroundColor: Palette.background, borderRadius: Radius.lg, padding: Spacing.base, gap: Spacing.sm }, pickerOption: { paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Palette.border }, pickerOptionText: { ...Typography.bodyM, color: Palette.textPrimary }, cancelPicker: { alignItems: 'flex-end', paddingVertical: Spacing.sm },
});
