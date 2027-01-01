// data/geography.js — Geografia bíblica, 24 polos canônicos, sublocais reais, rios, impérios e presets

/**
 * @typedef {Object} AtlasPlace
 * @property {string} id
 * @property {string} name
 * @property {string} region
 * @property {('ot'|'nt')[]} testaments
 * @property {number} lat
 * @property {number} lng
 * @property {string} label
 */
/**
 * @typedef {Object} AtlasSubplace
 * @property {string} id
 * @property {string} name
 * @property {string} place
 * @property {number} lat
 * @property {number} lng
 */

export const REGIONS = [
  { id: 'africa', name: 'Egito & Sinai' },
  { id: 'transjordan', name: 'Transjordânia & Sul' },
  { id: 'judea', name: 'Judeia & Jerusalém' },
  { id: 'israel_north', name: 'Samaria & Galileia' },
  { id: 'levant', name: 'Síria & Fenícia' },
  { id: 'mesopotamia', name: 'Mesopotâmia & Pérsia' },
  { id: 'asia_minor', name: 'Ásia Menor & Ilhas' },
  { id: 'europe', name: 'Grécia & Roma' }
];

// 24 polos geográficos canônicos (ordenados Sul/Oeste -> Norte/Leste)
/** @type {AtlasPlace[]} */
export const PLACES = [
  { id: 'egito', name: 'Egito', region: 'africa', testaments: ['ot', 'nt'], lat: 30.10, lng: 31.30, label: 'Egito (Gósen / Mênfis)' },
  { id: 'sinai', name: 'Sinai / Midiã', region: 'africa', testaments: ['ot'], lat: 28.54, lng: 33.97, label: 'Deserto do Sinai / Horebe' },
  { id: 'moabe', name: 'Moabe / Transjordânia', region: 'transjordan', testaments: ['ot', 'nt'], lat: 31.76, lng: 35.73, label: 'Moabe / Monte Nebo' },
  { id: 'neguebe', name: 'Neguebe / Filístia', region: 'transjordan', testaments: ['ot', 'nt'], lat: 31.25, lng: 34.79, label: 'Berseba / Filístia' },
  { id: 'hebrom_belem', name: 'Hebrom / Belém', region: 'judea', testaments: ['ot', 'nt'], lat: 31.70, lng: 35.20, label: 'Hebrom e Belém (Judeia Sul)' },
  { id: 'deserto_judeia', name: 'Deserto da Judeia / Jordão', region: 'judea', testaments: ['ot', 'nt'], lat: 31.86, lng: 35.46, label: 'Jericó / Rio Jordão' },
  { id: 'jerusalem', name: 'Jerusalém', region: 'judea', testaments: ['ot', 'nt'], lat: 31.78, lng: 35.23, label: 'Jerusalém (Sião)' },
  { id: 'benjamim_efraim', name: 'Betel / Siló / Ramá', region: 'judea', testaments: ['ot'], lat: 32.05, lng: 35.29, label: 'Betel, Siló, Ramá e Gibea' },
  { id: 'samaria_cesareia', name: 'Samaria / Cesareia', region: 'israel_north', testaments: ['ot', 'nt'], lat: 32.28, lng: 35.19, label: 'Siquém, Samaria e Cesareia' },
  { id: 'nazare', name: 'Nazaré', region: 'israel_north', testaments: ['nt'], lat: 32.70, lng: 35.30, label: 'Nazaré (Galileia)' },
  { id: 'galileia', name: 'Galileia / Cafarnaum / Carmelo', region: 'israel_north', testaments: ['ot', 'nt'], lat: 32.88, lng: 35.57, label: 'Mar da Galileia / Carmelo' },
  { id: 'fenicia_damasco', name: 'Fenícia / Damasco', region: 'levant', testaments: ['ot', 'nt'], lat: 33.51, lng: 36.29, label: 'Tiro, Sarepta e Damasco' },
  { id: 'antioquia', name: 'Antioquia da Síria', region: 'levant', testaments: ['nt'], lat: 36.20, lng: 36.16, label: 'Antioquia da Síria' },
  { id: 'chipre', name: 'Chipre', region: 'asia_minor', testaments: ['nt'], lat: 34.77, lng: 32.42, label: 'Chipre (Salamina / Pafos)' },
  { id: 'hara', name: 'Harã', region: 'mesopotamia', testaments: ['ot', 'nt'], lat: 36.86, lng: 39.03, label: 'Harã (Alta Mesopotâmia)' },
  { id: 'ninive', name: 'Nínive', region: 'mesopotamia', testaments: ['ot'], lat: 36.36, lng: 43.15, label: 'Nínive (Assíria)' },
  { id: 'ur_babilonia', name: 'Ur / Babilônia', region: 'mesopotamia', testaments: ['ot'], lat: 32.54, lng: 44.42, label: 'Ur dos Caldeus e Babilônia' },
  { id: 'susa', name: 'Susã', region: 'mesopotamia', testaments: ['ot'], lat: 32.19, lng: 48.25, label: 'Susã (Império Persa)' },
  { id: 'asia_menor', name: 'Tarso / Ásia Menor', region: 'asia_minor', testaments: ['nt'], lat: 37.87, lng: 32.48, label: 'Tarso, Listra e Icônio' },
  { id: 'efeso', name: 'Éfeso', region: 'asia_minor', testaments: ['nt'], lat: 37.94, lng: 27.34, label: 'Éfeso (Ásia)' },
  { id: 'patmos', name: 'Ilha de Patmos', region: 'asia_minor', testaments: ['nt'], lat: 37.31, lng: 26.55, label: 'Patmos (Mar Egeu)' },
  { id: 'grecia', name: 'Grécia', region: 'europe', testaments: ['nt'], lat: 37.94, lng: 22.93, label: 'Filipos, Atenas e Corinto' },
  { id: 'malta', name: 'Malta', region: 'europe', testaments: ['nt'], lat: 35.94, lng: 14.38, label: 'Ilha de Malta (Melite)' },
  { id: 'roma', name: 'Roma', region: 'europe', testaments: ['nt'], lat: 41.90, lng: 12.49, label: 'Roma (Império Romano)' }
];

