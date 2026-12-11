export type MedicationFormType =
  | 'Tablet'
  | 'Capsule'
  | 'Liquid'
  | 'Inhaler'
  | 'Injection'
  | 'Drops'
  | 'Patch';

export type MedicationFrequency =
  | 'Once daily'
  | 'Twice daily'
  | 'Three times daily'
  | 'Four times daily'
  | 'Every 8 hours'
  | 'Every 12 hours'
  | 'As needed';

export type MedicationInstruction =
  | 'Before food'
  | 'After food'
  | 'With food'
  | 'Empty stomach'
  | 'Before sleep'
  | 'As directed by physician';

export type DoseStatus = 'pending' | 'taken' | 'snoozed' | 'missed';

export interface Medication {
  id: string;
  name: string;
  category: string;
  dosage: string;
  concentration?: string;
  patientEffect?: string;
  form: MedicationFormType;
  frequency: MedicationFrequency;
  scheduleTimes: string[]; // e.g. ["08:00", "20:00"]
  startDate: string; // YYYY-MM-DD
  endDate?: string | null; // YYYY-MM-DD
  instructions: MedicationInstruction;
  notes?: string;
  remainingDoses: number;
  totalDoses: number;
  prescribedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TodayDose {
  id: string;
  medicationId: string;
  medicationName: string;
  category: string;
  dosage: string;
  concentration?: string;
  form: MedicationFormType;
  instructions: MedicationInstruction;
  scheduledTime: string; // "08:00"
  status: DoseStatus;
  confirmedAt?: string | null; // ISO string or HH:mm
  snoozedUntil?: string | null;
  notes?: string;
}
