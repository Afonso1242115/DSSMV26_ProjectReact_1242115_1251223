import type { Animal, Consultation, DBAnimal, DBConsultation, DBVeterinarian, Veterinarian } from '../types';

export function mapAnimal(row: DBAnimal): Animal {
  return {
    id: row.id, name: row.name, species: row.species, breed: row.breed,
    birthDate: row.birth_date ?? '', ownerName: row.owner_name,
    ownerPhone: row.owner_phone, notes: row.notes, createdAt: row.created_at,
  };
}
export function mapVeterinarian(row: DBVeterinarian): Veterinarian {
  return {
    id: row.id, name: row.name, email: row.email, specialty: row.specialty,
    role: row.role, active: row.active, createdAt: row.created_at,
  };
}
export function mapConsultation(row: DBConsultation): Consultation {
  return {
    id: row.id, veterinarianId: row.veterinarian_id, animalId: row.animal_id,
    scheduledAt: row.scheduled_at, reason: row.reason, diagnosis: row.diagnosis,
    status: row.status, createdAt: row.created_at,
    veterinarianName: row.veterinarians?.name ?? 'Desconhecido',
    animalName: row.animals?.name ?? 'Desconhecido',
  };
}
