import React, { useEffect } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import { getSupabase, isSupabaseConfigured } from './src/api/supabase';
import { actions } from './src/flux/actions';
import { dispatcher, useAppStore } from './src/flux/store';
import { colors } from './src/theme';

export default function App() {
  const { authReady, user } = useAppStore();
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') dispatcher.dispatch({ type: 'LOGOUT' });
    });
    void actions.bootstrap();
    return () => subscription.unsubscribe();
  }, []);
  if (!isSupabaseConfigured) return (
    <SafeAreaView style={styles.root}><View style={styles.center}>
      <Text style={styles.title}>🐾 PetCare</Text>
      <Text style={styles.message}>Configura a URL e a publishable key no ficheiro mobile/.env e reinicia o Expo.</Text>
    </View></SafeAreaView>
  );
  if (!authReady) return <SafeAreaView style={styles.root}><View style={styles.center}>
    <ActivityIndicator color={colors.primary} /><Text style={styles.message}>A verificar sessão...</Text>
  </View></SafeAreaView>;
  if (!user) return <LoginScreen />;
  return <SafeAreaView style={styles.root}><View style={styles.center}>
    <Text style={styles.title}>Olá, {user.name}!</Text>
    <Text style={styles.message}>Sessão validada no Supabase.</Text>
  </View></SafeAreaView>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 25, fontWeight: '800', color: colors.primaryDark },
  message: { textAlign: 'center', marginTop: 12, color: colors.muted },
});
