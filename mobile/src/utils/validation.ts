import type { AnimalInput, Consultation, ConsultationInput, Veterinarian } from '../types';

export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateAnimal(body: AnimalInput): string | null {
  if (body.name.trim().length < 1 || body.name.trim().length > 120) return 'Nome do animal inválido.';
  if (!['dog', 'cat', 'other'].includes(body.species)) return 'Espécie inválida.';
  if (body.ownerName.trim().length < 2 || body.ownerName.trim().length > 120) return 'Nome do dono inválido.';
  if (body.birthDate && !isRealDate(body.birthDate)) return 'Nascimento: usa uma data real no formato AAAA-MM-DD.';
  if (body.birthDate && body.birthDate > new Date().toISOString().slice(0, 10)) return 'A data de nascimento não pode estar no futuro.';
  if (body.breed.length > 120 || body.ownerPhone.length > 40 || body.notes.length > 4000) return 'Um dos campos excede o limite permitido.';
  return null;
}

export function validateConsultation(body: ConsultationInput): string | null {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.veterinarianId)) {
    return 'Escolhe um veterinário válido.';
  }
  if (!Number.isSafeInteger(body.animalId) || body.animalId <= 0) return 'Escolhe um animal válido.';
  if (Number.isNaN(new Date(body.scheduledAt).getTime())) return 'Data e hora da consulta inválidas.';
  if (body.reason.trim().length < 2 || body.reason.trim().length > 300) return 'Motivo deve ter entre 2 e 300 caracteres.';
  if (body.diagnosis.length > 4000) return 'Diagnóstico demasiado longo.';
  if (!['scheduled', 'completed', 'cancelled'].includes(body.status)) return 'Estado inválido.';
  return null;
}

export function canEditConsultation(user: Veterinarian | null, consultation: Consultation): boolean {
  return !!user && (user.role === 'admin' || consultation.veterinarianId === user.id);
}
