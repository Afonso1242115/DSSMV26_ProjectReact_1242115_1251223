import React, { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { getSupabase, isSupabaseConfigured } from './src/api/supabase';
import { subscribeClinicChanges } from './src/api/realtime';
import { actions } from './src/flux/actions';
import { dispatcher, useAppStore } from './src/flux/store';
import { colors } from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import AnimalsScreen from './src/screens/AnimalsScreen';
import ConsultationsScreen from './src/screens/ConsultationsScreen';
import TeamScreen from './src/screens/TeamScreen';
import BreedsScreen from './src/screens/BreedsScreen';
// Cada separador aponta para um ecrã da aplicação.
const tabs = [
    { id: 'dashboard', icon: '🏠', label: 'Início' },
    { id: 'animals', icon: '🐾', label: 'Animais' },
    { id: 'consultations', icon: '🩺', label: 'Consultas' },
    { id: 'team', icon: '👥', label: 'Equipa' },
    { id: 'breeds', icon: '🐶', label: 'Raças' },
];
export default function App() {
    const state = useAppStore();
    const [active, setActive] = useState('dashboard');
    useEffect(() => {
        if (!isSupabaseConfigured)
            return;
        const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT')
                dispatcher.dispatch({ type: 'LOGOUT' });
        });
        void actions.bootstrap();
        return () => subscription.unsubscribe();
    }, []);
    useEffect(() => {
        if (!isSupabaseConfigured)
            return;
        const supabase = getSupabase();
        supabase.auth.startAutoRefresh();
        const subscription = AppState.addEventListener('change', (nextState) => {
            if (nextState === 'active')
                supabase.auth.startAutoRefresh();
            else
                supabase.auth.stopAutoRefresh();
        });
        return () => { subscription.remove(); supabase.auth.stopAutoRefresh(); };
    }, []);
    useEffect(() => {
        if (!state.user?.id)
            return;
        return subscribeClinicChanges(() => { void actions.refresh(); });
    }, [state.user?.id]);
    if (!isSupabaseConfigured)
        return (<SafeAreaView style={styles.root}><View style={styles.center}>
      <Text style={styles.brand}>🐾 PetCare</Text>
      <Text style={styles.messageText}>Configura mobile/.env com os dados públicos do Supabase e reinicia o Expo.</Text>
    </View></SafeAreaView>);
    if (!state.authReady)
        return <SafeAreaView style={styles.root}><View style={styles.center}>
    <ActivityIndicator color={colors.primary}/><Text style={styles.messageText}>A verificar a sessão...</Text>
  </View></SafeAreaView>;
    if (!state.user)
        return <LoginScreen />;
    return (<SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content"/>
      <View style={styles.topbar}>
        <View style={styles.brandArea}><Text style={styles.brandIcon}>🐾</Text>
          <View><Text style={styles.brand}>PetCare</Text><Text style={styles.caption}>Clínica veterinária · online</Text></View>
        </View>
        <View style={styles.topActions}>
          <Pressable accessibilityRole="button" onPress={() => { void actions.refresh(); }} disabled={state.busy} style={styles.topButton}><Text style={styles.topText}>Atualizar</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { void actions.logout(); }} style={styles.topButton}><Text style={styles.topText}>Sair</Text></Pressable>
        </View>
      </View>
      {state.busy && <View style={styles.loading}><ActivityIndicator color={colors.primary}/><Text style={styles.loadingText}>A sincronizar...</Text></View>}
      {(!!state.error || !!state.notice) && <Pressable onPress={actions.clearMessages} style={[styles.message, !!state.error && styles.errorMessage]}>
        <Text style={state.error ? styles.errorText : styles.messageText}>{state.error || state.notice}  ×</Text>
      </Pressable>}
      <View style={styles.main}>
        {active === 'dashboard' && <DashboardScreen navigate={setActive}/>}
        {active === 'animals' && <AnimalsScreen />}
        {active === 'consultations' && <ConsultationsScreen />}
        {active === 'team' && <TeamScreen />}
        {active === 'breeds' && <BreedsScreen />}
      </View>
      <View style={styles.tabBar}>
        {tabs.map((tab) => <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab.id === active }} key={tab.id} onPress={() => { actions.clearMessages(); setActive(tab.id); }} style={[styles.tab, active === tab.id && styles.activeTab]}>
          <Text style={styles.tabIcon}>{tab.icon}</Text><Text style={[styles.tabLabel, active === tab.id && styles.activeLabel]}>{tab.label}</Text>
        </Pressable>)}
      </View>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    topbar: { backgroundColor: colors.paper, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border },
    brandArea: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    brandIcon: { fontSize: 27 },
    brand: { color: colors.primaryDark, fontSize: 20, fontWeight: '900' },
    caption: { color: colors.muted, fontSize: 10 },
    topActions: { flexDirection: 'row', gap: 5 },
    topButton: { backgroundColor: colors.primarySoft, paddingVertical: 8, paddingHorizontal: 9, borderRadius: 10 },
    topText: { color: colors.primaryDark, fontWeight: '700', fontSize: 11 },
    loading: { flexDirection: 'row', justifyContent: 'center', gap: 9, padding: 7, backgroundColor: colors.primarySoft },
    loadingText: { color: colors.primaryDark, fontSize: 12 },
    message: { backgroundColor: colors.primarySoft, padding: 11 },
    errorMessage: { backgroundColor: colors.dangerSoft },
    messageText: { color: colors.primaryDark, fontSize: 13, fontWeight: '600' },
    errorText: { color: colors.danger, fontSize: 13, fontWeight: '600' },
    main: { flex: 1 },
    tabBar: { backgroundColor: colors.paper, flexDirection: 'row', borderTopColor: colors.border, borderTopWidth: 1, paddingTop: 7, paddingBottom: 5, paddingHorizontal: 3 },
    tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 13 },
    activeTab: { backgroundColor: colors.primarySoft },
    tabIcon: { fontSize: 20, marginBottom: 4 },
    tabLabel: { fontSize: 10, fontWeight: '600', color: colors.muted },
    activeLabel: { color: colors.primaryDark, fontWeight: '800' },
});
