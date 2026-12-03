import { DoseStatus, MedicationFormType } from './medication';

export type HistoryDateFilter = 'all' | 'today' | 'yesterday' | '7days' | '30days';

export interface HistoryRecord {
  id: string;
  medicationId: string;
  medicationName: string;
  category: string;
  dosage: string;
  form: MedicationFormType;
  date: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  confirmationTime: string | null; // HH:mm or null
  status: DoseStatus;
  notes?: string;
  recordedAt: string; // ISO string
}
