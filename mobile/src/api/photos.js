import { File } from 'expo-file-system';
import { getSupabase } from './supabase';
import { checkPhotoSize } from '../utils/photo';

const BUCKET = 'animal-photos';

// Envia os bytes do JPEG com a sessão do veterinário.
export async function uploadAnimalPhoto(uri) {
    const file = new File(uri);
    checkPhotoSize(file.size);
    const bytes = await file.arrayBuffer();
    checkPhotoSize(bytes.byteLength);
    const client = getSupabase();
    const { data: path, error: reserveError } = await client.rpc('reserve_animal_photo');
    if (reserveError) throw reserveError;
    const { error } = await client.storage.from(BUCKET).upload(path, bytes, {
        contentType: 'image/jpeg', upsert: false
    });
    if (error) throw error;
    return path;
}

export const PHOTO_URL_SECONDS = 600;

// A base de dados guarda o caminho e a app pede uma ligação temporária.
export async function signAnimalPhoto(path) {
    const { data, error } = await getSupabase().storage.from(BUCKET).createSignedUrl(path, PHOTO_URL_SECONDS);
    if (error) throw error;
    return data.signedUrl;
}

let cleaning = false;

// As falhas ficam para a próxima sincronização da clínica.
export async function collectUnusedPhotos() {
    if (cleaning) return;
    cleaning = true;
    try {
        const supabase = getSupabase();
        const { data: paths, error } = await supabase.rpc('unused_animal_photos');
        if (error || !paths?.length) return;
        await supabase.storage.from(BUCKET).remove(paths);
    } catch {
        // A ficha já foi guardada. A próxima sincronização pode repetir a limpeza.
    } finally {
        cleaning = false;
    }
}
