/**
 * iOS Widget (WidgetKit) and Android Widget specifications.
 * 
 * Home screen widgets require native implementation per platform:
 * 
 * iOS: WidgetKit Extension
 * - TimelineProvider that returns prayer times entries
 * - SwiftUI views for widget display
 * - App Groups for shared data between app and widget
 * 
 * Android: AppWidgetProvider
 * - RemoteViews for widget layout
 * - AlarmManager for periodic updates
 * - SharedPreferences for data passing
 * 
 * The shared data contract between the RN app and native widgets:
 */

export interface WidgetData {
  nextPrayer: string;
  nextPrayerTime: string;
  countdown: string;
  allTimes: {
    fajr: string;
    shuruq: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  lastUpdated: string;
}

/**
 * Updates the shared data store that native widgets read from.
 * On iOS: writes to App Group UserDefaults
 * On Android: writes to SharedPreferences
 */
export async function updateWidgetData(data: WidgetData): Promise<void> {
  try {
    const {NativeModules, Platform} = require('react-native');

    if (Platform.OS === 'ios') {
      NativeModules.WidgetModule?.updateData(JSON.stringify(data));
    } else if (Platform.OS === 'android') {
      NativeModules.WidgetModule?.updateData(JSON.stringify(data));
    }
  } catch {
    // Widget module not available
  }
}

/**
 * Requests the native widget to refresh its timeline.
 */
export async function reloadWidgets(): Promise<void> {
  try {
    const {NativeModules, Platform} = require('react-native');

    if (Platform.OS === 'ios') {
      NativeModules.WidgetModule?.reloadTimelines();
    } else if (Platform.OS === 'android') {
      NativeModules.WidgetModule?.requestUpdate();
    }
  } catch {
    // Widget module not available
  }
}
