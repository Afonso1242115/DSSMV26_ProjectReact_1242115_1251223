import { getSupabase } from './supabase';
import { teamApi } from './team';
// Confirma que a conta tem um perfil ativo na clínica.
async function loadApprovedUser(userId) {
    const vet = await teamApi.current(userId);
    if (!vet || !vet.active) {
        await getSupabase().auth.signOut();
        throw new Error('A tua conta não está autorizada a aceder à clínica. Contacta o administrador.');
    }
    return vet;
}
export const authApi = {
    async signIn(email, password) {
        const { data, error } = await getSupabase().auth.signInWithPassword({
            email: email.trim().toLowerCase(), password,
        });
        if (error)
            throw error;
        if (!data.user)
            throw new Error('A autenticação não devolveu um utilizador.');
        return loadApprovedUser(data.user.id);
    },
    async restore() {
        // getUser() pode devolver AuthSessionMissingError numa instalacao nova.
        // Confirmamos primeiro que existe uma sessao persistida localmente.
        const { data: sessionData, error: sessionError } = await getSupabase().auth.getSession();
        if (sessionError)
            throw sessionError;
        if (!sessionData.session)
            return null;
        const { data, error } = await getSupabase().auth.getUser();
        if (error)
            throw error;
        if (!data.user)
            return null;
        return loadApprovedUser(data.user.id);
    },
    async signOut() {
        const { error } = await getSupabase().auth.signOut();
        if (error)
            throw error;
    },
};
