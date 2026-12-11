import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Check, Clock, AlertCircle, ChevronRight, CornerDownRight, MessageCircle, Send, X } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { TodayDose } from '@/types/medication';
import { useLanguage } from '@/context/LanguageContext';
import { useMedication } from '@/context/MedicationContext';
import { showAlert } from '@/utils/alert';
import { MedicationStatusBadge } from './MedicationStatusBadge';

interface ScheduleTimelineProps {
  doses: TodayDose[];
  onTakeDose: (doseId: string) => void;
  onSelectDose: (doseId: string) => void;
}

export const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
  doses,
  onTakeDose,
  onSelectDose,
}) => {
  const { language, t } = useLanguage();
  const { medications, updatePatientEffect } = useMedication();
  const [reportingDose, setReportingDose] = useState<TodayDose | null>(null);
  const [complaint, setComplaint] = useState('');
  const [savingComplaint, setSavingComplaint] = useState(false);

  const openComplaintForm = (dose: TodayDose) => {
    setComplaint('');
    setReportingDose(dose);
  };

  const submitComplaint = async () => {
    const message = complaint.trim();
    if (!reportingDose || !message || savingComplaint) return;
    setSavingComplaint(true);
    try {
      const medication = medications.find((item) => item.id === reportingDose.medicationId);
      const timestamp = new Date().toLocaleString(language === 'id' ? 'id-ID' : 'en-US');
      const report = `[${timestamp} · ${reportingDose.scheduledTime}] ${message}`;
      await updatePatientEffect(reportingDose.medicationId, [medication?.patientEffect, report].filter(Boolean).join('\n'));
      setReportingDose(null);
      setComplaint('');
      showAlert(language === 'id' ? 'Keluhan terkirim' : 'Report sent', language === 'id' ? 'Keluhan tersimpan dan dapat dilihat tenaga kesehatan.' : 'Your report is saved and can be viewed by your care team.');
    } catch (error) {
      showAlert(language === 'id' ? 'Gagal mengirim keluhan' : 'Could not send report', error instanceof Error ? error.message : undefined);
    } finally {
      setSavingComplaint(false);
    }
  };

  // Sort doses chronologically
  const sortedDoses = [...doses].sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  return (
    <View style={styles.container}>
      {sortedDoses.map((dose, index) => {
        const isLast = index === sortedDoses.length - 1;
        const isTaken = dose.status === 'taken';
        const isPending = dose.status === 'pending';
        const isSnoozed = dose.status === 'snoozed';
        const isMissed = dose.status === 'missed';

        return (
          <View key={dose.id} style={styles.timelineRow}>
            {/* Left Column: Time & Timeline Axis */}
            <View style={styles.axisColumn}>
              <Text style={styles.timeLabel}>{dose.scheduledTime}</Text>

              <View
                style={[
                  styles.nodeCircle,
                  isTaken && styles.nodeTaken,
                  isSnoozed && styles.nodeSnoozed,
                  isMissed && styles.nodeMissed,
                  isPending && styles.nodePending,
                ]}>
                {isTaken && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                {isPending && <Clock size={11} color={Palette.primary} strokeWidth={2.4} />}
                {isSnoozed && <Clock size={11} color={Palette.warning} strokeWidth={2.4} />}
                {isMissed && <AlertCircle size={11} color={Palette.danger} strokeWidth={2.4} />}
              </View>

              {!isLast && <View style={styles.connectingLine} />}
            </View>

            {/* Right Column: Dose Card */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onSelectDose(dose.id)}
              accessibilityRole="button"
              accessibilityLabel={`${dose.medicationName}, ${dose.dosage}, status ${dose.status}`}
              style={[styles.itemCard, isTaken && styles.itemCardTaken]}>
              <View style={styles.itemHeader}>
                <View style={styles.nameGroup}>
                  <Text style={[styles.medName, isTaken && styles.medNameTaken]}>
                    {dose.medicationName}
                  </Text>
                  <Text style={styles.dosageText}>
                    {dose.dosage} • {dose.form}
                  </Text>
                </View>
                <MedicationStatusBadge status={dose.status} size="sm" />
              </View>

              <View style={styles.instructionRow}>
                <CornerDownRight size={13} color={Palette.textSecondary} style={{ marginRight: 4 }} />
                <Text style={styles.instructionText}>{dose.instructions}</Text>
              </View>

              {isTaken && dose.confirmedAt && (
                <Text style={styles.confirmedText}>
                  {language === 'id' ? 'Dikonfirmasi pukul' : 'Confirmed at'} {dose.confirmedAt}
                </Text>
              )}

              {isSnoozed && dose.snoozedUntil && (
                <Text style={styles.snoozedText}>
                  {language === 'id' ? 'Alarm ditunda hingga' : 'Alarm delayed to'} {dose.snoozedUntil}
                </Text>
              )}

              {/* Action row for pending doses */}
              {(isPending || isSnoozed) && (
                <View style={styles.quickActionRow}>
                  <TouchableOpacity
                    onPress={() => onTakeDose(dose.id)}
                    style={styles.markTakenBtn}>
                    <Check size={13} color="#FFFFFF" strokeWidth={2.5} style={{ marginRight: 4 }} />
                    <Text style={styles.markTakenText}>{t.common.markTaken}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => onSelectDose(dose.id)}
                    style={styles.detailsBtn}>
                    <Text style={styles.detailsBtnText}>{t.common.details}</Text>
                    <ChevronRight size={14} color={Palette.textSecondary} />
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity
                onPress={() => openComplaintForm(dose)}
                style={styles.reportButton}
                accessibilityRole="button">
                <MessageCircle size={14} color={Palette.secondary} style={{ marginRight: 6 }} />
                <Text style={styles.reportButtonText}>{language === 'id' ? 'Kirim keluhan obat' : 'Report a medication issue'}</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        );
      })}

      <Modal visible={!!reportingDose} transparent animationType="fade" onRequestClose={() => setReportingDose(null)}>
        <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.reportDialog}>
            <View style={styles.reportDialogHeader}>
              <View style={styles.reportDialogTitleGroup}>
                <Text style={styles.reportDialogTitle}>{language === 'id' ? 'Laporkan keluhan' : 'Report a medication issue'}</Text>
                <Text style={styles.reportDialogSubtitle}>{reportingDose?.medicationName}</Text>
              </View>
              <TouchableOpacity onPress={() => setReportingDose(null)} style={styles.closeReportButton} accessibilityLabel={language === 'id' ? 'Tutup' : 'Close'}>
                <X size={18} color={Palette.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.reportHelp}>{language === 'id' ? 'Ceritakan keluhan atau perubahan yang dirasakan setelah menggunakan obat.' : 'Describe any symptoms or changes after taking this medication.'}</Text>
            <TextInput
              value={complaint}
              onChangeText={setComplaint}
              placeholder={language === 'id' ? 'Contoh: mual setelah minum obat' : 'For example: nausea after taking the medication'}
              placeholderTextColor={Palette.textMuted}
              multiline
              maxLength={1000}
              textAlignVertical="top"
              style={styles.complaintInput}
              accessibilityLabel={language === 'id' ? 'Isi keluhan' : 'Describe the issue'}
            />
            <View style={styles.reportDialogActions}>
              <TouchableOpacity onPress={() => setReportingDose(null)} style={styles.cancelReportButton}>
                <Text style={styles.cancelReportText}>{language === 'id' ? 'Batal' : 'Cancel'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => void submitComplaint()} disabled={!complaint.trim() || savingComplaint} style={[styles.sendReportButton, (!complaint.trim() || savingComplaint) && styles.disabledSendButton]}>
                <Send size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.sendReportText}>{savingComplaint ? (language === 'id' ? 'Mengirim…' : 'Sending…') : (language === 'id' ? 'Kirim' : 'Send')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.xs,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  axisColumn: {
    width: 62,
    alignItems: 'center',
    paddingTop: Spacing.xs,
  },
  timeLabel: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.textPrimary,
    marginBottom: 6,
  },
  nodeCircle: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 2,
    borderColor: Palette.border,
    zIndex: 2,
  },
  nodeTaken: {
    backgroundColor: Palette.success,
    borderColor: Palette.success,
  },
  nodePending: {
    backgroundColor: Palette.primaryLight,
    borderColor: Palette.primary,
  },
  nodeSnoozed: {
    backgroundColor: Palette.warningLight,
    borderColor: Palette.warning,
  },
  nodeMissed: {
    backgroundColor: Palette.dangerLight,
    borderColor: Palette.danger,
  },
  connectingLine: {
    width: 2,
    flex: 1,
    backgroundColor: Palette.border,
    marginVertical: 4,
  },
  itemCard: {
    flex: 1,
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
  },
  itemCardTaken: {
    backgroundColor: '#FAFCFA',
    borderColor: Palette.borderLight,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameGroup: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  medName: {
    ...Typography.headingS,
    color: Palette.textPrimary,
  },
  medNameTaken: {
    color: Palette.textSecondary,
  },
  dosageText: {
    ...Typography.caption,
    color: Palette.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  instructionText: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  confirmedText: {
    ...Typography.caption,
    color: Palette.success,
    fontWeight: '600',
    marginTop: 6,
  },
  snoozedText: {
    ...Typography.caption,
    color: Palette.warning,
    fontWeight: '600',
    marginTop: 6,
  },
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Palette.borderLight,
  },
  markTakenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  markTakenText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  detailsBtnText: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginRight: 2,
  },
  reportButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 2,
    marginTop: Spacing.xs,
  },
  reportButtonText: { ...Typography.caption, color: Palette.secondary, fontWeight: '700' },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.base, backgroundColor: '#0008' },
  reportDialog: { width: '100%', maxWidth: 480, padding: Spacing.base, borderRadius: Radius.lg, backgroundColor: Palette.surface },
  reportDialogHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  reportDialogTitleGroup: { flex: 1 },
  reportDialogTitle: { ...Typography.headingM, color: Palette.textPrimary },
  reportDialogSubtitle: { ...Typography.bodyS, color: Palette.secondary, marginTop: 3 },
  closeReportButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.full, backgroundColor: Palette.background },
  reportHelp: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: Spacing.md, marginBottom: Spacing.sm },
  complaintInput: { minHeight: 120, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, padding: Spacing.md, color: Palette.textPrimary, backgroundColor: Palette.background },
  reportDialogActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.md },
  cancelReportButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: Spacing.md },
  cancelReportText: { ...Typography.button, color: Palette.textSecondary },
  sendReportButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.md, borderRadius: Radius.md, backgroundColor: Palette.primary },
  sendReportText: { ...Typography.button, color: '#FFFFFF' },
  disabledSendButton: { opacity: 0.5 },
});
