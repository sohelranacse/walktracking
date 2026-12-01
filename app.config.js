const pkg = require('./package.json');

module.exports = {
  expo: {
    name: 'Live Tracker',
    slug: 'live-tracker',
    version: pkg.version,
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#16a34a',
    },
    android: {
      package: 'com.example.livetracker',
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#16a34a',
      },
      permissions: [
        'ACCESS_FINE_LOCATION',
        'ACCESS_COARSE_LOCATION',
        'ACCESS_BACKGROUND_LOCATION',
        'FOREGROUND_SERVICE',
        'FOREGROUND_SERVICE_LOCATION',
        'POST_NOTIFICATIONS',
        'INTERNET',
        'ACCESS_NETWORK_STATE',
      ],
    },
    plugins: [
      [
        'expo-location',
        {
          isAndroidBackgroundLocationEnabled: true,
          isAndroidForegroundServiceEnabled: true,
          locationAlwaysAndWhenInUsePermission:
            'অ্যাপটি ব্যাকগ্রাউন্ডে আপনার লোকেশন ট্র্যাক করার জন্য অনুমতি চায়।',
          locationAlwaysPermission:
            'ট্র্যাকিং চালু থাকলে অ্যাপ বন্ধ অবস্থাতেও লোকেশন শেয়ার করতে "সব সময় অনুমতি দিন" নির্বাচন করুন।',
          locationWhenInUsePermission:
            'আপনার লাইভ লোকেশন দেখানোর জন্য লোকেশন অনুমতি প্রয়োজন।',
        },
      ],
      'expo-secure-store',
      'expo-sqlite',
      './plugins/withReleaseSigning',
      './plugins/withGradleTuning',
    ],
  },
};
