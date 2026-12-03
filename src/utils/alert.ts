import { Alert, Platform, type AlertButton } from 'react-native';

/**
 * Cross-platform alert helper. react-native-web's Alert.alert is a no-op,
 * so on web we fall back to browser dialogs and invoke button callbacks.
 */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const text = message ? `${title}\n\n${message}` : title;
  if (typeof window === 'undefined') return;

  if (!buttons || buttons.length <= 1) {
    window.alert(text);
    buttons?.[0]?.onPress?.();
    return;
  }

  const primary = buttons.find((b) => b.style !== 'cancel') ?? buttons[buttons.length - 1];
  const cancel = buttons.find((b) => b.style === 'cancel');
  if (window.confirm(text)) {
    primary?.onPress?.();
  } else {
    cancel?.onPress?.();
  }
}
