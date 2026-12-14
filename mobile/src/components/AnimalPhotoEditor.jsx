import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AnimalPhoto } from './AnimalPhoto';
import { Button } from './ui';
import { chooseGalleryPhoto, takeAnimalPhoto } from '../services/photoPicker';
import { colors } from '../theme';

// A seleção fica no formulário até a pessoa guardar a ficha.
export function AnimalPhotoEditor({ animal, name, species, draft, onChange, disabled, onPicking }) {
    const picking = useRef(false);
    const [error, setError] = useState('');
    async function selectPhoto(openPicker) {
        if (picking.current || disabled) return;
        picking.current = true;
        onPicking(true);
        setError('');
        try {
            const uri = await openPicker();
            if (uri) onChange({ uri, removed: false });
        } catch (reason) {
            setError(reason.message || 'Não foi possível escolher a fotografia.');
        } finally {
            picking.current = false;
            onPicking(false);
        }
    }

    return <View style={styles.group}>
        <AnimalPhoto large name={name} species={species} path={draft.removed ? null : animal?.photoPath} localUri={draft.uri} />
        <View style={styles.buttons}>
            <Button small title="Tirar fotografia" disabled={disabled} onPress={() => selectPhoto(takeAnimalPhoto)} />
            <Button small variant="secondary" title="Galeria" disabled={disabled} onPress={() => selectPhoto(chooseGalleryPhoto)} />
            {(draft.uri || (!draft.removed && animal?.photoPath)) &&
                <Button small variant="ghost" title="Remover fotografia" disabled={disabled}
                    onPress={() => onChange({ uri: null, removed: Boolean(animal?.photoPath) })} />}
            {(draft.uri || draft.removed) &&
                <Button small variant="ghost" title="Desfazer escolha" disabled={disabled}
                    onPress={() => onChange({ uri: null, removed: false })} />}
        </View>
        {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>;
}

const styles = StyleSheet.create({
    group: { marginBottom: 18 },
    buttons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
    error: { marginTop: 8, color: colors.danger }
});
