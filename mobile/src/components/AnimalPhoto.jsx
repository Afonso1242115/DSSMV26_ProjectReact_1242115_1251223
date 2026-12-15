import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PHOTO_URL_SECONDS, signAnimalPhoto } from '../api/photos';
import { animalEmoji } from './ui';
import { colors } from '../theme';

// Mostra a pré-visualização local ou pede acesso à fotografia privada.
export function AnimalPhoto({ path, localUri, name, species, large = false }) {
    const [remote, setRemote] = useState(null);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        if (!path || localUri) return;
        let active = true;
        let timer;
        // Renovar antes de a ligação expirar evita falhas numa ficha aberta.
        function renew() {
            signAnimalPhoto(path).then(
            uri => {
                if (!active) return;
                setRemote({ path, uri });
                timer = setTimeout(renew, (PHOTO_URL_SECONDS - 60) * 1000);
            },
            () => { if (active) setRemote({ path, failed: true }); }
            );
        }
        renew();
        return () => { active = false; clearTimeout(timer); };
    }, [path, localUri, attempt]);

    const current = remote?.path === path ? remote : null;
    const uri = localUri || current?.uri;
    const frame = [styles.frame, large && styles.large];
    if (uri) return <Image accessibilityLabel={`Fotografia de ${name || 'animal'}`}
        source={{ uri }} resizeMode="cover" style={frame}
        onError={() => { if (!localUri) setRemote({ path, failed: true }); }} />;
    if (current?.failed) return <Pressable style={frame} accessibilityRole="button"
        accessibilityLabel="Tentar carregar a fotografia novamente"
        onPress={() => setAttempt(n => n + 1)}><Text style={styles.retry}>Repetir</Text></Pressable>;
    return <View style={frame}><Text style={styles.icon}>{animalEmoji(species)}</Text></View>;
}

const styles = StyleSheet.create({
    frame: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
    large: { width: 160, height: 160, alignSelf: 'center', marginBottom: 16 },
    icon: { fontSize: 28 },
    retry: { color: colors.primaryDark, fontSize: 12 }
});
