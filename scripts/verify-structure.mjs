// Verificacao local sem Expo, sem acesso a Internet e sem chave Supabase.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve, dirname, extname } from 'node:path';
const root = process.cwd();
const required = [
  'mobile/index.js', 'mobile/App.jsx',
  'mobile/src/api/supabase.js', 'mobile/src/api/animals.js',
  'mobile/src/api/consultations.js', 'mobile/src/flux/store.js',
  'mobile/src/flux/actions.js', 'mobile/src/screens/LoginScreen.jsx',
  'supabase/migrations/202611260001_schema.sql',
  'supabase/migrations/202611260002_security.sql',
  'supabase/functions/manage-veterinarian/index.js',
  'mobile/src/api/photos.js', 'mobile/src/services/photoPicker.js',
  'mobile/src/components/AnimalPhotoEditor.jsx',
  'supabase/migrations/202612030001_animal_photos.sql',
];
for (const file of required) {
  if (!existsSync(join(root, file))) throw new Error(`Ficheiro em falta: ${file}`);
}
const schema = readFileSync(join(root, 'supabase/migrations/202611260001_schema.sql'), 'utf8');
for (const key of ['create table public.veterinarians', 'create table public.animals',
  'create table public.consultations', 'references public.veterinarians(id)',
  'references public.animals(id)']) {
  if (!schema.includes(key)) throw new Error(`SQL incompleto: ${key}`);
}
const policies = readFileSync(join(root, 'supabase/migrations/202611260002_security.sql'), 'utf8');
for (const table of ['veterinarians', 'animals', 'consultations']) {
  if (!policies.includes(`alter table public.${table} enable row level security`)) {
    throw new Error(`RLS em falta: ${table}`);
  }
}
const example = readFileSync(join(root, 'mobile/.env.example'), 'utf8');
if (example.includes('SERVICE_ROLE') || example.includes('sb_secret_')) {
  throw new Error('Chaves secretas nao podem ficar no mobile');
}
const config = readFileSync(join(root, 'supabase/config.toml'), 'utf8');
if (!config.includes("entrypoint = './functions/manage-veterinarian/index.js'")) {
  throw new Error('Configurar o entrypoint JavaScript da Edge Function');
}
const pkg = JSON.parse(readFileSync(join(root, 'mobile/package.json'), 'utf8'));
if (pkg.main !== 'index.js') throw new Error('O entrypoint do Expo deve ser index.js');

let count = 0;
function walk(folder) {
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    const file = join(folder, item.name);
    if (item.isDirectory()) { walk(file); continue; }
    if (['.ts', '.tsx'].includes(extname(file))) {
      throw new Error(`Ficheiro TypeScript esquecido: ${file}`);
    }
    if (!['.js', '.jsx'].includes(extname(file))) continue;
    count++;
    const contents = readFileSync(file, 'utf8');
    for (const match of contents.matchAll(/(?:\bfrom\s*|\bimport\s*|\bimport\s*\()\s*['"](\.[^'"]+)['"]/g)) {
      const target = resolve(dirname(file), match[1]);
      if (![target, target + '.js', target + '.jsx', join(target, 'index.js'), join(target, 'index.jsx')].some(existsSync)) {
        throw new Error(`Import relativo nao encontrado: ${file} -> ${match[1]}`);
      }
    }
  }
}
walk(join(root, 'mobile/src'));
for (const name of ['App.jsx', 'index.js']) {
  const entry = readFileSync(join(root, 'mobile', name), 'utf8');
  for (const match of entry.matchAll(/\bfrom\s+['"](\.[^'"]+)['"]/g)) {
    const target = resolve(root, 'mobile', match[1]);
    if (![target, target + '.js', target + '.jsx'].some(existsSync)) throw new Error('Import em falta: ' + match[1]);
  }
  count++;
}
walk(join(root, 'supabase/functions'));
console.log(`OK: ${count} ficheiros JS/JSX, tabelas da clínica, RLS, imports, entrypoints, sem TypeScript.`);
