import React, {useEffect} from 'react';
import {I18nManager} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {ThemeProvider, useTheme} from './src/ui/components/ThemeProvider';
import {HomeScreen} from './src/ui/screens/HomeScreen';
import {SettingsScreen} from './src/ui/screens/SettingsScreen';
import {CalendarScreen} from './src/ui/screens/CalendarScreen';
import {useSettingsStore} from './src/core/state/settings-store';
import {isRtlLanguage} from './src/core/i18n';
import './src/core/i18n';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const theme = useTheme();
  const {t} = useTranslation();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {backgroundColor: theme.surface},
          headerTintColor: theme.text,
          headerTitleStyle: {fontWeight: '600'},
          contentStyle: {backgroundColor: theme.background},
        }}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{title: 'Awqat Salaat'}}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{title: t('settings.title')}}
        />
        <Stack.Screen
          name="Calendar"
          component={CalendarScreen}
          options={{title: t('calendar.title')}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function LanguageSync() {
  const language = useSettingsStore(s => s.language);
  const {i18n} = useTranslation();

  useEffect(() => {
    i18n.changeLanguage(language);
    const rtl = isRtlLanguage(language);
    if (I18nManager.isRTL !== rtl) {
      I18nManager.forceRTL(rtl);
    }
  }, [language, i18n]);

  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LanguageSync />
        <AppNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
