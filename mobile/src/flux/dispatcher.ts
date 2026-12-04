// The Dispatcher is a singleton: all Actions pass through it.
export class Dispatcher<T> {
  private callbacks = new Set<(action: T) => void>();

  register(callback: (action: T) => void): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  dispatch(action: T) {
    this.callbacks.forEach((callback) => callback(action));
  }
}
