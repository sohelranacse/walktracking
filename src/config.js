export const PROD_API_URL = 'https://YOUR_DOMAIN/api'; // set before building the APK
export const DEV_API_URL = 'http://192.168.0.100:8080'; // Android emulator -> host PC
export const API_URL = __DEV__ ? DEV_API_URL : PROD_API_URL;

export function isApiConfigured() {
  return typeof API_URL === 'string' && !API_URL.includes('YOUR_DOMAIN');
}

export function getPrivacyPolicyUrl() {
  return PROD_API_URL.replace(/\/api\/?$/, '') + '/privacy.html';
}
