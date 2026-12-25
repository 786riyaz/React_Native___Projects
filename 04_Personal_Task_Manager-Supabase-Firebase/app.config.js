// .env is loaded by Expo before this file runs. Your old VITE_ names also work.
const env = process.env
// Firebase file needed for server push on Android (see README)
const firebase = require('fs').existsSync(__dirname + '/google-services.json') ? './google-services.json' : undefined

module.exports = {
  expo: {
    name: 'Personal Task Manager',
    slug: 'tasks-mobile',
    owner: 'riyazkhan786',
    version: '1.0.0',
    scheme: 'taskmanager',
    orientation: 'portrait',
    icon: './assets/icon.png',
    ios: { supportsTablet: true, bundleIdentifier: 'com.tasks.mobile' },
    android: {
      package: 'com.tasks.mobile',
      googleServicesFile: firebase,
      adaptiveIcon: { foregroundImage: './assets/adaptive-icon.png', monochromeImage: './assets/monochrome-icon.png', backgroundColor: '#0f171c' },
      // without these, Android 12+ may deliver reminders late
      permissions: ['android.permission.USE_EXACT_ALARM', 'android.permission.SCHEDULE_EXACT_ALARM'],
    },
    plugins: [
      ['expo-notifications', { icon: './assets/notification-icon.png', color: '#4fd1c5' }],
      ['expo-splash-screen', { image: './assets/splash-icon.png', backgroundColor: '#0f171c', imageWidth: 180 }],
      'expo-font',
    ],
    extra: {
      eas: { projectId: '61bab2c6-feba-4b94-81f2-652aadf39aba' },
      supabaseUrl: env.EXPO_PUBLIC_SUPABASE_URL || env.VITE_SUPABASE_URL || '',
      supabaseKey: env.EXPO_PUBLIC_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '',
    },
  },
}
