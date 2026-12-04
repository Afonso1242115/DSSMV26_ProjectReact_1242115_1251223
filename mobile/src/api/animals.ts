import { getSupabase } from './supabase';
import { mapAnimal } from './mappers';
import type { Animal, AnimalInput, DBAnimal } from '../types';

const FIELDS = 'id,name,species,breed,birth_date,owner_name,owner_phone,notes,created_at';

function payload(body: AnimalInput) {
  return {
    name: body.name.trim(), species: body.species, breed: body.breed.trim(),
    birth_date: body.birthDate || null, owner_name: body.ownerName.trim(),
    owner_phone: body.ownerPhone.trim(), notes: body.notes.trim(),
  };
}

export const animalApi = {
  async list(): Promise<Animal[]> {
    const { data, error } = await getSupabase().from('animals').select(FIELDS).order('name');
    if (error) throw error;
    return ((data ?? []) as DBAnimal[]).map(mapAnimal);
  },
  async create(body: AnimalInput): Promise<void> {
    const { error } = await getSupabase().from('animals').insert(payload(body));
    if (error) throw error;
  },
  async update(id: number, body: AnimalInput): Promise<void> {
    const { data, error } = await getSupabase().from('animals')
      .update(payload(body)).eq('id', id).select('id').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Animal não encontrado ou sem permissão para editar.');
  },
  async remove(id: number): Promise<void> {
    const { data, error } = await getSupabase().from('animals').delete()
      .eq('id', id).select('id').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Animal não encontrado ou sem permissão para apagar.');
  },
};
