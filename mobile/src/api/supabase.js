// O cliente usa a chave PUBLICA. As permissoes reais sao aplicadas no PostgreSQL por RLS.
import 'react-native-url-polyfill/auto';
import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';
const URL = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
export const isSupabaseConfigured = Boolean(/^https:\/\/[^\s]+\.supabase\.co\/?$/.test(URL) && KEY.startsWith('sb_publishable_'));
let instance = null;
// Reutiliza a mesma ligação e sessão em todos os ecrãs.
export function getSupabase() {
    if (!isSupabaseConfigured) {
        throw new Error('Configura mobile/.env com a URL e a publishable key do Supabase.');
    }
    if (!instance) {
        instance = createClient(URL.replace(/\/$/, ''), KEY, {
            auth: {
                storage: localStorage,
                autoRefreshToken: true,
                persistSession: true,
                detectSessionInUrl: false,
            },
        });
    }
    return instance;
}
