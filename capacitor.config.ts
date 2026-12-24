import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.toonflix.thumbnailstudio',
  appName: 'ToonFlix Studio',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
  },
  android: {
    backgroundColor: '#07090e',
    allowMixedContent: true,
  },
};

export default config;
