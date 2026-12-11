import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { HistoryRecord } from '@/types/history';
import { Medication, TodayDose } from '@/types/medication';
import { syncMedicationNotifications } from '@/lib/medicationNotifications';
import type { MedicationLogRow, MedicationRow } from '@/types/database';

interface MedicationContextType {
  medications: Medication[];
  todayDoses: TodayDose[];
  history: HistoryRecord[];
  refreshPatientData: () => void;
  updatePatientEffect: (medicationId: string, effect: string) => Promise<void>;
  addMedication: (med: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMedication: (id: string, updates: Partial<Medication>) => void;
  deleteMedication: (id: string) => void;
  confirmDoseTaken: (doseId: string) => void;
  snoozeDose: (doseId: string, minutes?: number) => void;
  skipDose: (doseId: string) => void;
  getMedicationById: (id: string) => Medication | undefined;
  getDoseById: (id: string) => TodayDose | undefined;
  getNextDose: () => TodayDose | undefined;
  getTodayProgress: () => { taken: number; total: number; percentage: number };
}

const MedicationContext = createContext<MedicationContextType | undefined>(undefined);

function localDateString(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function mapMedication(row: MedicationRow): Medication {
  return {
    id: row.id,
    name: row.name,
    category: row.category ?? '',
    dosage: row.dosage,
    concentration: row.concentration ?? undefined,
    patientEffect: row.patient_effect ?? undefined,
    form: (row.form === 'Cairan' ? 'Liquid' : row.form) as Medication['form'],
    frequency: row.frequency as Medication['frequency'],
    scheduleTimes: row.schedule_times ?? [],
    startDate: row.start_date,
    endDate: row.end_date,
    instructions: row.instructions as Medication['instructions'],
    notes: row.notes ?? undefined,
    remainingDoses: row.current_stock,
    totalDoses: row.total_stock,
    prescribedBy: row.prescribed_by ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapHistory(row: MedicationLogRow, medication?: Medication): HistoryRecord {
  return {
    id: row.id,
    medicationId: row.medication_id,
    medicationName: medication?.name ?? 'Obat',
    category: medication?.category ?? '',
    dosage: medication?.dosage ?? '',
    form: medication?.form ?? 'Tablet',
    date: row.scheduled_date,
    scheduledTime: row.scheduled_time.slice(0, 5),
    confirmationTime: row.taken_at ? new Date(row.taken_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }) : null,
    status: row.status,
    notes: row.notes ?? undefined,
    recordedAt: row.created_at,
  };
}

export const MedicationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, role } = useAuth();
  const userId = user?.id;
  const [reloadVersion, setReloadVersion] = useState(0);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [todayDoses, setTodayDoses] = useState<TodayDose[]>([]);
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  useEffect(() => {
    void syncMedicationNotifications(role === 'patient' && userId ? medications : []).catch((error) => {
      console.warn('[MedicationContext] Failed to sync medication reminders:', error);
    });
  }, [medications, role, userId]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void (async () => {
        if (!userId || role !== 'patient') {
          if (active) {
            setMedications([]);
            setTodayDoses([]);
            setHistory([]);
          }
          return;
        }

        try {
          const { data: medicationRows, error: medicationError } = await supabase
            .from('medications')
            .select('*')
            .eq('patient_id', userId)
            .order('created_at', { ascending: false });
          if (medicationError) throw medicationError;

          const dbMedications = (medicationRows as MedicationRow[] | null) ?? [];
          const mappedMedications = dbMedications.map(mapMedication);
          const medicationById = new Map(mappedMedications.map((medication) => [medication.id, medication]));
          const scheduledDate = localDateString(new Date());
          const scheduledLogs = dbMedications.flatMap((medication) => {
            if (medication.start_date > scheduledDate || (medication.end_date && medication.end_date < scheduledDate)) return [];
            return medication.schedule_times.map((scheduledTime) => ({
              medication_id: medication.id,
              patient_id: userId,
              scheduled_date: scheduledDate,
              scheduled_time: scheduledTime,
              status: 'pending' as const,
            }));
          });

          if (scheduledLogs.length) {
            const { error } = await supabase.from('medication_logs').upsert(scheduledLogs, {
              onConflict: 'medication_id,scheduled_date,scheduled_time',
              ignoreDuplicates: true,
            });
            if (error) throw error;
          }

          const since = new Date();
          since.setDate(since.getDate() - 30);
          const { data: logs, error: logsError } = await supabase
            .from('medication_logs')
            .select('*')
            .eq('patient_id', userId)
            .gte('scheduled_date', localDateString(since))
            .order('scheduled_date', { ascending: false })
            .order('scheduled_time', { ascending: false });
          if (logsError) throw logsError;

          const dbLogs = (logs as MedicationLogRow[] | null) ?? [];
          const todayLogs = dbLogs.filter((log) => log.scheduled_date === scheduledDate);
          if (active) {
            setMedications(mappedMedications);
            setTodayDoses(todayLogs.map((log) => {
              const medication = medicationById.get(log.medication_id);
              return {
                id: log.id,
                medicationId: log.medication_id,
                medicationName: medication?.name ?? 'Obat',
                category: medication?.category ?? '',
                dosage: medication?.dosage ?? '',
                concentration: medication?.concentration,
                form: medication?.form ?? 'Tablet',
                instructions: medication?.instructions ?? 'As directed by physician',
                scheduledTime: log.scheduled_time.slice(0, 5),
                status: log.status,
                confirmedAt: log.taken_at ? new Date(log.taken_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }) : null,
                snoozedUntil: log.snoozed_until,
                notes: log.notes ?? undefined,
              };
            }));
            setHistory(dbLogs.map((log) => mapHistory(log, medicationById.get(log.medication_id))));
          }
        } catch (error) {
          console.warn('[MedicationContext] Failed to load patient medication data:', error);
          if (active) {
            setMedications([]);
            setTodayDoses([]);
            setHistory([]);
          }
        }
      })();
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [role, userId, reloadVersion]);

