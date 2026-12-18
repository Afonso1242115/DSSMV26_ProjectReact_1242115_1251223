import test from 'node:test';
import assert from 'node:assert/strict';
import { asVet, clinic, upload, vet } from './clinic.mjs';

test('troca, proteção pelo histórico, remoção e limpeza', async () => {
    const db = await clinic();
    try {
        await asVet(db);
        const first = await upload(db);
        const { rows: [animal] } = await db.query(`insert into public.animals(name,species,owner_name,photo_path)
            values ('Max','dog','Ana',$1) returning id`, [first]);
        const second = await upload(db);
        await db.query('update public.animals set photo_path=$1 where id=$2', [second, animal.id]);
        const unused = async () => (await db.query('select public.unused_animal_photos() as path')).rows.map(r => r.path);
        assert.deepEqual(await unused(), [first]);
        const removed = await db.query("delete from storage.objects where name=$1 returning name", [second]);
        assert.equal(removed.rows.length, 0);
        await db.query("delete from storage.objects where name=$1", [first]);
        assert.deepEqual(await unused(), []);
        await db.query(`insert into consultations(veterinarian_id,animal_id,scheduled_at,reason)
            values ($1,$2,now(),'Rotina')`, [vet, animal.id]);
        await assert.rejects(db.query('delete from animals where id=$1', [animal.id]));
        assert.deepEqual(await unused(), []);
        await db.query('update animals set photo_path=null where id=$1', [animal.id]);
        assert.deepEqual(await unused(), [second]);
    } finally { await db.close(); }
});

test('limpa envios abandonados e fotografias de animais apagados', async () => {
    const db = await clinic();
    try {
        await asVet(db);
        const abandoned = await upload(db);
        const attached = await upload(db);
        await db.query("insert into animals(name,species,owner_name,photo_path) values ('Luz','cat','Rui',$1)", [attached]);
        await db.exec('reset role');
        await db.query("update petcare_private.photo_uploads set created_at=now()-interval '2 hours' where path=$1", [abandoned]);
        await asVet(db);
        await db.query('delete from animals where photo_path=$1', [attached]);
        const { rows } = await db.query('select public.unused_animal_photos() as path');
        assert.deepEqual(rows.map(r => r.path).sort(), [abandoned, attached].sort());
        await assert.rejects(db.query("insert into animals(name,species,owner_name,photo_path) values ('Luz','cat','Rui',$1)", [attached]));
    } finally { await db.close(); }
});
