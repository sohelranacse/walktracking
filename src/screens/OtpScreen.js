import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, getBanglaError } from '../services/api';
import { bn } from '../i18n/bn';

export default function OtpScreen({ route, navigation }) {
  const { mobile, name, resendAfter = 60 } = route.params;
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(resendAfter);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (timer <= 0) return undefined;
    const t = setInterval(() => setTimer((s) => (s > 1 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [timer]);

  const handleChange = (val, idx) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otp = digits.join('');
    if (otp.length !== 6) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register/verify-otp', { mobile, otp });
      navigation.navigate('SetPassword', { registerToken: res.data.data.register_token });
    } catch (err) {
      setError(getBanglaError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      const res = await api.post('/auth/register/send-otp', { name, mobile });
      setTimer(res.data?.data?.resend_after || 60);
    } catch (err) {
      setError(getBanglaError(err));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{bn.otp.title}</Text>
      <Text style={styles.subtitle}>
        {bn.otp.subtitle} {mobile}
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.row}>
        {digits.map((d, idx) => (
          <TextInput
            key={idx}
            ref={(el) => {
              inputsRef.current[idx] = el;
            }}
            style={styles.box}
            value={d}
            onChangeText={(v) => handleChange(v, idx)}
            keyboardType="number-pad"
            maxLength={1}
          />
        ))}
      </View>

      <TouchableOpacity style={styles.btn} onPress={handleVerify} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{bn.otp.verify}</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={styles.resendBtn} disabled={timer > 0} onPress={handleResend}>
        <Text style={[styles.resendText, timer > 0 && { color: '#94a3b8' }]}>
          {timer > 0 ? `${bn.otp.resendIn} (${timer}s)` : bn.otp.resendNow}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 20, paddingTop: 28 },
  title: { fontSize: 22, fontWeight: '700', color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#475569', marginTop: 6, marginBottom: 20 },
  error: { backgroundColor: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 12 },
  box: { width: 46, height: 54, backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, textAlign: 'center', fontSize: 22, fontWeight: '700' },
  btn: { backgroundColor: '#16a34a', paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  resendBtn: { marginTop: 18, alignItems: 'center' },
  resendText: { color: '#16a34a', fontSize: 15, fontWeight: '600' },
});