export const PLACE_MAP = Object.fromEntries(PLACES.map(p => [p.id, p]));

// Coordenadas reais precisas por sublocal (desagrupamento geográfico no mapa)
/** @type {Record<string, AtlasSubplace>} */
export const SUBPLACES = {
  // Egito & Sinai
  gosen: { name: 'Gósen (Egito)', place: 'egito', lat: 30.78, lng: 31.83, priority: 2 },
  menfis: { name: 'Mênfis / Egito', place: 'egito', lat: 29.85, lng: 31.25, priority: 1 },
  tafnes: { name: 'Tafnes (Egito)', place: 'egito', lat: 30.86, lng: 32.17, priority: 2 },
  egito_refugio: { name: 'Egito (Refúgio)', place: 'egito', lat: 30.15, lng: 31.35, priority: 1 },
  midia: { name: 'Midiã', place: 'sinai', lat: 28.48, lng: 35.01, priority: 2 },
  monte_sinai: { name: 'Monte Sinai / Horebe', place: 'sinai', lat: 28.54, lng: 33.97, priority: 1 },
  cades: { name: 'Cades-Barneia', place: 'sinai', lat: 30.65, lng: 34.42, priority: 2 },
  // Transjordânia & Sul
  moabe: { name: 'Planícies de Moabe', place: 'moabe', lat: 31.50, lng: 35.75, priority: 2 },
  jaboque: { name: 'Vau de Jaboque (Peniel)', place: 'moabe', lat: 32.19, lng: 35.62, priority: 2 },
  nebo: { name: 'Monte Nebo', place: 'moabe', lat: 31.77, lng: 35.73, priority: 2 },
  maquero: { name: 'Maquero (Pereia)', place: 'moabe', lat: 31.57, lng: 35.64, priority: 2 },
  querite: { name: 'Riacho de Querite (Gileade)', place: 'moabe', lat: 32.35, lng: 35.65, priority: 3 },
  maanaim: { name: 'Maanaim (Gileade)', place: 'moabe', lat: 32.20, lng: 35.72, priority: 3 },
  edom_seir: { name: 'Monte Seir / Edom', place: 'moabe', lat: 30.33, lng: 35.44, priority: 2 },
  berseba: { name: 'Berseba', place: 'neguebe', lat: 31.25, lng: 34.79, priority: 2 },
  ziclague: { name: 'Ziclague / Filístia', place: 'neguebe', lat: 31.40, lng: 34.70, priority: 3 },
  lida: { name: 'Lida (Planície de Sarom)', place: 'neguebe', lat: 31.95, lng: 34.90, priority: 3 },
  jope: { name: 'Jope (Costa)', place: 'neguebe', lat: 32.05, lng: 34.75, priority: 2 },
  // Judeia & Jerusalém
  hebrom: { name: 'Hebrom', place: 'hebrom_belem', lat: 31.53, lng: 35.10, priority: 2 },
  belem: { name: 'Belém', place: 'hebrom_belem', lat: 31.70, lng: 35.20, priority: 1 },
  vale_ela: { name: 'Vale de Elá', place: 'hebrom_belem', lat: 31.69, lng: 34.95, priority: 2 },
  tecoa: { name: 'Tecoa (Deserto de Judá)', place: 'hebrom_belem', lat: 31.64, lng: 35.21, priority: 3 },
  jerico: { name: 'Jericó', place: 'deserto_judeia', lat: 31.86, lng: 35.46, priority: 2 },
  estrada_jerico: { name: 'Estrada Jerusalém–Jericó', place: 'deserto_judeia', lat: 31.82, lng: 35.36, priority: 2 },
  deserto_tentacao: { name: 'Deserto da Judeia (Tentação)', place: 'deserto_judeia', lat: 31.87, lng: 35.42, priority: 2 },
  jordao: { name: 'Rio Jordão (Betânia)', place: 'deserto_judeia', lat: 31.84, lng: 35.55, priority: 2 },
  adulao: { name: 'Caverna de Adulão / En-Gedi', place: 'deserto_judeia', lat: 31.46, lng: 35.38, priority: 3 },
  sodoma: { name: 'Sodoma / Vale de Sidim', place: 'deserto_judeia', lat: 31.22, lng: 35.42, priority: 3 },
  jerusalem: { name: 'Jerusalém', place: 'jerusalem', lat: 31.78, lng: 35.23, priority: 1 },
  arimateia: { name: 'Arimateia (Judeia)', place: 'jerusalem', lat: 32.03, lng: 35.02, priority: 3 },
  betel: { name: 'Betel', place: 'benjamim_efraim', lat: 31.93, lng: 35.22, priority: 2 },
  gibeom: { name: 'Gibeom (Benjamim)', place: 'benjamim_efraim', lat: 31.85, lng: 35.18, priority: 2 },
  silo: { name: 'Siló', place: 'benjamim_efraim', lat: 32.05, lng: 35.29, priority: 2 },
  rama: { name: 'Ramá', place: 'benjamim_efraim', lat: 31.85, lng: 35.23, priority: 3 },
  gibea: { name: 'Gibea de Saul', place: 'benjamim_efraim', lat: 31.82, lng: 35.23, priority: 3 },
  // Samaria & Galileia
  siquem: { name: 'Siquém', place: 'samaria_cesareia', lat: 32.21, lng: 35.28, priority: 2 },
  dota: { name: 'Dotã (Samaria)', place: 'samaria_cesareia', lat: 32.41, lng: 35.24, priority: 2 },
  samaria: { name: 'Samaria', place: 'samaria_cesareia', lat: 32.28, lng: 35.19, priority: 1 },
  cesareia: { name: 'Cesareia Marítima', place: 'samaria_cesareia', lat: 32.50, lng: 34.89, priority: 2 },
  nazare: { name: 'Nazaré', place: 'nazare', lat: 32.70, lng: 35.30, priority: 1 },
  carmelo: { name: 'Monte Carmelo', place: 'galileia', lat: 32.74, lng: 35.04, priority: 2 },
  jezreel: { name: 'Jezreel / Suném', place: 'galileia', lat: 32.56, lng: 35.33, priority: 3 },
  megido: { name: 'Megido (Vale de Jezreel)', place: 'galileia', lat: 32.58, lng: 35.18, priority: 2 },
  gath_hepher: { name: 'Gate-Héfer', place: 'galileia', lat: 32.75, lng: 35.33, priority: 2 },
  cafarnaum: { name: 'Cafarnaum (Mar da Galileia)', place: 'galileia', lat: 32.88, lng: 35.57, priority: 1 },
  magdala: { name: 'Magdala (Galileia)', place: 'galileia', lat: 32.83, lng: 35.52, priority: 3 },
  // Síria & Fenícia
  sarepta: { name: 'Sarepta / Tiro', place: 'fenicia_damasco', lat: 33.45, lng: 35.30, priority: 3 },
  damasco: { name: 'Damasco', place: 'fenicia_damasco', lat: 33.51, lng: 36.29, priority: 1 },
  antioquia: { name: 'Antioquia da Síria', place: 'antioquia', lat: 36.20, lng: 36.16, priority: 1 },
  // Chipre & Mesopotâmia & Pérsia
  chipre: { name: 'Chipre (Salamina / Pafos)', place: 'chipre', lat: 34.92, lng: 33.15, priority: 2 },
  hara: { name: 'Harã', place: 'hara', lat: 36.86, lng: 39.03, priority: 1 },
  ninive: { name: 'Nínive', place: 'ninive', lat: 36.36, lng: 43.15, priority: 1 },
  ur: { name: 'Ur dos Caldeus', place: 'ur_babilonia', lat: 30.96, lng: 46.10, priority: 1 },
  babilonia: { name: 'Babilônia', place: 'ur_babilonia', lat: 32.54, lng: 44.42, priority: 1 },
  susa: { name: 'Susã', place: 'susa', lat: 32.19, lng: 48.25, priority: 1 },
  // Ásia Menor & Egeu
  tarso: { name: 'Tarso (Cilícia)', place: 'asia_menor', lat: 36.92, lng: 34.89, priority: 2 },
  perge: { name: 'Perge (Panfília)', place: 'asia_menor', lat: 36.96, lng: 30.85, priority: 3 },
  antioquia_pisidia: { name: 'Antioquia da Pisídia (Galácia)', place: 'asia_menor', lat: 38.30, lng: 31.19, priority: 2 },
  listra: { name: 'Listra / Icônio (Galácia)', place: 'asia_menor', lat: 37.58, lng: 32.45, priority: 2 },
  troade: { name: 'Trôade', place: 'asia_menor', lat: 39.75, lng: 26.16, priority: 3 },
  efeso: { name: 'Éfeso', place: 'efeso', lat: 37.94, lng: 27.34, priority: 1 },
  mileto: { name: 'Mileto (Ásia Menor)', place: 'efeso', lat: 37.53, lng: 27.28, priority: 3 },
  patmos: { name: 'Ilha de Patmos', place: 'patmos', lat: 37.31, lng: 26.55, priority: 2 },
  // 7 Igrejas do Apocalipse (Ásia Menor Ocidental)
  esmirna: { name: 'Esmirna (Ásia)', place: 'asia_menor', lat: 38.42, lng: 27.14, priority: 2 },
  pergamo: { name: 'Pérgamo (Ásia)', place: 'asia_menor', lat: 39.13, lng: 27.18, priority: 2 },
  tiatira: { name: 'Tiatira (Ásia)', place: 'asia_menor', lat: 38.92, lng: 27.84, priority: 2 },
  sardes: { name: 'Sardes (Ásia)', place: 'asia_menor', lat: 38.49, lng: 28.04, priority: 2 },
  filadelfia: { name: 'Filadélfia (Ásia)', place: 'asia_menor', lat: 38.35, lng: 28.52, priority: 2 },
  laodiceia: { name: 'Laodiceia (Ásia)', place: 'asia_menor', lat: 37.83, lng: 29.11, priority: 2 },
  colossos: { name: 'Colossos (Vale do Lico)', place: 'asia_menor', lat: 37.79, lng: 29.26, priority: 3 },
  // Milagres na Galileia & Juízes
  cana: { name: 'Caná da Galileia', place: 'galileia', lat: 32.75, lng: 35.34, priority: 2 },
  naim: { name: 'Naim (Galileia)', place: 'galileia', lat: 32.63, lng: 35.35, priority: 3 },
  gadara: { name: 'Gadara / Decápolis', place: 'galileia', lat: 32.65, lng: 35.68, priority: 3 },
  betsaida: { name: 'Betsaida (Galileia)', place: 'galileia', lat: 32.91, lng: 35.63, priority: 2 },
  cesareia_filipe: { name: 'Cesareia de Filipe (Hermom)', place: 'galileia', lat: 33.25, lng: 35.69, priority: 2 },
  tabor: { name: 'Monte Tabor', place: 'galileia', lat: 32.69, lng: 35.39, priority: 3 },
  // Paixão & Betânia
  betania: { name: 'Betânia (Judeia)', place: 'jerusalem', lat: 31.77, lng: 35.26, priority: 2 },
  monte_oliveiras: { name: 'Monte das Oliveiras', place: 'jerusalem', lat: 31.778, lng: 35.245, priority: 2 },
  emaus: { name: 'Emaús (Judeia)', place: 'jerusalem', lat: 31.84, lng: 35.09, priority: 2 },
  cenaculo: { name: 'Cenáculo (Monte Sião)', place: 'jerusalem', lat: 31.765, lng: 35.218, priority: 3 },
  getsemani: { name: 'Getsêmani (Monte das Oliveiras)', place: 'jerusalem', lat: 31.782, lng: 35.248, priority: 3 },
  pretorio: { name: 'Pretório / Fortaleza Antônia', place: 'jerusalem', lat: 31.786, lng: 35.232, priority: 3 },
  via_dolorosa: { name: 'Via Dolorosa (Caminho do Calvário)', place: 'jerusalem', lat: 31.783, lng: 35.224, priority: 3 },
  golgota: { name: 'Gólgota (Calvário)', place: 'jerusalem', lat: 31.778, lng: 35.216, priority: 3 },
  // Arca da Aliança, Juízes, Origens, Exílio & NT
  asdode: { name: 'Asdode (Filístia)', place: 'neguebe', lat: 31.79, lng: 34.65, priority: 3 },
  gaza: { name: 'Gaza (Filístia)', place: 'neguebe', lat: 31.50, lng: 34.47, priority: 2 },
  zora: { name: 'Zorá (Dã / Filístia)', place: 'neguebe', lat: 31.78, lng: 34.99, priority: 3 },
  quiriate_jearim: { name: 'Quiriate-Jearim', place: 'benjamim_efraim', lat: 31.80, lng: 35.10, priority: 3 },
  mar_vermelho: { name: 'Mar Vermelho (Travessia)', place: 'sinai', lat: 29.95, lng: 32.55, priority: 2 },
  uz: { name: 'Terra de Uz', place: 'moabe', lat: 30.20, lng: 36.20, priority: 2 },
  mesopotamia_antiga: { name: 'Mesopotâmia Antiga', place: 'ur_babilonia', lat: 31.50, lng: 45.50, priority: 2 },
  rio_quebar: { name: 'Rio Quebar (Babilônia)', place: 'ur_babilonia', lat: 32.15, lng: 45.20, priority: 2 },
  ararate: { name: 'Monte Ararate', place: 'ninive', lat: 39.70, lng: 44.30, priority: 2 },
  alexandria: { name: 'Alexandria (Egito)', place: 'egito', lat: 31.20, lng: 29.92, priority: 2 },
  edessa: { name: 'Edessa / Rota Oriental', place: 'hara', lat: 37.16, lng: 38.79, priority: 3 },
  // Grécia & Roma
  filipos: { name: 'Filipos (Macedônia)', place: 'grecia', lat: 41.01, lng: 24.28, priority: 2 },
  tessalonica: { name: 'Tessalônica', place: 'grecia', lat: 40.64, lng: 22.94, priority: 2 },
  bereia: { name: 'Bereia (Macedônia)', place: 'grecia', lat: 40.52, lng: 22.20, priority: 3 },
  atenas: { name: 'Atenas', place: 'grecia', lat: 37.98, lng: 23.73, priority: 2 },
  corinto: { name: 'Corinto', place: 'grecia', lat: 37.91, lng: 22.88, priority: 1 },
  macedonia: { name: 'Macedônia (região; posição aproximada)', place: 'grecia', lat: 40.55, lng: 23.35, priority: 2 },
  creta: { name: 'Ilha de Creta', place: 'grecia', lat: 35.24, lng: 24.90, priority: 2 },
  malta: { name: 'Ilha de Malta (Melite)', place: 'malta', lat: 35.94, lng: 14.38, priority: 1 },
  roma: { name: 'Roma', place: 'roma', lat: 41.90, lng: 12.49, priority: 1 }
};

