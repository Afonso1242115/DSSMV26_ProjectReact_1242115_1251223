import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { actions } from '../flux/actions';
import { useAppStore } from '../flux/store';
import { colors } from '../theme';
import { Button, Field } from '../components/ui';
export default function LoginScreen() {
    const { busy, error } = useAppStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    return (<SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}><Text style={styles.logoEmoji}>🐾</Text></View>
          <Text style={styles.brand}>PetCare</Text>
          <Text style={styles.tagline}>Clínica veterinária · dados seguros na cloud</Text>
          <View style={styles.form}>
            <Text style={styles.title}>Bem-vindo à clínica</Text>
            <Text style={styles.description}>Inicia sessão com a conta criada no Supabase Auth.</Text>
            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"/>
            <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"/>
            {!!error && <Text style={styles.error}>{error}</Text>}
            {busy ? <ActivityIndicator color={colors.primary} style={{ margin: 16 }}/> :
            <Button title="Entrar na clínica" disabled={!email.trim() || !password} onPress={() => { void actions.login(email, password); }}/>}
            <View style={styles.helper}>
              <Text style={styles.helperTitle}>Acesso reservado</Text>
              <Text style={styles.helperText}>O administrador cria previamente as contas dos veterinários. Não existem registos públicos e a base de dados é partilhada online.</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 42, paddingBottom: 35, alignItems: 'center' },
    logo: { width: 83, height: 83, backgroundColor: colors.primarySoft, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    logoEmoji: { fontSize: 39 },
    brand: { fontSize: 37, fontWeight: '900', color: colors.primaryDark },
    tagline: { fontSize: 14, color: colors.muted, marginTop: 5, textAlign: 'center' },
    form: { width: '100%', maxWidth: 440, padding: 22, borderRadius: 22, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, marginTop: 30 },
    title: { fontSize: 22, fontWeight: '800', color: colors.text },
    description: { color: colors.muted, fontSize: 13, marginTop: 3, marginBottom: 22 },
    error: { color: colors.danger, marginBottom: 13, fontWeight: '600' },
    helper: { marginTop: 22, padding: 13, backgroundColor: colors.background, borderRadius: 14 },
    helperTitle: { fontSize: 12, fontWeight: '800', color: colors.text, marginBottom: 6 },
    helperText: { fontSize: 12, lineHeight: 19, color: colors.muted },
});
