import { CapacitorConfig } from '@capacitor/core';

const config: CapacitorConfig = {
  appId: 'app.lovable.c1a88e5025be4e14a93d215a782f024c',
  appName: 'Apni Yatra',
  webDir: 'dist',
  server: {
    // Comment this out for production release so assets are loaded locally from the APK
    // url: 'https://apni-ashy.vercel.app',
    cleartext: true
  }
};

export default config;
