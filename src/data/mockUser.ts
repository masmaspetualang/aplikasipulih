import { UserProfile } from '@/types/user';

export const INITIAL_USER: UserProfile = {
  id: 'usr-001',
  fullName: 'Sarah Jenkins',
  email: 'sarah.jenkins@healthmail.com',
  phone: '+1 (555) 382-9912',
  dateOfBirth: '1972-06-14',
  gender: 'Female',
  bloodType: 'O+',
  allergies: ['Penicillin (Moderate rash)', 'Sulfonamides (Severe urticaria)'],
  emergencyContact: {
    name: 'David Jenkins',
    relationship: 'Spouse',
    phone: '+1 (555) 382-9915',
  },
  notificationPreferences: {
    remindersEnabled: true,
    soundEnabled: true,
    vibrateEnabled: true,
    snoozeDurationMinutes: 15,
    caregiverAlerts: false,
    educationalTips: true,
  },
  privacySettings: {
    biometricLock: false,
    dataSharingForResearch: true,
    twoFactorAuth: false,
  },
};
