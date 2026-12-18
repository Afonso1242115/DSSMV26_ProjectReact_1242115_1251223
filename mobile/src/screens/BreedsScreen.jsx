import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Chip, EmptyState, Field, ScreenHeading } from '../components/ui';
import { actions } from '../flux/actions';
import { useAppStore } from '../flux/store';
import { colors } from '../theme';
// Carrega a lista de raças e apresenta a imagem da raça escolhida.
export default function BreedsScreen() {
    const { breeds, selectedBreed, breedImage, breedsLoading } = useAppStore();
    const [search, setSearch] = useState('');
    useEffect(() => { if (!breeds.length)
        void actions.loadBreeds(); }, []);
    const filtered = useMemo(() => breeds.filter((name) => name.toLowerCase().includes(search.toLowerCase())).slice(0, 60), [breeds, search]);
    return (<ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <ScreenHeading title="Raças de cães" subtitle="Catalogo da API pública Dog CEO" action={<Button small title="Atualizar" variant="secondary" onPress={() => { void actions.loadBreeds(); }}/>}/>
      <Card style={styles.infoCard}>
        <Text style={styles.infoTitle}>Segunda API REST</Text>
        <Text style={styles.infoText}>Esta pagina consulta um serviço público diferente da API principal da clínica. Não e necessario registar uma chave.</Text>
      </Card>
      <Field label="Pesquisar raça" value={search} onChangeText={setSearch} placeholder="Ex: beagle, shepherd..." autoCapitalize="none"/>
      {breedsLoading && <ActivityIndicator color={colors.primary} style={{ margin: 17 }}/>}
      {selectedBreed && <Card>
        <Text style={styles.selectedName}>🐶 {selectedBreed}</Text>
        {breedImage ? <Image source={{ uri: breedImage }} resizeMode="cover" style={styles.photo}/> : <ActivityIndicator color={colors.primary} style={{ margin: 25 }}/>}
        <Text style={styles.caption}>Imagem fornecida pela Dog CEO API</Text>
      </Card>}
      {!breeds.length && !breedsLoading && <EmptyState emoji="🌐" title="Sem dados da API externa" subtitle="Verifica a Internet e clica em Atualizar."/>}
      {!!filtered.length && <Text style={styles.listTitle}>Seleciona uma raça ({filtered.length} resultados mostrados)</Text>}
      <View style={styles.chips}>
        {filtered.map((breed) => <Chip key={breed} title={breed} selected={selectedBreed === breed} onPress={() => { void actions.selectBreed(breed); }}/>)}
      </View>
      {breeds.length > 60 && <Text style={styles.caption}>Sao mostradas ate 60 raças. Usa a pesquisa para encontrar outras.</Text>}
    </ScrollView>);
}
const styles = StyleSheet.create({
    content: { padding: 17, paddingBottom: 35 },
    infoCard: { backgroundColor: colors.primarySoft },
    infoTitle: { color: colors.primaryDark, fontWeight: '800', fontSize: 14, marginBottom: 5 },
    infoText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
    selectedName: { fontWeight: '800', fontSize: 18, color: colors.text, marginBottom: 13, textTransform: 'capitalize' },
    photo: { width: '100%', height: 210, borderRadius: 15, backgroundColor: colors.primarySoft },
    caption: { color: colors.muted, fontSize: 11, marginTop: 10, lineHeight: 17 },
    listTitle: { color: colors.text, fontWeight: '700', fontSize: 13, marginBottom: 10 },
    chips: { flexDirection: 'row', flexWrap: 'wrap' },
});
