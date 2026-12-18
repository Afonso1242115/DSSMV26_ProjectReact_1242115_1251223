const callbacks = new Set();

// Regista a função que recebe as ações e permite cancelar o registo.
function register(callback) {
    callbacks.add(callback);
    return () => callbacks.delete(callback);
}

// Envia a ação a todas as funções registadas.
function dispatch(action) {
    callbacks.forEach(callback => callback(action));
}

export const dispatcher = { register, dispatch };
