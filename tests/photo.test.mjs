import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPhotoSize, MAX_PHOTO_BYTES, photoResize } from '../mobile/src/utils/photo.js';
import { mapAnimal } from '../mobile/src/api/mappers.js';

test('mantém imagens pequenas e reduz o lado maior nas restantes', () => {
    assert.equal(photoResize(800, 600), null);
    assert.deepEqual(photoResize(4000, 3000), { width: 1280 });
    assert.deepEqual(photoResize(3000, 4000), { height: 1280 });
});

test('aceita o limite do bucket e rejeita tamanhos inválidos', () => {
    assert.doesNotThrow(() => checkPhotoSize(MAX_PHOTO_BYTES));
    for (const size of [0, -1, NaN, undefined, MAX_PHOTO_BYTES + 1]) {
        assert.throws(() => checkPhotoSize(size));
    }
});

test('lê fichas antigas e conserva o caminho das novas fotografias', () => {
    assert.equal(mapAnimal({ id: 8 }).photoPath, null);
    assert.equal(mapAnimal({ photo_path: 'bobi.jpg' }).photoPath, 'bobi.jpg');
});
