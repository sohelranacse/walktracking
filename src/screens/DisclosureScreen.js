import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import * as SecureStore from 'expo-secure-store';
import { DISCLOSURE_KEY } from '../services/api';
import { bn } from '../i18n/bn';

export default function DisclosureScreen({ navigation, route }) {
  const [denied, setDenied] = useState(false);

  const handleAgree = async () => {
    await SecureStore.setItemAsync(DISCLOSURE_KEY, '1');
    const fg = await Location.requestForegroundPermissionsAsync();
    if (fg.status !== 'granted') {
      setDenied(true);
      return;
    }
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') {
      setDenied(true);
      return;
    }
    if (route.params?.onGranted) {
      route.params.onGranted();
    }
    navigation.goBack();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{bn.disclosure.title}</Text>
        <Text style={styles.body}>{bn.disclosure.body}</Text>

        {denied && (
          <View style={styles.deniedBox}>
            <Text style={styles.deniedTitle}>{bn.disclosure.permDeniedTitle}</Text>
            <Text style={styles.deniedBody}>{bn.disclosure.permDeniedBody}</Text>
            <TouchableOpacity style={styles.settingsBtn} onPress={() => Linking.openSettings()}>
              <Text style={styles.settingsText}>{bn.disclosure.openSettings}</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity style={styles.agreeBtn} onPress={handleAgree}>
            <Text style={styles.agreeText}>{bn.disclosure.agree}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.declineBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.declineText}>{bn.disclosure.decline}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#f8fafc', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 22, borderWidth: 1, borderColor: '#e2e8f0' },
  title: { fontSize: 21, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  body: { fontSize: 15, lineHeight: 24, color: '#334155', marginBottom: 20 },
  deniedBox: { backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fde68a', borderRadius: 12, padding: 14, marginBottom: 16 },
  deniedTitle: { fontSize: 15, fontWeight: '700', color: '#92400e', marginBottom: 4 },
  deniedBody: { fontSize: 13, lineHeight: 20, color: '#78350f', marginBottom: 10 },
  settingsBtn: { backgroundColor: '#d97706', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  settingsText: { color: '#fff', fontWeight: '700' },
  actions: { gap: 10 },
  agreeBtn: { backgroundColor: '#16a34a', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  agreeText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  declineBtn: { backgroundColor: '#f1f5f9', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  declineText: { color: '#334155', fontSize: 16, fontWeight: '600' },
});
