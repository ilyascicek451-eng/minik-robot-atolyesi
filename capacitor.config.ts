import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.minikrobot.atolye',
  appName: 'Minik Robot Atölyesi',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#1a2b4a'
  },
  server: {
    androidScheme: 'https'
  }
};

export default config;
