import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getPrivacyPolicyUrl } from '../config';
import { bn } from '../i18n/bn';
import { getTrackingStatusSnapshot } from '../services/tracking';

export default function ProfileScreen({ user, navigation, onLogout }) {
  const [error, setError] = useState('');

  const handleLogout = async () => {
    setError('');
    const snap = await getTrackingStatusSnapshot();
    if (snap.running) {
      setError(bn.profile.logoutBlocked);
      return;
    }
    await onLogout();
  };

  const openPrivacy = () => {
    const url = getPrivacyPolicyUrl();
    Linking.openURL(url).catch(() => Alert.alert('Error', url));
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.name || '—'}</Text>
        <Text style={styles.mobile}>
          {bn.profile.mobile}: {user?.mobile || '—'}
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.menuBtn} onPress={() => navigation.navigate('BatteryGuide')}>
        <Text style={styles.menuText}>{bn.profile.batteryGuide}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuBtn} onPress={openPrivacy}>
        <Text style={styles.menuText}>{bn.profile.privacyPolicy}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>{bn.profile.logout}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 18, borderWidth: 1, borderColor: '#e2e8f0' },
  name: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  mobile: { fontSize: 14, color: '#64748b', marginTop: 4 },
  error: { backgroundColor: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8 },
  menuBtn: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  menuText: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  logoutBtn: { backgroundColor: '#fee2e2', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 12 },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#b91c1c' },
});
