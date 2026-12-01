import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, getBanglaError } from '../services/api';
import { bn } from '../i18n/bn';

export default function SetPasswordScreen({ route, onAuthSuccess }) {
  const { registerToken } = route.params;
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (password.length < 6) {
      setError(bn.setPassword.tooShort);
      return;
    }
    if (password !== confirm) {
      setError(bn.setPassword.mismatch);
      return;
    }
    setLoading(true);
    try {
      const res = await api.post(
        '/auth/register/set-password',
        { password },
        { headers: { 'X-Override-Token': registerToken } }
      );
      const { token, user } = res.data.data;
      await onAuthSuccess(token, user);
    } catch (err) {
      setError(getBanglaError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{bn.setPassword.title}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.label}>{bn.setPassword.passwordLabel}</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

      <Text style={styles.label}>{bn.setPassword.confirmLabel}</Text>
      <TextInput style={styles.input} value={confirm} onChangeText={setConfirm} secureTextEntry />

      <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{bn.setPassword.submit}</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 20, paddingTop: 28 },
  title: { fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#334155', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  error: { backgroundColor: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8, marginBottom: 8 },
  btn: { backgroundColor: '#16a34a', paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 24 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
