export function initPwa() {
  const status = document.getElementById('pwa-status');
  const updateBanner = document.getElementById('pwa-update');
  const updateButton = document.getElementById('pwa-update-apply');

  function updateConnectionStatus() {
    if (!status) return;
    if (!navigator.onLine) {
      status.textContent = 'Modo offline';
      status.hidden = false;
    } else {
      status.hidden = true;
    }
  }

  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);
  updateConnectionStatus();

  if (!('serviceWorker' in navigator) ||
      !window.isSecureContext ||
      location.protocol === 'file:') {
    return;
  }

  let waitingWorker = null;
  let refreshing = false;

  navigator.serviceWorker.register('./sw.js', { scope: './' })
    .then((registration) => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' &&
              navigator.serviceWorker.controller &&
              waitingWorker !== worker) {
            waitingWorker = worker;
            if (updateBanner) updateBanner.hidden = false;
          }
        });
      });

      if (registration.waiting) {
        waitingWorker = registration.waiting;
        if (updateBanner) updateBanner.hidden = false;
      }
    })
    .catch((error) => {
      console.error('Falha ao registrar Service Worker:', error);
    });

  updateButton?.addEventListener('click', () => {
    if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}
