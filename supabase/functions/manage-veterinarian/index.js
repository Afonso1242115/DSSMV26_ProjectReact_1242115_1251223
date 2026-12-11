// Executa no servidor Supabase Edge, nunca no telemovel.
// O cliente mobile NAO tem acesso a chaves secretas.
import { withSupabase } from 'npm:@supabase/server@1';
function bad(message, status = 400) {
    return Response.json({ ok: false, error: message }, { status });
}
export default {
    fetch: withSupabase({ auth: 'user' }, async (request, ctx) => {
        if (request.method !== 'POST')
            return bad('Método não permitido', 405);
        const adminId = ctx.userClaims?.id;
        if (!adminId)
            return bad('Sessão inválida', 401);
        // A identidade vem do JWT validado. O papel vem da tabela privada de perfis,
        // consultada pelo cliente administrativo, nao de dados que o utilizador controla.
        const { data: caller, error: callerError } = await ctx.supabaseAdmin
            .from('veterinarians').select('id,role,active').eq('id', adminId).maybeSingle();
        if (callerError || !caller || !caller.active || caller.role !== 'admin') {
            return bad('Só administradores ativos podem gerir a equipa', 403);
        }
        let body;
        try {
            body = await request.json();
        }
        catch {
            return bad('JSON inválido');
        }
        if (body.action === 'invite') {
            const name = typeof body.name === 'string' ? body.name.trim() : '';
            const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
            const specialty = typeof body.specialty === 'string' ? body.specialty.trim() : '';
            if (name.length < 2 || name.length > 120 || !/^\S+@\S+\.\S+$/.test(email)) {
                return bad('Nome ou email inválido');
            }
            if (!specialty || specialty.length > 120)
                return bad('Especialidade inválida');
            const { data: invited, error: inviteError } = await ctx.supabaseAdmin.auth.admin.inviteUserByEmail(email);
            if (inviteError || !invited.user)
                return bad(inviteError?.message ?? 'Não foi possível enviar o convite', 400);
            const { error: profileError } = await ctx.supabaseAdmin.from('veterinarians').insert({
                id: invited.user.id, name, email, specialty, role: 'vet', active: true,
            });
            if (profileError) {
                // Só elimina a conta acabada de criar por este pedido.
                await ctx.supabaseAdmin.auth.admin.deleteUser(invited.user.id);
                return bad('Não foi possível criar o perfil; convite revertido', 500);
            }
            return Response.json({ ok: true, veterinarianId: invited.user.id });
        }
        if (body.action === 'deactivate' || body.action === 'activate') {
            const id = typeof body.veterinarianId === 'string' ? body.veterinarianId : '';
            if (!/^[0-9a-f-]{36}$/i.test(id))
                return bad('ID inválido');
            if (id === adminId)
                return bad('Não podes alterar o estado da tua própria conta', 403);
            const nextActive = body.action === 'activate';
            const { data: updated, error } = await ctx.supabaseAdmin.from('veterinarians')
                .update({ active: nextActive }).eq('id', id).eq('role', 'vet').select('id').maybeSingle();
            if (error)
                return bad(error.message, 400);
            if (!updated)
                return bad('Veterinário não encontrado ou é administrador', 404);
            return Response.json({ ok: true, veterinarianId: updated.id, active: nextActive });
        }
        return bad('Ação desconhecida');
    }),
};
