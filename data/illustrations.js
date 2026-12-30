// data/illustrations.js — Catálogo desacoplado de gravuras clássicas em Domínio Público
// Base principal: Gustave Doré — La Grande Bible de Tours (1866), complementada por Julius Schnorr von Carolsfeld (1860) e gravuras topográficas do séc. XIX.

export const ILLUSTRATION_CREDIT = 'Gravuras Clássicas (Domínio Público)';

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

const PLATE = (id, title, { artist, year, collection = '', sourceTitle = '', focalY = '30%' }) => ({
  id,
  file: `./assets/illustrations/${id}.webp`,
  title,
  artist,
  year,
  ...(collection ? { collection } : {}),
  license: 'Domínio Público',
  sourceTitle,
  focalY
});

const ORIGINAL = (id, title, focalY = '35%') => ({
  id,
  file: `./assets/illustrations/${id}.webp`,
  title,
  artist: 'Atlas Bíblico',
  year: 2026,
  style: 'original',
  license: 'Arte Original',
  focalY
});

export function formatIllustrationCredit(ill, { short = false } = {}) {
  if (!ill) return '';
  if (ill.style === 'original') return 'Atlas Bíblico · Arte Original';
  return short
    ? `${ill.artist}, ${ill.year}`
    : `${ill.artist} (${ill.year}) · ${ill.license}`;
}

