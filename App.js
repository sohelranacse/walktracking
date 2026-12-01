import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as SecureStore from 'expo-secure-store';

import { isApiConfigured } from './src/config';
import { bn } from './src/i18n/bn';
import { setOnUnauthorized, TOKEN_KEY, USER_KEY } from './src/services/api';

import WelcomeScreen from './src/screens/WelcomeScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import OtpScreen from './src/screens/OtpScreen';
import SetPasswordScreen from './src/screens/SetPasswordScreen';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import RouteDetailScreen from './src/screens/RouteDetailScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import BatteryGuideScreen from './src/screens/BatteryGuideScreen';
import DisclosureScreen from './src/screens/DisclosureScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ user, onLogout }) {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#16a34a' }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: bn.tabs.home }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: bn.tabs.history }} />
      <Tab.Screen name="Profile" options={{ title: bn.tabs.profile }}>
        {(props) => <ProfileScreen {...props} user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    setOnUnauthorized(() => {
      setToken(null);
      setUser(null);
    });
    (async () => {
      const [t, uJson] = await Promise.all([
        SecureStore.getItemAsync(TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
      ]);
      if (t) {
        setToken(t);
        if (uJson) {
          try {
            setUser(JSON.parse(uJson));
          } catch {
            // ignore
          }
        }
      }
      setBooting(false);
    })();
  }, []);

  if (!isApiConfigured()) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>{bn.configErrorTitle}</Text>
        <Text style={styles.errorBody}>{bn.configErrorBody}</Text>
      </View>
    );
  }

  if (booting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  const handleAuthSuccess = async (newToken, newUser) => {
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <NavigationContainer>
      {token ? (
        <Stack.Navigator>
          <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
            {() => <MainTabs user={user} onLogout={handleLogout} />}
          </Stack.Screen>
          <Stack.Screen
            name="RouteDetail"
            component={RouteDetailScreen}
            options={{ title: bn.history.title }}
          />
          <Stack.Screen
            name="BatteryGuide"
            component={BatteryGuideScreen}
            options={{ title: bn.batteryGuide.title }}
          />
          <Stack.Screen
            name="Disclosure"
            component={DisclosureScreen}
            options={{ title: bn.disclosure.title, presentation: 'modal' }}
          />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator>
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: bn.register.title }} />
          <Stack.Screen name="Otp" component={OtpScreen} options={{ title: bn.otp.title }} />
          <Stack.Screen name="SetPassword" options={{ title: bn.setPassword.title }}>
            {(props) => <SetPasswordScreen {...props} onAuthSuccess={handleAuthSuccess} />}
          </Stack.Screen>
          <Stack.Screen name="Login" options={{ title: bn.login.title }}>
            {(props) => <LoginScreen {...props} onAuthSuccess={handleAuthSuccess} />}
          </Stack.Screen>
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fef2f2' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#991b1b', marginBottom: 10 },
  errorBody: { fontSize: 15, color: '#7f1d1d', textAlign: 'center', lineHeight: 22 },
});
