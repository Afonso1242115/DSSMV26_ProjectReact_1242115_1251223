// The Dispatcher is a singleton: all Actions pass through it.
export class Dispatcher {
    callbacks = new Set();
    register(callback) {
        this.callbacks.add(callback);
        return () => this.callbacks.delete(callback);
    }
    dispatch(action) {
        this.callbacks.forEach((callback) => callback(action));
    }
}
