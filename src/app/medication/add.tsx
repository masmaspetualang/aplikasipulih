import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Palette } from '@/constants/theme';
import { useMedication } from '@/context/MedicationContext';
import { AppHeader } from '@/components/AppHeader';
import { MedicationForm } from '@/components/MedicationForm';

export default function AddMedicationScreen() {
  const router = useRouter();
  const { addMedication } = useMedication();

  const handleCreate = (data: any) => {
    addMedication(data);
    router.back();
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Add Medication"
        subtitle="New prescription schedule & dosage"
        showBack
      />
      <MedicationForm onSubmit={handleCreate} submitLabel="Save & Activate Reminders" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
});
