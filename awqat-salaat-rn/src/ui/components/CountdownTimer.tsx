import React, {useEffect, useState, useRef} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {useTranslation} from 'react-i18next';
import {usePrayerStore} from '../../core/state/prayer-store';
import {useSettingsStore} from '../../core/state/settings-store';
import {useTheme} from './ThemeProvider';

export function CountdownTimer() {
  const {t} = useTranslation();
  const theme = useTheme();
  const showSeconds = useSettingsStore(s => s.showSeconds);
  const nextPrayer = usePrayerStore(s => s.nextPrayer);
  const countdown = usePrayerStore(s => s.countdown);
  const tick = usePrayerStore(s => s.tick);

  useEffect(() => {
    const interval = setInterval(() => tick(), 1000);
    return () => clearInterval(interval);
  }, [tick]);

  if (!nextPrayer || !countdown) {
    return null;
  }

  const prayerName = t(`prayers.${nextPrayer}`);
  const timeStr = showSeconds
    ? `${String(countdown.hours).padStart(2, '0')}:${String(countdown.minutes).padStart(2, '0')}:${String(countdown.seconds).padStart(2, '0')}`
    : `${String(countdown.hours).padStart(2, '0')}:${String(countdown.minutes).padStart(2, '0')}`;

  return (
    <View style={[styles.container, {backgroundColor: theme.surface}]}>
      <Text style={[styles.label, {color: theme.textSecondary}]}>
        {prayerName}
      </Text>
      <Text style={[styles.countdown, {color: theme.accent}]}>{timeStr}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  countdown: {
    fontSize: 36,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
