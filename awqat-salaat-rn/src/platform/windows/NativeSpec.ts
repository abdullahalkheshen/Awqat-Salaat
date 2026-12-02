/**
 * Windows native module bridge specification.
 * 
 * This file documents the native module interface that needs to be implemented
 * in C++ (react-native-windows) to provide system tray functionality.
 * 
 * The native module should:
 * 1. Create a system tray icon (NotifyIcon/Shell_NotifyIcon)
 * 2. Handle click events to show/hide the popup window
 * 3. Support updating the tooltip text
 * 4. Support a context menu (Show, Hide, Quit)
 */

export interface WindowsSystemTraySpec {
  /**
   * Initialize and show the system tray icon
   */
  show(): void;

  /**
   * Remove the system tray icon
   */
  hide(): void;

  /**
   * Update the tooltip shown on hover
   */
  setTooltip(text: string): void;

  /**
   * Set a badge count (shown as overlay on icon)
   */
  setBadge(count: number): void;

  /**
   * Update the title (not applicable on Windows, used for macOS parity)
   */
  setTitle(title: string): void;
}

/**
 * Event types emitted by the native module:
 * - 'onTrayClick': User clicked the tray icon
 * - 'onTrayRightClick': User right-clicked (show context menu)
 * - 'onMenuShow': Context menu "Show" selected
 * - 'onMenuHide': Context menu "Hide" selected
 * - 'onMenuQuit': Context menu "Quit" selected
 */
export type WindowsTrayEvent =
  | 'onTrayClick'
  | 'onTrayRightClick'
  | 'onMenuShow'
  | 'onMenuHide'
  | 'onMenuQuit';
