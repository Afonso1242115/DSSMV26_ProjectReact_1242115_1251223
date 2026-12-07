import { getSupabase } from './supabase';
import { teamApi } from './team';
import type { Veterinarian } from '../types';

async function loadApprovedUser(userId: string): Promise<Veterinarian> {
  const vet = await teamApi.current(userId);
  if (!vet || !vet.active) {
    await getSupabase().auth.signOut();
    throw new Error('A tua conta não está autorizada a aceder à clínica. Contacta o administrador.');
  }
  return vet;
}
export const authApi = {
  async signIn(email: string, password: string): Promise<Veterinarian> {
    const { data, error } = await getSupabase().auth.signInWithPassword({
      email: email.trim().toLowerCase(), password,
    });
    if (error) throw error;
    if (!data.user) throw new Error('A autenticação não devolveu um utilizador.');
    return loadApprovedUser(data.user.id);
  },
  async restore(): Promise<Veterinarian | null> {
    const { data, error } = await getSupabase().auth.getUser();
    if (error) throw error;
    if (!data.user) return null;
    return loadApprovedUser(data.user.id);
  },
  async signOut(): Promise<void> {
    const { error } = await getSupabase().auth.signOut();
    if (error) throw error;
  },
};
