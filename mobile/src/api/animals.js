import { getSupabase } from './supabase';
import { mapAnimal } from './mappers';
const FIELDS = 'id,name,species,breed,birth_date,owner_name,owner_phone,notes,created_at,photo_path';
// Converte os campos do formulário para os nomes das colunas.
function payload(body) {
    return {
        name: body.name.trim(), species: body.species, breed: body.breed.trim(),
        birth_date: body.birthDate || null, owner_name: body.ownerName.trim(),
        owner_phone: body.ownerPhone.trim(), notes: body.notes.trim(),
    };
}
export const animalApi = {
    // Lê os animais por nome para a lista e a pesquisa.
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
    async update(id, body, photoChange) {
        const values = payload(body);
        if (photoChange) values.photo_path = photoChange.next;
        let query = getSupabase().from('animals').update(values).eq('id', id);
        // Uma edição só de texto conserva a fotografia que estiver no servidor.
        if (photoChange) {
            query = photoChange.previous === null
                ? query.is('photo_path', null)
                : query.eq('photo_path', photoChange.previous);
        }
        const { data, error } = await query.select('id').maybeSingle();
        if (error)
            throw error;
        if (!data)
            throw new Error('A ficha mudou ou já não está disponível. Fecha e volta a abrir para editar.');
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
