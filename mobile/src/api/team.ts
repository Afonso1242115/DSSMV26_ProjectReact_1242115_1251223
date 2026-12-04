import { getSupabase } from './supabase';
import { mapVeterinarian } from './mappers';
import type { DBVeterinarian, InviteInput, ProfileInput, Veterinarian } from '../types';

const FIELDS = 'id,name,email,specialty,role,active,created_at';
export const teamApi = {
  async list(): Promise<Veterinarian[]> {
    const { data, error } = await getSupabase().from('veterinarians').select(FIELDS).order('name');
    if (error) throw error;
    return ((data ?? []) as DBVeterinarian[]).map(mapVeterinarian);
  },
  async current(userId: string): Promise<Veterinarian | null> {
    const { data, error } = await getSupabase().from('veterinarians')
      .select(FIELDS).eq('id', userId).maybeSingle();
    if (error) throw error;
    return data ? mapVeterinarian(data as DBVeterinarian) : null;
  },
  async updateMyProfile(userId: string, body: ProfileInput): Promise<void> {
    const { data, error } = await getSupabase().from('veterinarians')
      .update({ name: body.name.trim(), specialty: body.specialty.trim() })
      .eq('id', userId).select('id').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Perfil não encontrado ou sem permissão.');
  },
  async invite(body: InviteInput): Promise<void> {
    const { error } = await getSupabase().functions.invoke('manage-veterinarian', {
      body: { action: 'invite', ...body },
    });
    if (error) throw new Error('Falha no convite. Confirma que a Edge Function foi publicada.');
  },
  async setActive(id: string, active: boolean): Promise<void> {
    const { error } = await getSupabase().functions.invoke('manage-veterinarian', {
      body: { action: active ? 'activate' : 'deactivate', veterinarianId: id },
    });
    if (error) throw new Error('Não foi possível alterar o estado do veterinário.');
  },
};
