export function initPwa() {
  const status = document.getElementById('pwa-status');
  const updateBanner = document.getElementById('pwa-update');
  const updateButton = document.getElementById('pwa-update-apply');
  const installButton = document.getElementById('btn-install');

  let wasOffline = false;
  let onlineToastTimer = null;

  function updateConnectionStatus() {
    if (!status) return;
    if (onlineToastTimer) {
      clearTimeout(onlineToastTimer);
      onlineToastTimer = null;
    }
    if (!navigator.onLine) {
      wasOffline = true;
      status.textContent = 'Modo offline · dados em cache';
      status.hidden = false;
    } else if (wasOffline) {
      wasOffline = false;
      status.textContent = 'Conexão restabelecida';
      status.hidden = false;
      onlineToastTimer = setTimeout(() => {
        status.hidden = true;
        onlineToastTimer = null;
      }, 2500);
    } else {
      status.hidden = true;
    }
  }

  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);
  updateConnectionStatus();

  const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
  let deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    if (isStandalone) return;
    deferredPrompt = event;
    if (installButton) installButton.hidden = false;
  });

  installButton?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    installButton.hidden = true;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch (_) {}
    deferredPrompt = null;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installButton) installButton.hidden = true;
  });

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
