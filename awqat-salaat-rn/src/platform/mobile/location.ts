import {Platform, PermissionsAndroid} from 'react-native';

interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

/**
 * Cross-platform location service.
 * Uses react-native geolocation or the native platform APIs.
 */
class LocationService {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'Awqat Salaat needs your location to calculate prayer times.',
          buttonPositive: 'OK',
          buttonNegative: 'Cancel',
        },
      );
      return result === PermissionsAndroid.RESULTS.GRANTED;
    }
    // iOS and desktop: permissions handled by the native module
    return true;
  }

  async getCurrentLocation(): Promise<LocationCoordinates | null> {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) return null;

    return new Promise((resolve) => {
      const nav = (globalThis as any).navigator;
      if (nav?.geolocation) {
        nav.geolocation.getCurrentPosition(
          (position: any) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          () => resolve(null),
          {enableHighAccuracy: true, timeout: 10000},
        );
      } else {
        resolve(null);
      }
    });
  }

  async reverseGeocode(lat: number, lon: number): Promise<{city?: string; country?: string; countryCode?: string} | null> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
        {headers: {'User-Agent': 'AwqatSalaat/1.0'}},
      );
      const data = await response.json();
      return {
        city: data.address?.city ?? data.address?.town ?? data.address?.village,
        country: data.address?.country,
        countryCode: data.address?.country_code?.toUpperCase(),
      };
    } catch {
      return null;
    }
  }

  async searchLocation(query: string): Promise<Array<{name: string; lat: number; lon: number; country: string}>> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
        {headers: {'User-Agent': 'AwqatSalaat/1.0'}},
      );
      const data = await response.json();
      return data.map((item: any) => ({
        name: item.display_name,
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
        country: item.address?.country ?? '',
      }));
    } catch {
      return [];
    }
  }
}

export const locationService = new LocationService();
