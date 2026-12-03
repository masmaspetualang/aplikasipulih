import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { PageLoading } from '@/components/PageLoading';

export default function IndexScreen() {
  const { isAuthenticated, role, loading, refreshProfile } = useAuth();

  useEffect(() => {
    if (__DEV__ && !loading) {
      console.info('[RootRedirect] destination decision', {
        authenticated: isAuthenticated,
        role,
        destination: !isAuthenticated ? '/auth/welcome' : role === 'superadmin' ? '/(superadmin)' : role === 'admin' ? '/(admin)' : role === 'patient' ? '/(tabs)' : 'pending-profile-role',
        timestamp: new Date().toISOString(),
      });
    }
  }, [isAuthenticated, loading, role]);

  if (!loading && !isAuthenticated) {
    return <Redirect href={'/auth/welcome' as any} />;
  }
  if (!loading && isAuthenticated && role === 'superadmin') {
    return <Redirect href={'/(superadmin)' as any} />;
  }
  if (!loading && isAuthenticated && role === 'admin') {
    return <Redirect href={'/(admin)' as any} />;
  }
  if (!loading && isAuthenticated && role === 'patient') {
    return <Redirect href={'/(tabs)' as any} />;
  }
  return <PageLoading label={isAuthenticated && !loading ? 'Peran akun belum termuat.' : 'Memuat akun...'} fullScreen onRetry={isAuthenticated && !loading ? () => void refreshProfile() : undefined} />;
}
