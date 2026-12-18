import { useSyncExternalStore } from 'react';
import { dispatcher } from './dispatcher';
const EMPTY = {
    authReady: false, user: null, animals: [], consultations: [], veterinarians: [],
    dashboard: null, busy: false, error: '', notice: '', breeds: [], breedsLoading: false,
    selectedBreed: '', breedImage: '',
};

export { dispatcher };

let state = EMPTY;
const listeners = new Set();

function subscribe(callback) {
    listeners.add(callback);
    return () => { listeners.delete(callback); };
}

function getSnapshot() {
    return state;
}

// Atualiza o estado de acordo com a ação e avisa os ecrãs.
function reduce(action) {
    switch (action.type) {
        case 'AUTH_READY':
            state = { ...state, authReady: true };
            break;
        case 'LOGIN':
            state = { ...EMPTY, user: action.user, authReady: true };
            break;
        case 'USER_UPDATED':
            state = { ...state, user: action.user };
            break;
        case 'LOGOUT':
            state = { ...EMPTY, authReady: true };
            break;
        case 'BUSY':
            state = { ...state, busy: action.value };
            break;
        case 'ERROR':
            state = { ...state, error: action.message, notice: '' };
            break;
        case 'NOTICE':
            state = { ...state, notice: action.message, error: '' };
            break;
        case 'CLEAR_MESSAGES':
            state = { ...state, notice: '', error: '' };
            break;
        case 'LOAD_DATA':
            state = { ...state, animals: action.animals, consultations: action.consultations, veterinarians: action.veterinarians, dashboard: action.dashboard };
            break;
        case 'BREEDS_LOADING':
            state = { ...state, breedsLoading: action.value };
            break;
        case 'BREEDS_LOADED':
            state = { ...state, breeds: action.breeds };
            break;
        case 'BREED_SELECTED':
            state = { ...state, selectedBreed: action.breed, breedImage: '' };
            break;
        case 'BREED_IMAGE':
            state = { ...state, breedImage: action.url };
            break;
    }
    for (const listener of listeners)
        listener();
}

dispatcher.register(reduce);
export const store = { subscribe, getSnapshot };

// Mantém o ecrã sincronizado com o estado da aplicação.
export function useAppStore() {
    return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
