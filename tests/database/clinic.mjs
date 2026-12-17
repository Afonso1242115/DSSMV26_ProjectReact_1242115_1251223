import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';

export const vet = '00000000-0000-4000-8000-000000000001';
export const other = '00000000-0000-4000-8000-000000000002';
export const inactive = '00000000-0000-4000-8000-000000000003';

// Recria as tabelas mínimas de Auth e Storage que as migrations usam.
export async function clinic() {
    const db = new PGlite();
    await db.exec(`
        create role anon; create role authenticated;
        create schema auth; create schema storage;
        create table auth.users (id uuid primary key);
        create function auth.uid() returns uuid language sql stable as $$
            select nullif(current_setting('test.user_id', true), '')::uuid;
        $$;
        create table storage.buckets (id text primary key, name text, public boolean,
            file_size_limit bigint, allowed_mime_types text[]);
        create table storage.objects (bucket_id text, name text, primary key (bucket_id, name));
        alter table storage.objects enable row level security;
        grant usage on schema auth, storage to authenticated, anon;
        grant select, insert, delete on storage.objects to authenticated, anon;
        create publication supabase_realtime;
    `);
    const folder = new URL('../../supabase/migrations/', import.meta.url);
    for (const filename of (await readdir(folder)).filter(f => f.endsWith('.sql')).sort()) {
        await db.exec(await readFile(new URL(filename, folder), 'utf8'));
    }
    for (const [id, active] of [[vet, true], [other, true], [inactive, false]]) {
        await db.query('insert into auth.users values ($1)', [id]);
        await db.query(`insert into public.veterinarians(id,name,email,active) values ($1,'Veterinário',$2,$3)`,
            [id, id + '@example.test', active]);
    }
    return db;
}

export async function asVet(db, id = vet) {
    await db.exec('reset role; set role authenticated;');
    await db.query("select set_config('test.user_id', $1, false)", [id]);
}

// Simula a linha de metadados que o serviço Storage grava após um envio.
export async function upload(db) {
    const { rows } = await db.query('select public.reserve_animal_photo() as path');
    const { path } = rows[0];
    await db.query("insert into storage.objects values ('animal-photos', $1)", [path]);
    return path;
}
