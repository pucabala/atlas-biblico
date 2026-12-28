// js/icons.js — Sistema de ícones vetoriais lineares próprios (consistentes em todas as plataformas)

export const ICONS = {
  brandCompass:
    '<circle cx="12" cy="12" r="9.2"/>' +
    '<path d="M12 4.6v14.8M4.6 12h14.8"/>' +
    '<path d="M12 6.8l2.1 5.2-2.1 5.2-2.1-5.2z" fill="currentColor" fill-opacity="0.22"/>' +
    '<circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  compass:
    '<circle cx="12" cy="12" r="9"/>' +
    '<polygon points="15.8 8.2 13.4 13.4 8.2 15.8 10.6 10.6 15.8 8.2"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/>' +
    '<path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
  moon:
    '<path d="M20.2 14.3A8.2 8.2 0 1 1 9.7 3.8a6.6 6.6 0 0 0 10.5 10.5z"/>',
  presentation:
    '<rect x="3" y="4" width="18" height="12" rx="1.8"/>' +
    '<path d="M12 16v4M8.5 20h7"/>',
  share:
    '<path d="M15 3h6v6M21 3l-8.5 8.5"/>' +
    '<path d="M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
  help:
    '<circle cx="12" cy="12" r="9"/>' +
    '<path d="M9.6 9.3a2.5 2.5 0 0 1 4.7.9c0 1.7-2.3 2.2-2.3 3.6"/>' +
    '<circle cx="12" cy="17.2" r="0.7" fill="currentColor" stroke="none"/>',
  download:
    '<path d="M12 4v11M7.5 11.5L12 16l4.5-4.5"/>' +
    '<path d="M5 19.5h14"/>',
  filter:
    '<path d="M4 6h16M7 12h10M10 18h4"/>',
  book:
    '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5z"/>' +
    '<path d="M7 18h12.5v3H7a2.5 2.5 0 0 1 0-5"/>',
  image:
    '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/>' +
    '<circle cx="9" cy="9.5" r="1.4"/>' +
    '<path d="M20.5 15.5l-4.6-4.6-6.2 6.2-2.4-2.4L3.5 18"/>',
  play:
    '<polygon points="7.5 5.2 18.5 12 7.5 18.8 7.5 5.2" fill="currentColor"/>',
  pause:
    '<rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>' +
    '<rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  trophy:
    '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/>' +
    '<path d="M8 6H5a2 2 0 0 0 2 3.8M16 6h3a2 2 0 0 1-2 3.8M12 13v4M9 20h6M10 17h4"/>',
  flame:
    '<path d="M12 3.2c1.4 3 4.8 4.9 4.8 9.2a4.8 4.8 0 0 1-9.6 0c0-1.6.6-3.1 1.6-4.2.2 1.2 1 2 1.9 2 .9-2.2 1.3-4.6 1.3-7z"/>',
  clock:
    '<circle cx="12" cy="12" r="9"/>' +
    '<path d="M12 7.2V12l3.2 2"/>',
  mapPin:
    '<path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 1 0-13 0c0 5.2 6.5 11 6.5 11z"/>' +
    '<circle cx="12" cy="10" r="2.2"/>',
  scroll:
    '<path d="M7 5h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9"/>' +
    '<path d="M8 9h6M8 13h6M8 17h3"/>',
  ship:
    '<path d="M4 17c1.6 1.1 3.3 1.1 4.9 0 1.6 1.1 3.3 1.1 4.9 0 1.6 1.1 3.3 1.1 4.9 0"/>' +
    '<path d="M5.5 14h13l-1.8 3H7.3zM12 5v9M12 5l5.5 6H12"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/>' +
    '<path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/>',
  users:
    '<circle cx="9" cy="8.5" r="3"/>' +
    '<path d="M3.5 19a5.5 5.5 0 0 1 11 0"/>' +
    '<circle cx="16.5" cy="9.5" r="2.3"/>' +
    '<path d="M15.8 14.3a4.3 4.3 0 0 1 4.7 4.2"/>',
  compare:
    '<path d="M7 7h10l-2.5-2.5M17 17H7l2.5 2.5"/>',
  check:
    '<path d="M5 12.5l4.2 4.2L19 7"/>'
};

export function iconSvg(name, size = 16, className = 'ui-icon') {
  const body = ICONS[name] || ICONS.compass;
  return `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
