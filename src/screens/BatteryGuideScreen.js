import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { bn } from '../i18n/bn';

export default function BatteryGuideScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.intro}>{bn.batteryGuide.intro}</Text>

      {bn.batteryGuide.brands.map((item) => (
        <View key={item.name} style={styles.card}>
          <Text style={styles.brand}>{item.name}</Text>
          <Text style={styles.steps}>{item.steps}</Text>
        </View>
      ))}

      <TouchableOpacity style={styles.btn} onPress={() => Linking.openSettings()}>
        <Text style={styles.btnText}>{bn.batteryGuide.openSettings}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#f8fafc', gap: 12 },
  intro: { fontSize: 14, color: '#334155', lineHeight: 22, marginBottom: 4 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  brand: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  steps: { fontSize: 13, color: '#475569', lineHeight: 20 },
  btn: { backgroundColor: '#16a34a', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8, marginBottom: 24 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
