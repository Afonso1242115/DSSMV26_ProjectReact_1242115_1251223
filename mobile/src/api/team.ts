import { getSupabase } from './supabase';
import { mapVeterinarian } from './mappers';
import type { DBVeterinarian, InviteInput, ProfileInput, Veterinarian } from '../types';

const FIELDS = 'id,name,email,specialty,role,active,created_at';

async function adminInvoke(body: Record<string, unknown>): Promise<void> {
  const { data, error } = await getSupabase().functions.invoke('manage-veterinarian', { body });
  if (error) {
    let message = 'Falha na operação administrativa. Confirma a Edge Function e a conta admin.';
    const context = (error as { context?: { json?: () => Promise<unknown> } }).context;
    if (context?.json) {
      try {
        const response = await context.json() as { error?: string };
        if (response.error) message = response.error;
      } catch { /* sem corpo JSON de erro */ }
    }
    throw new Error(message);
  }
  if (!data || data.ok !== true) throw new Error('A função não confirmou a operação.');
}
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
  invite(body: InviteInput): Promise<void> {
    return adminInvoke({ action: 'invite', ...body });
  },
  setActive(id: string, active: boolean): Promise<void> {
    return adminInvoke({ action: active ? 'activate' : 'deactivate', veterinarianId: id });
  },
};
