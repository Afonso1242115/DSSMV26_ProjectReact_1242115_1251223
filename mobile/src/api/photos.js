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
