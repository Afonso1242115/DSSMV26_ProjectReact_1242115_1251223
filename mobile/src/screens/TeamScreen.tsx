import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Field, ScreenHeading } from '../components/ui';
import { actions } from '../flux/actions';
import { useAppStore } from '../flux/store';
import { colors } from '../theme';
import type { InviteInput, Veterinarian } from '../types';

export default function TeamScreen() {
  const { veterinarians, user, busy } = useAppStore();
  const [mode, setMode] = useState<'profile' | 'invite' | null>(null);
  const isAdmin = user?.role === 'admin';
  const toggle = (vet: Veterinarian) => {
    const next = !vet.active;
    Alert.alert(next ? 'Reativar conta' : 'Desativar conta',
      `${next ? 'Reativar' : 'Desativar'} o acesso de ${vet.name}?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Confirmar', onPress: () => { void actions.setVeterinarianActive(vet.id, next); } },
      ]);
  };
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeading title="Equipa clínica" subtitle={`${veterinarians.filter(v => v.active).length} veterinários ativos`}
          action={isAdmin ? <Button title="+ Convidar" small onPress={() => setMode('invite')} /> : undefined} />
        <Card style={styles.infoCard}><Text style={styles.info}>
          Os profissionais autorizados podem consultar pacientes e consultas. Cada veterinário edita apenas as suas consultas; os administradores podem gerir todas.
        </Text></Card>
        {veterinarians.map((vet) => (
          <Card key={vet.id}>
            <View style={styles.row}>
              <View style={styles.avatar}><Text style={{ fontSize: 22 }}>🩺</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{vet.name} {vet.id === user?.id ? '(tu)' : ''}</Text>
                <Text style={styles.detail}>{vet.specialty || 'Clínica geral'}</Text>
                <Text style={styles.detail}>{vet.email}</Text>
                <Text style={styles.role}>{vet.role === 'admin' ? 'Administrador' : 'Veterinário'} · {vet.active ? 'Ativo' : 'Inativo'}</Text>
              </View>
            </View>
            <View style={styles.actions}>
              {vet.id === user?.id && <Button small title="Editar meu perfil" variant="secondary" onPress={() => setMode('profile')} />}
              {isAdmin && vet.role === 'vet' && vet.id !== user?.id &&
                <Button small title={vet.active ? 'Desativar' : 'Reativar'} variant={vet.active ? 'ghost' : 'secondary'}
                  disabled={busy} onPress={() => toggle(vet)} />}
            </View>
          </Card>
        ))}
        <Text style={styles.footnote}>Os convites exigem a Edge Function opcional `manage-veterinarian`, publicada pelo administrador do Supabase.</Text>
      </ScrollView>
      <TeamForm mode={mode} user={user} busy={busy} onClose={() => setMode(null)} />
    </View>
  );
}

function TeamForm({ mode, user, busy, onClose }: {
  mode: 'profile' | 'invite' | null; user: Veterinarian | null; busy: boolean; onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [localError, setLocalError] = useState('');
  useEffect(() => {
    if (!mode) return;
    setName(mode === 'profile' ? user?.name ?? '' : '');
    setEmail(mode === 'profile' ? user?.email ?? '' : '');
    setSpecialty(mode === 'profile' ? user?.specialty ?? '' : 'Clínica geral');
    setLocalError('');
  }, [mode, user?.id]);
  const submit = async () => {
    if (name.trim().length < 2) return setLocalError('O nome deve ter pelo menos dois caracteres.');
    if (!specialty.trim()) return setLocalError('Indica uma especialidade.');
    if (mode === 'invite' && !/^\S+@\S+\.\S+$/.test(email.trim())) return setLocalError('Indica um email válido.');
    setLocalError('');
    let success = false;
    if (mode === 'invite') {
      const body: InviteInput = { name, email: email.toLowerCase(), specialty };
      success = await actions.inviteVeterinarian(body);
    } else if (mode === 'profile' && user) {
      success = await actions.saveProfile(user.id, { name, specialty });
    }
    if (success) onClose();
  };
  return (
    <Modal visible={mode !== null} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
          <View style={styles.modalHeading}><Text style={styles.modalTitle}>{mode === 'invite' ? 'Convidar veterinário' : 'Editar o meu perfil'}</Text>
            <Button title="Fechar" small variant="ghost" onPress={onClose} /></View>
          <Field label="Nome *" value={name} onChangeText={setName} />
          {mode === 'invite' && <Field label="Email *" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />}
          <Field label="Especialidade *" value={specialty} onChangeText={setSpecialty} />
          {mode === 'invite' && <Text style={styles.info}>O novo profissional recebe um email com o convite para criar a sua password. O perfil terá o papel Veterinário.</Text>}
          {!!localError && <Text style={styles.error}>{localError}</Text>}
          <Button title={busy ? 'A guardar...' : mode === 'invite' ? 'Enviar convite' : 'Guardar perfil'} onPress={() => { void submit(); }} disabled={busy} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  content: { padding: 17, paddingBottom: 30 },
  infoCard: { backgroundColor: colors.primarySoft },
  info: { color: colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 17, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  detail: { color: colors.muted, fontSize: 12, marginTop: 4 },
  role: { color: colors.primary, fontSize: 11, fontWeight: '800', marginTop: 8 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 15 },
  footnote: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 10 },
  modalContent: { flexGrow: 1, padding: 20, paddingTop: 35, paddingBottom: 55, backgroundColor: colors.background },
  modalHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
  error: { color: colors.danger, fontSize: 13, marginBottom: 12 },
});
