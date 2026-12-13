import type { CapacitorConfig } from '@capacitor/cli';

// appId = identitas aplikasi, appName = nama aplikasi, webDir = folder hasil build web.
// Konfigurasi ini dipakai Capacitor untuk integrasi dengan proyek native Android.
const config: CapacitorConfig = {
  appId: 'com.mobilewellbeing.app',
  appName: 'Mobile Wellbeing',
  webDir: 'dist',
  android: {
    // API Laravel di jaringan lokal memakai http://, sedangkan WebView berjalan di https://localhost.
    // Tanpa ini, permintaan ke API akan diblokir sebagai mixed content.
    allowMixedContent: true,
  },
};

export default config;
