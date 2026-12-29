// data/illustrations.js — Catálogo desacoplado de gravuras clássicas em Domínio Público
// Coleção única: Gustave Doré — La Grande Bible de Tours (1866), preservando unidade estética editorial.

export const ILLUSTRATION_CREDIT = 'Gustave Doré (1866) · Domínio Público';

const DORE = (id, title, sourceTitle, focalY = '30%') => ({
  id,
  file: `./assets/illustrations/${id}.webp`,
  title,
  artist: 'Gustave Doré',
  year: 1866,
  license: 'Domínio Público',
  sourceTitle,
  focalY
});

export const ILLUSTRATIONS = {
  noah_ark:         DORE('noah_ark',         'A pomba enviada da Arca',                        '008.A Dove Is Sent Forth from the Ark.jpg', '22%'),
  abraham_canaan:   DORE('abraham_canaan',   'Abraão parte rumo à terra de Canaã',             '011.Abraham Goes to the Land of Canaan.jpg', '45%'),
  abraham_angels:   DORE('abraham_angels',   'Abraão e os três visitantes em Manre',           '012.Abraham and the Three Angels.jpg', '30%'),
  isaac_moriah:     DORE('isaac_moriah',     'Abraão e Isaque subindo o Monte Moriá',          "016.The Testing of Abraham's Faith.jpg", '28%'),
  jacob_ladder:     DORE('jacob_ladder',     'O sonho da escada de Jacó em Betel',             "021.Jacob's Dream.jpg", '36%'),
  joseph_egypt:     DORE('joseph_egypt',     'José revela-se aos seus irmãos no Egito',        '028.Joseph Reveals Himself to His Brothers.jpg', '34%'),
  exodus_red_sea:   DORE('exodus_red_sea',   'A travessia do Mar Vermelho',                    '037.The Egyptians Drown in the Sea.jpg', '45%'),
  moses_sinai:      DORE('moses_sinai',      'Moisés desce do Sinai com as Tábuas da Lei',     '039.Moses Comes Down from Mount Sinai.jpg', '20%'),
  joshua_jericho:   DORE('joshua_jericho',   'A queda dos muros de Jericó',                    '046.The Walls of Jericho Fall Down.jpg', '38%'),
  ark_covenant:     DORE('ark_covenant',     'O retorno da Arca da Aliança',                   '070.The Ark Is Returned to Beth-shemesh.jpg', '42%'),
  ruth_boaz:        DORE('ruth_boaz',        'Rute e Boaz nos campos de Belém',                '069.Ruth and Boaz.jpg', '32%'),
  david_goliath:    DORE('david_goliath',    'Davi vence o gigante Golias',                    '071A.David Slays Goliath.jpg', '32%'),
  solomon_temple:   DORE('solomon_temple',   'Salomão recebe a rainha de Sabá',                '086.Solomon Receives the Queen of Sheba.jpg', '34%'),
  elijah_chariot:   DORE('elijah_chariot',   'Elias arrebatado no carro de fogo',              '095.Elijah Ascends to Heaven in a Chariot of Fire.jpg', '30%'),
  jonah_nineveh:    DORE('jonah_nineveh',    'Jonas prega o arrependimento em Nínive',         '138.Jonah Preaches to the Ninevites.jpg', '30%'),
  isaiah_vision:    DORE('isaiah_vision',    'Visão de Isaías sobre a queda da Babilônia',     "121.Isaiah's Vision of the Destruction of Babylon.jpg", '42%'),
  jeremiah_prophet: DORE('jeremiah_prophet', 'O profeta Jeremias em Judá',                     '123.The Prophet Jeremiah.jpg', '28%'),
  ezekiel_prophet:  DORE('ezekiel_prophet',  'O profeta Ezequiel junto aos exilados',          '126.The Prophet Ezekiel.jpg', '26%'),
  daniel_lions:     DORE('daniel_lions',     'Daniel na cova dos leões',                       "131.Daniel in the Lions' Den.jpg", '32%'),
  esther_king:      DORE('esther_king',      'Ester diante do rei Assuero em Susã',            '115.Esther Before the King.jpg', '32%'),
  annunciation:     DORE('annunciation',     'A Anunciação a Maria em Nazaré',                 'Gustave Dore - The Annunciation.jpg', '34%'),
  baptism_jordan:   DORE('baptism_jordan',   'Batismo de Jesus no Rio Jordão',                 'Gustave Dore - John the Baptist baptizes Jesus.jpg', '28%'),
  cana_galilee:     DORE('cana_galilee',     'As bodas de Caná da Galileia',                   'Marriage at Cana engraving by Gustave Doré.jpg', '36%'),
  galilee_sea:      DORE('galilee_sea',      'Jesus ensina às margens do Mar da Galileia',     'DoreJesusSeaGalilee.jpg', '34%'),
  entry_jerusalem:  DORE('entry_jerusalem',  'Entrada triunfal em Jerusalém',                  "Gustave Doré - Christ's Entry into Jerusalem.jpg", '36%'),
  last_supper:      DORE('last_supper',      'A Última Ceia no Cenáculo',                      'Jesus and the disciples at the Last Supper.jpg', '38%'),
  via_sacra_cross:  DORE('via_sacra_cross',  'Jesus a caminho do Calvário',                    'DoreArrivalatCalvary.jpg', '34%'),
  crucifixion:      DORE('crucifixion',      'A Crucificação no Gólgota',                      'Crucifixion-dore.jpg', '30%'),
  paul_conversion:  DORE('paul_conversion',  'Conversão de Saulo na estrada de Damasco',       'Doré Bible panorama — Conversion of Paul', '40%'),
  paul_preaching:   DORE('paul_preaching',   'Paulo prega nas cidades do Mediterrâneo',        'DoreStPaulPreachingtotheThessalonians.jpg', '34%'),
  peter_cornelius:  DORE('peter_cornelius',  'Pedro na casa de Cornélio em Cesareia',          'StPeterattheHouseofCornelius.jpg', '30%'),
  patmos_vision:    DORE('patmos_vision',    'João exilado na Ilha de Patmos',                 'St.JohnatPatmosDore.jpg', '26%')
};

