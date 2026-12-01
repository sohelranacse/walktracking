import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../config';
import { bn } from '../i18n/bn';

export const TOKEN_KEY = 'user_jwt_token';
export const USER_KEY = 'user_profile_json';
export const SESSION_KEY = 'active_session_id';
export const SESSION_START_KEY = 'active_session_start';
export const PENDING_STOP_KEY = 'pending_stop_session_id';
export const DISCLOSURE_KEY = 'location_disclosure_accepted';
export const ANDROID11_TIP_KEY = 'android11_tip_dismissed';

let onUnauthorizedCallback = null;

export function setOnUnauthorized(cb) {
  onUnauthorizedCallback = cb;
}

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = config.headers?.['X-Override-Token'] || (await SecureStore.getItemAsync(TOKEN_KEY));
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers['X-Access-Token'] = token;
  }
  if (config.headers?.['X-Override-Token']) {
    delete config.headers['X-Override-Token'];
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const url = err.config?.url || '';
    const isAuthEndpoint = url.includes('/auth/');
    if (err.response?.status === 401 && !isAuthEndpoint && onUnauthorizedCallback) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
      onUnauthorizedCallback();
    }
    return Promise.reject(err);
  }
);

export function getBanglaError(err) {
  if (!err.response) {
    return bn.errors.NETWORK;
  }
  const code = err.response?.data?.error?.code;
  if (code && bn.errors[code]) {
    return bn.errors[code];
  }
  return err.response?.data?.error?.message || bn.errors.DEFAULT;
}
