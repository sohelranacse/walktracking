import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { bn } from '../i18n/bn';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>GPS</Text>
        </View>
        <Text style={styles.title}>{bn.welcome.title}</Text>
        <Text style={styles.subtitle}>{bn.welcome.subtitle}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.primaryText}>{bn.welcome.register}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.secondaryText}>{bn.welcome.login}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', justifyContent: 'space-between', padding: 24, paddingVertical: 64 },
  hero: { alignItems: 'center', marginTop: 40 },
  badge: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  badgeText: { color: '#fff', fontWeight: '800', fontSize: 22 },
  title: { fontSize: 26, fontWeight: '700', color: '#0f172a', textAlign: 'center' },
  subtitle: { fontSize: 15, color: '#475569', textAlign: 'center', marginTop: 8 },
  actions: { gap: 12 },
  primaryBtn: { backgroundColor: '#16a34a', paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
  secondaryText: { color: '#0f172a', fontSize: 16, fontWeight: '600' },
});
