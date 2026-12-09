import React, { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Chip, EmptyState, Field, ScreenHeading, StatusPill, formatDate, inputDateTime, parseInputDateTime } from '../components/ui';
import { actions } from '../flux/actions';
import { useAppStore } from '../flux/store';
import { colors } from '../theme';
import { canEditConsultation } from '../utils/validation';
import type { Consultation, ConsultationInput, ConsultationStatus } from '../types';

type Filter = 'all' | ConsultationStatus;
const statuses: { id: ConsultationStatus; label: string }[] = [
  { id: 'scheduled', label: 'Agendada' },
  { id: 'completed', label: 'Concluída' },
  { id: 'cancelled', label: 'Cancelada' },
];

export default function ConsultationsScreen() {
  const { consultations, user, busy } = useAppStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<Consultation | null>(null);
  const [visible, setVisible] = useState(false);
  const filtered = useMemo(() => consultations.filter((item) => filter === 'all' || item.status === filter), [consultations, filter]);
  const canEdit = (item: Consultation) => canEditConsultation(user, item);

  const remove = (item: Consultation) => Alert.alert('Apagar consulta', `Apagar a consulta de ${item.animalName}?`, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Apagar', style: 'destructive', onPress: () => { void actions.deleteConsultation(item.id); } },
  ]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeading title="Consultas" subtitle={`${consultations.length} consultas no histórico`} action={<Button title="+ Nova" small onPress={() => { setEditing(null); setVisible(true); }} />} />
        <View style={styles.filters}>
          <Chip title="Todas" selected={filter === 'all'} onPress={() => setFilter('all')} />
          {statuses.map((s) => <Chip key={s.id} title={s.label} selected={filter === s.id} onPress={() => setFilter(s.id)} />)}
        </View>
        {filtered.length === 0 ? <EmptyState emoji="🩺" title="Sem consultas" subtitle="Agenda uma consulta no botao Nova." /> :
          filtered.map((item) => (
            <Card key={item.id}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}><Text style={styles.animal}>🐾 {item.animalName}</Text><Text style={styles.date}>{formatDate(item.scheduledAt)}</Text></View>
                <StatusPill status={item.status} />
              </View>
              <Text style={styles.reason}>{item.reason}</Text>
              <Text style={styles.detail}>Responsavel: {item.veterinarianName}</Text>
              {!!item.diagnosis && <Text style={styles.detail}>Diagnóstico: {item.diagnosis}</Text>}
              {canEdit(item) ? <View style={styles.actions}>
                <Button title="Editar" small variant="secondary" onPress={() => { setEditing(item); setVisible(true); }} />
                <Button title="Apagar" small variant="ghost" onPress={() => remove(item)} />
              </View> : <Text style={styles.permission}>Consulta de outro veterinário: apenas leitura</Text>}
            </Card>
          ))}
      </ScrollView>
      <ConsultationForm visible={visible} item={editing} busy={busy} onClose={() => setVisible(false)} />
    </View>
  );
}

function ConsultationForm({ visible, item, busy, onClose }: { visible: boolean; item: Consultation | null; busy: boolean; onClose: () => void }) {
  const { animals, veterinarians, user } = useAppStore();
  const [animalId, setAnimalId] = useState(0);
  const [vetId, setVetId] = useState('');
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [status, setStatus] = useState<ConsultationStatus>('scheduled');
  const [localError, setLocalError] = useState('');
  useEffect(() => {
    if (visible) {
      setAnimalId(item?.animalId ?? animals[0]?.id ?? 0);
      setVetId(item?.veterinarianId ?? user?.id ?? '');
      setDate(inputDateTime(item?.scheduledAt));
      setReason(item?.reason ?? '');
      setDiagnosis(item?.diagnosis ?? '');
      setStatus(item?.status ?? 'scheduled');
      setLocalError('');
    }
  }, [visible, item, animals, user]);

  const submit = async () => {
    const scheduledAt = parseInputDateTime(date);
    if (!animalId) return setLocalError('Regista primeiro um animal');
    if (!vetId) return setLocalError('Seleciona um veterinário');
    if (!scheduledAt) return setLocalError('A data deve ter o formato AAAA-MM-DD HH:MM');
    if (!reason.trim()) return setLocalError('Indica o motivo da consulta');
    const body: ConsultationInput = { veterinarianId: vetId, animalId, scheduledAt, reason, diagnosis, status };
    setLocalError('');
    if (await actions.saveConsultation(item?.id ?? null, body)) onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
          <View style={styles.modalHeading}><Text style={styles.modalTitle}>{item ? 'Editar consulta' : 'Nova consulta'}</Text><Button title="Fechar" small variant="ghost" onPress={onClose} /></View>
          <Text style={styles.label}>Animal *</Text>
          {animals.length ? <View style={styles.chips}>{animals.map((a) => <Chip key={a.id} title={a.name} selected={animalId === a.id} onPress={() => setAnimalId(a.id)} />)}</View> : <Text style={styles.info}>Cria um animal no separador Animais.</Text>}
          <Text style={styles.label}>Veterinário responsável *</Text>
          <View style={styles.chips}>
            {veterinarians.filter((vet) => vet.active && (user?.role === 'admin' || vet.id === user?.id)).map((vet) =>
              <Chip key={vet.id} title={vet.name} selected={vetId === vet.id} onPress={() => setVetId(vet.id)} />)}
          </View>
          <Field label="Data e hora * (AAAA-MM-DD HH:MM)" value={date} onChangeText={setDate} placeholder="2026-11-22 15:30" />
          <Field label="Motivo *" value={reason} onChangeText={setReason} placeholder="Consulta de rotina" multiline />
          <Field label="Diagnóstico" value={diagnosis} onChangeText={setDiagnosis} placeholder="A preencher apos a consulta" multiline />
          <Text style={styles.label}>Estado</Text>
          <View style={styles.chips}>{statuses.map((s) => <Chip key={s.id} title={s.label} selected={status === s.id} onPress={() => setStatus(s.id)} />)}</View>
          {!!localError && <Text style={styles.formError}>{localError}</Text>}
          <Button title={busy ? 'A guardar...' : 'Guardar consulta'} disabled={busy || animals.length === 0} onPress={() => { void submit(); }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: { padding: 17, paddingBottom: 30 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginBottom: 9 },
  animal: { fontSize: 16, fontWeight: '800', color: colors.text },
  date: { fontSize: 12, color: colors.muted, marginTop: 4 },
  reason: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  detail: { color: colors.muted, fontSize: 12, marginTop: 4, lineHeight: 17 },
  actions: { flexDirection: 'row', gap: 7, marginTop: 12 },
  permission: { color: colors.muted, fontSize: 11, marginTop: 12, fontStyle: 'italic' },
  modalContent: { padding: 20, paddingTop: 35, paddingBottom: 55, flexGrow: 1, backgroundColor: colors.background },
  modalHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 25, fontWeight: '800', color: colors.text },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  info: { color: colors.danger, fontSize: 12, marginBottom: 10 },
  formError: { color: colors.danger, fontSize: 13, marginBottom: 12 },
});
