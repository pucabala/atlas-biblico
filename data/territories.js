// data/territories.js — Camadas territoriais bíblicas opcionais para o mapa (Terra Santa)
// Coordenadas alinhadas aos sublocais reais de data/geography.js e recortadas pela costa real (#map-land-clip).

export const TERRITORY_LAYER_IDS = ['none', 'nt_provinces', 'divided_kingdom', 'twelve_tribes'];

export const TERRITORY_LAYERS = {
  nt_provinces: {
    id: 'nt_provinces',
    label: 'Províncias do Novo Testamento',
    shortLabel: 'Províncias NT',
    period: 'séc. I d.C.',
    camera: 'holy_land',
    note: 'Divisão política da Terra Santa nos Evangelhos (Lucas 3:1; João 4:4).',
    regions: [
      {
        id: 'galileia',
        name: 'Galileia',
        short: 'GALILEIA',
        color: '#6b9464',
        stroke: '#3c5f37',
        labelPos: [35.06, 32.84],
        minZoom: 1.5,
        desc: 'Região de Nazaré, Caná, Cafarnaum e Naim; centro do ministério público de Jesus.',
        coords: [34.80, 32.55, 35.56, 32.55, 35.60, 32.94, 35.59, 33.14, 34.85, 33.14, 34.80, 32.85]
      },
      {
        id: 'samaria',
        name: 'Samaria',
        short: 'SAMARIA',
        color: '#c29958',
        stroke: '#7e5f2e',
        labelPos: [34.96, 32.30],
        minZoom: 1.5,
        desc: 'Entre a Galileia e a Judeia (Siquém, Samaria e Cesareia Marítima); cenário do encontro com a mulher samaritana.',
        coords: [34.45, 32.02, 35.54, 32.02, 35.56, 32.55, 34.80, 32.55, 34.45, 32.30]
      },
      {
        id: 'judeia',
        name: 'Judeia',
        short: 'JUDEIA',
        color: '#b87654',
        stroke: '#7a452b',
        labelPos: [34.82, 31.66],
        minZoom: 1.4,
        desc: 'Jerusalém, Belém, Betânia, Hebrom, Jericó e Jope; coração religioso dos Evangelhos e da Semana da Paixão.',
        coords: [34.00, 31.32, 35.47, 31.32, 35.54, 32.02, 34.45, 32.02, 34.00, 31.82]
      },
      {
        id: 'idumeia',
        name: 'Idumeia',
        short: 'IDUMEIA',
        color: '#c49d7d',
        stroke: '#826148',
        labelPos: [34.95, 30.98],
        minZoom: 1.6,
        desc: 'Região ao sul de Hebrom até Berseba e o Neguebe.',
        coords: [34.00, 30.65, 35.48, 30.65, 35.47, 31.32, 34.00, 31.32]
      },
      {
        id: 'pereia',
        name: 'Pereia',
        short: 'PEREIA',
        color: '#8f9e6f',
        stroke: '#58663d',
        labelPos: [35.86, 31.98],
        minZoom: 1.7,
        desc: 'Faixa a leste do Rio Jordão sob Herodes Antipas; rota usada para evitar Samaria rumo a Jerusalém.',
        coords: [35.54, 31.48, 36.12, 31.48, 36.12, 32.42, 35.56, 32.42]
      },
      {
        id: 'decapolis',
        name: 'Decápolis',
        short: 'DECÁPOLIS',
        color: '#7c96a8',
        stroke: '#465e70',
        labelPos: [36.02, 32.64],
        minZoom: 1.7,
        desc: 'Liga de dez cidades helenísticas a sudeste do Mar da Galileia, incluindo Gadara.',
        coords: [35.56, 32.42, 36.32, 32.42, 36.32, 32.88, 35.60, 32.88]
      },
      {
        id: 'itureia',
        name: 'Itureia & Traconites',
        short: 'ITUREIA',
        color: '#9588a8',
        stroke: '#5c4e72',
        labelPos: [36.00, 33.18],
        minZoom: 1.7,
        desc: 'Norte e nordeste do Mar da Galileia (Betsaida e Cesareia de Filipe), sob o tetrarca Filipe.',
        coords: [35.59, 32.88, 36.32, 32.88, 36.32, 33.48, 35.59, 33.48]
      },
      {
        id: 'fenicia',
        name: 'Fenícia',
        short: 'FENÍCIA',
        color: '#a3897a',
        stroke: '#695143',
        labelPos: [35.34, 33.58],
        minZoom: 1.7,
        desc: 'Costa norte do Mediterrâneo com as cidades portuárias de Tiro, Sarepta e Sidom.',
        coords: [34.45, 33.14, 35.59, 33.14, 35.59, 34.00, 34.45, 34.00]
      }
    ]
  },

  divided_kingdom: {
    id: 'divided_kingdom',
    label: 'Reino Dividido (Israel × Judá)',
    shortLabel: 'Reino Dividido',
    period: '930–722 a.C.',
    camera: 'holy_land',
    note: 'Após Salomão, Israel dividiu-se em Reino do Norte (capital Samaria) e Reino do Sul (capital Jerusalém) (1 Reis 12).',
    regions: [
      {
        id: 'reino_israel',
        name: 'Reino de Israel (Norte)',
        short: 'ISRAEL (NORTE)',
        color: '#73966e',
        stroke: '#3c5f38',
        labelPos: [35.02, 32.62],
        minZoom: 1.4,
        desc: 'Dez tribos do Norte (Samaria, Betel, Carmelo, Jezreel); caiu diante da Assíria em 722 a.C.',
        coords: [34.55, 31.91, 36.12, 31.91, 36.12, 33.25, 34.80, 33.25, 34.55, 32.75]
      },
      {
        id: 'reino_juda',
        name: 'Reino de Judá (Sul)',
        short: 'JUDÁ (SUL)',
        color: '#c48358',
        stroke: '#7e4823',
        labelPos: [35.15, 31.26],
        minZoom: 1.4,
        desc: 'Judá e Benjamim (Jerusalém, Belém, Hebrom, Berseba); sobreviveu até o exílio babilônico em 586 a.C.',
        coords: [34.84, 30.80, 35.48, 30.80, 35.50, 31.91, 34.84, 31.91]
      },
      {
        id: 'filistia',
        name: 'Filístia',
        short: 'FILÍSTIA',
        color: '#c9a66b',
        stroke: '#80622d',
        labelPos: [34.56, 31.62],
        minZoom: 1.6,
        desc: 'Pentápole costeira dos filisteus (Gaza, Asdode, Ascalom, Gate e Ecrom).',
        coords: [34.00, 31.18, 34.84, 31.18, 34.84, 31.94, 34.00, 31.94]
      },
      {
        id: 'fenicia_ot',
        name: 'Fenícia',
        short: 'FENÍCIA',
        color: '#9c869e',
        stroke: '#604b62',
        labelPos: [35.34, 33.58],
        minZoom: 1.7,
        desc: 'Cidades fenícias aliadas comerciais de Salomão e palco de Elias em Sarepta.',
        coords: [34.45, 33.25, 35.58, 33.25, 35.58, 34.00, 34.45, 34.00]
      },
      {
        id: 'ara_siria',
        name: 'Arã (Síria)',
        short: 'ARÃ (SÍRIA)',
        color: '#889db0',
        stroke: '#4f6478',
        labelPos: [36.32, 33.42],
        minZoom: 1.6,
        desc: 'Reino arameu com capital em Damasco; vizinho rival de Israel no século IX a.C.',
        coords: [35.75, 32.82, 36.75, 32.82, 36.75, 33.90, 35.75, 33.90]
      },
      {
        id: 'amom',
        name: 'Amom',
        short: 'AMOM',
        color: '#a8927d',
        stroke: '#695542',
        labelPos: [36.16, 32.04],
        minZoom: 1.8,
        desc: 'Reino vizinho a leste de Gileade e do Rio Jordão.',
        coords: [35.85, 31.78, 36.42, 31.78, 36.42, 32.30, 35.85, 32.30]
      },
      {
        id: 'moabe_ot',
        name: 'Moabe',
        short: 'MOABE',
        color: '#b89b82',
        stroke: '#755a43',
        labelPos: [35.94, 31.38],
        minZoom: 1.7,
        desc: 'Planalto a leste do Mar Morto; terra natal de Rute.',
        coords: [35.55, 31.05, 36.25, 31.05, 36.25, 31.78, 35.55, 31.78]
      },
      {
        id: 'edom',
        name: 'Edom',
        short: 'EDOM',
        color: '#b57b70',
        stroke: '#734239',
        labelPos: [35.62, 30.65],
        minZoom: 1.7,
        desc: 'Território montanhoso ao sul do Mar Morto citado em Obadias.',
        coords: [35.10, 30.25, 36.10, 30.25, 36.10, 31.05, 35.10, 31.05]
      }
    ]
  },

  twelve_tribes: {
    id: 'twelve_tribes',
    label: 'As 12 Tribos de Israel',
    shortLabel: '12 Tribos',
    period: 'Josué 13–19',
    camera: 'holy_land',
    note: 'Partilha tribal em Canaã (Josué 13–19). Levi recebeu 48 cidades entre as tribos em vez de território próprio (Josué 21).',
    regions: [
      {
        id: 'aser',
        name: 'Aser',
        short: 'ASER',
        color: '#7da189',
        stroke: '#466951',
        labelPos: [35.08, 33.04],
        minZoom: 1.8,
        desc: 'Faixa costeira fértil do noroeste, do Monte Carmelo em direção a Tiro.',
        coords: [34.80, 32.72, 35.33, 32.72, 35.33, 33.30, 34.80, 33.30]
      },
      {
        id: 'naftali',
        name: 'Naftali',
        short: 'NAFTALI',
        color: '#6b9470',
        stroke: '#3c5f40',
        labelPos: [35.48, 33.12],
        minZoom: 1.8,
        desc: 'Alta Galileia e margem oeste do Mar da Galileia (citada em Isaías 9:1 e Mateus 4:15).',
        coords: [35.33, 32.78, 35.62, 32.78, 35.62, 33.32, 35.33, 33.32]
      },
      {
        id: 'zebulom',
        name: 'Zebulom',
        short: 'ZEBULOM',
        color: '#95ad72',
        stroke: '#5a703a',
        labelPos: [35.18, 32.73],
        minZoom: 1.9,
        desc: 'Baixa Galileia central, entre Aser e o Lago (região de Nazaré e Caná).',
        coords: [35.06, 32.62, 35.40, 32.62, 35.40, 32.84, 35.06, 32.84]
      },
      {
        id: 'issacar',
        name: 'Issacar',
        short: 'ISSACAR',
        color: '#a8b068',
        stroke: '#697032',
        labelPos: [35.46, 32.57],
        minZoom: 1.9,
        desc: 'Vale fértil de Jezreel e encostas do Monte Tabor.',
        coords: [35.22, 32.46, 35.58, 32.46, 35.58, 32.72, 35.22, 32.72]
      },
      {
        id: 'manasses_oeste',
        name: 'Manassés (Oeste)',
        short: 'MANASSÉS (O)',
        color: '#c29e65',
        stroke: '#7d5f2f',
        labelPos: [34.90, 32.36],
        minZoom: 1.7,
        desc: 'Metade ocidental de Manassés, do litoral norte ao Vale do Jordão (Samaria e Carmelo).',
        coords: [34.55, 32.19, 35.56, 32.19, 35.56, 32.52, 34.55, 32.52]
      },
      {
        id: 'manasses_leste',
        name: 'Manassés (Leste)',
        short: 'MANASSÉS (L)',
        color: '#b08e59',
        stroke: '#70552a',
        labelPos: [35.96, 32.86],
        minZoom: 1.7,
        desc: 'Metade oriental em Basã, a leste e nordeste do Mar da Galileia.',
        coords: [35.58, 32.52, 36.28, 32.52, 36.28, 33.24, 35.60, 33.24]
      },
      {
        id: 'efraim',
        name: 'Efraim',
        short: 'EFRAIM',
        color: '#c9a679',
        stroke: '#80623c',
        labelPos: [34.94, 32.10],
        minZoom: 1.8,
        desc: 'Região central montanhosa de Siquém e Siló, sede do Tabernáculo por séculos.',
        coords: [34.72, 31.95, 35.54, 31.95, 35.54, 32.23, 34.72, 32.23]
      },
      {
        id: 'da',
        name: 'Dã',
        short: 'DÃ',
        color: '#9c8db0',
        stroke: '#5e5070',
        labelPos: [34.72, 31.92],
        minZoom: 1.9,
        desc: 'Território original entre Jope e Zorá (região natal de Sansão).',
        coords: [34.45, 31.74, 35.04, 31.74, 35.04, 32.10, 34.45, 32.10]
      },
      {
        id: 'benjamim',
        name: 'Benjamim',
        short: 'BENJAMIM',
        color: '#8e9eb3',
        stroke: '#4e6078',
        labelPos: [35.28, 31.86],
        minZoom: 1.9,
        desc: 'Faixa estratégica entre Betel, Ramá, Gibea, Jericó e Jerusalém.',
        coords: [35.02, 31.77, 35.54, 31.77, 35.54, 31.96, 35.02, 31.96]
      },
      {
        id: 'juda',
        name: 'Judá',
        short: 'JUDÁ',
        color: '#b87654',
        stroke: '#784327',
        labelPos: [35.16, 31.30],
        minZoom: 1.5,
        desc: 'Maior tribo do Sul: Belém, Hebrom e o deserto até o Neguebe.',
        coords: [34.35, 31.05, 35.48, 31.05, 35.48, 31.77, 34.35, 31.77]
      },
      {
        id: 'simeao',
        name: 'Simeão',
        short: 'SIMEÃO',
        color: '#cc9d7c',
        stroke: '#875b3d',
        labelPos: [34.70, 31.18],
        minZoom: 1.9,
        desc: 'Herança situada dentro do território sul de Judá, em torno de Berseba.',
        coords: [34.42, 31.06, 35.08, 31.06, 35.08, 31.38, 34.42, 31.38]
      },
      {
        id: 'gade',
        name: 'Gade',
        short: 'GADE',
        color: '#7da19c',
        stroke: '#436964',
        labelPos: [35.90, 32.22],
        minZoom: 1.8,
        desc: 'Transjordânia central (Gileade e Vale do Jaboque).',
        coords: [35.54, 31.88, 36.12, 31.88, 36.12, 32.52, 35.56, 32.52]
      },
      {
        id: 'ruben',
        name: 'Rúben',
        short: 'RÚBEN',
        color: '#9c7c8e',
        stroke: '#614254',
        labelPos: [35.90, 31.64],
        minZoom: 1.8,
        desc: 'Transjordânia sul, nas planícies de Moabe e ao redor do Monte Nebo.',
        coords: [35.52, 31.42, 36.12, 31.42, 36.12, 31.88, 35.54, 31.88]
      }
    ]
  }
};

export function getTerritoryLayer(id) {
  return TERRITORY_LAYERS[id] || null;
}
