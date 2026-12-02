import React from 'react';
import {View, Text, StyleSheet, FlatList} from 'react-native';
import {useTranslation} from 'react-i18next';
import {usePrayerStore} from '../../core/state/prayer-store';
import {useSettingsStore} from '../../core/state/settings-store';
import {useTheme} from './ThemeProvider';
import {Prayer, PrayerTimeState, PRAYER_ORDER} from '../../core/models/prayer-times';
import {TimeFormat} from '../../core/models/settings';

function formatTime(date: Date, format: TimeFormat): string {
  const is24 =
    format === TimeFormat.TwentyFourHour ||
    (format === TimeFormat.Auto && !is12HourLocale());

  if (is24) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  const hours = date.getHours() % 12 || 12;
  const period = date.getHours() >= 12 ? 'PM' : 'AM';
  return `${hours}:${String(date.getMinutes()).padStart(2, '0')} ${period}`;
}

function is12HourLocale(): boolean {
  try {
    const formatted = new Intl.DateTimeFormat(undefined, {hour: 'numeric'}).format(new Date());
    return formatted.includes('AM') || formatted.includes('PM');
  } catch {
    return false;
  }
}

function getStateColor(state: PrayerTimeState, accentColor: string): string {
  switch (state) {
    case PrayerTimeState.Near:
      return '#FF9800';
    case PrayerTimeState.Entered:
      return '#4CAF50';
    case PrayerTimeState.Next:
      return accentColor;
    default:
      return 'transparent';
  }
}

interface PrayerCardProps {
  prayer: Prayer;
  time: Date;
  state: PrayerTimeState;
}

function PrayerCard({prayer, time, state}: PrayerCardProps) {
  const {t} = useTranslation();
  const theme = useTheme();
  const timeFormat = useSettingsStore(s => s.timeFormat);

  const isActive = state === PrayerTimeState.Next || state === PrayerTimeState.Near || state === PrayerTimeState.Entered;
  const indicatorColor = getStateColor(state, theme.accent);

  return (
    <View style={[styles.card, {backgroundColor: theme.cardBackground, borderColor: theme.border}]}>
      {isActive && <View style={[styles.indicator, {backgroundColor: indicatorColor}]} />}
      <View style={styles.cardContent}>
        <Text style={[styles.prayerName, {color: isActive ? theme.accent : theme.text}]}>
          {t(`prayers.${prayer}`)}
        </Text>
        <Text style={[styles.prayerTime, {color: theme.textSecondary}]}>
          {formatTime(time, timeFormat)}
        </Text>
      </View>
    </View>
  );
}

export function PrayersList() {
  const theme = useTheme();
  const todayTimes = usePrayerStore(s => s.todayTimes);
  const prayerStates = usePrayerStore(s => s.prayerStates);

  if (!todayTimes) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={{color: theme.textMuted}}>Loading prayer times...</Text>
      </View>
    );
  }

  const data = PRAYER_ORDER.map(prayer => {
    const stateItem = prayerStates.find(s => s.prayer === prayer);
    return {
      prayer,
      time: todayTimes[prayer],
      state: stateItem?.state ?? PrayerTimeState.Coming,
    };
  });

  return (
    <FlatList
      data={data}
      keyExtractor={item => item.prayer}
      renderItem={({item}) => (
        <PrayerCard prayer={item.prayer} time={item.time} state={item.state} />
      )}
      contentContainerStyle={styles.list}
      scrollEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    gap: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 8,
  },
  indicator: {
    width: 4,
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  prayerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  prayerTime: {
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
});