  const refreshPatientData = useCallback(() => setReloadVersion((version) => version + 1), []);

  const updatePatientEffect = useCallback(async (medicationId: string, effect: string) => {
    if (!user || role !== 'patient') throw new Error('Akun pasien tidak ditemukan.');
    const { error } = await supabase
      .from('medications')
      .update({ patient_effect: effect.trim() || null })
      .eq('id', medicationId)
      .eq('patient_id', user.id);
    if (error) throw error;
    setMedications((current) => current.map((item) => item.id === medicationId
      ? { ...item, patientEffect: effect.trim() || undefined }
      : item));
  }, [role, user]);

  const persistDoseStatus = (doseId: string, status: MedicationLogRow['status'], takenAt: string | null, snoozedUntil: string | null) => {
    if (!user || role !== 'patient') return;
    void supabase.from('medication_logs').update({
      status,
      taken_at: takenAt,
      snoozed_until: snoozedUntil,
    }).eq('id', doseId).eq('patient_id', user.id).then(({ error }) => {
      if (error) console.warn('[MedicationContext] Failed to save dose status:', error.message);
    });
  };

  const addMedication = (data: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newId = `med-${Date.now()}`;
    const nowISO = new Date().toISOString();
    const newMed: Medication = {
      ...data,
      id: newId,
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    setMedications((prev) => [newMed, ...prev]);

    // Create schedule item(s) for today
    const newTodayDoses: TodayDose[] = data.scheduleTimes.map((time, idx) => ({
      id: `dose-${Date.now()}-${idx}`,
      medicationId: newId,
      medicationName: data.name,
      category: data.category,
      dosage: data.dosage,
      form: data.form,
      instructions: data.instructions,
      scheduledTime: time,
      status: 'pending',
      confirmedAt: null,
      notes: data.notes,
    }));

    setTodayDoses((prev) => [...prev, ...newTodayDoses]);
  };

  const updateMedication = (id: string, updates: Partial<Medication>) => {
    const nowISO = new Date().toISOString();
    setMedications((prev) =>
      prev.map((med) => (med.id === id ? { ...med, ...updates, updatedAt: nowISO } : med))
    );

    // Update today's dose names if changed
    if (updates.name || updates.dosage || updates.instructions) {
      setTodayDoses((prev) =>
        prev.map((dose) =>
          dose.medicationId === id
            ? {
                ...dose,
                medicationName: updates.name ?? dose.medicationName,
                dosage: updates.dosage ?? dose.dosage,
                instructions: updates.instructions ?? dose.instructions,
              }
            : dose
        )
      );
    }
  };

  const deleteMedication = (id: string) => {
    setMedications((prev) => prev.filter((m) => m.id !== id));
    setTodayDoses((prev) => prev.filter((d) => d.medicationId !== id));
  };

  const confirmDoseTaken = (doseId: string) => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    const todayDateStr = localDateString(now);

    const targetDose = todayDoses.find((dose) => dose.id === doseId);

    setTodayDoses((prev) =>
      prev.map((dose) => {
        if (dose.id === doseId) {
          return {
            ...dose,
            status: 'taken',
            confirmedAt: timeStr,
            snoozedUntil: null,
          };
        }
        return dose;
      })
    );

    if (user && role === 'patient') {
      void supabase.rpc('confirm_medication_dose', { p_log_id: doseId }).then(({ error }) => {
        if (error) {
          console.warn('[MedicationContext] Failed to confirm dose:', error.message);
          refreshPatientData();
        }
      });
    }

    if (targetDose) {
      // Decrement remaining doses in medication inventory
      setMedications((prev) =>
        prev.map((m) =>
          m.id === targetDose?.medicationId
            ? { ...m, remainingDoses: Math.max(0, m.remainingDoses - (m.form === 'Liquid' || /\bml\b/i.test(targetDose.dosage) ? (Number(targetDose.dosage.match(/[\d.,]+/)?.[0]?.replace(',', '.') ?? 0)) : 1)) }
            : m
        )
      );

      // Record in history log
      const newHistoryEntry: HistoryRecord = {
        id: `hist-${Date.now()}`,
        medicationId: targetDose.medicationId,
        medicationName: targetDose.medicationName,
        category: targetDose.category,
        dosage: targetDose.dosage,
        form: targetDose.form,
        date: todayDateStr,
        scheduledTime: targetDose.scheduledTime,
        confirmationTime: timeStr,
        status: 'taken',
        notes: targetDose.notes || 'Confirmed via Pulih',
        recordedAt: now.toISOString(),
      };

      setHistory((prev) => [newHistoryEntry, ...prev]);
    }
  };

