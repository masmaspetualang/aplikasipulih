import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Pill,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle,
  FileText,
  UserCheck,
} from 'lucide-react-native';
import { Palette, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useMedication } from '@/context/MedicationContext';
import { useLanguage } from '@/context/LanguageContext';
import { AppHeader } from '@/components/AppHeader';
import { medicationFormLabel, medicationFrequencyLabel, medicationInstructionLabel } from '@/utils/medication';
import { showAlert } from '@/utils/alert';

export default function MedicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getMedicationById, confirmDoseTaken, todayDoses, updatePatientEffect } = useMedication();
  const { t } = useLanguage();

  const medication = getMedicationById(id);
  const [patientEffect, setPatientEffect] = useState(medication?.patientEffect ?? '');
  const [savingEffect, setSavingEffect] = useState(false);

  if (!medication) {
    return (
      <View style={styles.container}>
        <AppHeader title={t.medication.detailsTitle} showBack />
        <View style={styles.notFoundContainer}>
          <AlertCircle size={40} color={Palette.danger} />
          <Text style={styles.notFoundTitle}>{t.medication.noMedicationsFound}</Text>
          <Text style={styles.notFoundSubtitle}>
            This medication record may have been removed or updated.
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>{t.common.back}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const isLowStock = medication.remainingDoses <= (medication.form === 'Liquid' ? Math.max(5, Number(medication.dosage.match(/[\d.,]+/)?.[0]?.replace(',', '.') ?? 0) * 2) : 5);
  const stockPercentage =
    medication.totalDoses > 0
      ? Math.round((medication.remainingDoses / medication.totalDoses) * 100)
      : 0;

  const handleLogDoseNow = () => {
    const relatedDose = todayDoses.find(
      (d) => d.medicationId === medication.id && d.status === 'pending'
    );
    if (relatedDose) {
      confirmDoseTaken(relatedDose.id);
      showAlert(t.medication.doseRecorded, `${t.medication.doseRecordedMsg} (${medication.name})`);
    } else {
      showAlert(t.common.details, t.medication.noPendingDoses);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={medication.name}
        subtitle={medication.category}
        showBack
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Prescription Overview Card */}
        <View style={styles.card}>
          <View style={styles.heroRow}>
            <View style={styles.iconCircle}>
              <Pill size={28} color={Palette.primary} strokeWidth={2.2} />
            </View>
            <View style={styles.heroMeta}>
              <Text style={styles.medName}>{medication.name}</Text>
              <Text style={styles.dosageBadge}>
                {medication.dosage} · {medicationFormLabel(medication.form)}{medication.concentration ? ` · ${medication.concentration}` : ''}
              </Text>
              <Text style={styles.categoryText}>{medication.category}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Instructions Callout */}
          <View style={styles.instructionBanner}>
            <Text style={styles.instructionBannerLabel}>{t.medication.administrationGuidance}</Text>
            <Text style={styles.instructionBannerValue}>{medicationInstructionLabel(medication.instructions)}</Text>
          </View>
        </View>

        {/* Schedule & Timing Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.medication.scheduleTab}</Text>

          <View style={styles.infoRow}>
            <Clock size={16} color={Palette.secondary} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t.medication.frequency}</Text>
              <Text style={styles.infoValue}>{medicationFrequencyLabel(medication.frequency)}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Calendar size={16} color={Palette.secondary} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t.medication.activeTimesDaily}</Text>
              <View style={styles.timesPillRow}>
                {medication.scheduleTimes.map((time) => (
                  <View key={time} style={styles.timePill}>
                    <Text style={styles.timePillText}>{time}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Calendar size={16} color={Palette.secondary} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t.medication.prescriptionDuration}</Text>
              <Text style={styles.infoValue}>
                {medication.startDate}
                {medication.endDate ? ` • ${medication.endDate}` : ` ${t.medication.ongoing}`}
              </Text>
            </View>
          </View>

          {medication.prescribedBy && (
            <View style={styles.infoRow}>
              <UserCheck size={16} color={Palette.secondary} style={styles.infoIcon} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t.medication.prescribedBy}</Text>
                <Text style={styles.infoValue}>{medication.prescribedBy}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Stock & Refill Tracker */}
        <View style={styles.card}>
          <View style={styles.stockHeader}>
            <Text style={styles.cardTitle}>{t.medication.inventory}</Text>
            <Text style={[styles.stockPercentText, isLowStock && { color: Palette.danger }]}>
              {medication.remainingDoses} / {medication.totalDoses} {medication.form === 'Liquid' ? 'ml' : t.medication.dosesLeft}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${stockPercentage}%` },
                isLowStock && { backgroundColor: Palette.danger },
              ]}
            />
          </View>

          {isLowStock ? (
            <View style={styles.refillAlert}>
              <AlertCircle size={14} color={Palette.danger} style={{ marginRight: 6 }} />
              <Text style={styles.refillAlertText}>{t.medication.lowSupplyAlert}</Text>
            </View>
          ) : (
            <Text style={styles.stockStatusNormal}>
              {t.medication.supplySufficient} {Math.round(medication.remainingDoses / medication.scheduleTimes.length)} {t.medication.days}.
            </Text>
          )}
        </View>

        {/* Special Notes Card */}
        {medication.notes ? (
          <View style={styles.card}>
            <View style={styles.notesHeader}>
              <FileText size={16} color={Palette.secondary} style={{ marginRight: 6 }} />
              <Text style={styles.cardTitle}>{t.medication.clinicalNotes}</Text>
            </View>
            <Text style={styles.notesBody}>{medication.notes}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Efek setelah minum obat</Text>
          <Text style={styles.effectHelp}>Catat perubahan atau keluhan yang Anda rasakan. Laporan ini dapat dilihat tenaga kesehatan.</Text>
          <TextInput
            value={patientEffect}
            onChangeText={setPatientEffect}
            placeholder="Contoh: mual ringan setelah minum obat"
            placeholderTextColor={Palette.textMuted}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Efek setelah minum obat"
            style={styles.effectInput}
          />
          <TouchableOpacity
            disabled={savingEffect}
            onPress={async () => {
              setSavingEffect(true);
              try {
                await updatePatientEffect(medication.id, patientEffect);
                showAlert('Laporan tersimpan', 'Efek obat berhasil diperbarui.');
              } catch {
                showAlert('Gagal menyimpan', 'Periksa koneksi Anda, lalu coba lagi.');
              } finally {
                setSavingEffect(false);
              }
            }}
            style={[styles.effectSaveButton, savingEffect && { opacity: 0.6 }]}
          >
            <Text style={styles.effectSaveText}>{savingEffect ? 'Menyimpan…' : 'Simpan laporan'}</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleLogDoseNow}
            style={styles.logDoseButton}>
            <CheckCircle size={18} color="#FFFFFF" strokeWidth={2.4} style={{ marginRight: 6 }} />
            <Text style={styles.logDoseButtonText}>{t.medication.logDoseNow}</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  headerEditBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl * 2,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
    ...Shadows.card,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Palette.primaryLight,
    borderWidth: 1,
    borderColor: Palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  heroMeta: {
    flex: 1,
  },
  medName: {
    ...Typography.headingL,
    fontSize: 20,
    color: Palette.textPrimary,
  },
  dosageBadge: {
    ...Typography.bodyM,
    fontWeight: '600',
    color: Palette.secondary,
    marginTop: 2,
  },
  categoryText: {
    ...Typography.caption,
    color: Palette.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.borderLight,
    marginVertical: Spacing.md,
  },
  instructionBanner: {
    backgroundColor: Palette.primaryLight,
    borderRadius: Radius.sm,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Palette.primary,
  },
  instructionBannerLabel: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.primary,
    marginBottom: 2,
  },
  instructionBannerValue: {
    ...Typography.bodyM,
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  cardTitle: {
    ...Typography.headingS,
    color: Palette.textPrimary,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  infoIcon: {
    marginTop: 2,
    marginRight: Spacing.sm,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    ...Typography.bodyM,
    color: Palette.textPrimary,
    fontWeight: '500',
  },
  timesPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  timePill: {
    backgroundColor: Palette.background,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  timePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.primary,
  },
  stockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  stockPercentText: {
    ...Typography.bodyS,
    fontWeight: '700',
    color: Palette.primary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Palette.borderLight,
    borderRadius: Radius.full,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Palette.primary,
    borderRadius: Radius.full,
  },
  refillAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.dangerLight,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
  },
  refillAlertText: {
    ...Typography.caption,
    color: Palette.danger,
    flex: 1,
    lineHeight: 16,
  },
  stockStatusNormal: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  notesBody: {
    ...Typography.bodyM,
    color: Palette.textPrimary,
    lineHeight: 22,
  },
  effectHelp: { ...Typography.bodyS, marginTop: -Spacing.sm, marginBottom: Spacing.sm },
  effectInput: { ...Typography.bodyM, minHeight: 96, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.sm, padding: Spacing.md, color: Palette.textPrimary, backgroundColor: Palette.background },
  effectSaveButton: { alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.primary, minHeight: 44, borderRadius: Radius.md, marginTop: Spacing.sm },
  effectSaveText: { ...Typography.button, color: '#FFFFFF' },
  actionsContainer: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  logDoseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.primary,
    height: 50,
    borderRadius: Radius.md,
  },
  logDoseButtonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1.5,
    borderColor: Palette.primary,
    height: 48,
    borderRadius: Radius.md,
  },
  editButtonText: {
    ...Typography.button,
    color: Palette.primary,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.dangerLight,
    borderWidth: 1,
    borderColor: '#F8C8C7',
    height: 46,
    borderRadius: Radius.md,
  },
  deleteButtonText: {
    ...Typography.button,
    color: Palette.danger,
    fontSize: 14,
  },
  notFoundContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  notFoundTitle: {
    ...Typography.headingM,
    color: Palette.textPrimary,
    marginTop: Spacing.md,
  },
  notFoundSubtitle: {
    ...Typography.bodyS,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  backButton: {
    backgroundColor: Palette.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  backButtonText: {
    ...Typography.button,
    color: '#FFFFFF',
    fontSize: 13,
  },
});
