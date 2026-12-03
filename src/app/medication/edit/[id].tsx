import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Palette, Spacing, Typography } from '@/constants/theme';
import { useMedication } from '@/context/MedicationContext';
import { AppHeader } from '@/components/AppHeader';
import { MedicationForm } from '@/components/MedicationForm';
import { showAlert } from '@/utils/alert';

export default function EditMedicationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getMedicationById, updateMedication, deleteMedication } = useMedication();

  const medication = getMedicationById(id);

  if (!medication) {
    return (
      <View style={styles.container}>
        <AppHeader title="Edit Medication" showBack />
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Medication record not found.</Text>
        </View>
      </View>
    );
  }

  const handleUpdate = (data: any) => {
    updateMedication(medication.id, data);
    showAlert('Updated', 'Prescription details updated successfully.');
    router.back();
  };

  const handleDelete = () => {
    showAlert(
      'Delete Prescription',
      `Are you sure you want to remove ${medication.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteMedication(medication.id);
            router.navigate('/(tabs)/medication' as any);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={`Edit ${medication.name}`}
        subtitle="Modify dosage or administration schedules"
        showBack
      />
      <MedicationForm
        initialValues={medication}
        onSubmit={handleUpdate}
        onDelete={handleDelete}
        submitLabel="Update Prescription"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  notFound: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  notFoundText: {
    ...Typography.bodyM,
    color: Palette.textSecondary,
  },
});
