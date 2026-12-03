export function medicationFormLabel(value: string) {
  const labels: Record<string, string> = {
    Tablet: 'Tablet', Capsule: 'Kapsul', Liquid: 'Cairan', Inhaler: 'Inhaler',
    Injection: 'Suntikan', Drops: 'Tetes', Patch: 'Plester', Kapsul: 'Kapsul',
    Cairan: 'Cairan', Tetes: 'Tetes', Injeksi: 'Suntikan', Lainnya: 'Lainnya',
  };
  return labels[value] ?? value;
}

export function medicationFrequencyLabel(value: string) {
  const labels: Record<string, string> = {
    'Once daily': '1 kali sehari', 'Twice daily': '2 kali sehari',
    'Three times daily': '3 kali sehari', 'Four times daily': '4 kali sehari',
    'Every 8 hours': 'Setiap 8 jam', 'Every 12 hours': 'Setiap 12 jam',
    'As needed': 'Bila diperlukan',
  };
  return labels[value] ?? value;
}

export function medicationInstructionLabel(value: string) {
  const labels: Record<string, string> = {
    'Before food': 'Sebelum makan', 'After food': 'Sesudah makan',
    'With food': 'Bersama makanan', 'Empty stomach': 'Saat perut kosong',
    'Before sleep': 'Sebelum tidur', 'As directed by physician': 'Sesuai arahan dokter',
  };
  return labels[value] ?? value;
}
