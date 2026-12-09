// Verificações de estrutura que não necessitam de Internet nem de credenciais Supabase.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const root = process.cwd();
const required = [
  'mobile/src/api/supabase.ts', 'mobile/src/api/animals.ts', 'mobile/src/api/consultations.ts',
  'mobile/src/flux/store.ts', 'mobile/src/flux/actions.ts',
  'supabase/migrations/202611260001_schema.sql', 'supabase/migrations/202611260002_security.sql',
  'supabase/functions/manage-veterinarian/index.ts',
];
for (const file of required) {
  if (!existsSync(join(root, file))) throw new Error(`Ficheiro em falta: ${file}`);
}
const schema = readFileSync(join(root, required[5]), 'utf8');
for (const key of ['create table public.veterinarians', 'create table public.animals',
  'create table public.consultations', 'references public.veterinarians(id)', 'references public.animals(id)']) {
  if (!schema.includes(key)) throw new Error(`SQL incompleto: ${key}`);
}
const policies = readFileSync(join(root, required[6]), 'utf8');
for (const table of ['veterinarians', 'animals', 'consultations']) {
  if (!policies.includes(`alter table public.${table} enable row level security`)) {
    throw new Error(`RLS em falta: ${table}`);
  }
}
const secrets = readFileSync(join(root, 'mobile/.env.example'), 'utf8');
if (secrets.includes('SERVICE_ROLE') || secrets.includes('sb_secret_')) throw new Error('Não publicar chaves secretas no mobile');
console.log(`OK: ${required.length} ficheiros, 3 tabelas, 3 RLS e sem secrets no exemplo.`);
