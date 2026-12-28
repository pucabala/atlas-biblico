export function recordStartupError(error) {
  const normalized = error instanceof Error ? error : new Error(String(error));
  const detail = {
    name: normalized.name,
    message: normalized.message,
    timestamp: new Date().toISOString()
  };
  if (typeof window !== 'undefined') window.__ATLAS_INIT_ERROR__ = detail;

  const surface = typeof document === 'undefined'
    ? null
    : document.getElementById('startup-error');
  if (!surface) return detail;

  const title = surface.querySelector('[data-diagnostic-title]');
  const message = surface.querySelector('[data-diagnostic-message]');
  if (title) title.textContent = 'O Atlas não pôde iniciar';
  if (message) {
    message.textContent =
      'Recarregue a página. Uma cópia sem sessão ativa pode evitar a interrupção.';
  }
  surface.hidden = false;
  return detail;
}

export function clearStartupError() {
  const surface = document.getElementById('startup-error');
  if (surface) surface.hidden = true;
  delete window.__ATLAS_INIT_ERROR__;
}
