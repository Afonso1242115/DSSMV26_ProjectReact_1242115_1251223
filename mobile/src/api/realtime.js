import { getSupabase } from './supabase';
// Faz apenas refresh da store; os registos são sempre relidos pela Data API com RLS.
export function subscribeClinicChanges(onChange) {
    const supabase = getSupabase();
    let debounce = null;
    // Agrupa várias notificações próximas num só pedido de atualização.
    const notify = () => {
        if (debounce)
            clearTimeout(debounce);
        debounce = setTimeout(onChange, 350);
    };
    const channel = supabase.channel('petcare-clinic-events')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'animals' }, notify)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'consultations' }, notify)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'veterinarians' }, notify)
        .subscribe();
    return () => {
        if (debounce)
            clearTimeout(debounce);
        void supabase.removeChannel(channel);
    };
}
