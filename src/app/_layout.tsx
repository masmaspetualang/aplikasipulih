import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';
import { MedicationProvider } from '@/context/MedicationContext';
import { Palette } from '@/constants/theme';
import { NavigationDiagnostics } from '@/components/NavigationDiagnostics';
import * as Notifications from 'expo-notifications';
import { configureMedicationNotifications, stopMedicationAlarm } from '@/lib/medicationNotifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    priority: Notifications.AndroidNotificationPriority.HIGH,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function RootLayout() {
  useEffect(() => {
    void configureMedicationNotifications().catch((error) => console.warn('[Notifications] Setup failed:', error));
    const listener = Notifications.addNotificationResponseReceivedListener((response) => {
      void stopMedicationAlarm(response.notification.request.identifier).catch((error) => {
        console.warn('[Notifications] Could not stop alarm:', error);
      });
    });
    return () => listener.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <MedicationProvider>
            <NavigationDiagnostics />
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: Palette.background },
                // Avoid stacking a slow native slide animation on every tab change.
                animation: 'none',
              }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="(admin)" options={{ headerShown: false }} />
              <Stack.Screen name="(superadmin)" options={{ headerShown: false }} />
              <Stack.Screen
                name="auth/welcome"
                options={{ headerShown: false, animation: 'fade' }}
              />
              <Stack.Screen name="auth/login" options={{ headerShown: false }} />
              <Stack.Screen name="auth/register" options={{ headerShown: false }} />
              <Stack.Screen name="auth/forgot-password" options={{ headerShown: false }} />
              <Stack.Screen name="medication/[id]" options={{ headerShown: false }} />
              <Stack.Screen
                name="medication/add"
                options={{ headerShown: false, presentation: 'modal' }}
              />
              <Stack.Screen
                name="medication/edit/[id]"
                options={{ headerShown: false, presentation: 'modal' }}
              />
              <Stack.Screen
                name="medication/reminder/[id]"
                options={{ headerShown: false, presentation: 'modal' }}
              />
              <Stack.Screen name="education/[id]" options={{ headerShown: false }} />
            </Stack>
          </MedicationProvider>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