// Capa de gravura para cada um dos 10 Roteiros Guiados
export const TOUR_ILLUSTRATIONS = {
  tour_seven_churches:   'patmos_vision',
  tour_passion_week:     'last_supper',
  tour_via_sacra:        'via_sacra_cross',
  tour_christmas:        'annunciation',
  tour_women:            'ruth_boaz',
  tour_galilee_miracles: 'galilee_sea',
  tour_ark:              'ark_covenant',
  tour_exodus:           'exodus_red_sea',
  tour_david:            'david_goliath',
  tour_paul:             'paul_conversion'
};

// Associação por (charId + trecho do título) para manter resiliência mesmo se eventos mudarem de ordem
export const EVENT_ILLUSTRATIONS = [
  { charId: 'noe', match: 'Dilúvio', id: 'noah_ark' },
  { charId: 'noe', match: 'Ararate', id: 'noah_ark' },
  { charId: 'abraao', match: 'Ur dos Caldeus', id: 'abraham_canaan' },
  { charId: 'abraao', match: 'Harã', id: 'abraham_canaan' },
  { charId: 'abraao', match: 'Manre', id: 'abraham_angels' },
  { charId: 'sara', match: 'Manre', id: 'abraham_angels' },
  { charId: 'abraao', match: 'Moriá', id: 'isaac_moriah' },
  { charId: 'isaque', match: 'Moriá', id: 'isaac_moriah' },
  { charId: 'jaco', match: 'Betel', id: 'jacob_ladder' },
  { charId: 'jose', match: 'irmãos', id: 'joseph_egypt' },
  { charId: 'jose', match: 'Reencontro', id: 'joseph_egypt' },
  { charId: 'moises', match: 'Mar Vermelho', id: 'exodus_red_sea' },
  { charId: 'miria', match: 'Mar Vermelho', id: 'exodus_red_sea' },
  { charId: 'calebe', match: 'Mar Vermelho', id: 'exodus_red_sea' },
  { charId: 'moises', match: 'Sinai', id: 'moses_sinai' },
  { charId: 'arao', match: 'Sinai', id: 'moses_sinai' },
  { charId: 'josue', match: 'Jericó', id: 'joshua_jericho' },
  { charId: 'samuel', match: 'Arca', id: 'ark_covenant' },
  { charId: 'rute', match: 'Belém', id: 'ruth_boaz' },
  { charId: 'davi', match: 'Elá', id: 'david_goliath' },
  { charId: 'saul', match: 'Elá', id: 'david_goliath' },
  { charId: 'salomao', match: 'Templo', id: 'solomon_temple' },
  { charId: 'elias', match: 'Arrebatamento', id: 'elijah_chariot' },
  { charId: 'eliseu', match: 'Porção dobrada', id: 'elijah_chariot' },
  { charId: 'jonas', match: 'Nínive', id: 'jonah_nineveh' },
  { charId: 'isaias', match: 'Visão', id: 'isaiah_vision' },
  { charId: 'ezequiel', match: 'Quebar', id: 'ezekiel_prophet' },
  { charId: 'daniel', match: 'cova dos leões', id: 'daniel_lions' },
  { charId: 'ester', match: 'Purim', id: 'esther_king' },
  { charId: 'maria', match: 'Anunciação', id: 'annunciation' },
  { charId: 'jesus', match: 'Batismo', id: 'baptism_jordan' },
  { charId: 'joao_batista', match: 'Batismo', id: 'baptism_jordan' },
  { charId: 'jesus', match: 'Caná', id: 'cana_galilee' },
  { charId: 'jesus', match: 'Galileia', id: 'galilee_sea' },
  { charId: 'jesus', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'jesus', match: 'Crucificação', id: 'crucifixion' },
  { charId: 'paulo', match: 'Damasco', id: 'paul_conversion' },
  { charId: 'paulo', match: 'Tessalônica', id: 'paul_preaching' },
  { charId: 'paulo', match: 'Éfeso', id: 'paul_preaching' },
  { charId: 'pedro', match: 'Cornélio', id: 'peter_cornelius' },
  { charId: 'cornelio', match: 'gentios', id: 'peter_cornelius' },
  { charId: 'joao_apostolo', match: 'Patmos', id: 'patmos_vision' }
];

