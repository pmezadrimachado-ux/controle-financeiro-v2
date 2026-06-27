const listeners = new Map();

export function on(eventName, callback) {
  if (!listeners.has(eventName)) {
    listeners.set(eventName, new Set());
  }

  listeners.get(eventName).add(callback);

  return () => off(eventName, callback);
}

export function off(eventName, callback) {
  const callbacks = listeners.get(eventName);

  if (!callbacks) return;

  callbacks.delete(callback);

  if (callbacks.size === 0) {
    listeners.delete(eventName);
  }
}

export function emit(eventName, payload = {}) {
  const callbacks = listeners.get(eventName);

  if (!callbacks) return;

  callbacks.forEach((callback) => callback(payload));
}
