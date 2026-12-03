import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';
import { MedicationProvider } from '@/context/MedicationContext';
import { Palette } from '@/constants/theme';
import { NavigationDiagnostics } from '@/components/NavigationDiagnostics';

export default function RootLayout() {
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
