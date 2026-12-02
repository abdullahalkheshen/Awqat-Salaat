import {Platform} from 'react-native';
import {AdhanSound} from '../core/models/settings';
import {Prayer} from '../core/models/prayer-times';
import {useSettingsStore} from '../core/state/settings-store';

const BUNDLED_SOUNDS: Record<string, any> = {
  [AdhanSound.NasserAlQatami]: require('../../assets/sounds/placeholder'),
  [AdhanSound.NasserAlQatamiFajr]: require('../../assets/sounds/placeholder'),
  [AdhanSound.AbdulMajeedAlSuraihi]: require('../../assets/sounds/placeholder'),
};

/**
 * Cross-platform audio player for adhan playback.
 * Uses react-native-track-player for background audio support.
 */
class AudioService {
  private isPlaying = false;

  async playAdhan(prayer: Prayer): Promise<void> {
    const settings = useSettingsStore.getState();
    const sound = prayer === Prayer.Fajr ? settings.adhanSoundFajr : settings.adhanSound;

    if (sound === AdhanSound.None) return;

    try {
      const TrackPlayer = require('react-native-track-player').default;

      let url: string;
      if (sound === AdhanSound.Custom) {
        const customFile = prayer === Prayer.Fajr
          ? settings.customAdhanFileFajr
          : settings.customAdhanFile;
        if (!customFile) return;
        url = customFile;
      } else {
        url = getBuiltInSoundUrl(sound);
      }

      await TrackPlayer.reset();
      await TrackPlayer.add({
        id: `adhan-${prayer}`,
        url,
        title: `Adhan - ${prayer}`,
        artist: 'Awqat Salaat',
      });
      await TrackPlayer.play();
      this.isPlaying = true;

      if (settings.repeatNotificationSound) {
        await TrackPlayer.setRepeatMode(1);
      }
    } catch {
      console.warn('Audio playback unavailable');
    }
  }

  async stop(): Promise<void> {
    if (!this.isPlaying) return;
    try {
      const TrackPlayer = require('react-native-track-player').default;
      await TrackPlayer.stop();
      await TrackPlayer.reset();
      this.isPlaying = false;
    } catch {
      // ignore
    }
  }

  async playNotificationSound(): Promise<void> {
    const settings = useSettingsStore.getState();
    if (!settings.notificationSound) return;

    try {
      const TrackPlayer = require('react-native-track-player').default;
      await TrackPlayer.reset();
      await TrackPlayer.add({
        id: 'notification-sound',
        url: getNotificationSoundUrl(),
        title: 'Prayer Reminder',
        artist: 'Awqat Salaat',
      });
      await TrackPlayer.play();
      this.isPlaying = true;
    } catch {
      // ignore
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

function getBuiltInSoundUrl(sound: AdhanSound): string {
  const soundMap: Record<string, string> = {
    [AdhanSound.NasserAlQatami]: 'Sheikh Nasser Al-Qatami.mp3',
    [AdhanSound.NasserAlQatamiFajr]: 'Sheikh Nasser Al-Qatami Fajr.mp3',
    [AdhanSound.AbdulMajeedAlSuraihi]: 'Abdul Majeed Al-Suraihi.mp3',
  };
  return soundMap[sound] ?? '';
}

function getNotificationSoundUrl(): string {
  return 'birds_chirping.mp3';
}

export const audioService = new AudioService();
