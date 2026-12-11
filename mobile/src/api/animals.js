import { getSupabase } from './supabase';
import { mapAnimal } from './mappers';
const FIELDS = 'id,name,species,breed,birth_date,owner_name,owner_phone,notes,created_at,photo_path';
function payload(body) {
    return {
        name: body.name.trim(), species: body.species, breed: body.breed.trim(),
        birth_date: body.birthDate || null, owner_name: body.ownerName.trim(),
        owner_phone: body.ownerPhone.trim(), notes: body.notes.trim(),
    };
}
export const animalApi = {
    async list() {
        const { data, error } = await getSupabase().from('animals').select(FIELDS).order('name');
        if (error)
            throw error;
        return (data ?? []).map(mapAnimal);
    },
    // A mesma tentativa de criação conserva o identificador até o formulário fechar.
    async createdWith(requestId) {
        const { data, error } = await getSupabase().from('animals')
            .select('id').eq('client_request_id', requestId).maybeSingle();
        if (error) throw error;
        return data?.id ?? null;
    },
    async create(body, requestId, photoPath = null) {
        const values = { ...payload(body), photo_path: photoPath, client_request_id: requestId };
        const { error } = await getSupabase().from('animals').insert(values);
        if (error?.code === '23505' && requestId && await animalApi.createdWith(requestId)) return;
        if (error) throw error;
    },
    async update(id, body) {
        const { data, error } = await getSupabase().from('animals')
            .update(payload(body)).eq('id', id).select('id').maybeSingle();
        if (error)
            throw error;
        if (!data)
            throw new Error('Animal não encontrado ou sem permissão para editar.');
    },
    async remove(id) {
        const { data, error } = await getSupabase().from('animals').delete()
            .eq('id', id).select('id').maybeSingle();
        if (error)
            throw error;
        if (!data)
            throw new Error('Animal não encontrado ou sem permissão para apagar.');
    },
};
