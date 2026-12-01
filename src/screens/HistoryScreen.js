import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, getBanglaError } from '../services/api';
import { bn } from '../i18n/bn';
import { dhakaTodayYmd, formatDhakaTime, formatDistance, formatDuration } from '../utils/time';

export default function HistoryScreen({ navigation }) {
  const [date, setDate] = useState(dhakaTodayYmd);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/tracking/sessions', { params: { date } });
      setItems(res.data?.data?.items || []);
    } catch (err) {
      setError(getBanglaError(err));
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadSessions();
    })();
    return () => {
      active = false;
    };
  }, [loadSessions]);

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        <TextInput
          style={styles.dateInput}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
        />
        <TouchableOpacity style={styles.reloadBtn} onPress={loadSessions}>
          <Text style={styles.reloadText}>খুঁজুন</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator size="large" color="#16a34a" style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={<Text style={styles.empty}>{bn.history.empty}</Text>}
          contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('RouteDetail', { sessionId: item.id })}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.timeRange}>
                  {formatDhakaTime(item.started_at)} —{' '}
                  {item.ended_at ? formatDhakaTime(item.ended_at) : bn.history.active}
                </Text>
                <Text style={styles.dist}>{formatDistance(item.distance_m)}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={styles.meta}>
                  {bn.history.duration}: {formatDuration(item.duration_s)}
                </Text>
                <Text style={styles.meta}>
                  {bn.history.points}: {item.point_count}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  filterRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  dateInput: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  reloadBtn: { backgroundColor: '#16a34a', paddingHorizontal: 18, borderRadius: 10, justifyContent: 'center' },
  reloadText: { color: '#fff', fontWeight: '700' },
  error: { backgroundColor: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8, marginBottom: 10 },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 40, fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#e2e8f0', gap: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeRange: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  dist: { fontSize: 15, fontWeight: '700', color: '#16a34a' },
  meta: { fontSize: 13, color: '#64748b' },
});
