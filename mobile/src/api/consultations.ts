import { getSupabase } from './supabase';
import { mapConsultation } from './mappers';
import type { Consultation, ConsultationInput, DBConsultation } from '../types';

const FIELDS = 'id,veterinarian_id,animal_id,scheduled_at,reason,diagnosis,status,created_at,veterinarians(name),animals(name)';
function payload(body: ConsultationInput) {
  return {
    veterinarian_id: body.veterinarianId, animal_id: body.animalId,
    scheduled_at: body.scheduledAt, reason: body.reason.trim(),
    diagnosis: body.diagnosis.trim(), status: body.status,
  };
}
export const consultationApi = {
  async list(): Promise<Consultation[]> {
    const { data, error } = await getSupabase().from('consultations')
      .select(FIELDS).order('scheduled_at', { ascending: false });
    if (error) throw error;
    return ((data ?? []) as unknown as DBConsultation[]).map(mapConsultation);
  },
  async create(body: ConsultationInput): Promise<void> {
    const { error } = await getSupabase().from('consultations').insert(payload(body));
    if (error) throw error;
  },
  async update(id: number, body: ConsultationInput): Promise<void> {
    const { data, error } = await getSupabase().from('consultations')
      .update(payload(body)).eq('id', id).select('id').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Consulta não encontrada ou sem permissão para editar.');
  },
  async remove(id: number): Promise<void> {
    const { data, error } = await getSupabase().from('consultations').delete()
      .eq('id', id).select('id').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Consulta não encontrada ou sem permissão para apagar.');
  },
};
