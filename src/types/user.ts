export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: 'Male' | 'Female' | 'Other';
  bloodType: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  allergies: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  notificationPreferences: {
    remindersEnabled: boolean;
    soundEnabled: boolean;
    vibrateEnabled: boolean;
    snoozeDurationMinutes: number;
    caregiverAlerts: boolean;
    educationalTips: boolean;
  };
  privacySettings: {
    biometricLock: boolean;
    dataSharingForResearch: boolean;
    twoFactorAuth: boolean;
  };
}
