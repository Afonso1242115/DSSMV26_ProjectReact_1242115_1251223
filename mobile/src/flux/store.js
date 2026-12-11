import { useSyncExternalStore } from 'react';
import { Dispatcher } from './dispatcher';
const EMPTY = {
    authReady: false, user: null, animals: [], consultations: [], veterinarians: [],
    dashboard: null, busy: false, error: '', notice: '', breeds: [], breedsLoading: false,
    selectedBreed: '', breedImage: '',
};
export const dispatcher = new Dispatcher();
class AppStore {
    state = EMPTY;
    listeners = new Set();
    constructor() { dispatcher.register((action) => this.reduce(action)); }
    subscribe = (callback) => {
        this.listeners.add(callback);
        return () => { this.listeners.delete(callback); };
    };
    getSnapshot = () => this.state;
    reduce(action) {
        switch (action.type) {
            case 'AUTH_READY':
                this.state = { ...this.state, authReady: true };
                break;
            case 'LOGIN':
                this.state = { ...EMPTY, user: action.user, authReady: true };
                break;
            case 'USER_UPDATED':
                this.state = { ...this.state, user: action.user };
                break;
            case 'LOGOUT':
                this.state = { ...EMPTY, authReady: true };
                break;
            case 'BUSY':
                this.state = { ...this.state, busy: action.value };
                break;
            case 'ERROR':
                this.state = { ...this.state, error: action.message, notice: '' };
                break;
            case 'NOTICE':
                this.state = { ...this.state, notice: action.message, error: '' };
                break;
            case 'CLEAR_MESSAGES':
                this.state = { ...this.state, notice: '', error: '' };
                break;
            case 'LOAD_DATA':
                this.state = { ...this.state, animals: action.animals, consultations: action.consultations, veterinarians: action.veterinarians, dashboard: action.dashboard };
                break;
            case 'BREEDS_LOADING':
                this.state = { ...this.state, breedsLoading: action.value };
                break;
            case 'BREEDS_LOADED':
                this.state = { ...this.state, breeds: action.breeds };
                break;
            case 'BREED_SELECTED':
                this.state = { ...this.state, selectedBreed: action.breed, breedImage: '' };
                break;
            case 'BREED_IMAGE':
                this.state = { ...this.state, breedImage: action.url };
                break;
        }
        for (const listener of this.listeners)
            listener();
    }
}
export const store = new AppStore();
export function useAppStore() {
    return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
