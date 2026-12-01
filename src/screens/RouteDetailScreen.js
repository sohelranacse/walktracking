import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { api, getBanglaError } from '../services/api';
import { bn } from '../i18n/bn';
import { formatDhakaTime, formatDistance, formatDuration } from '../utils/time';

export default function RouteDetailScreen({ route }) {
  const { sessionId } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/tracking/sessions/${sessionId}`);
        setData(res.data.data);
      } catch (err) {
        setError(getBanglaError(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [sessionId]);

  const mapHtml = useMemo(() => {
    const pts = data?.points || [];
    const stops = data?.stops || [];
    const coords = JSON.stringify(pts.map((p) => [p.lat, p.lng]));
    const stopsJson = JSON.stringify(stops);
    return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{margin:0;padding:0;width:100%;height:100%;}</style>
</head>
<body>
<div id="map"></div>
<script>
  var pts = ${coords};
  var stops = ${stopsJson};
  var map = L.map('map').setView([23.8103, 90.4125], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: 'OSM' }).addTo(map);
  if (pts.length > 0) {
    var poly = L.polyline(pts, { color: '#16a34a', weight: 4 }).addTo(map);
    L.circleMarker(pts[0], { radius: 7, color: '#fff', weight: 2, fillColor: '#16a34a', fillOpacity: 1 }).addTo(map).bindPopup('Start');
    if (pts.length > 1) {
      L.circleMarker(pts[pts.length - 1], { radius: 7, color: '#fff', weight: 2, fillColor: '#dc2626', fillOpacity: 1 }).addTo(map).bindPopup('End');
    }
    map.fitBounds(poly.getBounds(), { padding: [24, 24] });
  }
  stops.forEach(function(s, i) {
    L.circleMarker([s.lat, s.lng], { radius: 7, color: '#fff', weight: 2, fillColor: '#f59e0b', fillOpacity: 1 })
      .addTo(map).bindPopup('Stop #' + (i + 1) + ' (' + Math.round(s.duration_s / 60) + 'm)');
  });
</script>
</body>
</html>`;
  }, [data]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || bn.errors.DEFAULT}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.mapWrap}>
        <WebView originWhitelist={['*']} source={{ html: mapHtml }} style={{ flex: 1 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ gap: 10, paddingBottom: 24 }}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>
            {bn.history.distance}: {formatDistance(data.distance_m)}
          </Text>
          <Text style={styles.meta}>
            {bn.history.points}: {data.points.length} | {bn.history.stops}: {data.stops.length}
          </Text>
        </View>

        {data.stops.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.secTitle}>{bn.history.stops}</Text>
            {data.stops.map((st, idx) => (
              <Text key={idx} style={styles.stopItem}>
                #{idx + 1}: {formatDhakaTime(st.arrived_at)} — {formatDhakaTime(st.left_at)} (
                {formatDuration(st.duration_s)})
              </Text>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.secTitle}>{bn.history.timeline}</Text>
          {data.points.slice(0, 60).map((p, idx) => (
            <Text key={idx} style={styles.pointItem}>
              {formatDhakaTime(p.time)} — {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  error: { color: '#b91c1c', fontSize: 15 },
  mapWrap: { height: 280, borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  body: { flex: 1, padding: 14 },
  summaryCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  summaryTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  meta: { fontSize: 13, color: '#64748b', marginTop: 4 },
  section: { backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#e2e8f0', gap: 4 },
  secTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  stopItem: { fontSize: 13, color: '#92400e' },
  pointItem: { fontSize: 12, color: '#475569' },
});