// Faixa passiva de Impérios no topo do Eixo X
export const EMPIRES = [
  { id: 'ancient_near_east', name: 'Mesopotâmia Antiga & Reino Antigo do Egito', short: 'Antigo Oriente', start: -2600, end: -2020, color: '#bfa68a', desc: 'Civilizações suméria e acádia na Mesopotâmia e era das Grandes Pirâmides no Egito, pano de fundo pré-patriarcal.' },
  { id: 'egypt', name: 'Egito & Cidades-Estado de Canaã', short: 'Egito / Canaã', start: -2020, end: -1050, color: '#d4b483', desc: 'Hegemonia egípcia sobre o corredor siro-palestino durante os Patriarcas, o Êxodo e o período dos Juízes.' },
  { id: 'israel_monarchy', name: 'Monarquia de Israel & Judá', short: 'Israel / Judá', start: -1050, end: -745, color: '#c9a66b', desc: 'Janela de autonomia regional do Reino Unido (Saul, Davi, Salomão) e primeiros séculos dos reinos divididos.' },
  { id: 'assyria', name: 'Império Neoassírio', short: 'Assíria', start: -745, end: -612, color: '#c48b71', desc: 'Expansão a partir de Nínive; queda do Reino do Norte (Samaria em 722 a.C.) e cerco de Senaqueribe a Jerusalém.' },
  { id: 'babylon', name: 'Império Neobabilônico', short: 'Babilônia', start: -612, end: -539, color: '#b57b88', desc: 'Nabucodonosor destrói Jerusalém em 586 a.C., levando a elite de Judá (como Daniel) ao cativeiro.' },
  { id: 'persia', name: 'Império Aquemênida (Pérsia)', short: 'Pérsia', start: -539, end: -331, color: '#899eb3', desc: 'Ciro autoriza o retorno a Jerusalém; contexto de Ester em Susã e da reconstrução por Esdras e Neemias.' },
  { id: 'greece', name: 'Período Helenístico (Grécia)', short: 'Grécia', start: -331, end: -63, color: '#7ea69a', desc: 'Conquistas de Alexandre, reinos Ptolomaico e Selêucida e revolta dos Macabeus durante o Período Intertestamentário.' },
  { id: 'rome', name: 'Império Romano', short: 'Roma', start: -63, end: 105, color: '#9c7c9e', desc: 'Domínio romano da Judeia (Pompeu em 63 a.C.) e Pax Romana, cujas estradas e rotas marítimas moldam o Novo Testamento.' }
];