  const snoozeDose = (doseId: string, snoozeMinutes = 15) => {
    const target = new Date();
    target.setMinutes(target.getMinutes() + snoozeMinutes);
    const snoozeTimeStr = `${String(target.getHours()).padStart(2, '0')}:${String(target.getMinutes()).padStart(2, '0')}`;

    persistDoseStatus(doseId, 'snoozed', null, snoozeTimeStr);

    setTodayDoses((prev) =>
      prev.map((dose) =>
        dose.id === doseId
          ? {
              ...dose,
              status: 'snoozed',
              snoozedUntil: snoozeTimeStr,
            }
          : dose
      )
    );
  };

  const skipDose = (doseId: string) => {
    const now = new Date();
    const todayDateStr = localDateString(now);
    const targetDose = todayDoses.find((dose) => dose.id === doseId);

    setTodayDoses((prev) =>
      prev.map((dose) => {
        if (dose.id === doseId) {
          return {
            ...dose,
            status: 'missed',
          };
        }
        return dose;
      })
    );

    persistDoseStatus(doseId, 'missed', null, null);

    if (targetDose) {
      const newHistoryEntry: HistoryRecord = {
        id: `hist-${Date.now()}`,
        medicationId: targetDose.medicationId,
        medicationName: targetDose.medicationName,
        category: targetDose.category,
        dosage: targetDose.dosage,
        form: targetDose.form,
        date: todayDateStr,
        scheduledTime: targetDose.scheduledTime,
        confirmationTime: null,
        status: 'missed',
        notes: 'Marked as skipped/missed by patient',
        recordedAt: now.toISOString(),
      };

      setHistory((prev) => [newHistoryEntry, ...prev]);
    }
  };

  const getMedicationById = (id: string) => {
    return medications.find((m) => m.id === id);
  };

  const getDoseById = (id: string) => {
    return todayDoses.find((d) => d.id === id);
  };

  const getNextDose = () => {
    // Look for pending or snoozed doses
    const pendingDoses = todayDoses.filter(
      (d) => d.status === 'pending' || d.status === 'snoozed'
    );
    if (pendingDoses.length === 0) return undefined;

    // Sort by scheduled time
    return pendingDoses.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))[0];
  };

  const getTodayProgress = () => {
    const total = todayDoses.length;
    const taken = todayDoses.filter((d) => d.status === 'taken').length;
    const percentage = total > 0 ? Math.round((taken / total) * 100) : 0;
    return { taken, total, percentage };
  };

  return (
    <MedicationContext.Provider
      value={{
        medications,
        todayDoses,
        history,
        refreshPatientData,
        updatePatientEffect,
        addMedication,
        updateMedication,
        deleteMedication,
        confirmDoseTaken,
        snoozeDose,
        skipDose,
        getMedicationById,
        getDoseById,
        getNextDose,
        getTodayProgress,
      }}>
      {children}
    </MedicationContext.Provider>
  );
};

export const useMedication = () => {
  const context = useContext(MedicationContext);
  if (!context) {
    throw new Error('useMedication must be used within a MedicationProvider');
  }
  return context;
};
