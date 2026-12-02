import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useSettingsStore} from '../../core/state/settings-store';
import {useTheme} from './ThemeProvider';
import {
  School,
  PrayerTimesService,
  LocationDetectionMode,
  ThemeMode,
  ThemeAccent,
  TimeFormat,
} from '../../core/models/settings';
import {CALCULATION_METHODS} from '../../core/models/calculation-method';
import {SUPPORTED_LANGUAGES} from '../../core/i18n';

interface PickerItemProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

function PickerItem({label, selected, onPress}: PickerItemProps) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.pickerItem,
        {
          backgroundColor: selected ? theme.accent : theme.surfaceVariant,
          borderColor: selected ? theme.accent : theme.border,
        },
      ]}
      onPress={onPress}>
      <Text style={[styles.pickerItemText, {color: selected ? '#FFF' : theme.text}]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

interface SettingRowProps {
  label: string;
  description?: string;
  children: React.ReactNode;
}

function SettingRow({label, description, children}: SettingRowProps) {
  const theme = useTheme();
  return (
    <View style={[styles.settingRow, {borderBottomColor: theme.border}]}>
      <View style={styles.settingLabelContainer}>
        <Text style={[styles.settingLabel, {color: theme.text}]}>{label}</Text>
        {description && (
          <Text style={[styles.settingDescription, {color: theme.textMuted}]}>
            {description}
          </Text>
        )}
      </View>
      <View style={styles.settingControl}>{children}</View>
    </View>
  );
}

export function SettingsPanel({onClose}: {onClose?: () => void}) {
  const {t} = useTranslation();
  const theme = useTheme();
  const settings = useSettingsStore();

  return (
    <ScrollView
      style={[styles.container, {backgroundColor: theme.background}]}
      contentContainerStyle={styles.content}>
      <Text style={[styles.sectionTitle, {color: theme.accent}]}>
        {t('settings.service')}
      </Text>

      <View style={styles.pickerRow}>
        {Object.values(PrayerTimesService).map(service => (
          <PickerItem
            key={service}
            label={service}
            selected={settings.service === service}
            onPress={() => settings.setService(service)}
          />
        ))}
      </View>

      <Text style={[styles.sectionTitle, {color: theme.accent}]}>
        {t('settings.method')}
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.methodPicker}>
        {CALCULATION_METHODS.map(method => (
          <PickerItem
            key={method.id}
            label={method.name}
            selected={settings.calculationMethodId === method.id}
            onPress={() => settings.setMethodId(method.id)}
          />
        ))}
      </ScrollView>

      <Text style={[styles.sectionTitle, {color: theme.accent}]}>
        {t('settings.school')}
      </Text>

      <View style={styles.pickerRow}>
        <PickerItem
          label={t('settings.schoolStandard')}
          selected={settings.school === School.Standard}
          onPress={() => settings.setSchool(School.Standard)}
        />
        <PickerItem
          label={t('settings.schoolHanafi')}
          selected={settings.school === School.Hanafi}
          onPress={() => settings.setSchool(School.Hanafi)}
        />
      </View>

      <Text style={[styles.sectionTitle, {color: theme.accent}]}>
        {t('settings.location')}
      </Text>

      <SettingRow label={t('settings.latitude')}>
        <TextInput
          style={[styles.input, {color: theme.text, borderColor: theme.border}]}
          value={String(settings.location.latitude ?? '')}
          onChangeText={v =>
            settings.setLocation({...settings.location, latitude: Number(v) || undefined})
          }
          keyboardType="numeric"
          placeholder="0.0"
          placeholderTextColor={theme.textMuted}
        />
      </SettingRow>

      <SettingRow label={t('settings.longitude')}>
        <TextInput
          style={[styles.input, {color: theme.text, borderColor: theme.border}]}
          value={String(settings.location.longitude ?? '')}
          onChangeText={v =>
            settings.setLocation({...settings.location, longitude: Number(v) || undefined})
          }
          keyboardType="numeric"
          placeholder="0.0"
          placeholderTextColor={theme.textMuted}
        />
      </SettingRow>

      <Text style={[styles.sectionTitle, {color: theme.accent}]}>
        {t('settings.language')}
      </Text>

      <View style={styles.pickerRow}>
        {SUPPORTED_LANGUAGES.map(lang => (
          <PickerItem
            key={lang.code}
            label={lang.name}
            selected={settings.language === lang.code}
            onPress={() => settings.setLanguage(lang.code)}
          />
        ))}
      </View>

      <Text style={[styles.sectionTitle, {color: theme.accent}]}>
        {t('settings.theme')}
      </Text>

      <View style={styles.pickerRow}>
        {Object.values(ThemeMode).map(mode => (
          <PickerItem
            key={mode}
            label={t(`themes.${mode}`)}
            selected={settings.themeMode === mode}
            onPress={() => settings.setThemeMode(mode)}
          />
        ))}
      </View>

      <Text style={[styles.sectionTitle, {color: theme.accent}]}>
        {t('settings.accentColor')}
      </Text>

      <View style={styles.pickerRow}>
        {Object.values(ThemeAccent).map(accent => (
          <PickerItem
            key={accent}
            label={t(`accents.${accent}`)}
            selected={settings.themeAccent === accent}
            onPress={() => settings.setThemeAccent(accent)}
          />
        ))}
      </View>

      <SettingRow
        label={t('settings.showSeconds')}
        description={t('settings.showSecondsDescription')}>
        <Switch
          value={settings.showSeconds}
          onValueChange={settings.setShowSeconds}
          trackColor={{true: theme.accent}}
        />
      </SettingRow>

      <SettingRow
        label={t('settings.notificationSound')}
        description={t('settings.notificationSoundDescription')}>
        <Switch
          value={settings.notificationSound}
          onValueChange={settings.setNotificationSound}
          trackColor={{true: theme.accent}}
        />
      </SettingRow>

      <SettingRow
        label={t('settings.reminderNotificationToast')}
        description={t('settings.reminderNotificationToastDescription')}>
        <Switch
          value={settings.reminderNotificationToast}
          onValueChange={settings.setReminderNotificationToast}
          trackColor={{true: theme.accent}}
        />
      </SettingRow>

      <SettingRow
        label={t('settings.prayerTimeNotificationToast')}
        description={t('settings.prayerTimeNotificationToastDescription')}>
        <Switch
          value={settings.prayerTimeNotificationToast}
          onValueChange={settings.setPrayerTimeNotificationToast}
          trackColor={{true: theme.accent}}
        />
      </SettingRow>

      {onClose && (
        <TouchableOpacity
          style={[styles.closeButton, {backgroundColor: theme.accent}]}
          onPress={onClose}>
          <Text style={styles.closeButtonText}>{t('settings.save')}</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 10,
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  methodPicker: {
    flexGrow: 0,
  },
  pickerItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  pickerItemText: {
    fontSize: 13,
    fontWeight: '500',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingLabelContainer: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  settingControl: {
    alignItems: 'flex-end',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    width: 120,
    textAlign: 'right',
  },
  closeButton: {
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
