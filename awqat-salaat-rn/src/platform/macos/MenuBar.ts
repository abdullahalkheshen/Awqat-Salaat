import {NativeModules, Platform} from 'react-native';

interface MenuBarModule {
  show(): void;
  hide(): void;
  setTitle(title: string): void;
  setIcon(iconName: string): void;
}

const NoopMenuBar: MenuBarModule = {
  show: () => {},
  hide: () => {},
  setTitle: () => {},
  setIcon: () => {},
};

function getMenuBarModule(): MenuBarModule {
  if (Platform.OS === 'macos') {
    return NativeModules.MenuBarModule ?? NoopMenuBar;
  }
  return NoopMenuBar;
}

export const MenuBar = getMenuBarModule();

export function updateMenuBarCountdown(prayer: string, timeStr: string) {
  MenuBar.setTitle(`${prayer} ${timeStr}`);
}
