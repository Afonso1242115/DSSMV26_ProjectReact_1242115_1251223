const callbacks = new Set();

function register(callback) {
    callbacks.add(callback);
    return () => callbacks.delete(callback);
}

function dispatch(action) {
    callbacks.forEach(callback => callback(action));
}

export const dispatcher = { register, dispatch };
