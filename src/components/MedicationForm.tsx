import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Plus, Trash2, Check, Clock } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/LanguageContext';
import { medicationFormLabel, medicationFrequencyLabel, medicationInstructionLabel } from '@/utils/medication';
import { showAlert } from '@/utils/alert';
import {
  Medication,
  MedicationFormType,
  MedicationFrequency,
  MedicationInstruction,
} from '@/types/medication';

interface MedicationFormProps {
  initialValues?: Partial<Medication>;
  onSubmit: (data: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDelete?: () => void;
  submitLabel?: string;
}

const FORMS: MedicationFormType[] = [
  'Tablet',
  'Capsule',
  'Liquid',
  'Inhaler',
  'Injection',
  'Drops',
  'Patch',
];

const FREQUENCIES: MedicationFrequency[] = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Four times daily',
  'Every 8 hours',
  'Every 12 hours',
  'As needed',
];

const INSTRUCTIONS: MedicationInstruction[] = [
  'After food',
  'With food',
  'Before food',
  'Empty stomach',
  'Before sleep',
  'As directed by physician',
];

const COMMON_TIME_PRESETS = ['07:00', '08:00', '12:00', '14:00', '18:00', '20:00', '21:00'];

export const MedicationForm: React.FC<MedicationFormProps> = ({
  initialValues,
  onSubmit,
  onDelete,
  submitLabel,
}) => {
  const { t, language } = useLanguage();
  const effectiveSubmitLabel = submitLabel || (initialValues?.id ? t.medication.updatePrescription : t.medication.saveAndActivate);

  const [name, setName] = useState(initialValues?.name || '');
  const [category, setCategory] = useState(initialValues?.category || '');
  const [dosage, setDosage] = useState(initialValues?.dosage || '');
  const [form, setForm] = useState<MedicationFormType>(initialValues?.form || 'Tablet');
  const [frequency, setFrequency] = useState<MedicationFrequency>(
    initialValues?.frequency || 'Once daily'
  );
  const [scheduleTimes, setScheduleTimes] = useState<string[]>(
    initialValues?.scheduleTimes && initialValues.scheduleTimes.length > 0
      ? initialValues.scheduleTimes
      : ['08:00']
  );
  const [newTimeInput, setNewTimeInput] = useState('');
  const [startDate, setStartDate] = useState(
    initialValues?.startDate || new Date().toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(initialValues?.endDate || '');
  const [instructions, setInstructions] = useState<MedicationInstruction>(
    initialValues?.instructions || 'After food'
  );
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [remainingDoses, setRemainingDoses] = useState(
    initialValues?.remainingDoses !== undefined ? String(initialValues.remainingDoses) : '30'
  );
  const [totalDoses, setTotalDoses] = useState(
    initialValues?.totalDoses !== undefined ? String(initialValues.totalDoses) : '30'
  );
  const [prescribedBy, setPrescribedBy] = useState(initialValues?.prescribedBy || '');

  const handleAddScheduleTime = (time: string) => {
    if (!time) return;
    if (!scheduleTimes.includes(time)) {
      setScheduleTimes((prev) => [...prev, time].sort());
    }
    setNewTimeInput('');
  };

  const handleRemoveScheduleTime = (timeToRemove: string) => {
    if (scheduleTimes.length <= 1) {
      showAlert(
        t.common.required,
        language === 'id'
          ? 'Obat memerlukan setidaknya satu jadwal waktu minum.'
          : 'A medication requires at least one schedule time.'
      );
      return;
    }
    setScheduleTimes((prev) => prev.filter((t) => t !== timeToRemove));
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      showAlert(
        t.common.required,
        language === 'id' ? 'Silakan masukkan nama obat.' : 'Please enter the medication name.'
      );
      return;
    }
    if (!dosage.trim()) {
      showAlert(
        t.common.required,
        language === 'id'
          ? 'Silakan masukkan spesifikasi dosis (cth: 5 mg, 1 puff).'
          : 'Please enter prescribed dosage (e.g., 5 mg, 1 puff).'
      );
      return;
    }
    if (scheduleTimes.length === 0) {
      showAlert(
        t.common.required,
        language === 'id'
          ? 'Silakan tentukan minimal satu jadwal waktu minum.'
          : 'Please specify at least one scheduled time.'
      );
      return;
    }

    onSubmit({
      name: name.trim(),
      category: category.trim() || (language === 'id' ? 'Obat Umum' : 'General Medication'),
      dosage: dosage.trim(),
      form,
      frequency,
      scheduleTimes,
      startDate: startDate.trim(),
      endDate: endDate.trim() ? endDate.trim() : null,
      instructions,
      notes: notes.trim(),
      remainingDoses: parseInt(remainingDoses, 10) || 30,
      totalDoses: parseInt(totalDoses, 10) || 30,
      prescribedBy: prescribedBy.trim() || undefined,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* 1. Medication Name */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>
          {t.medication.formName} <Text style={styles.requiredStar}>*</Text>
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Contoh: Amlodipin, Metformin"
          placeholderTextColor={Palette.textMuted}
          style={styles.textInput}
        />
      </View>

      {/* 2. Category & Prescribed By */}
      <View style={styles.rowTwoCols}>
        <View style={[styles.fieldGroup, { flex: 1, marginRight: Spacing.sm }]}>
          <Text style={styles.fieldLabel}>{t.medication.formCategory}</Text>
          <TextInput
            value={category}
            onChangeText={setCategory}
            placeholder="Contoh: obat tekanan darah"
            placeholderTextColor={Palette.textMuted}
            style={styles.textInput}
          />
        </View>

        <View style={[styles.fieldGroup, { flex: 1 }]}>
          <Text style={styles.fieldLabel}>{t.medication.formDoctor}</Text>
          <TextInput
            value={prescribedBy}
            onChangeText={setPrescribedBy}
            placeholder="Contoh: dr. Siti Rahma"
            placeholderTextColor={Palette.textMuted}
            style={styles.textInput}
          />
        </View>
      </View>

      {/* 3. Dosage */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>
          {t.medication.formDosage} <Text style={styles.requiredStar}>*</Text>
        </Text>
        <TextInput
          value={dosage}
          onChangeText={setDosage}
          placeholder="Contoh: 5 mg, 1 semprot, 10 mL"
          placeholderTextColor={Palette.textMuted}
          style={styles.textInput}
        />
      </View>

      {/* 4. Medication Form */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t.medication.formPhysicalForm}</Text>
        <View style={styles.chipRow}>
          {FORMS.map((f) => {
            const isSelected = form === f;
            return (
              <TouchableOpacity
                key={f}
                activeOpacity={0.7}
                onPress={() => setForm(f)}
                style={[styles.chip, isSelected && styles.chipActive]}>
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{medicationFormLabel(f)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 5. Frequency */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t.medication.formFrequency}</Text>
        <View style={styles.chipRow}>
          {FREQUENCIES.map((freq) => {
            const isSelected = frequency === freq;
            return (
              <TouchableOpacity
                key={freq}
                activeOpacity={0.7}
                onPress={() => setFrequency(freq)}
                style={[styles.chip, isSelected && styles.chipActive]}>
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {medicationFrequencyLabel(freq)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 6. Schedule Times */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>
          {t.medication.formReminderTimes} <Text style={styles.requiredStar}>*</Text>
        </Text>
        <Text style={styles.fieldHelper}>{t.medication.activeAlertTimes}</Text>

        <View style={styles.selectedTimesRow}>
          {scheduleTimes.map((time) => (
            <View key={time} style={styles.selectedTimeTag}>
              <Clock size={13} color={Palette.primary} style={{ marginRight: 4 }} />
              <Text style={styles.selectedTimeText}>{time}</Text>
              <TouchableOpacity
                onPress={() => handleRemoveScheduleTime(time)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.removeTimeBtn}>
                <Trash2 size={12} color={Palette.danger} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={[styles.fieldHelper, { marginTop: Spacing.sm }]}>{t.medication.quickAddPresets}</Text>
        <View style={styles.timePresetsRow}>
          {COMMON_TIME_PRESETS.map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => handleAddScheduleTime(t)}
              style={styles.presetTimeBtn}>
              <Text style={styles.presetTimeText}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.customTimeRow}>
          <TextInput
            value={newTimeInput}
            onChangeText={setNewTimeInput}
            placeholder={t.medication.customTimePlaceholder}
            placeholderTextColor={Palette.textMuted}
            style={[styles.textInput, { flex: 1, marginRight: Spacing.sm }]}
          />
          <TouchableOpacity
            onPress={() => handleAddScheduleTime(newTimeInput.trim())}
            style={styles.addCustomTimeBtn}>
            <Plus size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.addCustomTimeBtnText}>
              {language === 'id' ? 'Tambah' : 'Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 7. Instructions */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t.medication.instructions}</Text>
        <View style={styles.chipRow}>
          {INSTRUCTIONS.map((inst) => {
            const isSelected = instructions === inst;
            return (
              <TouchableOpacity
                key={inst}
                activeOpacity={0.7}
                onPress={() => setInstructions(inst)}
                style={[styles.chip, isSelected && styles.chipActive]}>
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                {medicationInstructionLabel(inst)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 8. Dates */}
      <View style={styles.rowTwoCols}>
        <View style={[styles.fieldGroup, { flex: 1, marginRight: Spacing.sm }]}>
          <Text style={styles.fieldLabel}>{t.medication.startDate}</Text>
          <TextInput
            value={startDate}
            onChangeText={setStartDate}
            placeholder="TTTT-BB-HH"
            placeholderTextColor={Palette.textMuted}
            style={styles.textInput}
          />
        </View>

        <View style={[styles.fieldGroup, { flex: 1 }]}>
          <Text style={styles.fieldLabel}>{t.medication.endDate}</Text>
          <TextInput
            value={endDate}
            onChangeText={setEndDate}
            placeholder="Kosongkan jika masih berlanjut"
            placeholderTextColor={Palette.textMuted}
            style={styles.textInput}
          />
        </View>
      </View>

      {/* 9. Stock / Doses */}
      <View style={styles.rowTwoCols}>
        <View style={[styles.fieldGroup, { flex: 1, marginRight: Spacing.sm }]}>
          <Text style={styles.fieldLabel}>{t.medication.currentStock}</Text>
          <TextInput
            value={remainingDoses}
            onChangeText={setRemainingDoses}
            keyboardType="numeric"
            style={styles.textInput}
          />
        </View>

        <View style={[styles.fieldGroup, { flex: 1 }]}>
          <Text style={styles.fieldLabel}>{t.medication.totalStock}</Text>
          <TextInput
            value={totalDoses}
            onChangeText={setTotalDoses}
            keyboardType="numeric"
            style={styles.textInput}
          />
        </View>
      </View>

      {/* 10. Notes */}
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{t.medication.specialNotes}</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder={t.medication.notesPlaceholder}
          placeholderTextColor={Palette.textMuted}
          multiline
          numberOfLines={3}
          style={[styles.textInput, styles.textArea]}
        />
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity activeOpacity={0.85} onPress={handleSubmit} style={styles.submitBtn}>
          <Check size={18} color="#FFFFFF" strokeWidth={2.4} style={{ marginRight: 6 }} />
          <Text style={styles.submitBtnText}>{effectiveSubmitLabel}</Text>
        </TouchableOpacity>

        {onDelete && (
          <TouchableOpacity activeOpacity={0.8} onPress={onDelete} style={styles.deleteBtn}>
            <Trash2 size={16} color={Palette.danger} style={{ marginRight: 6 }} />
            <Text style={styles.deleteBtnText}>{t.medication.deletePrescription}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl * 2,
  },
  fieldGroup: {
    marginBottom: Spacing.base,
  },
  rowTwoCols: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    ...Typography.bodyS,
    fontWeight: '700',
    color: Palette.textPrimary,
    marginBottom: 6,
  },
  requiredStar: {
    color: Palette.danger,
  },
  fieldHelper: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 46,
    ...Typography.bodyM,
    color: Palette.textPrimary,
  },
  textArea: {
    height: 80,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  chip: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.sm,
  },
  chipActive: {
    backgroundColor: Palette.primary,
    borderColor: Palette.primary,
  },
  chipText: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  selectedTimesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  selectedTimeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primaryLight,
    borderWidth: 1,
    borderColor: Palette.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  selectedTimeText: {
    ...Typography.bodyS,
    fontWeight: '700',
    color: Palette.primary,
    marginRight: 6,
  },
  removeTimeBtn: {
    padding: 2,
  },
  timePresetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: Spacing.sm,
  },
  presetTimeBtn: {
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  presetTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  customTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addCustomTimeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.secondary,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: Radius.md,
    justifyContent: 'center',
  },
  addCustomTimeBtnText: {
    ...Typography.button,
    fontSize: 13,
    color: '#FFFFFF',
  },
  buttonContainer: {
    marginTop: Spacing.base,
    gap: Spacing.md,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary,
    height: 50,
    borderRadius: Radius.md,
  },
  submitBtnText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.dangerLight,
    borderWidth: 1,
    borderColor: '#F8C8C7',
    height: 46,
    borderRadius: Radius.md,
  },
  deleteBtnText: {
    ...Typography.button,
    color: Palette.danger,
    fontSize: 14,
  },
});
