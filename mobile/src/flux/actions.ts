import { animalApi } from '../api/animals';
import { consultationApi } from '../api/consultations';
import { teamApi } from '../api/team';
import { authApi } from '../api/auth';
import { fetchBreeds, fetchBreedImage } from '../api/dogs';
import type { AnimalInput, Consultation, ConsultationInput, Dashboard, InviteInput, ProfileInput, Veterinarian } from '../types';
import { dispatcher, store } from './store';
import { validateAnimal, validateConsultation } from '../utils/validation';

function describeError(error: unknown): string {
  if (error instanceof Error) {
    if (error.message.includes('foreign key constraint')) return 'Não é possível apagar um registo com consultas associadas.';
    if (error.message.includes('JWT') || error.message.includes('refresh_token')) return 'Sessão expirada: inicia sessão novamente.';
    return error.message;
  }
  return 'Não foi possível concluir a operação.';
}
export function createDashboard(animals: number, veterinarians: Veterinarian[], consultations: Consultation[]): Dashboard {
  const today = Date.now();
  const upcoming = consultations.filter((item) =>
    item.status === 'scheduled' && new Date(item.scheduledAt).getTime() >= today
  ).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  return {
    animals, veterinarians: veterinarians.filter((v) => v.active).length,
    consultations: consultations.length,
    scheduled: consultations.filter((item) => item.status === 'scheduled').length,
    upcoming: upcoming.slice(0, 5),
  };
}
async function refreshData(): Promise<void> {
  const [animals, consultations, veterinarians] = await Promise.all([
    animalApi.list(), consultationApi.list(), teamApi.list(),
  ]);
  dispatcher.dispatch({
    type: 'LOAD_DATA', animals, consultations, veterinarians,
    dashboard: createDashboard(animals.length, veterinarians, consultations),
  });
  const current = store.getSnapshot().user;
  const updated = veterinarians.find((v) => v.id === current?.id);
  if (current && (!updated || !updated.active)) {
    await authApi.signOut();
    dispatcher.dispatch({ type: 'LOGOUT' });
    throw new Error('A tua conta deixou de estar autorizada. Contacta o administrador.');
  }
  if (updated) dispatcher.dispatch({ type: 'USER_UPDATED', user: updated });
}
async function mutation(job: () => Promise<void>, okMessage: string): Promise<boolean> {
  dispatcher.dispatch({ type: 'BUSY', value: true });
  dispatcher.dispatch({ type: 'CLEAR_MESSAGES' });
  try {
    await job();
    await refreshData();
    dispatcher.dispatch({ type: 'NOTICE', message: okMessage });
    return true;
  } catch (error) {
    dispatcher.dispatch({ type: 'ERROR', message: describeError(error) });
    return false;
  } finally {
    dispatcher.dispatch({ type: 'BUSY', value: false });
  }
}
export const actions = {
  clearMessages() { dispatcher.dispatch({ type: 'CLEAR_MESSAGES' }); },
  async bootstrap(): Promise<void> {
    try {
      const user = await authApi.restore();
      if (!user) dispatcher.dispatch({ type: 'LOGOUT' });
      else {
        dispatcher.dispatch({ type: 'LOGIN', user });
        await refreshData();
      }
    } catch (error) {
      dispatcher.dispatch({ type: 'ERROR', message: describeError(error) });
    } finally { dispatcher.dispatch({ type: 'AUTH_READY' }); }
  },
  async login(email: string, password: string): Promise<boolean> {
    dispatcher.dispatch({ type: 'BUSY', value: true });
    dispatcher.dispatch({ type: 'CLEAR_MESSAGES' });
    try {
      const user = await authApi.signIn(email, password);
      dispatcher.dispatch({ type: 'LOGIN', user });
      await refreshData();
      return true;
    } catch (error) {
      dispatcher.dispatch({ type: 'LOGOUT' });
      dispatcher.dispatch({ type: 'ERROR', message: describeError(error) });
      return false;
    } finally { dispatcher.dispatch({ type: 'BUSY', value: false }); }
  },
  async logout(): Promise<void> {
    try { await authApi.signOut(); }
    catch (error) { dispatcher.dispatch({ type: 'ERROR', message: describeError(error) }); }
    finally { dispatcher.dispatch({ type: 'LOGOUT' }); }
  },
  async refresh(): Promise<boolean> {
    dispatcher.dispatch({ type: 'BUSY', value: true });
    try { await refreshData(); return true; }
    catch (error) { dispatcher.dispatch({ type: 'ERROR', message: describeError(error) }); return false; }
    finally { dispatcher.dispatch({ type: 'BUSY', value: false }); }
  },
  saveAnimal(id: number | null, body: AnimalInput) {
    return mutation(async () => {
      const error = validateAnimal(body);
      if (error) throw new Error(error);
      await (id === null ? animalApi.create(body) : animalApi.update(id, body));
    },
      id === null ? 'Animal criado com sucesso.' : 'Animal atualizado.');
  },
  deleteAnimal(id: number) { return mutation(() => animalApi.remove(id), 'Animal removido.'); },
  saveConsultation(id: number | null, body: ConsultationInput) {
    return mutation(async () => {
      const error = validateConsultation(body);
      if (error) throw new Error(error);
      await (id === null ? consultationApi.create(body) : consultationApi.update(id, body));
    },
      id === null ? 'Consulta criada com sucesso.' : 'Consulta atualizada.');
  },
  deleteConsultation(id: number) { return mutation(() => consultationApi.remove(id), 'Consulta removida.'); },
  saveProfile(id: string, body: ProfileInput) {
    return mutation(() => teamApi.updateMyProfile(id, body), 'Perfil atualizado.');
  },
  inviteVeterinarian(body: InviteInput) {
    return mutation(() => teamApi.invite(body), 'Convite enviado para o email indicado.');
  },
  setVeterinarianActive(id: string, active: boolean) {
    return mutation(() => teamApi.setActive(id, active), active ? 'Conta reativada.' : 'Conta desativada.');
  },
  async loadBreeds() {
    dispatcher.dispatch({ type: 'BREEDS_LOADING', value: true });
    try { dispatcher.dispatch({ type: 'BREEDS_LOADED', breeds: await fetchBreeds() }); }
    catch { dispatcher.dispatch({ type: 'ERROR', message: 'Não foi possível consultar a Dog CEO API.' }); }
    finally { dispatcher.dispatch({ type: 'BREEDS_LOADING', value: false }); }
  },
  async selectBreed(breed: string) {
    dispatcher.dispatch({ type: 'BREED_SELECTED', breed });
    try { dispatcher.dispatch({ type: 'BREED_IMAGE', url: await fetchBreedImage(breed) }); }
    catch { dispatcher.dispatch({ type: 'ERROR', message: 'Falha ao carregar a imagem da raça.' }); }
  },
};
