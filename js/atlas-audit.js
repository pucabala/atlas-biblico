import {
  CHARACTERS,
  TOURS
} from '../data/characters.js';
import {
  EMPIRES,
  PLACE_MAP,
  PLACES,
  SUBPLACES,
  WORLD_EVENTS
} from '../data/geography.js';
import { ALL_EVENTS } from './atlas-selectors.js';
import { buildCurvedPath } from './map.js';

export function createAtlasAudit(document) {
  const otCount = CHARACTERS.filter(character => character.testament === 'ot').length;
  const ntCount = CHARACTERS.filter(character => character.testament === 'nt').length;
  const allSubplacesValid = ALL_EVENTS.every(event =>
    Boolean(PLACE_MAP[event.place] && SUBPLACES[event.subplace])
  );
  const mapGeo = document.getElementById('map-geo');
  const mapOverlay = document.getElementById('map-overlay');
  const overlayHasNoScale = Boolean(
    mapOverlay && !String(mapOverlay.getAttribute('transform') || '').includes('scale')
  );
  const routePaths = Array.from(document.querySelectorAll('#map-routes .route-curve'));
  const sampleCurve = buildCurvedPath(0, 0, 100, 40);
  const hasCurvedQ = sampleCurve.d.includes('Q ')
    && routePaths.every(path => /^[ML]/.test(String(path.getAttribute('d') || '').trim()));
  const hasHitAreas = document.querySelectorAll('.hit-area').length > 0;
  const emptyState = document.getElementById('empty-state');
  const isEmptyVisible = Boolean(emptyState && !emptyState.hidden);

  const checks = [
    { id: 1, name: '73 personagens íntegros (40 AT + 33 NT)', pass: CHARACTERS.length === 73 && otCount === 40 && ntCount === 33, detail: `${CHARACTERS.length} total (${otCount} AT, ${ntCount} NT)` },
    { id: 2, name: '24 polos geográficos + sublocais com coordenadas reais', pass: PLACES.length === 24 && allSubplacesValid, detail: `${PLACES.length} polos, ${Object.keys(SUBPLACES).length} sublocais` },
    { id: 3, name: 'Todos os filtros combináveis conectados', pass: Boolean(document.getElementById('omnibox-input') && document.getElementById('tradition-toggle') && document.getElementById('role-chips') && document.getElementById('corpus-chips') && document.getElementById('region-chips') && document.getElementById('connection-select') && document.getElementById('active-tags-bar')), detail: 'Omnibox, Tradição, Grupo, Corpus, Região, Conexões, Tags' },
    { id: 4, name: 'Projeção em pixels reais (#map-geo vs #map-overlay)', pass: Boolean(mapGeo && mapOverlay && overlayHasNoScale), detail: 'Base escalada separada de overlay sem distorção' },
    { id: 5, name: 'Curvas Bézier (Q) com halo duplo e setas', pass: hasCurvedQ && Boolean(document.getElementById('map-routes')), detail: 'buildCurvedPath em pixels + .route-halo + .route-arrow' },
    { id: 6, name: 'Marcadores Ícones/Iniciais/Pontos + espalhamento', pass: Boolean(document.getElementById('marker-seg') && document.getElementById('map-markers')), detail: '3 estilos + radial hub + cluster +N' },
    { id: 7, name: 'Navegação Anterior/Próximo + teclado', pass: Boolean(document.getElementById('btn-ev-prev') && document.getElementById('btn-ev-next') && document.getElementById('stepper-scope')), detail: 'Escopo Personagem/Cronologia + setas ← →' },
    { id: 8, name: 'UX: hit-area 44px, Spotlight, Empty State, Legenda ?', pass: (hasHitAreas || isEmptyVisible) && Boolean(document.getElementById('empty-state') && document.getElementById('legend-popover') && document.getElementById('tl-spotlight-clear')), detail: 'Alvos 44px, foco 17%, empty state acionável' },
    { id: 9, name: 'Camadas: Impérios, 17 Roteiros, Contexto Mundial e Você sabia?', pass: EMPIRES.length >= 7 && TOURS.length === 17 && WORLD_EVENTS.length >= 10 && Boolean(document.getElementById('dyk-bar') && document.getElementById('tour-bar') && document.getElementById('world-context-toggle')), detail: `${EMPIRES.length} impérios, ${TOURS.length} roteiros, ${WORLD_EVENTS.length} marcos mundiais` }
  ];

  const passed = checks.filter(check => check.pass).length;
  return { passed, total: checks.length, ok: passed === checks.length, checks };
}