// Marcos opcionais de Contexto Histórico Mundial (exibidos na faixa de impérios e no mapa com coordenadas reais)
export const WORLD_EVENTS = [
  { id: 'we_pyramids', year: -2560, approx: true, lat: 29.98, lng: 31.13, short: 'Pirâmides', title: 'Grande Pirâmide de Gizé', region: 'Egito Antigo', desc: 'Construção da Grande Pirâmide sob Quéops (IV Dinastia), testemunhando o auge do Reino Antigo egípcio.' },
  { id: 'we_babel', year: -2200, approx: true, lat: 32.54, lng: 44.42, short: 'Babel', title: 'Torre de Babel (Mesopotâmia)', region: 'Sinear / Babilônia', desc: 'A narrativa de Gênesis 11 situa em Sinear a construção da torre e a dispersão dos povos, ecoando os grandes zigurates da Antiga Mesopotâmia.' },
  { id: 'we_hammurabi', year: -1750, approx: true, lat: 32.54, lng: 44.42, short: 'Hamurabi', title: 'Código de Hamurabi', region: 'Babilônia', desc: 'Um dos mais antigos conjuntos de leis escritas da Antiguidade, contemporâneo ao contexto cultural dos patriarcas.' },
  { id: 'we_kadesh', year: -1274, approx: false, lat: 34.56, lng: 36.52, short: 'Cades', title: 'Batalha de Cades (Egito × Hititas)', region: 'Levante', desc: 'Grande confronto militar entre Ramsés II e os hititas na Síria, seguido pelo tratado de paz mais antigo preservado.' },
  { id: 'we_olympics', year: -776, approx: false, lat: 37.64, lng: 21.63, short: 'Olimpíadas', title: 'Primeiros Jogos Olímpicos', region: 'Grécia', desc: 'Início tradicional dos Jogos Olímpicos na Grécia Antiga, na época dos profetas Jonas, Oséias e Isaías.' },
  { id: 'we_rome_founded', year: -753, approx: true, lat: 41.90, lng: 12.49, short: 'Roma', title: 'Fundação Tradicional de Roma', region: 'Itália', desc: 'Data tradicional da fundação de Roma, cidade que séculos depois moldaria o cenário político do Novo Testamento.' },
  { id: 'we_nineveh_fall', year: -612, approx: false, lat: 36.36, lng: 43.15, short: 'Nínive cai', title: 'Queda de Nínive (Fim da Assíria)', region: 'Mesopotâmia', desc: 'Coalizão de babilônios e medos destrói a capital assíria, inaugurando a supremacia neobabilônica (Naum / Sofonias).' },
  { id: 'we_cyrus_edict', year: -539, approx: false, lat: 32.54, lng: 44.42, short: 'Ciro', title: 'Queda da Babilônia e Cilindro de Ciro', region: 'Pérsia', desc: 'Ciro, o Grande, toma a Babilônia e autoriza o retorno de povos exilados, permitindo a reconstrução do Templo.' },
  { id: 'we_alexander', year: -332, approx: false, lat: 33.27, lng: 35.20, short: 'Alexandre', title: 'Alexandre, o Grande no Levante', region: 'Macedônia / Pérsia', desc: 'A campanha de Alexandre difunde a língua e cultura grega (koiné) pelo Mediterrâneo, preparando o mundo do NT.' },
  { id: 'we_maccabees', year: -167, approx: false, lat: 31.78, lng: 35.23, short: 'Macabeus', title: 'Revolta dos Macabeus', region: 'Judeia', desc: 'Levante da família hasmoneia contra Antíoco IV Epifânio durante o Período Intertestamentário, culminando na rededicação do Templo (Chanucá).' },
  { id: 'we_julius_caesar', year: -44, approx: false, lat: 41.90, lng: 12.49, short: 'Júlio César', title: 'Morte de Júlio César e Transição Imperial', region: 'Roma', desc: 'O assassinato de Júlio César desencadeia as guerras civis que levam Otávio (César Augusto) ao poder em Roma.' },
  { id: 'we_temple_70', year: 70, approx: false, lat: 31.78, lng: 35.23, short: 'Templo 70 d.C.', title: 'Destruição do Segundo Templo por Tito', region: 'Jerusalém / Roma', desc: 'Legiões romanas lideradas por Tito incendeiam o Templo de Jerusalém durante a Primeira Guerra Judaico-Romana.' }
];

