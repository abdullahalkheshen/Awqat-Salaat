import React from 'react';
import {View, StyleSheet} from 'react-native';
import {useTheme} from '../components/ThemeProvider';
import {CalendarView} from '../components/CalendarView';

export function CalendarScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <CalendarView />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
