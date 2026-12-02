import React from 'react';
import {View, StyleSheet} from 'react-native';
import {useTheme} from '../components/ThemeProvider';
import {SettingsPanel} from '../components/SettingsPanel';

export function SettingsScreen({navigation}: {navigation: any}) {
  const theme = useTheme();

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <SettingsPanel onClose={() => navigation.goBack()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
