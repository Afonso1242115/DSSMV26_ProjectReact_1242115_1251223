import test from 'node:test';
import assert from 'node:assert/strict';
import { isRealDate, validateAnimal, validateConsultation, canEditConsultation } from '../mobile/src/utils/validation.ts';

const animal = {
  name: 'Bobi', species: 'dog', breed: 'Beagle', birthDate: '2020-02-29',
  ownerName: 'Maria', ownerPhone: '', notes: '',
};
const vet1 = { id: '11111111-1111-4111-8111-111111111111', role: 'vet' };
const vet2 = { id: '22222222-2222-4222-8222-222222222222', role: 'vet' };
const appointment = {
  id: 1, veterinarianId: vet1.id, animalId: 1,
  scheduledAt: '2026-12-03T15:00:00.000Z', reason: 'Rotina',
  diagnosis: '', status: 'scheduled',
};

test('valida datas reais incluindo anos bissextos', () => {
  assert.equal(isRealDate('2020-02-29'), true);
  assert.equal(isRealDate('2021-02-29'), false);
  assert.equal(isRealDate('2026-13-01'), false);
});
test('aceita animal válido e rejeita dados incompletos', () => {
  assert.equal(validateAnimal(animal), null);
  assert.match(validateAnimal({ ...animal, ownerName: ' ' }), /dono/i);
});
test('valida associações em consultas', () => {
  assert.equal(validateConsultation(appointment), null);
  assert.match(validateConsultation({ ...appointment, animalId: 0 }), /animal/i);
  assert.match(validateConsultation({ ...appointment, reason: ' ' }), /motivo/i);
});
test('veterinário só edita consultas suas e admin edita todas', () => {
  assert.equal(canEditConsultation(vet1, appointment), true);
  assert.equal(canEditConsultation(vet2, appointment), false);
  assert.equal(canEditConsultation({ ...vet2, role: 'admin' }, appointment), true);
});

test('rejeita datas futuras e identificadores inválidos', () => {
  assert.match(validateAnimal({ ...animal, birthDate: '2099-01-01' }), /futuro/i);
  assert.match(validateConsultation({ ...appointment, veterinarianId: '------------------------------------' }), /veterinário/i);
});
