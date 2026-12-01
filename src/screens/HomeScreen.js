import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import * as SecureStore from 'expo-secure-store';
import { ANDROID11_TIP_KEY, api, getBanglaError } from '../services/api';
import {
  flushIfDue,
  getTrackingStatusSnapshot,
  hasLocationPermissions,
  startTracking,
  stopTracking,
  subscribeTrackingState,
} from '../services/tracking';
import { bn } from '../i18n/bn';
import { formatDhakaTime, formatElapsed } from '../utils/time';

export default function HomeScreen({ navigation }) {
  const [snapshot, setSnapshot] = useState({
    running: false,
    sessionId: null,
    startedAt: null,
    pendingCount: 0,
    lastSuccessUploadAt: null,
    pointsCollectedSession: 0,
  });
  const [, setTick] = useState(0);
  const [isOnline, setIsOnline] = useState(true);
  const [resumeSession, setResumeSession] = useState(null);
  const [showAndroid11Tip, setShowAndroid11Tip] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refreshSnapshot = useCallback(async () => {
    const snap = await getTrackingStatusSnapshot();
    setSnapshot(snap);
  }, []);

  useEffect(() => {
    const unsubTrack = subscribeTrackingState(refreshSnapshot);

    // Check one-time Android 11+ tip
    SecureStore.getItemAsync(ANDROID11_TIP_KEY).then((v) => {
      if (!v) setShowAndroid11Tip(true);
    });

    // Check server active session vs local updates
    (async () => {
      await refreshSnapshot();
      try {
        const res = await api.get('/tracking/active');
        const serverSess = res.data?.data?.session;
        const snap = await getTrackingStatusSnapshot();
        if (serverSess && !snap.running) {
          setResumeSession(serverSess);
        }
      } catch {
        // ignore if offline
      }
    })();

    // Foreground periodic flush (every 120s)
    const flushTimer = setInterval(() => {
      flushIfDue(false);
      refreshSnapshot();
    }, 120000);

    // AppState active flush
    const appSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        flushIfDue(false);
        refreshSnapshot();
      }
    });

    // NetInfo connectivity regained flush
    const netUnsub = NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(online);
      if (online) {
        flushIfDue(false);
      }
    });

    return () => {
      unsubTrack();
      clearInterval(flushTimer);
      appSub.remove();
      netUnsub();
    };
  }, [refreshSnapshot]);

  useEffect(() => {
    if (!snapshot.running || !snapshot.startedAt) {
      return undefined;
    }
    const t = setInterval(() => {
      setTick((n) => n + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [snapshot.running, snapshot.startedAt]);

  const elapsed = snapshot.running && snapshot.startedAt ? formatElapsed(snapshot.startedAt) : '00:00:00';

  const doStart = async (existingSession = null) => {
    setError('');
    const permOk = await hasLocationPermissions();
    if (!permOk) {
      navigation.navigate('Disclosure', {
        onGranted: async () => {
          setBusy(true);
          try {
            await startTracking(existingSession);
            setResumeSession(null);
            await refreshSnapshot();
          } catch (err) {
            setError(getBanglaError(err));
          } finally {
            setBusy(false);
          }
        },
      });
      return;
    }

    setBusy(true);
    try {
      await startTracking(existingSession);
      setResumeSession(null);
      await refreshSnapshot();
    } catch (err) {
      setError(getBanglaError(err));
    } finally {
      setBusy(false);
    }
  };

  const doStop = async () => {
    setError('');
    setBusy(true);
    try {
      await stopTracking();
      await refreshSnapshot();
    } catch (err) {
      setError(getBanglaError(err));
    } finally {
      setBusy(false);
    }
  };

  const dismissTip = async () => {
    await SecureStore.setItemAsync(ANDROID11_TIP_KEY, '1');
    setShowAndroid11Tip(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Connectivity indicator */}
      <View style={styles.topRow}>
        <View style={[styles.netBadge, isOnline ? styles.netOnline : styles.netOffline]}>
          <Text style={[styles.netText, isOnline ? { color: '#166534' } : { color: '#991b1b' }]}>
            {isOnline ? bn.home.online : bn.home.offline}
          </Text>
        </View>
      </View>

      {/* Resume banner */}
      {resumeSession && !snapshot.running && (
        <View style={styles.resumeCard}>
          <Text style={styles.resumeTitle}>{bn.home.resumeTitle}</Text>
          <Text style={styles.resumeBody}>{bn.home.resumeBody}</Text>
          <TouchableOpacity style={styles.resumeBtn} onPress={() => doStart(resumeSession)} disabled={busy}>
            <Text style={styles.resumeBtnText}>{bn.home.resumeBtn}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* One-time Android 11+ help card */}
      {showAndroid11Tip && (
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>{bn.home.android11Title}</Text>
          <Text style={styles.tipBody}>{bn.home.android11Body}</Text>
          <TouchableOpacity onPress={dismissTip}>
            <Text style={styles.tipDismiss}>{bn.home.dismiss}</Text>
          </TouchableOpacity>
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Main Status + Big Start/Stop Button */}
      <View style={styles.mainCard}>
        <Text style={[styles.statusText, snapshot.running ? styles.statusOn : styles.statusOff]}>
          {snapshot.running ? bn.home.statusTracking : bn.home.statusIdle}
        </Text>

        <TouchableOpacity
          style={[styles.bigBtn, snapshot.running ? styles.stopBtn : styles.startBtn]}
          onPress={snapshot.running ? doStop : () => doStart(null)}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <Text style={styles.bigBtnText}>
              {snapshot.running ? bn.home.stopBtn : bn.home.startBtn}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Metrics */}
      <View style={styles.statsCard}>
        <Row label={bn.home.sessionStart} value={formatDhakaTime(snapshot.startedAt)} />
        <Row label={bn.home.elapsed} value={elapsed} />
        <Row label={bn.home.pointsCollected} value={String(snapshot.pointsCollectedSession)} />
        <Row label={bn.home.pendingUpload} value={String(snapshot.pendingCount)} />
        <Row label={bn.home.lastUpload} value={formatDhakaTime(snapshot.lastSuccessUploadAt)} />

        {snapshot.pendingCount > 0 && (
          <TouchableOpacity
            style={styles.syncBtn}
            onPress={async () => {
              await flushIfDue(true);
              await refreshSnapshot();
            }}
          >
            <Text style={styles.syncText}>{bn.home.syncNow}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#f8fafc', padding: 16, gap: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  netBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  netOnline: { backgroundColor: '#dcfce7' },
  netOffline: { backgroundColor: '#fee2e2' },
  netText: { fontSize: 12, fontWeight: '700' },
  resumeCard: { backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fde68a', borderRadius: 12, padding: 14 },
  resumeTitle: { fontSize: 15, fontWeight: '700', color: '#92400e' },
  resumeBody: { fontSize: 13, color: '#78350f', marginVertical: 6 },
  resumeBtn: { backgroundColor: '#d97706', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  resumeBtnText: { color: '#fff', fontWeight: '700' },
  tipCard: { backgroundColor: '#eff6ff', borderWidth: 1, borderColor: '#bfdbfe', borderRadius: 12, padding: 14 },
  tipTitle: { fontSize: 14, fontWeight: '700', color: '#1e40af' },
  tipBody: { fontSize: 13, color: '#1e3a8a', marginVertical: 6, lineHeight: 19 },
  tipDismiss: { fontSize: 13, fontWeight: '700', color: '#1d4ed8', alignSelf: 'flex-end' },
  error: { backgroundColor: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8 },
  mainCard: { backgroundColor: '#fff', borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  statusText: { fontSize: 17, fontWeight: '700', marginBottom: 20 },
  statusOn: { color: '#16a34a' },
  statusOff: { color: '#64748b' },
  bigBtn: { width: 200, height: 200, borderRadius: 100, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  startBtn: { backgroundColor: '#16a34a' },
  stopBtn: { backgroundColor: '#dc2626' },
  bigBtnText: { color: '#fff', fontSize: 20, fontWeight: '800', textAlign: 'center', paddingHorizontal: 16 },
  statsCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0', gap: 10 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  statLabel: { fontSize: 14, color: '#64748b' },
  statValue: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  syncBtn: { marginTop: 6, backgroundColor: '#0f172a', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  syncText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
