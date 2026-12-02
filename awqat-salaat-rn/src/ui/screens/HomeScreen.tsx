import React, {useEffect} from 'react';
import {View, StyleSheet, StatusBar} from 'react-native';
import {usePrayerStore} from '../../core/state/prayer-store';
import {useTheme} from '../components/ThemeProvider';
import {CountdownTimer} from '../components/CountdownTimer';
import {PrayersList} from '../components/PrayersList';

export function HomeScreen({navigation}: {navigation: any}) {
  const theme = useTheme();
  const fetchTodayTimes = usePrayerStore(s => s.fetchTodayTimes);
  const tick = usePrayerStore(s => s.tick);

  useEffect(() => {
    fetchTodayTimes();
  }, [fetchTodayTimes]);

  useEffect(() => {
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <StatusBar
        barStyle={theme.background === '#121212' ? 'light-content' : 'dark-content'}
      />
      <CountdownTimer />
      <View style={styles.listContainer}>
        <PrayersList />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
  },
  listContainer: {
    flex: 1,
    marginTop: 16,
  },
});
