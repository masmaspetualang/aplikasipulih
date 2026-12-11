export type UserRole = 'patient' | 'admin' | 'superadmin';

export interface ProfileRow {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  address?: string | null;
  gender?: string | null;
  professional_title?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PatientDetailsRow {
  id: string;
  patient_id: string;
  blood_type: string | null;
  date_of_birth: string | null;
  allergies: string[];
  gender?: string | null;
  emergency_contact: {
    name?: string;
    phone?: string;
    relationship?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface MedicationRow {
  id: string;
  patient_id: string;
  prescribed_by: string | null;
  name: string;
  category: string;
  dosage: string;
  concentration: string | null;
  patient_effect: string | null;
  form: string;
  frequency: string;
  schedule_times: string[];
  instructions: string;
  start_date: string;
  end_date: string | null;
  current_stock: number;
  total_stock: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MedicationLogRow {
  id: string;
  medication_id: string;
  patient_id: string;
  scheduled_time: string;
  scheduled_date: string;
  status: 'taken' | 'missed' | 'snoozed' | 'pending';
  taken_at: string | null;
  snoozed_until: string | null;
  notes: string | null;
  created_at: string;
}

export interface EducationArticleRow {
  id: string;
  author_id: string | null;
  title: string;
  disease_name: string;
  category: string;
  read_time_minutes: number;
  is_published: boolean;
  summary: string | null;
  video_url: string | null;
  video_thumbnail_url: string | null;
  video_duration_seconds: number;
  source_name: string | null;
  source_url: string | null;
  reviewed_by: string | null;
  section_education: { title: string; content: string[] };
  section_prevention: { title: string; content: string[] };
  section_classification: { title: string; content: string[] };
  section_pharmacotherapy: { title: string; content: string[] };
  created_at: string;
  updated_at: string;
}
