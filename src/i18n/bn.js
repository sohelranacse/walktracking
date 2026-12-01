export const bn = {
  appName: 'লাইভ ট্র্যাকার',
  configErrorTitle: 'অ্যাপ কনফিগারেশন ত্রুটি',
  configErrorBody:
    'PROD_API_URL এখনো সেট করা হয়নি (YOUR_DOMAIN)। রিলিজ APK তৈরি করার আগে mobile/src/config.js-এ আপনার ডোমেইন দিন।',
  welcome: {
    title: 'লাইভ লোকেশন ট্র্যাকার',
    subtitle: 'কাজের সময় নিরাপদ ও সহজ লোকেশন শেয়ারিং',
    register: 'নতুন অ্যাকাউন্ট খুলুন',
    login: 'লগইন করুন',
  },
  register: {
    title: 'রেজিস্ট্রেশন',
    nameLabel: 'আপনার পূর্ণ নাম',
    namePlaceholder: 'যেমন: করিম উদ্দিন',
    mobileLabel: 'মোবাইল নম্বর',
    mobilePlaceholder: '01XXXXXXXXX',
    submit: 'OTP পাঠান',
    sending: 'পাঠানো হচ্ছে...',
  },
  otp: {
    title: 'OTP যাচাই করুন',
    subtitle: 'আপনার নম্বরে ৬ সংখ্যার একটি কোড পাঠানো হয়েছে:',
    verify: 'যাচাই করুন',
    verifying: 'যাচাই হচ্ছে...',
    resendIn: 'পুনরায় পাঠান',
    resendNow: 'নতুন OTP পাঠান',
  },
  setPassword: {
    title: 'পাসওয়ার্ড সেট করুন',
    passwordLabel: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    confirmLabel: 'পাসওয়ার্ড নিশ্চিত করুন',
    submit: 'অ্যাকাউন্ট সম্পন্ন করুন',
    mismatch: 'দুটি পাসওয়ার্ড মিলছে না।',
    tooShort: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
  },
  login: {
    title: 'লগইন',
    mobileLabel: 'মোবাইল নম্বর',
    passwordLabel: 'পাসওয়ার্ড',
    submit: 'লগইন করুন',
    loggingIn: 'লগইন হচ্ছে...',
  },
  disclosure: {
    title: 'লোকেশন ব্যবহারের অনুমতি',
    body: 'আপনি "ট্র্যাকিং শুরু করুন" চাপলে আপনার প্রতিষ্ঠানের অ্যাডমিনের সাথে রুট শেয়ার করার জন্য এই অ্যাপটি লোকেশন সংগ্রহ করে — এমনকি অ্যাপ বন্ধ থাকলেও বা ব্যবহার না করলেও। ট্র্যাকিং চালু থাকা অবস্থায় ফোনে একটি স্থায়ী নোটিফিকেশন দেখা যাবে। "ট্র্যাকিং বন্ধ করুন" চাপলে লোকেশন সংগ্রহ বন্ধ হয়ে যাবে।',
    agree: 'সম্মত',
    decline: 'না',
    permDeniedTitle: 'লোকেশন অনুমতি প্রয়োজন',
    permDeniedBody:
      'ব্যাকগ্রাউন্ড ট্র্যাকিংয়ের জন্য সেটিংস থেকে লোকেশন অনুমতি "সব সময় অনুমতি দিন (Allow all the time)" নির্বাচন করুন।',
    openSettings: 'সেটিংস খুলুন',
  },
  tabs: {
    home: 'হোম',
    history: 'ইতিহাস',
    profile: 'প্রোফাইল',
  },
  home: {
    statusTracking: 'ট্র্যাকিং চালু আছে',
    statusIdle: 'ট্র্যাকিং বন্ধ আছে',
    startBtn: 'ট্র্যাকিং শুরু করুন',
    stopBtn: 'ট্র্যাকিং বন্ধ করুন',
    sessionStart: 'শুরু হয়েছে',
    elapsed: 'সময়কাল',
    pointsCollected: 'সংগৃহীত পয়েন্ট',
    pendingUpload: 'আপলোড বাকি',
    lastUpload: 'সর্বশেষ আপলোড',
    online: 'অনলাইন',
    offline: 'অফলাইন',
    resumeTitle: 'আগের ট্র্যাকিং সেশন চালু ছিল',
    resumeBody: 'ফোন রিস্টার্ট বা অ্যাপ বন্ধ হওয়ার কারণে ট্র্যাকিং থেমে গেছে। পুনরায় চালু করতে নিচে চাপুন।',
    resumeBtn: 'ট্র্যাকিং পুনরায় চালু করুন',
    android11Title: 'গুরুত্বপূর্ণ সেটিংস (Android 11+)',
    android11Body:
      'অ্যাপ বন্ধ অবস্থায়ও সঠিকভাবে লোকেশন পেতে সেটিংস > Permissions > Location থেকে "Allow all the time" নির্বাচন করুন।',
    dismiss: 'বুঝেছি',
    syncNow: 'এখনই আপলোড করুন',
  },
  history: {
    title: 'রুট ইতিহাস',
    empty: 'এই তারিখে কোনো ট্র্যাকিং সেশন নেই।',
    distance: 'দূরত্ব',
    duration: 'সময়কাল',
    points: 'পয়েন্ট',
    active: 'চলমান',
    stops: 'বিরতি (Stops)',
    timeline: 'সময়রেখা',
  },
  profile: {
    title: 'প্রোফাইল',
    mobile: 'মোবাইল',
    batteryGuide: 'ব্যাটারি অপটিমাইজেশন গাইড',
    privacyPolicy: 'প্রাইভেসি পলিসি',
    logout: 'লগআউট',
    logoutBlocked: 'ট্র্যাকিং চালু থাকা অবস্থায় লগআউট করা যাবে না। আগে ট্র্যাকিং বন্ধ করুন।',
  },
  batteryGuide: {
    title: 'ব্যাটারি সেটিংস গাইড',
    intro:
      'অনেক অ্যান্ড্রয়েড ফোন ব্যাকগ্রাউন্ডে অ্যাপ বন্ধ করে দেয়। নিরবচ্ছিন্ন ট্র্যাকিংয়ের জন্য আপনার ফোনের ব্র্যান্ড অনুযায়ী নিচের ধাপগুলো অনুসরণ করুন:',
    openSettings: 'অ্যাপ সেটিংস খুলুন',
    brands: [
      {
        name: 'Xiaomi / Redmi / Poco (MIUI / HyperOS)',
        steps:
          'Settings > Apps > Manage apps > Live Tracker > Autostart চালু করুন এবং Battery saver থেকে "No restrictions" নির্বাচন করুন।',
      },
      {
        name: 'Oppo / Realme (ColorOS)',
        steps:
          'Settings > App Management > Live Tracker > Battery usage > "Allow background activity" এবং "Allow auto-launch" চালু করুন।',
      },
      {
        name: 'Vivo (Funtouch OS)',
        steps:
          'Settings > Battery > Background power consumption management > Live Tracker > "High background power usage" চালু করুন।',
      },
      {
        name: 'Samsung (One UI)',
        steps:
          'Settings > Apps > Live Tracker > Battery > "Unrestricted" নির্বাচন করুন।',
      },
      {
        name: 'Infinix / Tecno (XOS / HiOS)',
        steps:
          'Phone Master / Settings > App Management > Live Tracker > Battery > "Allow background running" এবং Auto-start চালু করুন।',
      },
    ],
  },
  errors: {
    NETWORK: 'ইন্টারনেট সংযোগ নেই বা সার্ভার পাওয়া যাচ্ছে না।',
    MOBILE_EXISTS: 'এই মোবাইল নম্বরটি ইতিমধ্যে নিবন্ধিত আছে।',
    OTP_COOLDOWN: 'অনুগ্রহ করে একটু অপেক্ষা করে আবার চেষ্টা করুন।',
    OTP_RATE_LIMIT: 'ঘণ্টায় সর্বোচ্চ OTP সীমা পূর্ণ হয়েছে।',
    INVALID_OTP: 'OTP কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।',
    OTP_INVALIDATED: 'অনেকবার ভুল চেষ্টার কারণে OTP বাতিল হয়েছে। নতুন OTP নিন।',
    INVALID_CREDENTIALS: 'মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।',
    ACCOUNT_DISABLED: 'আপনার অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে।',
    SMS_FAILED: 'SMS পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন।',
    DEFAULT: 'একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।',
  },
};
