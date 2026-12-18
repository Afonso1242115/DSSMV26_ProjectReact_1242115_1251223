import React, { useMemo, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Chip, EmptyState, Field, ScreenHeading, animalEmoji, formatDate } from '../components/ui';
import { randomUUID } from 'expo-crypto';
import { AnimalPhotoEditor } from '../components/AnimalPhotoEditor';
import { AnimalPhoto } from '../components/AnimalPhoto';
import { actions } from '../flux/actions';
import { store, useAppStore } from '../flux/store';
import { validateAnimal } from '../utils/validation';
import { colors } from '../theme';
const emptyAnimal = {
    name: '', species: 'dog', breed: '', birthDate: '', ownerName: '', ownerPhone: '', notes: '',
};
export default function AnimalsScreen() {
    const { animals, consultations, busy } = useAppStore();
    const [search, setSearch] = useState('');
    const [edit, setEdit] = useState(null);
    const [formVisible, setFormVisible] = useState(false);
    const [detailsId, setDetailsId] = useState(null);
    // A ficha acompanha as alterações recebidas pela store.
    const details = animals.find(animal => animal.id === detailsId);
    const filtered = useMemo(() => animals.filter((animal) => `${animal.name} ${animal.ownerName} ${animal.breed}`.toLowerCase().includes(search.toLowerCase())), [animals, search]);
    const openNew = () => { setEdit(null); setFormVisible(true); };
    const openEdit = (animal) => { setDetailsId(null); setEdit(animal); setFormVisible(true); };
    // Pede confirmação antes de apagar a ficha.
    const remove = (animal) => {
        Alert.alert('Apagar animal', `Queres apagar ${animal.name}?`, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Apagar', style: 'destructive', onPress: () => { void actions.deleteAnimal(animal.id).then((ok) => { if (ok)
                    setDetailsId(null); }); } },
        ]);
    };
    return (<View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenHeading title="Animais" subtitle={`${animals.length} animais registados`} action={<Button title="+ Novo" small onPress={openNew}/>}/>
        <Field label="Pesquisar animal ou dono" value={search} onChangeText={setSearch} placeholder="Ex: Max, Marta..."/>
        {filtered.length === 0 ?
            <EmptyState emoji="🐾" title="Nenhum animal encontrado" subtitle="Adiciona um animal ou altera a pesquisa."/> :
            filtered.map((animal) => (<Card key={animal.id}>
              <View style={styles.row}>
                <AnimalPhoto path={animal.photoPath} name={animal.name} species={animal.species} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{animal.name}</Text>
                  <Text style={styles.detail}>{animal.breed || (animal.species === 'dog' ? 'Cão' : animal.species === 'cat' ? 'Gato' : 'Outro')}</Text>
                  <Text style={styles.detail}>Dono: {animal.ownerName}</Text>
                </View>
                <Button title="Detalhes" small variant="secondary" onPress={() => setDetailsId(animal.id)}/>
              </View>
            </Card>))}
      </ScrollView>
      {formVisible && <AnimalForm animal={edit} busy={busy} onClose={() => setFormVisible(false)}/>}
      <Modal visible={!!details} animationType="slide" onRequestClose={() => setDetailsId(null)}>
        {details && (<ScrollView contentContainerStyle={styles.modalContent}>
            <View style={styles.modalHeading}><Text style={styles.modalTitle}>{animalEmoji(details.species)}  {details.name}</Text><Button title="Fechar" small variant="ghost" onPress={() => setDetailsId(null)}/></View>
            <AnimalPhoto path={details.photoPath} name={details.name} species={details.species} large />
            <Card>
              <Text style={styles.infoLabel}>Espécie / raça</Text><Text style={styles.info}>{details.species} / {details.breed || 'Não indicada'}</Text>
              <Text style={styles.infoLabel}>Nascimento</Text><Text style={styles.info}>{details.birthDate || 'Não indicado'}</Text>
              <Text style={styles.infoLabel}>Dono</Text><Text style={styles.info}>{details.ownerName}</Text>
              <Text style={styles.infoLabel}>Telefone</Text><Text style={styles.info}>{details.ownerPhone || 'Não indicado'}</Text>
              <Text style={styles.infoLabel}>Notas</Text><Text style={styles.info}>{details.notes || 'Sem notas'}</Text>
            </Card>
            <Text style={styles.historyTitle}>Histórico de consultas</Text>
            {consultations.filter((c) => c.animalId === details.id).map((item) => (<Card key={item.id}>
                <Text style={styles.name}>{item.reason}</Text>
                <Text style={styles.detail}>{formatDate(item.scheduledAt)} - Dr(a). {item.veterinarianName}</Text>
                <Text style={styles.detail}>{item.diagnosis || 'Sem diagnóstico registado'}</Text>
              </Card>))}
            {!consultations.some((item) => item.animalId === details.id) && <Text style={styles.detail}>Ainda não existem consultas para este animal.</Text>}
            <View style={styles.buttons}>
              <Button title="Editar animal" onPress={() => openEdit(details)}/>
              <Button title="Apagar" variant="danger" onPress={() => remove(details)}/>
            </View>
            <Text style={styles.footnote}>Animais com consultas associadas não podem ser apagados, para preservar o histórico.</Text>
          </ScrollView>)}
      </Modal>
    </View>);
}
function AnimalForm({ animal, busy, onClose }) {
    const [form, setForm] = useState(() => animal ? { ...animal } : { ...emptyAnimal });
    const [requestId] = useState(() => animal ? undefined : randomUUID());
    const [draft, setDraft] = useState({ uri: null, removed: false });
    const [picking, setPicking] = useState(false);
    const [localError, setLocalError] = useState('');
    const submitting = useRef(false);
    const [saving, setSaving] = useState(false);
    const locked = busy || saving || picking;
    const close = () => { if (!locked && !submitting.current) onClose(); };
    const field = (key) => (value) => setForm((before) => ({ ...before, [key]: value }));
    // Guarda os campos e a escolha da fotografia no mesmo pedido de edição.
    const submit = async () => {
        if (locked || submitting.current) return;
        const problem = validateAnimal(form);
        if (problem) return setLocalError(problem);
        submitting.current = true;
        setSaving(true);
        setLocalError('');
        try {
            const saved = await actions.saveAnimal(animal?.id ?? null, form, {
                requestId, previousPath: animal?.photoPath ?? null,
                photoUri: draft.uri, removePhoto: draft.removed
            });
            if (saved) onClose();
            else setLocalError(store.getSnapshot().error || 'Não foi possível guardar a ficha.');
        } finally {
            submitting.current = false;
            setSaving(false);
        }
    };
    return (<Modal visible animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
          <View style={styles.modalHeading}><Text style={styles.modalTitle}>{animal ? 'Editar animal' : 'Novo animal'}</Text><Button title="Fechar" small variant="ghost" onPress={close} disabled={locked}/></View>
          <AnimalPhotoEditor animal={animal} name={form.name} species={form.species} draft={draft}
              onChange={setDraft} disabled={locked} onPicking={setPicking} />
          <Field label="Nome *" value={form.name} onChangeText={field('name')} placeholder="Ex: Max"/>
          <Text style={styles.fieldLabel}>Espécie *</Text>
          <View style={styles.chips}>
            {[['dog', '🐶 Cão'], ['cat', '🐱 Gato'], ['other', '🐾 Outro']].map(([id, label]) => <Chip key={id} title={label} selected={form.species === id} onPress={() => setForm((prev) => ({ ...prev, species: id }))}/>)}
          </View>
          <Field label="Raça" value={form.breed} onChangeText={field('breed')} placeholder="Ex: Beagle"/>
          <Field label="Nascimento (AAAA-MM-DD)" value={form.birthDate} onChangeText={field('birthDate')} placeholder="2021-04-13"/>
          <Field label="Nome do dono *" value={form.ownerName} onChangeText={field('ownerName')}/>
          <Field label="Telefone" value={form.ownerPhone} onChangeText={field('ownerPhone')} keyboardType="phone-pad"/>
          <Field label="Notas" value={form.notes} onChangeText={field('notes')} multiline/>
          {!!localError && <Text style={styles.formError}>{localError}</Text>}
          <Button title={saving ? 'A guardar...' : 'Guardar animal'} onPress={() => { void submit(); }} disabled={locked}/>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>);
}
const styles = StyleSheet.create({
    content: { padding: 17, paddingBottom: 30 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    name: { fontSize: 16, fontWeight: '800', color: colors.text },
    detail: { color: colors.muted, fontSize: 12, marginTop: 4, lineHeight: 18 },
    modalContent: { padding: 20, paddingTop: 35, paddingBottom: 55, flexGrow: 1, backgroundColor: colors.background },
    modalHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
    modalTitle: { fontSize: 25, fontWeight: '800', color: colors.text },
    fieldLabel: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 8 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 13 },
    infoLabel: { fontSize: 11, fontWeight: '800', color: colors.muted, marginBottom: 3, marginTop: 10 },
    info: { fontSize: 15, color: colors.text },
    historyTitle: { fontSize: 17, fontWeight: '800', color: colors.text, marginVertical: 16 },
    buttons: { flexDirection: 'row', gap: 10, marginTop: 20 },
    footnote: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 13 },
    formError: { color: colors.danger, marginBottom: 12, fontSize: 13 },
});
