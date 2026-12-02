import {NativeModules, Platform} from 'react-native';

/**
 * Platform abstraction for system tray / menu bar integration.
 * On Windows: System tray icon with popup window
 * On macOS: Menu bar item (NSStatusItem)
 * On mobile: No-op (widget handled natively)
 */

interface TrayModule {
  show(): void;
  hide(): void;
  setTitle(title: string): void;
  setTooltip(tooltip: string): void;
  setBadge(count: number): void;
}

const NoopTray: TrayModule = {
  show: () => {},
  hide: () => {},
  setTitle: () => {},
  setTooltip: () => {},
  setBadge: () => {},
};

function getTrayModule(): TrayModule {
  if (Platform.OS === 'windows') {
    return NativeModules.SystemTrayModule ?? NoopTray;
  }
  if (Platform.OS === 'macos') {
    return NativeModules.MenuBarModule ?? NoopTray;
  }
  return NoopTray;
}

export const SystemTray = getTrayModule();

export function updateTrayCountdown(prayer: string, timeStr: string) {
  if (Platform.OS === 'macos') {
    SystemTray.setTitle(`${prayer} ${timeStr}`);
  }
  SystemTray.setTooltip(`Next: ${prayer} in ${timeStr}`);
}
