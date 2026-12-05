export type Role = 'admin' | 'vet';
export type Species = 'dog' | 'cat' | 'other';
export type ConsultationStatus = 'scheduled' | 'completed' | 'cancelled';
export type Tab = 'dashboard' | 'animals' | 'consultations' | 'team' | 'breeds';

export interface Veterinarian {
  id: string; // UUID igual ao auth.users.id
  name: string;
  email: string;
  specialty: string;
  role: Role;
  active: boolean;
  createdAt: string;
}
export interface Animal {
  id: number;
  name: string;
  species: Species;
  breed: string;
  birthDate: string;
  ownerName: string;
  ownerPhone: string;
  notes: string;
  createdAt: string;
}
export interface Consultation {
  id: number;
  veterinarianId: string;
  animalId: number;
  scheduledAt: string;
  reason: string;
  diagnosis: string;
  status: ConsultationStatus;
  createdAt: string;
  veterinarianName: string;
  animalName: string;
}
export interface Dashboard {
  animals: number;
  veterinarians: number;
  consultations: number;
  scheduled: number;
  upcoming: Consultation[];
}
export type AnimalInput = Pick<Animal, 'name' | 'species' | 'breed' | 'birthDate' | 'ownerName' | 'ownerPhone' | 'notes'>;
export type ConsultationInput = Pick<Consultation, 'veterinarianId' | 'animalId' | 'scheduledAt' | 'reason' | 'diagnosis' | 'status'>;
export type ProfileInput = Pick<Veterinarian, 'name' | 'specialty'>;
export type InviteInput = { name: string; email: string; specialty: string };

// Os campos do Postgres usam snake_case e os ecras usam camelCase.
export interface DBAnimal {
  id: number;
  name: string;
  species: Species;
  breed: string;
  birth_date: string | null;
  owner_name: string;
  owner_phone: string;
  notes: string;
  created_at: string;
}
export interface DBVeterinarian {
  id: string;
  name: string;
  email: string;
  specialty: string;
  role: Role;
  active: boolean;
  created_at: string;
}
export interface DBConsultation {
  id: number;
  veterinarian_id: string;
  animal_id: number;
  scheduled_at: string;
  reason: string;
  diagnosis: string;
  status: ConsultationStatus;
  created_at: string;
  veterinarians?: { name: string } | null;
  animals?: { name: string } | null;
}