// Câmeras rápidas para o mapa vetorial (em lon/lat alvo)
export const CAMERAS = {
  panoramic: { id: 'panoramic', label: 'Panorâmico', minLng: 9, maxLng: 51, minLat: 26.5, maxLat: 44.5 },
  holy_land: { id: 'holy_land', label: 'Terra Santa', minLng: 33.4, maxLng: 36.8, minLat: 30.6, maxLat: 33.8 },
  fertile: { id: 'fertile', label: 'Crescente Fértil', minLng: 29.5, maxLng: 50.0, minLat: 27.2, maxLat: 38.8 },
  mediterranean: { id: 'mediterranean', label: 'Mediterrâneo', minLng: 10.5, maxLng: 38.5, minLat: 29.5, maxLat: 43.2 },
  seven_churches: { id: 'seven_churches', label: '7 Igrejas', minLng: 25.5, maxLng: 30.2, minLat: 36.8, maxLat: 39.8 },
  galilee: { id: 'galilee', label: 'Mar da Galileia', minLng: 35.10, maxLng: 35.90, minLat: 32.50, maxLat: 33.05 },
  jerusalem_passion: { id: 'jerusalem_passion', label: 'Jerusalém (Paixão)', minLng: 35.19, maxLng: 35.27, minLat: 31.755, maxLat: 31.798 }
};

