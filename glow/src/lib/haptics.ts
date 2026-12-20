import * as Haptics from 'expo-haptics';

const native = process.env.EXPO_OS === 'ios' || process.env.EXPO_OS === 'android';

/** Light tap when something is checked off. */
export function tapCheck() {
  if (native) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Selection tick for choosing between options. */
export function tapSelect() {
  if (native) Haptics.selectionAsync().catch(() => {});
}

/** Success when the whole day is done. */
export function tapSuccess() {
  if (native) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
