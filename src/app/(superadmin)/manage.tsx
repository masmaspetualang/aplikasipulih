import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { SuperAdminManageView } from '@/components/SuperAdminManageView';

export default function SuperAdminManageScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode = params.mode === 'education' ? 'education' : 'medications';
  return <SuperAdminManageView mode={mode} />;
}
