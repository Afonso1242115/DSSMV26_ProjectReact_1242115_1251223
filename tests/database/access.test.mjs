import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { asVet, clinic, inactive, other, upload } from './clinic.mjs';

let db;
before(async () => { db = await clinic(); });
after(async () => { await db?.close(); });

test('bucket privado limita tamanho e tipo', async () => {
    const { rows: [bucket] } = await db.query("select * from storage.buckets where id='animal-photos'");
    assert.equal(bucket.public, false);
    assert.equal(Number(bucket.file_size_limit), 5242880);
    assert.deepEqual(bucket.allowed_mime_types, ['image/jpeg']);
});

test('apenas um veterinário ativo pode reservar e enviar pela sua reserva', async () => {
    await asVet(db);
    const { rows: [{ path }] } = await db.query('select public.reserve_animal_photo() as path');
    await asVet(db, other);
    await assert.rejects(db.query("insert into storage.objects values ('animal-photos', $1)", [path]));
    await asVet(db, inactive);
    await assert.rejects(db.query('select public.reserve_animal_photo()'));
    await db.exec('reset role; set role anon');
    await assert.rejects(db.query('select public.reserve_animal_photo()'));
});

test('a clínica lê a fotografia e uma sessão anónima não a recebe', async () => {
    await asVet(db);
    const path = await upload(db);
    await asVet(db, other);
    const query = 'select name from storage.objects where name=$1';
    assert.equal((await db.query(query, [path])).rows.length, 1);
    await db.exec('reset role; set role anon');
    assert.equal((await db.query(query, [path])).rows.length, 0);
});
