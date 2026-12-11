import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import type { Medication } from '@/types/medication';

// Android keeps channel sound settings immutable after creation. Bump this ID
// whenever the channel sound changes so existing installs get the bundled sound.
const CHANNEL_ID = 'medication-reminders-v3';
const CATEGORY_ID = 'MEDICATION_REMINDER';
const SOUND_FILE = 'notif_alarm_obat.mp3';
const REMINDER_KIND = 'pulih-medication-reminder';
let androidChannelReady = Platform.OS !== 'android';

export async function configureMedicationNotifications() {
  if (Platform.OS === 'android') {
    try {
      const channel = await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Pengingat obat',
        description: 'Pengingat sesuai jadwal minum obat',
        importance: AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        sound: SOUND_FILE,
        enableVibrate: true,
      });
      androidChannelReady = channel !== null;
    } catch (error) {
      // On some Android runtimes the native channel manager is unavailable.
      // Let Android create its fallback channel so reminders can still appear.
      androidChannelReady = false;
      console.warn('[Notifications] Could not create medication channel; using Android fallback channel:', error);
    }
  }

  await Notifications.setNotificationCategoryAsync(CATEGORY_ID, [
    {
      identifier: 'STOP_ALARM',
      buttonTitle: 'Hentikan alarm',
      options: { opensAppToForeground: true },
    },
  ]);
}

export async function requestMedicationNotificationPermission() {
  await configureMedicationNotifications();
  const current = await Notifications.getPermissionsAsync();
  if (!current.granted) {
    const requested = await Notifications.requestPermissionsAsync();
    if (!requested.granted) return false;
  }
  if (Platform.OS === 'android') {
    const exactAlarm = await Notifications.getExactAlarmPermissionsAsync();
    if (!exactAlarm.granted) {
      const requestedExactAlarm = await Notifications.requestExactAlarmPermissionsAsync();
      if (!requestedExactAlarm.granted) return false;
    }
  }
  return true;
}

export async function scheduleTestMedicationNotification() {
  const permitted = await requestMedicationNotificationPermission();
  if (!permitted) throw new Error('Izin notifikasi belum diberikan. Aktifkan notifikasi Pulih dari pengaturan ponsel.');

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Pengingat obat Pulih',
      body: 'Ini notifikasi uji. Tekan “Hentikan alarm” untuk menghentikan bunyi.',
      ...(androidChannelReady ? { sound: SOUND_FILE } : {}),
      categoryIdentifier: CATEGORY_ID,
      data: { kind: REMINDER_KIND, test: true },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
      ...(Platform.OS === 'android' && androidChannelReady ? { channelId: CHANNEL_ID } : {}),
    },
  });
}

export async function syncMedicationNotifications(medications: Medication[]) {
  await configureMedicationNotifications();
  const permissions = await Notifications.getPermissionsAsync();
  if (!permissions.granted) return;

  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const previousReminders = pending.filter(
    (item) => item.content.data?.kind === REMINDER_KIND && item.content.data?.test !== true,
  );
  await Promise.all(previousReminders.map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)));

  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const active = medications.filter((medication) =>
    medication.startDate <= todayString && (!medication.endDate || medication.endDate >= todayString),
  );
  const reminders = active.flatMap((medication) => medication.scheduleTimes.map((time) => ({ medication, time })));

  await Promise.all(reminders.map(({ medication, time }) => {
    const [hour, minute] = time.split(':').map(Number);
    if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) return Promise.resolve(null);
    return Notifications.scheduleNotificationAsync({
      content: {
        title: `Waktunya minum ${medication.name}`,
        body: `${medication.dosage}${medication.concentration ? ` · ${medication.concentration}` : ''}. Tekan “Hentikan alarm” untuk menghentikan bunyi.`,
        ...(androidChannelReady ? { sound: SOUND_FILE } : {}),
        categoryIdentifier: CATEGORY_ID,
        data: { kind: REMINDER_KIND, medicationId: medication.id, scheduledTime: time },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        ...(Platform.OS === 'android' ? { delivery: 'alarmClock' as const } : {}),
        ...(Platform.OS === 'android' && androidChannelReady ? { channelId: CHANNEL_ID } : {}),
      },
    });
  }));
}

export async function stopMedicationAlarm(notificationId: string) {
  await Notifications.dismissNotificationAsync(notificationId);
}