export const ILLUSTRATIONS = {
  noah_ark:              DORE('noah_ark',              'A pomba enviada da Arca',                              '008.A Dove Is Sent Forth from the Ark.jpg', '22%'),
  tower_babel:           DORE('tower_babel',           'A Torre de Babel',                                     '010.The Tower of Babel.jpg', '34%'),
  abraham_canaan:        DORE('abraham_canaan',        'Abraão parte rumo à terra de Canaã',                   '011.Abraham Goes to the Land of Canaan.jpg', '45%'),
  abraham_angels:        DORE('abraham_angels',        'Abraão e os três visitantes em Manre',                 '012.Abraham and the Three Angels.jpg', '30%'),
  lot_sodom:             DORE('lot_sodom',             'Ló foge da destruição de Sodoma e Gomorra',            '013.Lot Flees as Sodom and Gomorrah Burn.jpg', '32%'),
  hagar_ishmael:         DORE('hagar_ishmael',         'Hagar e Ismael no deserto de Berseba',                 '015.Hagar and Ishmael in the Wilderness.jpg', '42%'),
  isaac_moriah:          DORE('isaac_moriah',          'Abraão e Isaque subindo o Monte Moriá',                "016.The Testing of Abraham's Faith.jpg", '28%'),
  rebekah_eliezer:       DORE('rebekah_eliezer',       'Eliezer e Rebeca junto ao poço em Harã',               '018.Eliezer and Rebekah at the Well.jpg', '34%'),
  jacob_ladder:          DORE('jacob_ladder',          'O sonho da escada de Jacó em Betel',                   "021.Jacob's Dream.jpg", '36%'),
  jacob_wrestling:       DORE('jacob_wrestling',       'Jacó luta com o anjo no vau de Jaboque',               '024.Jacob Wrestles with the Angel.jpg', '34%'),
  joseph_sold:           DORE('joseph_sold',           'José é vendido por seus irmãos em Dotã',               '026.Joseph Is Sold by His Brothers.jpg', '38%'),
  joseph_pharaoh:        DORE('joseph_pharaoh',        'José interpreta o sonho de Faraó',                     "027.Joseph Interprets Pharaoh's Dream.jpg", '38%'),
  joseph_egypt:          DORE('joseph_egypt',          'José revela-se aos seus irmãos no Egito',              '028.Joseph Reveals Himself to His Brothers.jpg', '34%'),
  moses_nile:            DORE('moses_nile',            'O menino Moisés nas águas do Nilo',                    '030.The Child Moses on the Nile.jpg', '42%'),
  moses_pharaoh:         DORE('moses_pharaoh',         'Moisés e Arão diante de Faraó',                        '032.Moses and Aaron Appear before Pharaoh.jpg', '38%'),
  exodus_red_sea:        DORE('exodus_red_sea',        'A travessia do Mar Vermelho',                          '037.The Egyptians Drown in the Sea.jpg', '45%'),
  moses_sinai:           DORE('moses_sinai',           'Moisés desce do Sinai com as Tábuas da Lei',           '039.Moses Comes Down from Mount Sinai.jpg', '20%'),
  joshua_jericho:        DORE('joshua_jericho',        'A queda dos muros de Jericó',                          '046.The Walls of Jericho Fall Down.jpg', '38%'),
  rahab_jericho:         DORE('rahab_jericho',         'Josué poupa Raabe na tomada de Jericó',                '047.Joshua Spares Rahab.jpg', '36%'),
  deborah_jael:          DORE('deborah_jael',          'Débora celebra a vitória em Israel',                   '053.Deborah Praises Jael.jpg', '28%'),
  gideon_300:            DORE('gideon_300',            'Gideão escolhe os 300 homens na fonte',                '054.Gideon Chooses 300 Soldiers.jpg', '42%'),
  samson_gaza:           DORE('samson_gaza',           'Sansão carrega os portões de Gaza',                    '062.Samson Carries away the Gates of Gaza.jpg', '36%'),
  ruth_boaz:             DORE('ruth_boaz',             'Rute e Boaz nos campos de Belém',                      '069.Ruth and Boaz.jpg', '32%'),
  ark_covenant:          DORE('ark_covenant',          'O retorno da Arca da Aliança',                         '070.The Ark Is Returned to Beth-shemesh.jpg', '42%'),
  david_goliath:         DORE('david_goliath',         'Davi vence o gigante Golias',                          '071A.David Slays Goliath.jpg', '32%'),
  david_spares_saul:     DORE('david_spares_saul',     'Davi mostra a Saul que lhe poupou a vida',             '074.David Shows Saul How He Spared His Life.jpg', '38%'),
  death_of_saul:         DORE('death_of_saul',         'A morte do rei Saul no Monte Gilboa',                  '076.The Death of Saul.jpg', '36%'),
  judgment_solomon:      DORE('judgment_solomon',      'O Julgamento de Salomão',                              '084.The Judgment of Solomon.jpg', '34%'),
  solomon_temple:        DORE('solomon_temple',        'Salomão recebe a rainha de Sabá',                      '086.Solomon Receives the Queen of Sheba.jpg', '34%'),
  elijah_widow:          DORE('elijah_widow',          'Elias ressuscita o filho da viúva de Sarepta',         '089.Elijah Raises the Son of the Widow of Zarephath.jpg', '32%'),
  elijah_carmel:         DORE('elijah_carmel',         'Elias e o desafio no Monte Carmelo',                   '090.The Prophets of Baal Are Slaughtered.jpg', '34%'),
  elijah_chariot:        DORE('elijah_chariot',        'Elias arrebatado no carro de fogo',                    '095.Elijah Ascends to Heaven in a Chariot of Fire.jpg', '30%'),
  sennacherib_destroyed: DORE('sennacherib_destroyed', 'O exército de Senaqueribe é derrotado',                "101.Sennacherib's Army Is Destroyed.jpg", '30%'),
  nehemiah_walls:        DORE('nehemiah_walls',        'Neemias inspeciona as ruínas dos muros de Jerusalém',  "108.Nehemiah Views the Ruins of Jerusalem's Walls.jpg", '36%'),
  ezra_law:              DORE('ezra_law',              'Esdras lê a Lei ao povo em Jerusalém',                 '109.Ezra Reads the Law to the People.jpg', '30%'),
  esther_king:           DORE('esther_king',           'Ester diante do rei Assuero em Susã',                  '115.Esther Before the King.jpg', '32%'),
  job_friends:           DORE('job_friends',           'Jó conversa com seus amigos na Terra de Uz',           '119.Job Speaks with His Friends.jpg', '28%'),
  isaiah_vision:         DORE('isaiah_vision',         'Visão profética de Isaías sobre a Babilônia',        "121.Isaiah's Vision of the Destruction of Babylon.jpg", '42%'),
  baruch_jeremiah:       DORE('baruch_jeremiah',       'Baruque escreve as profecias de Jeremias',             "123.Baruch Writes Jeremiah's Prophecies.jpg", '28%'),
  jeremiah_prophet:      DORE('jeremiah_prophet',      'O profeta Jeremias em Judá',                           '123.The Prophet Jeremiah.jpg', '28%'),
  ezekiel_prophet:       DORE('ezekiel_prophet',       'O profeta Ezequiel junto aos exilados',                '126.The Prophet Ezekiel.jpg', '26%'),
  ezekiel_dry_bones:     DORE('ezekiel_dry_bones',     'Visão do vale de ossos secos (Ezequiel 37)',           '127.Ezekiel’s Vision of the Valley of Dry Bones.jpg', '32%'),
  fiery_furnace:         DORE('fiery_furnace',         'Sadraque, Mesaque e Abede-Nego na Fornalha Ardente',   '129.Shadrach, Meshach and Abednego in the Furnace.jpg', '36%'),
  daniel_writing_wall:   DORE('daniel_writing_wall',   'Daniel interpreta a escrita na parede',                '130.Daniel Interprets the Writing on the Wall.jpg', '34%'),
  daniel_lions:          DORE('daniel_lions',          'Daniel na cova dos leões',                             "131.Daniel in the Lions' Den.jpg", '32%'),
  jonah_whale:           DORE('jonah_whale',           'Jonas lançado à praia pelo grande peixe',              '137.Jonah Is Spewed Forth by the Whale.jpg', '38%'),
  jonah_nineveh:         DORE('jonah_nineveh',         'Jonas prega o arrependimento em Nínive',               '138.Jonah Preaches to the Ninevites.jpg', '30%'),
  prophets_repentance:    DORE('prophets_repentance',    'Miqueias exorta Israel ao arrependimento',             '139.Micah Exhorts the Israelites to Repent.jpg', '30%'),
  zechariah_vision:       DORE('zechariah_vision',       'Visão profética dos quatro carros',                    "140.Zechariah's Vision of Four Chariots.jpg", '36%'),
  maccabean_revolt:       DORE('maccabean_revolt',       'Judas Macabeu diante do exército de Nicanor',          '145.Judas Maccabeus before the Army of Nicanor.jpg', '42%'),
  annunciation:           DORE('annunciation',           'O anjo Gabriel anuncia o nascimento de Jesus a Maria em Nazaré', 'Gustave Dore - The Annunciation.jpg', '34%'),
  nativity_bethlehem:     DORE('nativity_bethlehem',     'O nascimento de Jesus em Belém',                       'The Birth of Jesus.jpg', '36%'),
  wise_men_star:          DORE('wise_men_star',          'Os Magos do Oriente guiados pela estrela',             'The Bible panorama (1891) — Wise Men Follow the Star', '34%'),
  flight_egypt:           DORE('flight_egypt',           'A fuga para o Egito',                                  'The Bible panorama (1891) — Flight into Egypt', '34%'),
  jesus_temple_12:        DORE('jesus_temple_12',        'Jesus entre os mestres no Templo',                     'Gustave Dore - Jesus converses with the learned ones in the Temple.jpg', '34%'),
  jesus_children:         DORE('jesus_children',         'Jesus abençoa as crianças',                            'Jésus et les Enfants.jpg', '34%'),
  john_baptist_wilderness: DORE('john_baptist_wilderness', 'João Batista prega no deserto da Judeia',             'DoreJohntheBaptistPreachingintheWilderness.jpg', '30%'),
  baptism_jordan:         DORE('baptism_jordan',         'Batismo de Jesus no Rio Jordão',                       'Gustave Dore - John the Baptist baptizes Jesus.jpg', '28%'),
  jesus_temptation:       DORE('jesus_temptation',       'A Tentação de Jesus no deserto',                       'The Bible panorama (1891) — Temptation of Jesus', '30%'),
  sermon_mount:           ORIGINAL('sermon_mount',        'O Sermão da Montanha',                                 '32%'),
  samaritan_woman:        DORE('samaritan_woman',        'Jesus e a Mulher Samaritana junto ao poço',            'Jesus asks the Samaritan woman for a draft from the well.jpg', '28%'),
  good_samaritan:         DORE('good_samaritan',         'A Parábola do Bom Samaritano',                         'The Bible panorama (1891) — The Good Samaritan', '34%'),
  cana_galilee:           DORE('cana_galilee',           'As bodas de Caná da Galileia',                         'Marriage at Cana engraving by Gustave Doré.jpg', '36%'),
  miraculous_catch:       DORE('miraculous_catch',       'A pesca maravilhosa no Mar da Galileia',               'La pêche miraculeuse de Gustave Doré.jpg', '36%'),
  galilee_sea:            DORE('galilee_sea',            'Jesus ensina às margens do Mar da Galileia',           'DoreJesusSeaGalilee.jpg', '34%'),
  jesus_healing_sick:     DORE('jesus_healing_sick',     'Jesus cura os enfermos',                               'Jesus healing the sick (89476181).jpg', '32%'),
  jairus_daughter:        DORE('jairus_daughter',        'Jesus ressuscita a filha de Jairo',                    'Gustave Dore - Jesus raises the daughter of Jairus from the dead.jpg', '34%'),
  jesus_walking_sea:      DORE('jesus_walking_sea',      'Jesus anda sobre as águas',                            'Jesus walks on the sea.jpg', '36%'),
  calming_tempest:        DORE('calming_tempest',        'Jesus acalma a tempestade no lago',                    'JesusCalmingtheTempestDore.jpg', '36%'),
  feeding_multitude:      DORE('feeding_multitude',      'A multiplicação dos pães e peixes',                    'JesusFeedingMultitude.jpg', '36%'),
  transfiguration:        DORE('transfiguration',        'A Transfiguração de Jesus',                            'Gustave Dore - The Transfiguration.jpg', '26%'),
  mary_martha:            DORE('mary_martha',            'Jesus na casa de Marta e Maria em Betânia',            'Jesus talks with Mary and Martha in their house.jpg', '32%'),
  raising_lazarus:        DORE('raising_lazarus',        'A ressurreição de Lázaro em Betânia',                  'The Bible panorama (1891) — Raising of Lazarus', '32%'),
  prodigal_son:           DORE('prodigal_son',           'O retorno do filho pródigo',                           "Le retour de l'enfant prodigue, par Gustave Doré.jpg", '34%'),
  jesus_pharisees:        DORE('jesus_pharisees',        'Jesus dialoga com mestres e fariseus',                 'Dispute of Jesus and the Pharisees (89477737).jpg', '30%'),
  publican_prayer:        DORE('publican_prayer',        'O fariseu e o publicano em oração',                    'The Pharisee and the publican.jpg', '32%'),
  entry_jerusalem:        DORE('entry_jerusalem',        'Entrada triunfal em Jerusalém',                        "Gustave Doré - Christ's Entry into Jerusalem.jpg", '36%'),
  jesus_money_changers:   DORE('jesus_money_changers',   'Expulsão dos vendilhões no Templo',                    'The Bible panorama (1891) — Cleansing of the Temple', '34%'),
  last_supper:            DORE('last_supper',            'A Última Ceia no Cenáculo',                            'Jesus and the disciples at the Last Supper.jpg', '38%'),
  gethsemane_kiss:        DORE('gethsemane_kiss',        'Traição e prisão no jardim do Getsêmani',              'Gustave Dore - Judas betrays Jesus with a kiss.jpg', '30%'),
  ecce_homo:              DORE('ecce_homo',              'Jesus apresentado ao povo diante de Pilatos',          'Christ Presented to the PeopleDore.jpg', '32%'),
  via_sacra_cross:        DORE('via_sacra_cross',        'Jesus a caminho do Calvário',                          'DoreArrivalatCalvary.jpg', '34%'),
  crucifixion:            DORE('crucifixion',            'A Crucificação no Gólgota',                            'Crucifixion-dore.jpg', '30%'),
  burial_nicodemus:       DORE('burial_nicodemus',       'A descida da cruz e o sepultamento',                   'DoreTheDeadchrist.jpg', '34%'),
  resurrection_tomb:      DORE('resurrection_tomb',      'O anjo junto ao túmulo vazio (Ressurreição)',          'The Bible panorama (1891) — The Resurrection', '34%'),
  mary_magdalene:         DORE('mary_magdalene',         'Maria Madalena após a Páscoa',                         'DoréMaryMagdaleneRepentant.jpg', '34%'),
  disciples_emmaus:       DORE('disciples_emmaus',       'Jesus e os discípulos a caminho de Emaús',             'The Bible panorama (1891) — Road to Emmaus', '34%'),
  ascension:              DORE('ascension',              'A Ascensão no Monte das Oliveiras',                    'Gusta Dore - The Ascension.jpg', '28%'),
  pentecost_spirit:       DORE('pentecost_spirit',       'Pentecostes: a descida do Espírito Santo',             'The Bible panorama (1891) — Pentecost', '34%'),
  early_church_jerusalem: DORE('early_church_jerusalem', 'A igreja primitiva reunida em Jerusalém',              'DoreDeathofAnanias.jpg', '32%'),
  stephen_martyrdom:     DORE('stephen_martyrdom',     'O martírio de Estêvão em Jerusalém',                   'The Death of Stephen by Gustave Doré.jpg', '32%'),
  paul_conversion:       DORE('paul_conversion',       'Conversão de Saulo na estrada de Damasco',             'Doré Bible panorama — Conversion of Paul', '40%'),
  peter_cornelius:       DORE('peter_cornelius',       'Pedro na casa de Cornélio em Cesareia',                'StPeterattheHouseofCornelius.jpg', '30%'),
  peter_prison_escape:   DORE('peter_prison_escape',   'O anjo liberta Pedro da prisão',                       "Peter'sEscapefromPrison.jpg", '34%'),
  paul_preaching:        DORE('paul_preaching',        'Paulo prega nas cidades do Mediterrâneo',              'DoreStPaulPreachingtotheThessalonians.jpg', '34%'),
  paul_arrest_jerusalem: DORE('paul_arrest_jerusalem', 'Paulo discursa à multidão após ser preso',             'Paul Addresses the Crowd After His Arrest by Gustave Doré.jpg', '32%'),
  paul_shipwreck:        DORE('paul_shipwreck',        'Naufrágio de Paulo junto à ilha de Malta',             'The Bible panorama (1891) — Shipwreck at Melita', '38%'),
  paul_in_prison:        DORE('paul_in_prison',        'Paulo escreve cartas da prisão em Roma',               'St Paul in prison.jpg', '34%'),
  patmos_vision:         DORE('patmos_vision',         'João exilado na Ilha de Patmos',                       'St.JohnatPatmosDore.jpg', '26%'),
  noah_deluge:           DORE('noah_deluge',           'O Dilúvio nos dias de Noé',                            'Gustave Doré - The Holy Bible - Plate I, The Deluge.jpg', '42%'),
  jacob_esau:            DORE('jacob_esau',            'O reencontro e reconciliação de Jacó e Esaú',          'The Bible panorama (1891) — Meeting of Jacob and Esau', '34%'),
  moses_rock_horeb:      DORE('moses_rock_horeb',      'Moisés fere a rocha em Horebe',                        'Dore Moses Striking the Rock in Horeb (93215417).jpg', '36%'),
  samson_death:          DORE('samson_death',          'A queda do templo de Dagom em Gaza',                   '064.The Death of Samson.jpg', '34%'),
  samuel_saul:           DORE('samuel_saul',           'Samuel unge e abençoa o rei Saul',                     'The Bible panorama (1891) — Samuel Blessing Saul', '30%'),
  david_jonathan:        DORE('david_jonathan',        'Aliança de amizade entre Davi e Jônatas',              '073A.David and Jonathan.jpg', '34%'),
  elijah_angel:          DORE('elijah_angel',          'Elias fortalecido pelo anjo rumo ao Horebe',           '091.Elijah Is Nourished by an Angel.jpg', '32%'),
  esther_haman:          DORE('esther_haman',          'Ester denuncia Hamã diante do rei Assuero',            '117.Esther Accuses Haman.jpg', '32%'),
  peter_john_gate:       DORE('peter_john_gate',       'Pedro e João curam o coxo na Porta Formosa',           'The Bible panorama (1891) — Peter and John at the Beautiful Gate', '32%'),
  paul_ephesus:          DORE('paul_ephesus',          'Ministério de Paulo em Éfeso',                         'The Bible panorama (1891) — St. Paul at Ephesus', '34%'),
  new_jerusalem:         DORE('new_jerusalem',         'A visão da Nova Jerusalém',                            'Dore nwe jeruzalem grt.jpg', '36%'),

  // ==================== FASE 1 — ZERAR VAZIOS (34 pranchas em Domínio Público) ====================
  elisha_naaman:          PLATE('elisha_naaman',          'Eliseu e a cura do general Naamã',                     { artist: 'Rijksmuseum (gravura clássica)', year: 1700, collection: 'Rijksmuseum', sourceTitle: 'Genezing van Naäman, RP-P-1898-A-19980.jpg', focalY: '34%' }),
  prophet_amos:           PLATE('prophet_amos',           'O profeta Amós',                                       { artist: 'Cornelis Galle I / Stradanus', year: 1613, collection: 'Icones Prophetarum Veteris Testamenti', sourceTitle: 'Amos, RP-P-1963-216.jpg', focalY: '26%' }),
  prophet_hosea:          PLATE('prophet_hosea',          'O profeta Oséias',                                     { artist: 'Cornelis Galle I / Stradanus', year: 1613, collection: 'Icones Prophetarum Veteris Testamenti', sourceTitle: 'Hosea, RP-P-1963-214.jpg', focalY: '26%' }),
  prophet_habakkuk:       PLATE('prophet_habakkuk',       'O profeta Habacuque',                                  { artist: 'Francesco Rosselli (atrib.)', year: 1485, collection: 'Metropolitan Museum of Art', sourceTitle: 'The Prophet Habakkuk, MET DP835428.jpg', focalY: '26%' }),
  prophet_joel:           PLATE('prophet_joel',           'O profeta Joel',                                       { artist: 'Giorgio Ghisi (após Michelangelo)', year: 1550, collection: 'Metropolitan Museum of Art', sourceTitle: 'The Prophet Joel, MET DP821553.jpg', focalY: '26%' }),
  prophet_malachi:        PLATE('prophet_malachi',        'O profeta Malaquias',                                  { artist: 'Cornelis Galle I / Stradanus', year: 1613, collection: 'Icones Prophetarum Veteris Testamenti', sourceTitle: 'Maleachi, RP-P-1963-225.jpg', focalY: '26%' }),
  zacharias_angel:        PLATE('zacharias_angel',        'O anjo Gabriel anuncia a Zacarias',                    { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 161.png', focalY: '30%' }),
  alexandria_view:        PLATE('alexandria_view',        'Vista histórica de Alexandria',                        { artist: 'David Roberts', year: 1846, collection: 'Egypt & Nubia', sourceTitle: 'Alexandria - David Roberts, LCCN2002718706.jpg', focalY: '48%' }),
  lydia_philippi:         PLATE('lydia_philippi',         'Margens do rio em Filipos (conversão de Lídia)',       { artist: 'Arquivo histórico (Domínio Público)', year: 1930, collection: 'Domínio Público', sourceTitle: 'Philippi - Site of baptism of Lydia 1.jpg', focalY: '45%' }),
  antioch_syria:          PLATE('antioch_syria',          'Muralhas históricas de Antioquia da Síria',            { artist: 'W. H. Bartlett / John Carne', year: 1836, collection: 'Syria, the Holy Land, Asia Minor', sourceTitle: 'Part of the Walls of Antioch, over a Ravine - Carne John - 1836.jpg', focalY: '42%' }),
  cyprus_paphos:          PLATE('cyprus_paphos',          'Paulo diante de Sérgio Paulo em Pafos (Chipre)',       { artist: 'Clément-Pierre Marillier', year: 1795, collection: 'Bowyer Bible', sourceTitle: 'Elymas is struck blind Acts 13 11 Marillier.jpg', focalY: '34%' }),
  tarsus_cilicia:         PLATE('tarsus_cilicia',         'Vista histórica de Tarso da Cilícia',                  { artist: 'W. H. Bartlett / John Carne', year: 1836, collection: 'Syria, the Holy Land, Asia Minor', sourceTitle: 'Tarsus - Carne John - 1836.jpg', focalY: '45%' }),
  church_smyrna:          PLATE('church_smyrna',          'Esmirna vista do porto (Ásia Menor)',                 { artist: 'Thomas Allom / Robert Walsh', year: 1836, collection: 'Seven Churches of Asia Minor', sourceTitle: 'Smyrna, from the harbour - Walsh & Allom - 1836.jpg', focalY: '45%' }),
  church_pergamon:        PLATE('church_pergamon',        'A Acrópole de Pérgamo (Ásia Menor)',                   { artist: 'Thomas Allom / Robert Walsh', year: 1836, collection: 'Seven Churches of Asia Minor', sourceTitle: 'The Acropolis of Pergamus - Walsh & Allom - 1836.jpg', focalY: '42%' }),
  church_thyatira:        PLATE('church_thyatira',        'Vista de Tiatira (Ásia Menor)',                        { artist: 'Thomas Allom / Robert Walsh', year: 1836, collection: 'Seven Churches of Asia Minor', sourceTitle: 'The City of Thyatira Asia Minor - Walsh & Allom - 1836.jpg', focalY: '45%' }),
  church_sardis:          PLATE('church_sardis',          'Ruínas de Sardes (Ásia Menor)',                        { artist: 'Thomas Allom / Robert Walsh', year: 1836, collection: 'Seven Churches of Asia Minor', sourceTitle: 'Sardis - Walsh & Allom - 1836.jpg', focalY: '45%' }),
  church_philadelphia:    PLATE('church_philadelphia',    'Vista de Filadélfia (Ásia Menor)',                     { artist: 'Thomas Allom / Robert Walsh', year: 1836, collection: 'Seven Churches of Asia Minor', sourceTitle: 'Philadelphia - Walsh & Allom - 1836.jpg', focalY: '45%' }),
  church_laodicea:        PLATE('church_laodicea',        'Ruínas de Laodiceia (Ásia Menor)',                     { artist: 'Thomas Allom / Robert Walsh', year: 1836, collection: 'Seven Churches of Asia Minor', sourceTitle: 'The Ruins of Laodicea Asia Minor - Walsh & Allom - 1836.jpg', focalY: '45%' }),
  burning_bush:           PLATE('burning_bush',           'Moisés diante da Sarça Ardente no Horebe',             { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 047.png', focalY: '30%' }),
  moses_nebo:             PLATE('moses_nebo',             'Moisés contempla a Terra Prometida no Monte Nebo',    { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 064.png', focalY: '32%' }),
  david_jerusalem:        PLATE('david_jerusalem',        'O rei Davi em Jerusalém (Sião)',                       { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 134.png', focalY: '28%' }),
  ark_jerusalem:          PLATE('ark_jerusalem',          'Davi conduz a Arca da Aliança a Jerusalém',            { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 100.png', focalY: '34%' }),
  isaac_rebekah_marriage: PLATE('isaac_rebekah_marriage', 'Encontro e casamento de Isaque e Rebeca',              { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 030.png', focalY: '32%' }),
  philip_eunuch:          PLATE('philip_eunuch',          'Filipe evangeliza e batiza o eunuco etíope',           { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 229.png', focalY: '32%' }),
  world_pyramids:         PLATE('world_pyramids',         'As Grandes Pirâmides de Gizé',                         { artist: 'David Roberts', year: 1846, collection: 'Egypt & Nubia', sourceTitle: 'Pyramids of Geezeh - David Roberts, LCCN2002718684.jpg', focalY: '48%' }),
  world_hammurabi:        PLATE('world_hammurabi',        'Estela do Código de Hamurabi (relevo superior)',       { artist: 'Museu do Louvre (Domínio Público)', year: -1750, collection: 'Arte Mesopotâmica', sourceTitle: 'Code of Hammurabi relief', focalY: '28%' }),
  world_kadesh:           PLATE('world_kadesh',           'Relevo histórico da Batalha de Cades',                 { artist: 'James Henry Breasted (registro histórico)', year: 1903, collection: 'Domínio Público', sourceTitle: 'Relief Kadesh Breasted.jpg', focalY: '40%' }),
  world_olympia:          PLATE('world_olympia',          'Paisagem histórica de Olímpia (Grécia)',               { artist: 'Carl Rottmann', year: 1835, collection: 'Österreichische Galerie Belvedere', sourceTitle: 'Carl Rottmann - Olympia.jpg', focalY: '45%' }),
  world_rome_forum:       PLATE('world_rome_forum',       'O Fórum Romano (Campo Vaccino)',                       { artist: 'Giovanni Battista Piranesi', year: 1775, collection: 'Vedute di Roma', sourceTitle: 'Piranesi Campo Vaccino.jpg', focalY: '45%' }),
  world_nineveh:          PLATE('world_nineveh',          'Palácio e relevos de Nínive (Assíria)',                { artist: 'Austen Henry Layard', year: 1849, collection: 'Monuments of Nineveh', sourceTitle: 'Layard Nineveh.jpg', focalY: '40%' }),
  world_cyrus:            PLATE('world_cyrus',            'O Cilindro de Ciro (Pérsia)',                          { artist: 'Museu Britânico (Domínio Público)', year: -539, collection: 'Domínio Público', sourceTitle: 'Cyrus Cylinder.jpg', focalY: '50%' }),
  world_alexander:        PLATE('world_alexander',        'Alexandre, o Grande',                                  { artist: 'Benoît Audran (após Le Sueur)', year: 1700, collection: 'Wellcome Collection', sourceTitle: 'Alexander the Great Wellcome L0005411.jpg', focalY: '26%' }),
  world_caesar:           PLATE('world_caesar',           'Busto histórico de Júlio César (Túsculo)',             { artist: 'Escultura Romana (Domínio Público)', year: -44, collection: 'Museu de Antiguidades de Turim', sourceTitle: 'Head of Julius Caesar from Tusculum.jpg', focalY: '26%' }),
  world_temple_70:        PLATE('world_temple_70',        'Arco de Tito (memorial da queda de Jerusalém, 70 d.C.)', { artist: 'Giovanni Battista Piranesi', year: 1748, collection: 'National Gallery of Art', sourceTitle: 'Piranesi, Arco di Tito, 1748, NGA 125664.jpg', focalY: '42%' }),

  // ==================== FASE 2 — 28 CAPAS EXCLUSIVAS (85/85 PERSONAGENS) ====================
  apostle_philip:         PLATE('apostle_philip',         'Filipe e a multiplicação dos pães',                    { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 193.png', focalY: '30%' }),
  apostle_bartholomew:    PLATE('apostle_bartholomew',    'Bartolomeu (Natanael) e o sinal em Caná',              { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 179.png', focalY: '30%' }),
  calling_matthew:        PLATE('calling_matthew',        'O chamado de Mateus na coletoria',                     { artist: 'Rijksmuseum (gravura clássica)', year: 1700, collection: 'Rijksmuseum', sourceTitle: 'Roeping van Matteüs, RP-P-1890-A-15962.jpg', focalY: '32%' }),
  doubting_thomas:        PLATE('doubting_thomas',        'Tomé diante de Cristo Ressurreto',                     { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 223.png', focalY: '30%' }),
  apostle_james_less:     PLATE('apostle_james_less',     'Envio dos Doze Apóstolos em missão',                   { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 192.png', focalY: '30%' }),
  apostle_thaddaeus:      PLATE('apostle_thaddaeus',      'Jesus lava os pés dos discípulos',                     { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 206.png', focalY: '32%' }),
  apostle_simon_zealot:   PLATE('apostle_simon_zealot',   'Jesus ensina os discípulos sobre o Reino',             { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 203.png', focalY: '30%' }),
  judas_silver:           PLATE('judas_silver',           'Judas Iscariotes recebe as trinta moedas de prata',    { artist: 'Rijksmuseum (gravura clássica)', year: 1600, collection: 'Rijksmuseum', sourceTitle: 'Judas ontvangt zilverstukken, RP-P-OB-51.810.jpg', focalY: '32%' }),
  titus_crete:            PLATE('titus_crete',            'Paisagem histórica da Ilha de Creta',                  { artist: 'Arquivo histórico (Domínio Público)', year: 1890, collection: 'Domínio Público', sourceTitle: 'Crete - Sfakia.jpg', focalY: '45%' }),
  timothy_scriptures:     PLATE('timothy_scriptures',     'Timóteo instruído nas Sagradas Escrituras',            { artist: 'Henry Le Jeune', year: 1860, collection: 'Domínio Público', sourceTitle: 'The Early Days of Timothy.JPG', focalY: '28%' }),
  paul_silas_prison:      PLATE('paul_silas_prison',      'Paulo e Silas na prisão em Filipos',                   { artist: 'British Museum (gravura clássica)', year: 1600, collection: 'Acta Apostolorum', sourceTitle: 'Acta Apostolorum BM 1859,0514.265.jpg', focalY: '32%' }),
  aquila_priscilla:       PLATE('aquila_priscilla',       'Golfo de Corinto (oficina de tendas com Paulo)',       { artist: 'Otto Magnus von Stackelberg', year: 1834, collection: 'Domínio Público', sourceTitle: 'Entrée du golfe de Corinthe - 1834.jpg', focalY: '45%' }),
  colossae_philemon:      PLATE('colossae_philemon',      'Vale do Lico (região de Colossos)',                    { artist: 'Thomas Allom / Robert Walsh', year: 1836, collection: 'Seven Churches of Asia Minor', sourceTitle: 'The Ruins of Hierapolis - Walsh & Allom - 1836.jpg', focalY: '45%' }),
  evangelist_luke:        PLATE('evangelist_luke',        'O relato de Lucas: o caminho de Emaús',                { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 222.png', focalY: '30%' }),
  phoebe_cenchreae:       PLATE('phoebe_cenchreae',       'Corinto e o porto de Cencreia',                        { artist: 'Christopher Wordsworth', year: 1882, collection: 'Greece: Pictorial, Descriptive and Historical', sourceTitle: 'The City of Corinth - Wordsworth - 1882.jpg', focalY: '45%' }),
  miriam_timbrel:         PLATE('miriam_timbrel',         'Cântico de vitória de Miriã após o Mar Vermelho',      { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 051.png', focalY: '32%' }),
  caleb_spies:            PLATE('caleb_spies',            'Calebe e os espias trazem os frutos de Canaã',         { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 058.png', focalY: '32%' }),
  calling_samuel:         PLATE('calling_samuel',         'O chamado do menino Samuel em Siló',                   { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 087.png', focalY: '32%' }),
  hannah_samuel:          PLATE('hannah_samuel',          'A oração de Ana',                                      { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 086.png', focalY: '30%' }),
  elisha_shunammite:      PLATE('elisha_shunammite',      'Eliseu e a família da sunamita',                       { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 120.png', focalY: '30%' }),
  prophet_nahum:          PLATE('prophet_nahum',          'O profeta Naum',                                       { artist: 'Cornelis Galle I / Stradanus', year: 1613, collection: 'Icones Prophetarum Veteris Testamenti', sourceTitle: 'Nahum, RP-P-1963-220.jpg', focalY: '26%' }),
  king_josiah_law:        PLATE('king_josiah_law',        'O rei Josias ouve o Livro da Lei',                     { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 123.png', focalY: '30%' }),
  apostle_andrew:         PLATE('apostle_andrew',         'André e os primeiros discípulos seguem Jesus',         { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 178.png', focalY: '30%' }),
  apostle_james_great:    PLATE('apostle_james_great',    'Tiago e os discípulos na pesca junto a Jesus',         { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 224.png', focalY: '30%' }),
  paul_barnabe_lystra:    PLATE('paul_barnabe_lystra',    'Paulo e Barnabé pregam em Listra',                     { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 232.png', focalY: '32%' }),
  james_jerusalem:        PLATE('james_jerusalem',        'Jerusalém (sede da igreja primitiva e do Concílio)',   { artist: 'David Roberts', year: 1841, collection: 'The Holy Land', sourceTitle: 'Citadel of Jerusalem April 19 1841 LCCN2002717472.jpg', focalY: '45%' }),
  zacchaeus_sycamore:     PLATE('zacchaeus_sycamore',     'Zaqueu no sicômoro em Jericó',                         { artist: 'Metropolitan Museum of Art (gravura)', year: 1735, collection: 'Metropolitan Museum of Art', sourceTitle: 'Conversion of Zacchaeus, MET DP883323.jpg', focalY: '30%' }),
  evangelist_mark:        PLATE('evangelist_mark',        'O relato de Marcos: a cura do paralítico',             { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 183.png', focalY: '30%' }),

  // ==================== FASE 3 — SUBLOCAIS REMANESCENTES (9 pranchas) ====================
  moab_ruth:              PLATE('moab_ruth',              'Rute e Noemi nas planícies de Moabe',                  { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 084.png', focalY: '32%' }),
  tahpanhes_egypt:        PLATE('tahpanhes_egypt',        'Ruínas do Delta oriental (região de Tafnes, Egito)',   { artist: 'Matson Photo Collection', year: 1930, collection: 'Library of Congress (DP)', sourceTitle: 'Tanis, obelisk LOC matpc.07401.jpg', focalY: '48%' }),
  ziklag_philistia:       PLATE('ziklag_philistia',       'Paisagem histórica da Filístia',                       { artist: 'David Roberts', year: 1846, collection: 'The Holy Land', sourceTitle: 'Gaza (1842-1849).jpg', focalY: '45%' }),
  gath_hepher_galilee:    PLATE('gath_hepher_galilee',    'Colinas da Galileia (região de Gate-Héfer)',           { artist: 'Matson Photo Collection', year: 1930, collection: 'Library of Congress (DP)', sourceTitle: 'Galilee & Hermon LOC matpc.12545.jpg', focalY: '45%' }),
  magdala_galilee:        PLATE('magdala_galilee',        'Margem ocidental da Galileia (região de Magdala)',     { artist: 'David Roberts', year: 1855, collection: 'The Holy Land', sourceTitle: 'The lake of Tiberias. David Roberts. 1855.jpg', focalY: '45%' }),
  troas_vision:           PLATE('troas_vision',           'Ruínas antigas de Alexandria-Trôade',                  { artist: 'Choiseul-Gouffier', year: 1822, collection: 'Voyage pittoresque de la Grèce', sourceTitle: 'Vue du Grand Monument d Alexandria-Troas - 1822.jpg', focalY: '45%' }),
  samson_delilah:         PLATE('samson_delilah',         'Sansão e Dalila na região de Zorá',                    { artist: 'Julius Schnorr von Carolsfeld', year: 1860, collection: 'Die Bibel in Bildern', sourceTitle: 'Bibel in Bildern 1860 081.png', focalY: '32%' }),
  edessa_mesopotamia:     PLATE('edessa_mesopotamia',     'Vista histórica de Edessa (Alta Mesopotâmia)',         { artist: 'Arquivo histórico (Domínio Público)', year: 1908, collection: 'Domínio Público', sourceTitle: 'Edessa, 1908.jpg', focalY: '45%' }),
  macedonia_thessalonica: PLATE('macedonia_thessalonica', 'Arco histórico na Macedônia (Tessalônica)',            { artist: 'Gravura clássica séc. XIX', year: 1860, collection: 'Domínio Público', sourceTitle: 'Thessaloniki Galerius arch Serrieu.jpg', focalY: '45%' })
};

// Capa de gravura para cada um dos 20 Roteiros Guiados
export const TOUR_ILLUSTRATIONS = {
  tour_seven_churches:     'patmos_vision',
  tour_passion_week:       'last_supper',
  tour_via_sacra:          'via_sacra_cross',
  tour_christmas:          'annunciation',
  tour_women:              'ruth_boaz',
  tour_galilee_miracles:   'jesus_walking_sea',
  tour_jesus_teachings:    'sermon_mount',
  tour_resurrection_40days:'resurrection_tomb',
  tour_jesus_encounters:   'samaritan_woman',
  tour_ark:                'ark_covenant',
  tour_exodus:             'exodus_red_sea',
  tour_david:              'david_goliath',
  tour_paul:               'paul_conversion',
  tour_ot_miracles:        'fiery_furnace',
  tour_acts_church:        'pentecost_spirit',
  tour_covenant_thread:    'abraham_canaan',
  tour_nt_epistles:        'paul_in_prison',
  tour_messianic_prophecies: 'nativity_bethlehem',
  tour_patriarchs:         'abraham_canaan',
  tour_prophets:           'elijah_carmel'
};

// Gravuras para todos os 12 marcos do Contexto Histórico Mundial
export const WORLD_ILLUSTRATIONS = {
  we_pyramids:     'world_pyramids',
  we_babel:        'tower_babel',
  we_hammurabi:    'world_hammurabi',
  we_kadesh:       'world_kadesh',
  we_olympics:     'world_olympia',
  we_rome_founded: 'world_rome_forum',
  we_nineveh_fall: 'world_nineveh',
  we_cyrus_edict:  'world_cyrus',
  we_alexander:    'world_alexander',
  we_maccabees:    'maccabean_revolt',
  we_julius_caesar:'world_caesar',
  we_temple_70:    'world_temple_70'
};

// Associação por (charId + trecho do título) para manter resiliência mesmo se eventos mudarem de ordem
export const EVENT_ILLUSTRATIONS = [
  { charId: 'isaque', match: 'Casamento com Rebeca', id: 'isaac_rebekah_marriage' },
  { charId: 'rebeca', match: 'Casamento com Isaque', id: 'isaac_rebekah_marriage' },
  { charId: 'moises', match: 'Sarça Ardente', id: 'burning_bush' },
  { charId: 'moises', match: 'Monte Nebo', id: 'moses_nebo' },
  { charId: 'moises', match: 'planícies de Moabe', id: 'moab_ruth' },
  { charId: 'josue', match: 'Comissionado por Moisés', id: 'moab_ruth' },
  { charId: 'calebe', match: 'Relatório fiel em Cades', id: 'caleb_spies' },
  { charId: 'miria', match: 'Mar Vermelho', id: 'miriam_timbrel' },
  { charId: 'sansao', match: 'Dalila', id: 'samson_delilah' },
  { charId: 'sansao', match: 'Zorá', id: 'samson_delilah' },
  { charId: 'rute', match: 'Moabe', id: 'moab_ruth' },
  { charId: 'samuel', match: 'Chamado infantil em Siló', id: 'calling_samuel' },
  { charId: 'ana', match: 'Oração e voto', id: 'hannah_samuel' },
  { charId: 'ana', match: 'Siló', id: 'hannah_samuel' },
  { charId: 'davi', match: 'Ziclague', id: 'ziklag_philistia' },
  { charId: 'davi', match: 'Conquista de Jerusalém', id: 'david_jerusalem' },
  { charId: 'davi', match: 'Chegada da Arca', id: 'ark_jerusalem' },
  { charId: 'eliseu', match: 'sunamita', id: 'elisha_shunammite' },
  { charId: 'eliseu', match: 'Naamã', id: 'elisha_naaman' },
  { charId: 'naama', match: 'Eliseu', id: 'elisha_naaman' },
  { charId: 'naama', match: 'Cura nas águas', id: 'elisha_naaman' },
  { charId: 'jonas', match: 'Gate-Héfer', id: 'gath_hepher_galilee' },
  { charId: 'amos', match: 'Tecoa', id: 'prophet_amos' },
  { charId: 'amos', match: 'Betel', id: 'prophet_amos' },
  { charId: 'oseias', match: 'Jezreel', id: 'prophet_hosea' },
  { charId: 'oseias', match: 'queda', id: 'prophet_hosea' },
  { charId: 'naum_sofonias', match: 'Naum', id: 'prophet_nahum' },
  { charId: 'josias', match: 'Livro da Lei', id: 'king_josiah_law' },
  { charId: 'jeremias', match: 'Tafnes', id: 'tahpanhes_egypt' },
  { charId: 'habacuque', match: 'caldeus', id: 'prophet_habakkuk' },
  { charId: 'habacuque', match: 'confiança', id: 'prophet_habakkuk' },
  { charId: 'joel_obadias', match: 'Joel', id: 'prophet_joel' },
  { charId: 'malaquias', match: 'Segundo Templo', id: 'prophet_malachi' },
  { charId: 'malaquias', match: 'Mensageiro', id: 'prophet_malachi' },
  { charId: 'zacarias_isabel', match: 'Gabriel', id: 'zacharias_angel' },
  { charId: 'maria_madalena', match: 'discípula na Galileia', id: 'magdala_galilee' },
  { charId: 'zaqueu', match: 'sicômoro', id: 'zacchaeus_sycamore' },
  { charId: 'mateus', match: 'coletoria', id: 'calling_matthew' },
  { charId: 'tome', match: 'Senhor meu', id: 'doubting_thomas' },
  { charId: 'tome', match: 'Oriente', id: 'edessa_mesopotamia' },
  { charId: 'bartolomeu', match: 'oriental', id: 'edessa_mesopotamia' },
  { charId: 'tadeu', match: 'Edessa', id: 'edessa_mesopotamia' },
  { charId: 'filipe_apostolo', match: 'Hierápolis', id: 'church_laodicea' },
  { charId: 'judas_iscariotes', match: 'unção em Betânia', id: 'judas_silver' },
  { charId: 'filipe', match: 'eunuco', id: 'philip_eunuch' },
  { charId: 'pedro', match: 'Antioquia', id: 'antioch_syria' },
  { charId: 'barnabe', match: 'Antioquia', id: 'antioch_syria' },
  { charId: 'barnabe', match: 'Chipre', id: 'cyprus_paphos' },
  { charId: 'barnabe', match: 'Galácia', id: 'paul_barnabe_lystra' },
  { charId: 'joao_marcos', match: 'Antioquia', id: 'antioch_syria' },
  { charId: 'joao_marcos', match: 'Chipre', id: 'cyprus_paphos' },
  { charId: 'paulo', match: 'Tarso', id: 'tarsus_cilicia' },
  { charId: 'paulo', match: 'Antioquia', id: 'antioch_syria' },
  { charId: 'paulo', match: 'Chipre', id: 'cyprus_paphos' },
  { charId: 'paulo', match: 'Listra', id: 'paul_barnabe_lystra' },
  { charId: 'paulo', match: 'Trôade', id: 'troas_vision' },
  { charId: 'paulo', match: 'Filipos', id: 'paul_silas_prison' },
  { charId: 'paulo', match: 'naufrágios anteriores', id: 'macedonia_thessalonica' },
  { charId: 'silas', match: 'Antioquia', id: 'antioch_syria' },
  { charId: 'silas', match: 'Trôade', id: 'troas_vision' },
  { charId: 'silas', match: 'Filipos', id: 'paul_silas_prison' },
  { charId: 'lucas', match: 'Trôade', id: 'troas_vision' },
  { charId: 'timoteo', match: 'Listra', id: 'timothy_scriptures' },
  { charId: 'timoteo', match: 'Trôade', id: 'troas_vision' },
  { charId: 'lidia', match: 'Tiatira', id: 'church_thyatira' },
  { charId: 'lidia', match: 'Primeira convertida', id: 'lydia_philippi' },
  { charId: 'apolo', match: 'Alexandria', id: 'alexandria_view' },
  { charId: 'priscila_aquila', match: 'Oficina de tendas', id: 'aquila_priscilla' },
  { charId: 'febe', match: 'Cencreia', id: 'phoebe_cenchreae' },
  { charId: 'onesimo_filemom', match: 'Colossos', id: 'colossae_philemon' },
  { charId: 'tito', match: 'Creta', id: 'titus_crete' },
  { charId: 'tiago', match: 'Concílio', id: 'james_jerusalem' },
  { charId: 'noe', match: 'Construção da Arca', id: 'noah_deluge' },
  { charId: 'noe', match: 'Ararate', id: 'noah_ark' },
  { charId: 'jo', match: 'Uz', id: 'job_friends' },
  { charId: 'abraao', match: 'Ur dos Caldeus', id: 'abraham_canaan' },
  { charId: 'abraao', match: 'Harã', id: 'abraham_canaan' },
  { charId: 'abraao', match: 'Manre', id: 'abraham_angels' },
  { charId: 'abraao', match: 'Melquisedeque', id: 'abraham_angels' },
  { charId: 'sara', match: 'Manre', id: 'abraham_angels' },
  { charId: 'hagar_ismael', match: 'Berseba', id: 'hagar_ishmael' },
  { charId: 'lo', match: 'Sodoma', id: 'lot_sodom' },
  { charId: 'abraao', match: 'Moriá', id: 'isaac_moriah' },
  { charId: 'isaque', match: 'Moriá', id: 'isaac_moriah' },
  { charId: 'rebeca', match: 'poço', id: 'rebekah_eliezer' },
  { charId: 'jaco', match: 'Escada de Jacó', id: 'jacob_ladder' },
  { charId: 'jaco', match: 'Jaboque', id: 'jacob_wrestling' },
  { charId: 'jaco', match: 'Esaú', id: 'jacob_esau' },
  { charId: 'jaco', match: 'Reencontro com José', id: 'joseph_egypt' },
  { charId: 'jose', match: 'Dotã', id: 'joseph_sold' },
  { charId: 'jose', match: 'Governador', id: 'joseph_pharaoh' },
  { charId: 'jose', match: 'irmãos', id: 'joseph_egypt' },
  { charId: 'jose', match: 'Reencontro', id: 'joseph_egypt' },
  { charId: 'moises', match: 'Nilo', id: 'moses_nile' },
  { charId: 'miria', match: 'Nilo', id: 'moses_nile' },
  { charId: 'miria', match: 'Páscoa', id: 'moses_pharaoh' },
  { charId: 'moises', match: 'Dez Pragas', id: 'moses_pharaoh' },
  { charId: 'arao', match: 'Faraó', id: 'moses_pharaoh' },
  { charId: 'moises', match: 'Mar Vermelho', id: 'exodus_red_sea' },
  { charId: 'arao', match: 'Mar Vermelho', id: 'exodus_red_sea' },
  { charId: 'josue', match: 'Saída do Egito', id: 'moses_pharaoh' },
  { charId: 'josue', match: 'Mar Vermelho', id: 'exodus_red_sea' },
  { charId: 'josue', match: 'Sinai', id: 'moses_sinai' },
  { charId: 'josue', match: 'Cades', id: 'moses_rock_horeb' },
  { charId: 'calebe', match: 'Saída do Egito', id: 'moses_pharaoh' },
  { charId: 'calebe', match: 'Mar Vermelho', id: 'exodus_red_sea' },
  { charId: 'calebe', match: 'Sinai', id: 'moses_sinai' },
  { charId: 'calebe', match: 'Cades', id: 'moses_rock_horeb' },
  { charId: 'moises', match: 'Sinai', id: 'moses_sinai' },
  { charId: 'moises', match: 'Cades', id: 'moses_rock_horeb' },
  { charId: 'arao', match: 'Horebe', id: 'moses_sinai' },
  { charId: 'arao', match: 'Sumo Sacerdote', id: 'moses_sinai' },
  { charId: 'miria', match: 'Monte Sinai', id: 'moses_sinai' },
  { charId: 'josue', match: 'Jericó', id: 'joshua_jericho' },
  { charId: 'raabe', match: 'espias', id: 'rahab_jericho' },
  { charId: 'raabe', match: 'Jericó', id: 'rahab_jericho' },
  { charId: 'debora', match: 'Tabor', id: 'deborah_jael' },
  { charId: 'debora', match: 'Palmeira', id: 'deborah_jael' },
  { charId: 'gideao', match: '300', id: 'gideon_300' },
  { charId: 'gideao', match: 'Ofra', id: 'gideon_300' },
  { charId: 'sansao', match: 'Dagom', id: 'samson_death' },
  { charId: 'samuel', match: 'Arca', id: 'ark_covenant' },
  { charId: 'samuel', match: 'unção de Saul', id: 'samuel_saul' },
  { charId: 'rute', match: 'Belém', id: 'ruth_boaz' },
  { charId: 'davi', match: 'Elá', id: 'david_goliath' },
  { charId: 'davi', match: 'corte de Saul', id: 'david_jonathan' },
  { charId: 'davi', match: 'Natã', id: 'david_spares_saul' },
  { charId: 'saul', match: 'Coroação', id: 'samuel_saul' },
  { charId: 'saul', match: 'Elá', id: 'david_goliath' },
  { charId: 'saul', match: 'Gilboa', id: 'death_of_saul' },
  { charId: 'jonatas', match: 'Aliança', id: 'david_jonathan' },
  { charId: 'jonatas', match: 'Hores', id: 'david_jonathan' },
  { charId: 'jonatas', match: 'Gilboa', id: 'death_of_saul' },
  { charId: 'davi', match: 'En-Gedi', id: 'david_spares_saul' },
  { charId: 'saul', match: 'En-Gedi', id: 'david_spares_saul' },
  { charId: 'salomao', match: 'Julgamento', id: 'judgment_solomon' },
  { charId: 'salomao', match: 'Templo', id: 'solomon_temple' },
  { charId: 'salomao', match: 'Rainha de Sabá', id: 'solomon_temple' },
  { charId: 'elias', match: 'Sarepta', id: 'elijah_widow' },
  { charId: 'elias', match: 'Carmelo', id: 'elijah_carmel' },
  { charId: 'elias', match: 'Horebe', id: 'elijah_angel' },
  { charId: 'elias', match: 'Arrebatamento', id: 'elijah_chariot' },
  { charId: 'elias', match: 'Chamado de Eliseu', id: 'elijah_chariot' },
  { charId: 'eliseu', match: 'Porção dobrada', id: 'elijah_chariot' },
  { charId: 'jonas', match: 'Jope', id: 'jonah_whale' },
  { charId: 'jonas', match: 'Nínive', id: 'jonah_nineveh' },
  { charId: 'miqueias', match: 'Moresete', id: 'prophets_repentance' },
  { charId: 'miqueias', match: 'Ezequias', id: 'prophets_repentance' },
  { charId: 'ageu_zacarias', match: 'Segundo Templo', id: 'zechariah_vision' },
  { charId: 'ageu_zacarias', match: 'Visões de Zacarias', id: 'zechariah_vision' },
  { charId: 'isaias', match: 'Visão', id: 'isaiah_vision' },
  { charId: 'isaias', match: 'Senaqueribe', id: 'sennacherib_destroyed' },
  { charId: 'ezequias', match: 'Senaqueribe', id: 'sennacherib_destroyed' },
  { charId: 'jeremias', match: 'Baruque', id: 'baruch_jeremiah' },
  { charId: 'ezequiel', match: 'Quebar', id: 'ezekiel_prophet' },
  { charId: 'ezequiel', match: 'ossos secos', id: 'ezekiel_dry_bones' },
  { charId: 'daniel', match: 'Fornalha', id: 'fiery_furnace' },
  { charId: 'sadraque_mesaque_abedenego', match: 'Fornalha', id: 'fiery_furnace' },
  { charId: 'daniel', match: 'Escrita na parede', id: 'daniel_writing_wall' },
  { charId: 'daniel', match: 'cova dos leões', id: 'daniel_lions' },
  { charId: 'daniel', match: 'Fidelidade no auge da Babilônia', id: 'daniel_lions' },
  { charId: 'ester', match: 'banquete', id: 'esther_haman' },
  { charId: 'ester', match: 'Purim', id: 'esther_king' },
  { charId: 'jesus', match: 'Siro-Fenícia', id: 'jesus_healing_sick' },
  { charId: 'jesus', match: 'Betesda', id: 'jesus_healing_sick' },
  { charId: 'maria_madalena', match: 'Aos pés da cruz', id: 'crucifixion' },
  { charId: 'esdras', match: 'Leitura pública', id: 'ezra_law' },
  { charId: 'neemias', match: 'Muros reconstruídos', id: 'nehemiah_walls' },
  { charId: 'maria', match: 'Anúncio do Anjo', id: 'annunciation' },
  { charId: 'maria', match: '12 anos no Templo', id: 'jesus_temple_12' },
  { charId: 'maria', match: 'Aos pés da cruz', id: 'crucifixion' },
  { charId: 'maria', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'maria', match: 'Nascimento de Jesus', id: 'nativity_bethlehem' },
  { charId: 'maria', match: 'Egito', id: 'flight_egypt' },
  { charId: 'jose_nazare', match: 'Belém', id: 'nativity_bethlehem' },
  { charId: 'jose_nazare', match: 'Egito', id: 'flight_egypt' },
  { charId: 'jose_nazare', match: 'Templo', id: 'jesus_temple_12' },
  { charId: 'jesus', match: 'Nascimento em Belém', id: 'nativity_bethlehem' },
  { charId: 'jesus', match: 'Magos', id: 'wise_men_star' },
  { charId: 'jesus', match: 'Egito', id: 'flight_egypt' },
  { charId: 'jesus', match: 'Infância em Nazaré', id: 'jesus_children' },
  { charId: 'jesus', match: 'Anos silenciosos', id: 'jesus_children' },
  { charId: 'jesus', match: '12 anos no Templo', id: 'jesus_temple_12' },
  { charId: 'joao_batista', match: 'deserto', id: 'john_baptist_wilderness' },
  { charId: 'jesus', match: 'Batismo', id: 'baptism_jordan' },
  { charId: 'jesus', match: 'Tentação', id: 'jesus_temptation' },
  { charId: 'joao_batista', match: 'Batismo', id: 'baptism_jordan' },
  { charId: 'pedro', match: 'Chamado', id: 'miraculous_catch' },
  { charId: 'pedro', match: 'Restauração', id: 'miraculous_catch' },
  { charId: 'pedro', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'pedro', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'pedro', match: 'Porta Formosa', id: 'peter_john_gate' },
  { charId: 'pedro', match: 'Transfiguração', id: 'transfiguration' },
  { charId: 'pedro', match: 'Getsêmani', id: 'gethsemane_kiss' },
  { charId: 'joao_apostolo', match: 'Chamado', id: 'miraculous_catch' },
  { charId: 'joao_apostolo', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'joao_apostolo', match: 'Transfiguração', id: 'transfiguration' },
  { charId: 'joao_apostolo', match: 'Getsêmani', id: 'gethsemane_kiss' },
  { charId: 'joao_apostolo', match: 'Aos pés da cruz', id: 'crucifixion' },
  { charId: 'joao_apostolo', match: 'Túmulo vazio', id: 'resurrection_tomb' },
  { charId: 'joao_apostolo', match: 'Porta Formosa', id: 'peter_john_gate' },
  { charId: 'tiago_zebedeu', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'tiago_zebedeu', match: 'Transfiguração', id: 'transfiguration' },
  { charId: 'tiago_zebedeu', match: 'Getsêmani', id: 'gethsemane_kiss' },
  { charId: 'tiago_zebedeu', match: 'Pesca no Mar da Galileia', id: 'miraculous_catch' },
  { charId: 'tiago_zebedeu', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'tome', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'tome', match: 'Pesca no Mar da Galileia', id: 'miraculous_catch' },
  { charId: 'tome', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'bartolomeu', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'bartolomeu', match: 'Pesca no Mar da Galileia', id: 'miraculous_catch' },
  { charId: 'bartolomeu', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'joao_apostolo', match: 'Reencontro com Jesus', id: 'miraculous_catch' },
  { charId: 'andre', match: 'Jordão', id: 'baptism_jordan' },
  { charId: 'andre', match: 'Chamado', id: 'miraculous_catch' },
  { charId: 'andre', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'andre', match: 'Grande Comissão', id: 'miraculous_catch' },
  { charId: 'andre', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'filipe_apostolo', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'filipe_apostolo', match: 'Grande Comissão', id: 'miraculous_catch' },
  { charId: 'filipe_apostolo', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'mateus', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'mateus', match: 'Grande Comissão', id: 'miraculous_catch' },
  { charId: 'mateus', match: 'Cenáculo e testemunho', id: 'pentecost_spirit' },
  { charId: 'tiago_alfeu', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'tiago_alfeu', match: 'Grande Comissão', id: 'miraculous_catch' },
  { charId: 'tiago_alfeu', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'tadeu', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'tadeu', match: 'Grande Comissão', id: 'miraculous_catch' },
  { charId: 'tadeu', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'simao_zelote', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'simao_zelote', match: 'Grande Comissão', id: 'miraculous_catch' },
  { charId: 'simao_zelote', match: 'Pentecostes', id: 'pentecost_spirit' },
  { charId: 'judas_iscariotes', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'judas_iscariotes', match: 'Getsêmani', id: 'gethsemane_kiss' },
  { charId: 'pedro', match: 'Jordão', id: 'baptism_jordan' },
  { charId: 'tiago_zebedeu', match: 'Chamado', id: 'miraculous_catch' },
  { charId: 'jesus', match: 'Nicodemos', id: 'jesus_pharisees' },
  { charId: 'nicodemos', match: 'Diálogo noturno', id: 'jesus_pharisees' },
  { charId: 'jesus', match: 'Sermão da Montanha', id: 'sermon_mount' },
  { charId: 'jesus', match: 'Bom Samaritano', id: 'good_samaritan' },
  { charId: 'jesus', match: 'Samaritana', id: 'samaritan_woman' },
  { charId: 'jesus', match: 'Caná', id: 'cana_galilee' },
  { charId: 'maria', match: 'Caná', id: 'cana_galilee' },
  { charId: 'jesus', match: 'anda sobre as águas', id: 'jesus_walking_sea' },
  { charId: 'jesus', match: 'Confissão de Pedro', id: 'jesus_pharisees' },
  { charId: 'jesus', match: 'Zaqueu', id: 'jesus_healing_sick' },
  { charId: 'jesus', match: 'Tempestade', id: 'calming_tempest' },
  { charId: 'jesus', match: 'Multiplicação', id: 'feeding_multitude' },
  { charId: 'jesus', match: 'Filha de Jairo', id: 'jairus_daughter' },
  { charId: 'jesus', match: 'Parábolas no Mar da Galileia', id: 'galilee_sea' },
  { charId: 'jesus', match: 'Filho Pródigo', id: 'prodigal_son' },
  { charId: 'jesus', match: 'Ministério na Galileia', id: 'jesus_healing_sick' },
  { charId: 'jesus', match: 'Galileia', id: 'galilee_sea' },
  { charId: 'jesus', match: 'Transfiguração', id: 'transfiguration' },
  { charId: 'jesus', match: 'Lázaro', id: 'raising_lazarus' },
  { charId: 'jesus', match: 'Betânia', id: 'mary_martha' },
  { charId: 'marta_maria_lazaro', match: 'Lázaro', id: 'raising_lazarus' },
  { charId: 'marta_maria_lazaro', match: 'Betânia', id: 'mary_martha' },
  { charId: 'zaqueu', match: 'casa', id: 'prodigal_son' },
  { charId: 'nicodemos', match: 'Sepultamento', id: 'burial_nicodemus' },
  { charId: 'jesus', match: 'Entrada Triunfal', id: 'entry_jerusalem' },
  { charId: 'jesus', match: 'Vendilhões', id: 'jesus_money_changers' },
  { charId: 'jesus', match: 'Santa Ceia', id: 'last_supper' },
  { charId: 'jesus', match: 'Getsêmani', id: 'gethsemane_kiss' },
  { charId: 'jesus', match: 'Pilatos', id: 'ecce_homo' },
  { charId: 'jesus', match: 'Carregando a Cruz', id: 'via_sacra_cross' },
  { charId: 'jesus', match: 'Crucificação', id: 'crucifixion' },
  { charId: 'jesus', match: 'Sepultamento', id: 'burial_nicodemus' },
  { charId: 'jesus', match: 'Ressurreição e Túmulo Vazio', id: 'resurrection_tomb' },
  { charId: 'jesus', match: 'Emaús', id: 'disciples_emmaus' },
  { charId: 'jesus', match: 'Tomé', id: 'resurrection_tomb' },
  { charId: 'jesus', match: 'Grande Comissão', id: 'miraculous_catch' },
  { charId: 'jesus', match: 'Ascensão', id: 'ascension' },
  { charId: 'barnabe', match: 'Generosidade', id: 'early_church_jerusalem' },
  { charId: 'maria_madalena', match: 'Ressurreição', id: 'resurrection_tomb' },
  { charId: 'estevao', match: 'martírio', id: 'stephen_martyrdom' },
  { charId: 'paulo', match: 'Estêvão', id: 'stephen_martyrdom' },
  { charId: 'paulo', match: 'Damasco', id: 'paul_conversion' },
  { charId: 'pedro', match: 'Cornélio', id: 'peter_cornelius' },
  { charId: 'cornelio', match: 'gentios', id: 'peter_cornelius' },
  { charId: 'pedro', match: 'prisão de Herodes', id: 'peter_prison_escape' },
  { charId: 'joao_marcos', match: 'Casa de oração', id: 'peter_prison_escape' },
  { charId: 'paulo', match: 'Tessalônica', id: 'paul_preaching' },
  { charId: 'paulo', match: 'Atenas', id: 'paul_preaching' },
  { charId: 'paulo', match: 'Éfeso', id: 'paul_ephesus' },
  { charId: 'febe', match: 'Roma', id: 'paul_in_prison' },
  { charId: 'paulo', match: 'prisão em Jerusalém', id: 'paul_arrest_jerusalem' },
  { charId: 'paulo', match: 'Malta', id: 'paul_shipwreck' },
  { charId: 'lucas', match: 'Malta', id: 'paul_shipwreck' },
  { charId: 'paulo', match: 'Prisão domiciliar em Roma', id: 'paul_in_prison' },
  { charId: 'paulo', match: 'Última carta', id: 'paul_in_prison' },
  { charId: 'pedro', match: 'Cesareia de Filipe', id: 'jesus_pharisees' },
  { charId: 'pedro', match: 'Concílio', id: 'early_church_jerusalem' },
  { charId: 'joao_apostolo', match: 'Coluna da Igreja', id: 'early_church_jerusalem' },
  { charId: 'joao_apostolo', match: 'Éfeso', id: 'paul_ephesus' },
  { charId: 'tiago', match: 'Ressurreto', id: 'resurrection_tomb' },
  { charId: 'filipe', match: 'Um dos Sete', id: 'early_church_jerusalem' },
  { charId: 'timoteo', match: 'Éfeso', id: 'paul_ephesus' },
  { charId: 'timoteo', match: 'Cartas da Prisão', id: 'paul_in_prison' },
  { charId: 'silas', match: 'Concílio', id: 'early_church_jerusalem' },
  { charId: 'silas', match: 'Secretário', id: 'paul_in_prison' },
  { charId: 'priscila_aquila', match: 'Éfeso', id: 'paul_ephesus' },
  { charId: 'priscila_aquila', match: 'igreja doméstica em Roma', id: 'paul_in_prison' },
  { charId: 'joao_apostolo', match: 'Patmos', id: 'patmos_vision' }
];

// Gravura de assinatura exclusiva para cada um dos 85 personagens (85/85 únicas)
export const CHAR_ILLUSTRATIONS = {
  noe: 'noah_ark',
  jo: 'job_friends',
  abraao: 'abraham_canaan',
  sara: 'abraham_angels',
  hagar_ismael: 'hagar_ishmael',
  lo: 'lot_sodom',
  isaque: 'isaac_moriah',
  rebeca: 'rebekah_eliezer',
  jaco: 'jacob_ladder',
  jose: 'joseph_egypt',
  moises: 'moses_sinai',
  arao: 'moses_pharaoh',
  miria: 'miriam_timbrel',
  josue: 'joshua_jericho',
  calebe: 'caleb_spies',
  raabe: 'rahab_jericho',
  debora: 'deborah_jael',
  gideao: 'gideon_300',
  sansao: 'samson_gaza',
  samuel: 'calling_samuel',
  rute: 'ruth_boaz',
  ana: 'hannah_samuel',
  saul: 'samuel_saul',
  jonatas: 'david_jonathan',
  davi: 'david_goliath',
  salomao: 'solomon_temple',
  elias: 'elijah_chariot',
  eliseu: 'elisha_shunammite',
  naama: 'elisha_naaman',
  jonas: 'jonah_nineveh',
  amos: 'prophet_amos',
  oseias: 'prophet_hosea',
  miqueias: 'prophets_repentance',
  isaias: 'isaiah_vision',
  ezequias: 'sennacherib_destroyed',
  naum_sofonias: 'prophet_nahum',
  josias: 'king_josiah_law',
  zacarias_isabel: 'zacharias_angel',
  tito: 'titus_crete',
  onesimo_filemom: 'colossae_philemon',
  habacuque: 'prophet_habakkuk',
  jeremias: 'jeremiah_prophet',
  ezequiel: 'ezekiel_dry_bones',
  daniel: 'daniel_lions',
  sadraque_mesaque_abedenego: 'fiery_furnace',
  joel_obadias: 'prophet_joel',
  ester: 'esther_king',
  ageu_zacarias: 'zechariah_vision',
  esdras: 'ezra_law',
  neemias: 'nehemiah_walls',
  malaquias: 'prophet_malachi',
  jesus: 'sermon_mount',
  maria: 'annunciation',
  jose_nazare: 'flight_egypt',
  joao_batista: 'john_baptist_wilderness',
  marta_maria_lazaro: 'mary_martha',
  nicodemos: 'burial_nicodemus',
  zaqueu: 'zacchaeus_sycamore',
  maria_madalena: 'mary_magdalene',
  estevao: 'stephen_martyrdom',
  barnabe: 'paul_barnabe_lystra',
  tiago: 'james_jerusalem',
  filipe: 'philip_eunuch',
  lucas: 'evangelist_luke',
  timoteo: 'timothy_scriptures',
  silas: 'paul_silas_prison',
  apolo: 'alexandria_view',
  lidia: 'lydia_philippi',
  priscila_aquila: 'aquila_priscilla',
  febe: 'phoebe_cenchreae',
  joao_marcos: 'evangelist_mark',
  pedro: 'miraculous_catch',
  andre: 'apostle_andrew',
  tiago_zebedeu: 'apostle_james_great',
  filipe_apostolo: 'apostle_philip',
  bartolomeu: 'apostle_bartholomew',
  mateus: 'calling_matthew',
  tome: 'doubting_thomas',
  tiago_alfeu: 'apostle_james_less',
  tadeu: 'apostle_thaddaeus',
  simao_zelote: 'apostle_simon_zealot',
  judas_iscariotes: 'judas_silver',
  joao_apostolo: 'patmos_vision',
  paulo: 'paul_preaching',
  cornelio: 'peter_cornelius'
};

// Gravuras topográficas dedicadas para os 24 polos canônicos e sublocais históricos
export const PLACE_ILLUSTRATIONS = {
  // 24 polos canônicos
  egito: 'world_pyramids',
  sinai: 'moses_sinai',
  moabe: 'moab_ruth',
  neguebe: 'ziklag_philistia',
  hebrom_belem: 'nativity_bethlehem',
  deserto_judeia: 'joshua_jericho',
  jerusalem: 'entry_jerusalem',
  benjamim_efraim: 'jacob_ladder',
  samaria_cesareia: 'samaritan_woman',
  nazare: 'annunciation',
  galileia: 'galilee_sea',
  fenicia_damasco: 'paul_conversion',
  antioquia: 'antioch_syria',
  chipre: 'cyprus_paphos',
  hara: 'rebekah_eliezer',
  ninive: 'world_nineveh',
  ur_babilonia: 'tower_babel',
  susa: 'esther_king',
  asia_menor: 'tarsus_cilicia',
  efeso: 'paul_ephesus',
  patmos: 'patmos_vision',
  grecia: 'phoebe_cenchreae',
  malta: 'paul_shipwreck',
  roma: 'world_rome_forum',
  // Sublocais topográficos / vistas dedicadas
  esmirna: 'church_smyrna',
  pergamo: 'church_pergamon',
  tiatira: 'church_thyatira',
  sardes: 'church_sardis',
  filadelfia: 'church_philadelphia',
  laodiceia: 'church_laodicea',
  tarso: 'tarsus_cilicia',
  colossos: 'colossae_philemon',
  alexandria: 'alexandria_view',
  tafnes: 'tahpanhes_egypt',
  ziclague: 'ziklag_philistia',
  gath_hepher: 'gath_hepher_galilee',
  magdala: 'magdala_galilee',
  troade: 'troas_vision',
  edessa: 'edessa_mesopotamia',
  macedonia: 'macedonia_thessalonica',
  filipos: 'paul_silas_prison',
  listra: 'paul_barnabe_lystra',
  samaria: 'elisha_naaman',
  midia: 'burning_bush',
  nebo: 'moses_nebo',
  zora: 'samson_delilah'
};

export function getIllustrationForPlace(placeId, subplaceId = '') {
  const id = (subplaceId && PLACE_ILLUSTRATIONS[subplaceId]) || PLACE_ILLUSTRATIONS[placeId];
  return id ? (ILLUSTRATIONS[id] || null) : null;
}

export function getIllustrationForTour(tourId) {
  const id = TOUR_ILLUSTRATIONS[tourId];
  return id ? (ILLUSTRATIONS[id] || null) : null;
}

export function getIllustrationForWorldEvent(worldEventId) {
  const id = WORLD_ILLUSTRATIONS[worldEventId];
  return id ? (ILLUSTRATIONS[id] || null) : null;
}

export function getIllustrationForCharacter(charId) {
  const id = CHAR_ILLUSTRATIONS[charId];
  return id ? (ILLUSTRATIONS[id] || null) : null;
}

export function getIllustrationForEvent(ev, { allowCharFallback = false } = {}) {
  if (!ev) return null;
  const titleLower = String(ev.title || '').toLowerCase();
  const specific = EVENT_ILLUSTRATIONS.find(
    rule => rule.charId === ev.charId && titleLower.includes(rule.match.toLowerCase())
  );
  if (specific && ILLUSTRATIONS[specific.id]) return ILLUSTRATIONS[specific.id];
  if (allowCharFallback) return getIllustrationForCharacter(ev.charId);
  return null;
}

export function getIllustrationForTourStep(tour, stepIdx) {
  if (!tour?.steps?.length) return null;
  const step = tour.steps[Math.max(0, Math.min(tour.steps.length - 1, stepIdx))];
  const stepTitle = `${step.title || ''} ${step.eventTitle || ''}`.toLowerCase();
  if (stepTitle.includes('nascimento em belém')) return ILLUSTRATIONS.nativity_bethlehem;
  if (stepTitle.includes('magos')) return ILLUSTRATIONS.wise_men_star;
  if (stepTitle.includes('fuga para o egito')) return ILLUSTRATIONS.flight_egypt;
  if (stepTitle.includes('retorno a nazaré')) return ILLUSTRATIONS.jesus_children;
  if (stepTitle.includes('aliança após o dilúvio')) return ILLUSTRATIONS.noah_ark;
  if (stepTitle.includes('partida de ur') || stepTitle.includes('promessa em harã') || stepTitle.includes('promessa a abraão')) return ILLUSTRATIONS.abraham_canaan;
  if (stepTitle.includes('carvalhos de manre') || stepTitle.includes('sara em hebrom')) return ILLUSTRATIONS.abraham_angels;
  if (stepTitle.includes('casamento de isaque e rebeca')) return ILLUSTRATIONS.isaac_rebekah_marriage;
  if (stepTitle.includes('trono e promessa a davi') || stepTitle.includes('unção secreta em belém')) return ILLUSTRATIONS.david_goliath;
  if (stepTitle.includes('templo de salomão')) return ILLUSTRATIONS.solomon_temple;
  if (stepTitle.includes('exílio e esperança')) return ILLUSTRATIONS.daniel_lions;
  if (stepTitle.includes('messias nasce em belém')) return ILLUSTRATIONS.nativity_bethlehem;
  if (stepTitle.includes('cruz e ressurreição')) return ILLUSTRATIONS.resurrection_tomb;
  if (stepTitle.includes('evangelho chega às nações')) return ILLUSTRATIONS.paul_preaching;
  if (stepTitle.includes('nova criação em patmos')) return ILLUSTRATIONS.new_jerusalem;
  if (stepTitle.includes('reconciliação com esaú')) return ILLUSTRATIONS.jacob_esau;
  if (stepTitle.includes('escada de jacó')) return ILLUSTRATIONS.jacob_ladder;
  if (stepTitle.includes('reencontro de jacó e josé')) return ILLUSTRATIONS.joseph_egypt;
  if (stepTitle.includes('eliseu e naamã')) return ILLUSTRATIONS.elisha_naaman;
  if (stepTitle.includes('jonas prega em nínive')) return ILLUSTRATIONS.jonah_nineveh;
  if (stepTitle.includes('isaías no cerco de senaqueribe')) return ILLUSTRATIONS.sennacherib_destroyed;
  if (stepTitle.includes('jeremias e a crise')) return ILLUSTRATIONS.baruch_jeremiah;
  if (stepTitle.includes('vale de ossos secos')) return ILLUSTRATIONS.ezekiel_dry_bones;
  if (stepTitle.includes('segundo templo')) return ILLUSTRATIONS.zechariah_vision;
  if (stepTitle.includes('ester em susã')) return ILLUSTRATIONS.esther_king;
  if (stepTitle.includes('maria em nazaré')) return ILLUSTRATIONS.annunciation;
  if (stepTitle.includes('lídia em filipos') || stepTitle.includes('filipos e lídia')) return ILLUSTRATIONS.lydia_philippi;
  if (stepTitle.includes('travessia para a europa')) return ILLUSTRATIONS.paul_silas_prison;
  if (stepTitle.includes('priscila & áquila em éfeso') || stepTitle.includes('três anos em éfeso')) return ILLUSTRATIONS.paul_ephesus;
  if (stepTitle.includes('concílio de jerusalém') || stepTitle.includes('tiago e judas')) return ILLUSTRATIONS.early_church_jerusalem;
  if (stepTitle.includes('saída de gósen')) return ILLUSTRATIONS.moses_pharaoh;
  if (stepTitle.includes('monte nebo')) return ILLUSTRATIONS.moses_nebo;
  if (stepTitle.includes('corinto → roma')) return ILLUSTRATIONS.paul_preaching;
  if (stepTitle.includes('gálatas') || stepTitle.includes('tessalonicenses') || stepTitle.includes('1–2 coríntios') || stepTitle.includes('tito e 1–2 timóteo')) return ILLUSTRATIONS.paul_preaching;
  if (stepTitle.includes('romanos') || stepTitle.includes('cartas da prisão') || stepTitle.includes('colossos')) return ILLUSTRATIONS.paul_in_prison;
  if (tour.id === 'tour_seven_churches') {
    if (step.subplace === 'patmos') return ILLUSTRATIONS.patmos_vision;
    if (step.subplace === 'efeso') return ILLUSTRATIONS.paul_ephesus;
    if (step.subplace === 'esmirna') return ILLUSTRATIONS.church_smyrna;
    if (step.subplace === 'pergamo') return ILLUSTRATIONS.church_pergamon;
    if (step.subplace === 'tiatira') return ILLUSTRATIONS.church_thyatira;
    if (step.subplace === 'sardes') return ILLUSTRATIONS.church_sardis;
    if (step.subplace === 'filadelfia') return ILLUSTRATIONS.church_philadelphia;
    if (step.subplace === 'laodiceia') return ILLUSTRATIONS.church_laodicea;
    return null;
  }
  if (stepTitle.includes('patmos')) return ILLUSTRATIONS.patmos_vision;
  if (stepTitle.includes('parábolas') || stepTitle.includes('ensino no mar da galileia')) return ILLUSTRATIONS.galilee_sea;
  if (stepTitle.includes('sermão da montanha')) return ILLUSTRATIONS.sermon_mount;
  if (stepTitle.includes('bom samaritano')) return ILLUSTRATIONS.good_samaritan;
  if (stepTitle.includes('samaritana')) return ILLUSTRATIONS.samaritan_woman;
  if (stepTitle.includes('transfiguração')) return ILLUSTRATIONS.transfiguration;
  if (stepTitle.includes('lázaro')) return ILLUSTRATIONS.raising_lazarus;
  if (stepTitle.includes('unção em betânia')) return ILLUSTRATIONS.mary_martha;
  if (stepTitle.includes('vendilhões')) return ILLUSTRATIONS.jesus_money_changers;
  if (stepTitle.includes('emaús')) return ILLUSTRATIONS.disciples_emmaus;
  if (stepTitle.includes('última ceia') || stepTitle.includes('santa ceia')) return ILLUSTRATIONS.last_supper;
  if (stepTitle.includes('getsêmani')) return ILLUSTRATIONS.gethsemane_kiss;
  if (stepTitle.includes('julgamento no pretório') || stepTitle.includes('julgamento diante de pilatos')) return ILLUSTRATIONS.ecce_homo;
  if (stepTitle.includes('descida da cruz') || stepTitle.includes('sepultamento')) return ILLUSTRATIONS.burial_nicodemus;
  if (stepTitle.includes('túmulo vazio') || stepTitle.includes('ressurreição e túmulo') || stepTitle.includes('aparição no cenáculo')) return ILLUSTRATIONS.resurrection_tomb;
  if (stepTitle.includes('restauração de pedro') || stepTitle.includes('grande comissão')) return ILLUSTRATIONS.miraculous_catch;
  if (stepTitle.includes('nicodemos') || stepTitle.includes('confissão de pedro')) return ILLUSTRATIONS.jesus_pharisees;
  if (stepTitle.includes('zaqueu') || stepTitle.includes('cafarnaum')) return ILLUSTRATIONS.jesus_healing_sick;
  if (stepTitle.includes('naim')) return ILLUSTRATIONS.jairus_daughter;
  if (stepTitle.includes('anda sobre as águas')) return ILLUSTRATIONS.jesus_walking_sea;
  if (stepTitle.includes('ascensão')) return ILLUSTRATIONS.ascension;
  if (stepTitle.includes('jonas')) return ILLUSTRATIONS.jonah_whale;
  if (stepTitle.includes('gadara') || stepTitle.includes('tempestade')) return ILLUSTRATIONS.calming_tempest;
  if (stepTitle.includes('betsaida') || stepTitle.includes('multiplicação')) return ILLUSTRATIONS.feeding_multitude;
  if (stepTitle.includes('cruz') || stepTitle.includes('via dolorosa') || stepTitle.includes('mulheres de jerusalém') || stepTitle.includes('simão de cirene')) return ILLUSTRATIONS.via_sacra_cross;
  if (stepTitle.includes('crucifica')) return ILLUSTRATIONS.crucifixion;
  if (stepTitle.includes('entrada triunfal')) return ILLUSTRATIONS.entry_jerusalem;
  if (stepTitle.includes('maria madalena')) return ILLUSTRATIONS.mary_magdalene;
  if (stepTitle.includes('caná')) return ILLUSTRATIONS.cana_galilee;
  if (stepTitle.includes('ararate')) return ILLUSTRATIONS.noah_ark;
  if (stepTitle.includes('sarça')) return ILLUSTRATIONS.burning_bush;
  if (stepTitle.includes('mar vermelho')) return ILLUSTRATIONS.exodus_red_sea;
  if (stepTitle.includes('sinai')) return ILLUSTRATIONS.moses_sinai;
  if (stepTitle.includes('jericó')) return ILLUSTRATIONS.joshua_jericho;
  if (stepTitle.includes('carmelo')) return ILLUSTRATIONS.elijah_carmel;
  if (stepTitle.includes('fornalha')) return ILLUSTRATIONS.fiery_furnace;
  if (stepTitle.includes('cova dos leões')) return ILLUSTRATIONS.daniel_lions;
  if (stepTitle.includes('rebeca')) return ILLUSTRATIONS.rebekah_eliezer;
  if (stepTitle.includes('hagar')) return ILLUSTRATIONS.hagar_ishmael;
  if (stepTitle.includes('ana em siló') || stepTitle.includes('captura em asdode') || stepTitle.includes('quiriate-jearim') || stepTitle.includes('siló')) return ILLUSTRATIONS.ark_covenant;
  if (stepTitle.includes('débora')) return ILLUSTRATIONS.deborah_jael;
  if (stepTitle.includes('en-gedi') || stepTitle.includes('caverna')) return ILLUSTRATIONS.david_spares_saul;
  if (stepTitle.includes('anúncio do anjo') || stepTitle.includes('anunciação')) return ILLUSTRATIONS.annunciation;
  if (stepTitle.includes('pentecostes')) return ILLUSTRATIONS.pentecost_spirit;
  if (stepTitle.includes('estêvão')) return ILLUSTRATIONS.stephen_martyrdom;
  if (stepTitle.includes('cornélio')) return ILLUSTRATIONS.peter_cornelius;
  if (stepTitle.includes('malta')) return ILLUSTRATIONS.paul_shipwreck;
  if (stepTitle.includes('damasco')) return ILLUSTRATIONS.paul_conversion;
  if (stepTitle.includes('prisão e testemunho em roma') || stepTitle.includes('testemunho em roma')) return ILLUSTRATIONS.paul_in_prison;
  if (stepTitle.includes('monte moriá')) return ILLUSTRATIONS.isaac_moriah;
  if (stepTitle.includes('miqueias 5:2')) return ILLUSTRATIONS.prophets_repentance;
  if (stepTitle.includes('zacarias 9:9')) return ILLUSTRATIONS.zechariah_vision;
  if (stepTitle.includes('cumprimento em belém')) return ILLUSTRATIONS.nativity_bethlehem;
  if (stepTitle.includes('oséias 11:1')) return ILLUSTRATIONS.flight_egypt;
  if (stepTitle.includes('isaías 9:1-2')) return ILLUSTRATIONS.galilee_sea;
  if (stepTitle.includes('isaías 53')) return ILLUSTRATIONS.resurrection_tomb;
  if (stepTitle.includes('rute em belém')) return ILLUSTRATIONS.ruth_boaz;
  if (stepTitle.includes('conquista de jerusalém')) return ILLUSTRATIONS.david_jerusalem;
  if (stepTitle.includes('6. jerusalém (sião)') && tour.id === 'tour_ark') return ILLUSTRATIONS.ark_jerusalem;
  if (stepTitle.includes('filipe e o eunuco')) return ILLUSTRATIONS.philip_eunuch;
  if (stepTitle.includes('base missionária em antioquia')) return ILLUSTRATIONS.antioch_syria;
  return null;
}
