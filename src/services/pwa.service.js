import { PWA_CONFIG } from '../config/pwa.config.js';

export function canUseServiceWorker() {
  return PWA_CONFIG.enabled && 'serviceWorker' in navigator;
}

export async function registerServiceWorker() {
  if (!canUseServiceWorker()) {
    return {
      registered: false,
      reason: 'SERVICE_WORKER_UNAVAILABLE',
    };
  }

  try {
    const registration = await navigator.serviceWorker.register(PWA_CONFIG.serviceWorkerPath);

    return {
      registered: true,
      registration,
    };
  } catch (error) {
    console.warn('Service Worker não registrado.', error);

    return {
      registered: false,
      reason: 'SERVICE_WORKER_REGISTRATION_FAILED',
      error,
    };
  }
}

export function isStandaloneDisplayMode() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}
