# Awqat Salaat - React Native

Cross-platform Islamic prayer times app for **Windows**, **macOS**, **iOS**, and **Android**.

## Features

- 6 prayer times with real-time countdown (Fajr, Shuruq, Dhuhr, Asr, Maghrib, Isha)
- 22 calculation methods (MWL, ISNA, Egypt, Makkah, Turkey, and 17 more)
- Multiple data sources: local calculation (offline), AlAdhan API, SalahHour API, CSV import
- Adhan audio playback with built-in muezzin recordings
- Local notifications for prayer reminders and prayer time entry
- Hijri calendar with monthly view and HTML export
- 4 languages: English, Arabic, Turkish, Kurdish (full RTL support)
- Dark/Light theme with 9 accent color options
- Per-prayer configuration (adjustment, reminder offset, visibility)
- Desktop: Windows system tray / macOS menu bar integration
- Mobile: Home screen widgets (iOS WidgetKit / Android)
- Auto-update checking via GitHub releases

## Tech Stack

- **React Native** 0.85 with TypeScript
- **react-native-windows** for Windows desktop
- **react-native-macos** for macOS desktop
- **adhan** (npm) for offline prayer time calculations
- **Zustand** for state management
- **react-native-mmkv** for persistent storage
- **i18next** + **react-i18next** for localization
- **@notifee/react-native** for notifications
- **react-native-track-player** for audio playback
- **@react-navigation/native** for navigation

## Project Structure

```
src/
  core/               # Platform-agnostic business logic
    models/           # TypeScript types and constants
    services/         # Prayer calc, API clients, utilities
    state/            # Zustand stores
    i18n/             # Localization (en, ar, tr, ku)
  ui/                 # Shared UI components and screens
    components/       # Reusable components
    screens/          # App screens
    theme/            # Theme definitions
  platform/           # Platform-specific code
    windows/          # System tray native module
    macos/            # Menu bar native module
    mobile/           # Location, background tasks, widgets
```

## Getting Started

```bash
# Install dependencies
npm install

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Windows
npm run windows

# Run on macOS
npm run macos
```

## Adding Windows/macOS targets

```bash
# Add Windows support
npx react-native-windows-init --overwrite

# Add macOS support
npx react-native-macos-init
```

## Calculation Methods

All 22 methods from the original app are ported with exact angle values:

| Method | Fajr | Isha |
|--------|------|------|
| Algeria | 18° | 17° |
| Dubai | 18.2° | 18.2° |
| Egypt | 19.5° | 17.5° |
| France | 12° | 12° |
| Germany | 18° | 16.5° |
| Gulf | 19.5° | 90 min |
| ISNA | 15° | 15° |
| Jafari | 16° | 14° |
| JAKIM | 20° | 18° |
| Jordan | 18° | 18° |
| Karachi | 18° | 18° |
| Kemenag | 20° | 18° |
| Kuwait | 18° | 17.5° |
| Makkah | 18.5° | 90 min |
| Morocco | 19° | 17° |
| MWL | 18° | 17° |
| Portugal | 18° | 77 min |
| Qatar | 18° | 90 min |
| Russia | 16° | 15° |
| Singapore | 20° | 18° |
| Tunisia | 18° | 18° |
| Turkey | 18° | 17° |

## License

MIT