// Eras por modo de testamento
export const ERAS = {
  ot: [
    { id: 'all_ot', label: 'Todo o AT', start: -2600, end: -415 },
    { id: 'patriarchs', label: 'Origens & Patriarcas', start: -2600, end: -1630 },
    { id: 'exodus', label: 'Êxodo', start: -1530, end: -1370 },
    { id: 'monarchy', label: 'Monarquia', start: -1230, end: -925 },
    { id: 'prophets', label: 'Profetas', start: -880, end: -680 },
    { id: 'exile', label: 'Exílio & Retorno', start: -630, end: -415 }
  ],
  nt: [
    { id: 'all_nt', label: 'Todo o NT', start: -6, end: 98 },
    { id: 'infancy', label: 'Infância', start: -6, end: 14 },
    { id: 'ministry', label: 'Ministério', start: 26, end: 31 },
    { id: 'missions', label: 'Igreja & Paulo', start: 31, end: 68 },
    { id: 'final', label: 'Anos Finais', start: 65, end: 98 }
  ],
  all: [
    { id: 'all_bible', label: 'Toda a Bíblia', start: -2600, end: 98 },
    { id: 'patriarchs', label: 'Origens & Patriarcas', start: -2600, end: -1630 },
    { id: 'exodus', label: 'Êxodo', start: -1530, end: -1370 },
    { id: 'monarchy', label: 'Monarquia', start: -1230, end: -925 },
    { id: 'prophets', label: 'Profetas', start: -880, end: -680 },
    { id: 'exile', label: 'Exílio & Retorno', start: -630, end: -415 },
    { id: 'nt_zoom', label: 'Novo Testamento', start: -6, end: 98 }
  ]
};

