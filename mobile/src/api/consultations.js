import { getSupabase } from './supabase';
import { mapConsultation } from './mappers';
const FIELDS = 'id,veterinarian_id,animal_id,scheduled_at,reason,diagnosis,status,created_at,veterinarians(name),animals(name)';
// Prepara os dados da consulta e os identificadores das duas fichas.
function payload(body) {
    return {
        veterinarian_id: body.veterinarianId, animal_id: body.animalId,
        scheduled_at: body.scheduledAt, reason: body.reason.trim(),
        diagnosis: body.diagnosis.trim(), status: body.status,
    };
}
export const consultationApi = {
    // Lê as consultas e os nomes associados num só pedido.
    async list() {
        const { data, error } = await getSupabase().from('consultations')
            .select(FIELDS).order('scheduled_at', { ascending: false });
        if (error)
            throw error;
        return (data ?? []).map(mapConsultation);
    },
    async create(body) {
        const { error } = await getSupabase().from('consultations').insert(payload(body));
        if (error)
            throw error;
    },
    async update(id, body) {
        const { data, error } = await getSupabase().from('consultations')
            .update(payload(body)).eq('id', id).select('id').maybeSingle();
        if (error)
            throw error;
        if (!data)
            throw new Error('Consulta não encontrada ou sem permissão para editar.');
    },
    async remove(id) {
        const { data, error } = await getSupabase().from('consultations').delete()
            .eq('id', id).select('id').maybeSingle();
        if (error)
            throw error;
        if (!data)
            throw new Error('Consulta não encontrada ou sem permissão para apagar.');
    },
};
