// O cliente usa a chave PUBLICA. As permissoes reais sao aplicadas no PostgreSQL por RLS.
import 'react-native-url-polyfill/auto';
import 'expo-sqlite/localStorage/install';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
console.log('Config PetCare', {
  url: URL || '(vazio)',
  urlValido: /^https:\/\/[^\s]+\.supabase\.co\/?$/.test(URL),
  chavePresente: KEY.length > 0,
  chaveValida: KEY.startsWith('sb_publishable_'),
});

export const isSupabaseConfigured = Boolean(
  /^https:\/\/[^\s]+\.supabase\.co\/?$/.test(URL) && KEY.startsWith('sb_publishable_')
);

let instance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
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