// Gravura de assinatura para personagens principais (evita painéis sem ilustração em cenas-chave)
export const CHAR_ILLUSTRATIONS = {
  noe: 'noah_ark',
  abraao: 'abraham_canaan',
  sara: 'abraham_angels',
  isaque: 'isaac_moriah',
  jaco: 'jacob_ladder',
  jose: 'joseph_egypt',
  moises: 'moses_sinai',
  miria: 'exodus_red_sea',
  josue: 'joshua_jericho',
  samuel: 'ark_covenant',
  rute: 'ruth_boaz',
  davi: 'david_goliath',
  salomao: 'solomon_temple',
  elias: 'elijah_chariot',
  jonas: 'jonah_nineveh',
  isaias: 'isaiah_vision',
  jeremias: 'jeremiah_prophet',
  ezequiel: 'ezekiel_prophet',
  daniel: 'daniel_lions',
  ester: 'esther_king',
  maria: 'annunciation',
  joao_batista: 'baptism_jordan',
  pedro: 'last_supper',
  andre: 'last_supper',
  tiago_zebedeu: 'last_supper',
  filipe_apostolo: 'last_supper',
  bartolomeu: 'last_supper',
  mateus: 'last_supper',
  tome: 'last_supper',
  tiago_alfeu: 'last_supper',
  tadeu: 'last_supper',
  simao_zelote: 'last_supper',
  judas_iscariotes: 'last_supper',
  joao_apostolo: 'patmos_vision',
  paulo: 'paul_preaching',
  cornelio: 'peter_cornelius'
};

export function getIllustrationForTour(tourId) {
  const id = TOUR_ILLUSTRATIONS[tourId];
  return id ? (ILLUSTRATIONS[id] || null) : null;
}

export function getIllustrationForEvent(ev) {
  if (!ev) return null;
  const titleLower = String(ev.title || '').toLowerCase();
  const specific = EVENT_ILLUSTRATIONS.find(
    rule => rule.charId === ev.charId && titleLower.includes(rule.match.toLowerCase())
  );
  if (specific && ILLUSTRATIONS[specific.id]) return ILLUSTRATIONS[specific.id];
  const fallbackId = CHAR_ILLUSTRATIONS[ev.charId];
  return fallbackId ? (ILLUSTRATIONS[fallbackId] || null) : null;
}

export function getIllustrationForTourStep(tour, stepIdx) {
  if (!tour?.steps?.length) return null;
  const step = tour.steps[Math.max(0, Math.min(tour.steps.length - 1, stepIdx))];
  const stepTitle = `${step.title || ''} ${step.eventTitle || ''}`.toLowerCase();
  if (stepTitle.includes('patmos')) return ILLUSTRATIONS.patmos_vision;
  if (stepTitle.includes('cruz') || stepTitle.includes('via dolorosa') || stepTitle.includes('quedas')) return ILLUSTRATIONS.via_sacra_cross;
  if (stepTitle.includes('crucifica')) return ILLUSTRATIONS.crucifixion;
  if (stepTitle.includes('última ceia') || stepTitle.includes('santa ceia')) return ILLUSTRATIONS.last_supper;
  if (stepTitle.includes('entrada triunfal')) return ILLUSTRATIONS.entry_jerusalem;
  if (stepTitle.includes('caná')) return ILLUSTRATIONS.cana_galilee;
  if (stepTitle.includes('mar vermelho')) return ILLUSTRATIONS.exodus_red_sea;
  if (stepTitle.includes('sinai')) return ILLUSTRATIONS.moses_sinai;
  if (stepTitle.includes('jericó')) return ILLUSTRATIONS.joshua_jericho;
  if (stepTitle.includes('anunciação')) return ILLUSTRATIONS.annunciation;
  if (stepTitle.includes('damasco')) return ILLUSTRATIONS.paul_conversion;
  return getIllustrationForTour(tour.id);
}
