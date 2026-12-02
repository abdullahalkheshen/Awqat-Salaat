/**
 * macOS native module bridge specification.
 * 
 * This file documents the native module interface that needs to be implemented
 * in Objective-C/Swift (react-native-macos) to provide menu bar functionality.
 * 
 * The native module should:
 * 1. Create an NSStatusItem in the system menu bar
 * 2. Display countdown text directly in the menu bar
 * 3. Handle click events to show/hide the popup panel
 * 4. Support a context menu (Show, Settings, Quit)
 */

export interface MacOSMenuBarSpec {
  /**
   * Initialize and show the menu bar item
   */
  show(): void;

  /**
   * Remove the menu bar item
   */
  hide(): void;

  /**
   * Set the text displayed in the menu bar (countdown)
   */
  setTitle(title: string): void;

  /**
   * Set the menu bar icon (SF Symbol name or asset)
   */
  setIcon(iconName: string): void;
}

/**
 * Event types emitted by the native module:
 * - 'onMenuBarClick': User clicked the menu bar item
 * - 'onMenuSettings': "Settings" menu item selected
 * - 'onMenuQuit': "Quit" menu item selected
 */
export type MacOSMenuBarEvent =
  | 'onMenuBarClick'
  | 'onMenuSettings'
  | 'onMenuQuit';
