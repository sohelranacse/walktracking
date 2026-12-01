import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';
import { API_URL } from '../config';
import { PENDING_STOP_KEY, SESSION_KEY, SESSION_START_KEY, TOKEN_KEY } from './api';
import { deleteByIds, enqueuePoint, getOldestBatch, getPendingCount } from './queue';

export const BG_LOCATION_TASK = 'bg-location';
const UPLOAD_INTERVAL_MS = 120000;

let lastFlushAt = 0;
let lastSuccessUploadAt = null;
let flushing = false;
let needsLogin = false;
let pointsCollectedSession = 0;
const listeners = new Set();

export function subscribeTrackingState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notifyListeners() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  }
}

export function getTrackingMeta() {
  return {
    lastSuccessUploadAt,
    needsLogin,
    pointsCollectedSession,
  };
}

// Top-level background task definition (must be imported before registerRootComponent)
TaskManager.defineTask(BG_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    return;
  }
  const locations = data?.locations;
  if (!locations || locations.length === 0) return;

  const sessionIdRaw = await SecureStore.getItemAsync(SESSION_KEY);
  const sessionId = sessionIdRaw ? Number(sessionIdRaw) : 0;
  if (!sessionId) return;

  for (const loc of locations) {
    await enqueuePoint({
      session_id: sessionId,
      lat: loc.coords.latitude,
      lng: loc.coords.longitude,
      accuracy: loc.coords.accuracy ?? null,
      speed: loc.coords.speed ?? null,
      time: new Date(loc.timestamp || Date.now()).toISOString(),
    });
    pointsCollectedSession += 1;
  }

  notifyListeners();
  await flushIfDue(false);
});

export async function flushIfDue(force = false) {
  if (flushing) return;
  const now = Date.now();
  if (!force && now - lastFlushAt < UPLOAD_INTERVAL_MS) {
    return;
  }

  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) {
    needsLogin = true;
    notifyListeners();
    return;
  }

  flushing = true;
  try {
    // Also retry any pending stop if offline earlier
    const pendingStop = await SecureStore.getItemAsync(PENDING_STOP_KEY);
    if (pendingStop) {
      try {
        await axios.post(
          `${API_URL}/tracking/stop`,
          { session_id: Number(pendingStop) },
          {
            timeout: 15000,
            headers: {
              Authorization: `Bearer ${token}`,
              'X-Access-Token': token,
            },
          }
        );
        await SecureStore.deleteItemAsync(PENDING_STOP_KEY);
      } catch {
        // retry next time
      }
    }

    while (true) {
      const rows = await getOldestBatch(500);
      if (rows.length === 0) break;

      // Group by session_id in case queue spans sessions
      const sessionId = rows[0].session_id;
      const chunk = rows.filter((r) => r.session_id === sessionId);
      const ids = chunk.map((r) => r.id);
      const payloadPoints = chunk.map((r) => ({
        lat: r.lat,
        lng: r.lng,
        accuracy: r.accuracy,
        speed: r.speed,
        time: r.time,
      }));

      try {
        await axios.post(
          `${API_URL}/tracking/points`,
          { session_id: sessionId, points: payloadPoints },
          {
            timeout: 15000,
            headers: {
              Authorization: `Bearer ${token}`,
              'X-Access-Token': token,
            },
          }
        );
        await deleteByIds(ids);
        lastFlushAt = Date.now();
        lastSuccessUploadAt = new Date().toISOString();
        needsLogin = false;
      } catch (err) {
        const status = err.response?.status;
        if (status === 401) {
          needsLogin = true;
          break;
        }
        if (status && status >= 400 && status < 500) {
          // Drop chunk on persistent 4xx validation error
          await deleteByIds(ids);
          continue;
        }
        // Network error or 5xx: keep rows and stop loop
        break;
      }
    }
  } finally {
    flushing = false;
    notifyListeners();
  }
}

export async function hasLocationPermissions() {
  const fg = await Location.getForegroundPermissionsAsync();
  const bg = await Location.getBackgroundPermissionsAsync();
  return fg.status === 'granted' && bg.status === 'granted';
}

export async function startTracking(existingSession = null) {
  const ok = await hasLocationPermissions();
  if (!ok) {
    throw new Error('PERMISSION_REQUIRED');
  }

  let session = existingSession;
  if (!session) {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    const res = await axios.post(
      `${API_URL}/tracking/start`,
      {},
      {
        timeout: 15000,
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Access-Token': token,
        },
      }
    );
    session = res.data.data.session;
  }

  pointsCollectedSession = 0;
  await SecureStore.setItemAsync(SESSION_KEY, String(session.id));
  await SecureStore.setItemAsync(SESSION_START_KEY, session.started_at || new Date().toISOString());

  const alreadyRunning = await Location.hasStartedLocationUpdatesAsync(BG_LOCATION_TASK);
  if (!alreadyRunning) {
    await Location.startLocationUpdatesAsync(BG_LOCATION_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: 15000,
      distanceInterval: 20,
      pausesUpdatesAutomatically: false,
      foregroundService: {
        notificationTitle: 'ট্র্যাকিং চালু আছে',
        notificationBody: 'আপনার লোকেশন শেয়ার হচ্ছে',
        notificationColor: '#16a34a',
      },
    });
  }

  notifyListeners();
  return session;
}

export async function stopTracking() {
  const sessionIdRaw = await SecureStore.getItemAsync(SESSION_KEY);
  const running = await Location.hasStartedLocationUpdatesAsync(BG_LOCATION_TASK);
  if (running) {
    await Location.stopLocationUpdatesAsync(BG_LOCATION_TASK);
  }

  await flushIfDue(true);

  if (sessionIdRaw) {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    try {
      await axios.post(
        `${API_URL}/tracking/stop`,
        { session_id: Number(sessionIdRaw) },
        {
          timeout: 15000,
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Access-Token': token,
          },
        }
      );
    } catch {
      await SecureStore.setItemAsync(PENDING_STOP_KEY, sessionIdRaw);
    }
  }

  await SecureStore.deleteItemAsync(SESSION_KEY);
  await SecureStore.deleteItemAsync(SESSION_START_KEY);
  notifyListeners();
}

export async function getTrackingStatusSnapshot() {
  const [running, sessionId, startedAt, pendingCount] = await Promise.all([
    Location.hasStartedLocationUpdatesAsync(BG_LOCATION_TASK),
    SecureStore.getItemAsync(SESSION_KEY),
    SecureStore.getItemAsync(SESSION_START_KEY),
    getPendingCount(),
  ]);
  return {
    running,
    sessionId: sessionId ? Number(sessionId) : null,
    startedAt,
    pendingCount,
    ...getTrackingMeta(),
  };
}