// Presets narrativos contextuais
export const PRESETS = {
  ot: [
    { id: 'ot_anchors', label: 'Âncoras do AT', chars: ['abraao', 'jaco', 'jose', 'moises', 'davi', 'elias', 'jeremias', 'daniel'], camera: 'fertile' },
    { id: 'patriarchs_route', label: 'Rota dos Patriarcas', chars: ['abraao', 'sara', 'hagar_ismael', 'lo', 'isaque', 'rebeca', 'jaco', 'jose'], era: [-2010, -1630], camera: 'fertile' },
    { id: 'exodus_route', label: 'Do Egito à Terra Prometida', chars: ['moises', 'arao', 'miria', 'josue', 'calebe', 'raabe'], era: [-1530, -1370], camera: 'holy_land' },
    { id: 'judges_heroes', label: 'Juízes de Israel', chars: ['debora', 'gideao', 'sansao', 'rute', 'ana', 'samuel'], era: [-1250, -1040], camera: 'holy_land' },
    { id: 'throne_israel', label: 'Trono de Israel', chars: ['rute', 'ana', 'samuel', 'saul', 'davi', 'salomao'], era: [-1120, -925], camera: 'holy_land' },
    { id: 'elijah_elisha', label: 'Elias & Eliseu', chars: ['elias', 'eliseu', 'jonas', 'amos', 'oseias', 'miqueias', 'isaias', 'ezequias'], era: [-880, -680], camera: 'fertile' },
    { id: 'exile_return', label: 'Exílio e Retorno', chars: ['josias', 'naum_sofonias', 'jeremias', 'habacuque', 'ezequiel', 'daniel', 'sadraque_mesaque_abedenego', 'joel_obadias', 'ester', 'ageu_zacarias', 'esdras', 'neemias', 'malaquias'], era: [-640, -415], camera: 'fertile' }
  ],
  nt: [
    { id: 'nt_core', label: '8 Principais do NT', chars: ['jesus', 'maria', 'joao_batista', 'pedro', 'paulo', 'joao_apostolo', 'barnabe', 'lucas'], camera: 'mediterranean' },
    { id: 'twelve_apostles', label: 'Os 12 Apóstolos (Santa Ceia)', chars: ['jesus', 'pedro', 'andre', 'tiago_zebedeu', 'joao_apostolo', 'filipe_apostolo', 'bartolomeu', 'mateus', 'tome', 'tiago_alfeu', 'tadeu', 'simao_zelote', 'judas_iscariotes'], era: [26, 31], camera: 'jerusalem_passion' },
    { id: 'gospels', label: 'Evangelhos', chars: ['jesus', 'maria', 'jose_nazare', 'zacarias_isabel', 'joao_batista', 'pedro', 'joao_apostolo', 'mateus', 'tome', 'maria_madalena', 'marta_maria_lazaro', 'nicodemos', 'zaqueu'], era: [-6, 31], camera: 'holy_land' },
    { id: 'peter_paul', label: 'Pedro × Paulo', chars: ['pedro', 'paulo', 'barnabe', 'tiago', 'cornelio'], era: [33, 68], camera: 'mediterranean' },
    { id: 'paul_missions', label: 'Viagens de Paulo', chars: ['paulo', 'barnabe', 'lucas', 'silas', 'timoteo', 'tito', 'onesimo_filemom', 'priscila_aquila', 'joao_marcos', 'lidia', 'apolo'], era: [45, 68], camera: 'mediterranean' },
    { id: 'seven_churches_preset', label: '7 Igrejas & Ásia', chars: ['joao_apostolo', 'paulo', 'timoteo', 'lidia', 'apolo'], era: [48, 98], camera: 'seven_churches' },
    { id: 'jerusalem_church', label: 'Igreja em Jerusalém', chars: ['pedro', 'joao_apostolo', 'tiago', 'estevao', 'filipe', 'barnabe', 'cornelio'], era: [30, 58], camera: 'holy_land' }
  ],
  all: [
    { id: 'bible_anchors', label: 'Âncoras da Bíblia', chars: ['abraao', 'moises', 'davi', 'daniel', 'jeremias', 'jesus', 'pedro', 'paulo'], camera: 'panoramic' },
    { id: 'women_bible', label: 'Mulheres da Bíblia', chars: ['sara', 'hagar_ismael', 'rebeca', 'miria', 'raabe', 'debora', 'rute', 'ana', 'ester', 'maria', 'maria_madalena', 'lidia', 'priscila_aquila'], camera: 'panoramic' },
    { id: 'bethlehem_thread', label: 'Fio de Belém', chars: ['rute', 'davi', 'jesus', 'maria'], place: 'hebrom_belem', camera: 'holy_land' },
    { id: 'egypt_refuge', label: 'Egito como Refúgio', chars: ['abraao', 'jose', 'moises', 'jeremias', 'jesus', 'maria', 'jose_nazare'], camera: 'fertile' },
    { id: 'jerusalem_ages', label: 'Jerusalém: de Davi a Paulo', chars: ['davi', 'salomao', 'isaias', 'jeremias', 'neemias', 'jesus', 'pedro', 'paulo'], camera: 'holy_land' }
  ]
};

// Rótulos de mares para o mapa base (a cartografia vetorial detalhada reside em data/world-map.js)
export const SEA_LABELS = [
  { name: 'MAR MEDITERRÂNEO', lat: 34.1, lng: 25.0, minZoom: 0 },
  { name: 'MAR EGEU', lat: 38.6, lng: 25.1, minZoom: 1.1 },
  { name: 'MAR VERMELHO', lat: 26.8, lng: 34.8, minZoom: 0 },
  { name: 'GOLFO PÉRSICO', lat: 28.4, lng: 49.4, minZoom: 0.9 },
  { name: 'MAR NEGRO', lat: 43.0, lng: 34.5, minZoom: 0 }
];
