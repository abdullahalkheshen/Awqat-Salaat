import React, {useState, useMemo} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {useTranslation} from 'react-i18next';
import {usePrayerStore} from '../../core/state/prayer-store';
import {useSettingsStore} from '../../core/state/settings-store';
import {useTheme} from './ThemeProvider';
import {Prayer, PRAYER_ORDER} from '../../core/models/prayer-times';
import {TimeFormat} from '../../core/models/settings';

function formatTime(date: Date, format: TimeFormat): string {
  const is24 = format === TimeFormat.TwentyFourHour;
  if (is24) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
  const hours = date.getHours() % 12 || 12;
  const period = date.getHours() >= 12 ? 'PM' : 'AM';
  return `${hours}:${String(date.getMinutes()).padStart(2, '0')} ${period}`;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function CalendarView() {
  const {t} = useTranslation();
  const theme = useTheme();
  const timeFormat = useSettingsStore(s => s.timeFormat);
  const monthlyTimes = usePrayerStore(s => s.monthlyTimes);
  const fetchMonthlyTimes = usePrayerStore(s => s.fetchMonthlyTimes);

  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const monthName = new Date(currentYear, currentMonth - 1).toLocaleString(undefined, {month: 'long'});

  const daysData = useMemo(() => {
    const days = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      days.push({day, key, times: monthlyTimes[key] ?? null});
    }
    return days;
  }, [currentYear, currentMonth, daysInMonth, monthlyTimes]);

  const goToPrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentYear(currentYear - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentYear(currentYear + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleRefresh = () => {
    fetchMonthlyTimes(currentYear, currentMonth);
  };

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goToPrevMonth}>
          <Text style={[styles.navButton, {color: theme.accent}]}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={[styles.monthTitle, {color: theme.text}]}>
          {monthName} {currentYear}
        </Text>
        <TouchableOpacity onPress={goToNextMonth}>
          <Text style={[styles.navButton, {color: theme.accent}]}>{'>'}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.refreshButton, {backgroundColor: theme.accent}]} onPress={handleRefresh}>
        <Text style={styles.refreshButtonText}>{t('calendar.export')}</Text>
      </TouchableOpacity>

      <ScrollView style={styles.tableContainer}>
        <View style={[styles.tableHeader, {backgroundColor: theme.surfaceVariant}]}>
          <Text style={[styles.headerCell, styles.dayCell, {color: theme.textSecondary}]}>#</Text>
          {PRAYER_ORDER.map(prayer => (
            <Text key={prayer} style={[styles.headerCell, {color: theme.textSecondary}]}>
              {t(`prayers.${prayer}`)}
            </Text>
          ))}
        </View>

        {daysData.map(({day, times}) => (
          <View key={day} style={[styles.tableRow, {borderBottomColor: theme.border}]}>
            <Text style={[styles.cell, styles.dayCell, {color: theme.textMuted}]}>{day}</Text>
            {PRAYER_ORDER.map(prayer => (
              <Text key={prayer} style={[styles.cell, {color: theme.text}]}>
                {times ? formatTime(times[prayer], timeFormat) : '-'}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  navButton: {
    fontSize: 24,
    fontWeight: '700',
    paddingHorizontal: 12,
  },
  refreshButton: {
    marginHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  refreshButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  tableContainer: {
    flex: 1,
    paddingHorizontal: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerCell: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  cell: {
    flex: 1,
    fontSize: 12,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  dayCell: {
    flex: 0.5,
  },
});
