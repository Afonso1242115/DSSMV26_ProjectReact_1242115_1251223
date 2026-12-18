import { getSupabase } from './supabase';
import { mapVeterinarian } from './mappers';
const FIELDS = 'id,name,email,specialty,role,active,created_at';
// Envia os pedidos de gestão da equipa à função do servidor.
async function adminInvoke(body) {
    const { data, error } = await getSupabase().functions.invoke('manage-veterinarian', { body });
    if (error) {
        let message = 'Falha na operação administrativa. Confirma a Edge Function e a conta admin.';
        const context = error.context;
        if (context?.json) {
            try {
                const response = await context.json();
                if (response.error)
                    message = response.error;
            }
            catch { /* sem corpo JSON de erro */ }
        }
        throw new Error(message);
    }
    if (!data || data.ok !== true)
        throw new Error('A função não confirmou a operação.');
}
export const teamApi = {
    async list() {
        const { data, error } = await getSupabase().from('veterinarians').select(FIELDS).order('name');
        if (error)
            throw error;
        return (data ?? []).map(mapVeterinarian);
    },
    async current(userId) {
        const { data, error } = await getSupabase().from('veterinarians')
            .select(FIELDS).eq('id', userId).maybeSingle();
        if (error)
            throw error;
        return data ? mapVeterinarian(data) : null;
    },
    async updateMyProfile(userId, body) {
        const { data, error } = await getSupabase().from('veterinarians')
            .update({ name: body.name.trim(), specialty: body.specialty.trim() })
            .eq('id', userId).select('id').maybeSingle();
        if (error)
            throw error;
        if (!data)
            throw new Error('Perfil não encontrado ou sem permissão.');
    },
    invite(body) {
        return adminInvoke({ action: 'invite', ...body });
    },
    setActive(id, active) {
        return adminInvoke({ action: active ? 'activate' : 'deactivate', veterinarianId: id });
    },
};
