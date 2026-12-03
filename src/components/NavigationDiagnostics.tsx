import { useEffect } from 'react';
import { useGlobalSearchParams, usePathname, useSegments } from 'expo-router';
import { useAuth } from '@/context/AuthContext';

export function NavigationDiagnostics() {
  const pathname = usePathname();
  const segments = useSegments();
  const params = useGlobalSearchParams();
  const segmentPath = segments.join('/');
  const queryKeys = Object.keys(params).join(',');
  const queryState = JSON.stringify(params);
  const { role, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (__DEV__) {
      console.info('[RouteTrace] route changed', {
        pathname,
        segments: segmentPath.split('/').filter(Boolean),
        queryKeys: queryKeys ? queryKeys.split(',') : [],
        role,
        authenticated: isAuthenticated,
        authLoading: loading,
        timestamp: new Date().toISOString(),
      });
    }
  }, [isAuthenticated, loading, pathname, queryKeys, queryState, role, segmentPath]);

  return null;
}
