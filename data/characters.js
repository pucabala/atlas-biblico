// data/characters.js — 90 personagens bíblicos (51 AT + 39 NT), encontros, roteiros e curiosidades

/**
 * @typedef {Object} CharacterEvent
 * @property {number} year
 * @property {string} title
 * @property {string} desc
 * @property {string} ref
 * @property {string} place
 * @property {string} subplace
 * @property {'bible'|'tradition'} source
 * @property {boolean} [approx]
 * @property {boolean} [dashed]
 * @property {string[]} [books]
 */
/**
 * @typedef {Object} AtlasCharacter
 * @property {string} id
 * @property {string} name
 * @property {string} short
 * @property {string} bio
 * @property {string} color
 * @property {'ot'|'nt'} testament
 * @property {string} role
 * @property {string[]} corpus
 * @property {CharacterEvent[]} events
 * @property {boolean} [anchor]
 * @property {string[]} [aliases]
 * @property {string} [nameNote]
 */
/**
 * @typedef {Object} AtlasEncounter
 * @property {string} id
 * @property {string} title
 * @property {number} year
 * @property {string} place
 * @property {string} subplace
 * @property {string[]} chars
 */
/**
 * @typedef {Object} TourStep
 * @property {string} char
 * @property {number} year
 * @property {string} place
 * @property {string} subplace
 * @property {string} camera
 */
/**
 * @typedef {Object} AtlasTour
 * @property {string} id
 * @property {string} title
 * @property {string[]} chars
 * @property {TourStep[]} steps
 */

export const ROLES = {
  ot: [
    { id: 'patriarca', label: 'Patriarcas & Matriarcas' },
    { id: 'exodo', label: 'Êxodo & Conquista' },
    { id: 'juiz_rei', label: 'Juízes & Monarquia' },
    { id: 'profeta', label: 'Profetas' },
    { id: 'exilio', label: 'Exílio & Retorno' }
  ],
  nt: [
    { id: 'evangelho', label: 'Evangelhos & Família' },
    { id: 'apostolo', label: 'Apóstolos & Igreja Primitiva' },
    { id: 'missao', label: 'Missão & Equipe de Paulo' }
  ]
};

export const CORPUS_LIST = {
  ot: [
    { id: 'pentateuco', label: 'Pentateuco' },
    { id: 'historicos', label: 'Livros Históricos' },
    { id: 'poeticos', label: 'Poéticos & Sabedoria' },
    { id: 'profetas_maiores', label: 'Profetas Maiores' },
    { id: 'profetas_menores', label: 'Profetas Menores' }
  ],
  nt: [
    { id: 'evangelhos', label: 'Evangelhos' },
    { id: 'atos', label: 'Atos dos Apóstolos' },
    { id: 'epistolas', label: 'Epístolas' },
    { id: 'apocalipse', label: 'Apocalipse' }
  ]
};

// Ícones vetoriais inline por papel (paths em viewBox 0 0 24 24)
export const ROLE_ICONS = {
  star: 'M12 2.5l2.6 5.9 6.4.6-4.8 4.2 1.4 6.3L12 16.2 6.4 19.5l1.4-6.3L3 9l6.4-.6z',
  tent: 'M12 4L3 19h18L12 4zm0 5.5L15.8 17h-7.6L12 9.5z',
  tablets: 'M6 5a3 3 0 013-3h2v19H5V8a3 3 0 011-3zm7-3h2a3 3 0 013 3v16h-5V2z',
  crown: 'M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z',
  flame: 'M12 2.5c2.5 3.2 5.5 6.2 5.5 10a5.5 5.5 0 11-11 0c0-2.4 1.3-4.5 2.7-6.3.2 1.6 1 2.6 2 3.1-.5-2.3.1-4.8.8-6.8z',
  scroll: 'M6 4h11a3 3 0 010 6h-1v9a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2zm2 4v9h6V8H8z',
  shield: 'M12 2.5L4.5 5.8v5.5c0 4.8 3.2 8.9 7.5 10.2 4.3-1.3 7.5-5.4 7.5-10.2V5.8L12 2.5z',
  cross: 'M10 3h4v6h6v4h-6v8h-4v-8H4V9h6V3z'
};

// 90 Personagens completos: 51 do Antigo Testamento + 39 do Novo Testamento
/** @type {AtlasCharacter[]} */
export const CHARACTERS = [
  // ===================== ANTIGO TESTAMENTO (51) =====================
  {
    id: 'noe', name: 'Noé', short: 'Noé', initials: 'NO', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#475569', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Patriarca justo que preservou sua família na arca durante o Dilúvio e recebeu a aliança do arco-íris.',
    events: [
      { year: -2450, approx: true, place: 'ur_babilonia', subplace: 'mesopotamia_antiga', title: 'Construção da Arca', desc: 'Recebe de Deus a advertência do Dilúvio e constrói a arca na Mesopotâmia Antiga.', ref: 'Gênesis 6:9-22', source: 'bible' },
      { year: -2350, approx: true, place: 'ninive', subplace: 'ararate', title: 'Montes de Ararate e aliança do arco-íris', desc: 'A arca repousa nos montes de Ararate; Deus sela a aliança com toda a criação.', ref: 'Gênesis 8:4; 9:13', source: 'bible' }
    ]
  },
  {
    id: 'jo', name: 'Jó', short: 'Jó', initials: 'JÓ', testament: 'ot',
    role: 'patriarca', icon: 'scroll', color: '#5b5f97', anchor: false,
    corpus: ['poeticos'],
    bio: 'Homem íntegro da Terra de Uz, símbolo de perseverança diante do sofrimento e da soberania de Deus.',
    events: [
      { year: -1950, approx: true, place: 'moabe', subplace: 'uz', title: 'Provação na Terra de Uz', desc: 'Perde bens, filhos e saúde, mas mantém sua fidelidade e intercede por respostas.', ref: 'Jó 1–2', source: 'bible' },
      { year: -1945, approx: true, place: 'moabe', subplace: 'uz', title: 'Encontro com Deus e restauração', desc: 'Deus responde do redemoinho e restaura Jó em dobro.', ref: 'Jó 42:10-17', source: 'bible', books: ['Jó'] }
    ]
  },
  {
    id: 'abraao', name: 'Abraão', short: 'Abraão', initials: 'AB', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#8c5a2b', anchor: true,
    corpus: ['pentateuco'],
    bio: 'Patriarca chamado de Ur dos Caldeus até Canaã; pai da fé e ancestral de Israel.',
    aliases: ['Abrão'],
    nameNote: 'Antes chamado Abrão; recebeu o nome Abraão na aliança (Gênesis 17:5).',
    events: [
      { year: -2000, approx: true, place: 'ur_babilonia', subplace: 'ur', title: 'Chamado em Ur dos Caldeus', desc: 'Abrão deixa a Mesopotâmia meridional com Terá e Sarai rumo ao noroeste.', ref: 'Gênesis 11:31', source: 'bible' },
      { year: -1990, approx: true, place: 'hara', subplace: 'hara', title: 'Estadia e chamado em Harã', desc: 'Aos 75 anos, recebe a promessa da aliança e parte para Canaã.', ref: 'Gênesis 12:1-5', source: 'bible' },
      { year: -1985, approx: true, place: 'samaria_cesareia', subplace: 'siquem', title: 'Altar em Siquém e Betel', desc: 'Primeira parada na Terra Prometida e erguimento de altares.', ref: 'Gênesis 12:6-8', source: 'bible' },
      { year: -1982, approx: true, place: 'egito', subplace: 'menfis', title: 'Descida ao Egito pela fome', desc: 'Busca refúgio no Egito durante severa seca em Canaã.', ref: 'Gênesis 12:10-20', source: 'bible' },
      { year: -1978, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Encontro com Melquisedeque em Salém', desc: 'Após resgatar Ló, Abrão é abençoado por Melquisedeque, rei de Salém e sacerdote do Deus Altíssimo — figura apontada em Hebreus 7.', ref: 'Gênesis 14:18-20; Hebreus 7:1-3', source: 'bible' },
      { year: -1975, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Carvalhos de Manre (Hebrom)', desc: 'Estabelece tendas em Hebrom, recebe a aliança, o novo nome de Abraão (antes Abrão) e os três visitantes.', ref: 'Gênesis 13:18; 17:5; 18:1', source: 'bible' },
      { year: -1966, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Aliança em Berseba', desc: 'Poço do juramento e nascimento de Isaque na região do Neguebe.', ref: 'Gênesis 21:22-33', source: 'bible' },
      { year: -1950, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Sacrifício no Monte Moriá', desc: 'Prova de fé com Isaque na região montanhosa de Moriá (futura Jerusalém).', ref: 'Gênesis 22:1-14', source: 'bible' },
      { year: -1915, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Sepultamento em Macpela', desc: 'Compra a caverna de Macpela em Hebrom e ali é sepultado aos 175 anos.', ref: 'Gênesis 25:7-10', source: 'bible', dashed: true }
    ]
  },
  {
    id: 'sara', name: 'Sara', short: 'Sara', initials: 'SR', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#c47a53', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Matriarca de Israel, companheira de jornada de Abraão desde Ur até Hebrom.',
    aliases: ['Sarai'],
    nameNote: 'Antes chamada Sarai; recebeu o nome Sara na aliança (Gênesis 17:15).',
    events: [
      { year: -2000, approx: true, place: 'ur_babilonia', subplace: 'ur', title: 'Partida de Ur', desc: 'Ainda chamada Sarai, acompanha Abrão na migração da Baixa Mesopotâmia.', ref: 'Gênesis 11:31', source: 'bible' },
      { year: -1990, approx: true, place: 'hara', subplace: 'hara', title: 'Estadia em Harã', desc: 'Parte de Harã com Abrão e Ló rumo a Canaã.', ref: 'Gênesis 12:5', source: 'bible' },
      { year: -1985, approx: true, place: 'samaria_cesareia', subplace: 'siquem', title: 'Chegada a Canaã (Siquém e Betel)', desc: 'Ainda chamada Sarai, acompanha Abrão na entrada em Canaã junto a Siquém e Betel.', ref: 'Gênesis 12:5-8', source: 'bible' },
      { year: -1982, approx: true, place: 'egito', subplace: 'menfis', title: 'No Egito com Abrão', desc: 'Episódio na corte do Faraó durante a fome em Canaã.', ref: 'Gênesis 12:14-20', source: 'bible' },
      { year: -1975, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Promessa em Manre', desc: 'Recebe o novo nome de Sara (antes Sarai) e ouve a promessa do nascimento de Isaque na velhice.', ref: 'Gênesis 17:15; 18:9-15', source: 'bible' },
      { year: -1966, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Nascimento de Isaque', desc: 'Dá à luz Isaque aos 90 anos na região do Neguebe.', ref: 'Gênesis 21:1-7', source: 'bible' },
      { year: -1929, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Morte em Quiriate-Arba (Hebrom)', desc: 'Falece aos 127 anos e é sepultada na caverna de Macpela.', ref: 'Gênesis 23:1-19', source: 'bible', dashed: true }
    ]
  },
  {
    id: 'hagar_ismael', name: 'Hagar & Ismael', short: 'Hagar & Ism.', initials: 'HG', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#a16207', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Serva egípcia de Sara e mãe de Ismael; encontrada por Deus junto ao poço de Beer-Laai-Rói e livrada no deserto de Berseba.',
    events: [
      { year: -1982, approx: true, place: 'egito', subplace: 'menfis', title: 'Origem egípcia na casa de Abraão', desc: 'Acompanha Abraão e Sara desde o Egito até as tendas da família em Canaã.', ref: 'Gênesis 16:1-3', source: 'bible' },
      { year: -1975, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Poço de Beer-Laai-Rói e nascimento de Ismael', desc: 'Aflita no deserto, é consolada pelo Anjo do Senhor (“Tu és o Deus que vê”) e dá à luz Ismael.', ref: 'Gênesis 16:7-16', source: 'bible' },
      { year: -1963, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Livramento no deserto de Berseba', desc: 'Sem água em Berseba, Deus ouve a voz do menino Ismael, abre uma fonte e promete preservá-lo.', ref: 'Gênesis 21:14-21', source: 'bible' }
    ]
  },
  {
    id: 'lo', name: 'Ló', short: 'Ló', initials: 'LO', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#854d0e', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Sobrinho de Abraão que escolheu a campina do Jordão e foi poupado na destruição de Sodoma e Gomorra.',
    events: [
      { year: -2000, approx: true, place: 'ur_babilonia', subplace: 'ur', title: 'Saída de Ur dos Caldeus com Terá e Abrão', desc: 'Parte de Ur dos Caldeus na caravana familiar de Terá, Abrão e Sarai rumo a Harã.', ref: 'Gênesis 11:31', source: 'bible' },
      { year: -1990, approx: true, place: 'hara', subplace: 'hara', title: 'Partida de Harã com Abraão', desc: 'Acompanha Abraão e Sara na jornada da Mesopotâmia até Canaã.', ref: 'Gênesis 12:4-5', source: 'bible' },
      { year: -1982, approx: true, place: 'egito', subplace: 'menfis', title: 'Estadia e retorno do Egito com Abrão', desc: 'Desce ao Egito durante a fome em Canaã e retorna ao Neguebe com Abrão e grandes rebanhos.', ref: 'Gênesis 12:10; 13:1-5', source: 'bible' },
      { year: -1975, approx: true, place: 'deserto_judeia', subplace: 'sodoma', title: 'Escolha da planície do Jordão', desc: 'Separa-se pacificamente de Abraão e arma suas tendas perto de Sodoma.', ref: 'Gênesis 13:10-13', source: 'bible' },
      { year: -1965, approx: true, place: 'deserto_judeia', subplace: 'sodoma', title: 'Fuga de Sodoma e Gomorra', desc: 'Resgatado pelos mensageiros antes da destruição das cidades da planície.', ref: 'Gênesis 19:1-29', source: 'bible' }
    ]
  },
  {
    id: 'isaque', name: 'Isaque', short: 'Isaque', initials: 'IS', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#a67c37', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Filho da promessa de Abraão e Sara; viveu entre o Neguebe e Hebrom.',
    events: [
      { year: -1966, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Nascimento no Neguebe', desc: 'Nasce em cumprimento à aliança feita a Abraão e Sara.', ref: 'Gênesis 21:2-5', source: 'bible' },
      { year: -1950, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Monte Moriá', desc: 'Acompanha Abraão ao Monte Moriá e é poupado pelo cordeiro provido.', ref: 'Gênesis 22:6-13', source: 'bible' },
      { year: -1926, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Casamento com Rebeca', desc: 'Recebe Rebeca vinda de Harã e habita no Neguebe.', ref: 'Gênesis 24:62-67', source: 'bible' },
      { year: -1906, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Nascimento de Esaú e Jacó', desc: 'Os gêmeos nascem; Isaque reabre poços em Gerar e Berseba.', ref: 'Gênesis 25:24-26; 26:23', source: 'bible' },
      { year: -1830, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Bênção e velhice em Hebrom', desc: 'Reencontra Jacó em Manre e morre aos 180 anos.', ref: 'Gênesis 35:27-29', source: 'bible', dashed: true }
    ]
  },
  {
    id: 'rebeca', name: 'Rebeca', short: 'Rebeca', initials: 'RC', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#b45309', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Esposa de Isaque e mãe de Esaú e Jacó; deixou Harã prontamente após o encontro com o servo de Abraão junto ao poço.',
    events: [
      { year: -1926, approx: true, place: 'hara', subplace: 'hara', title: 'Encontro no poço em Harã (Padã-Arã)', desc: 'Oferece água ao servo Eliezer e aos camelos e decide partir rumo a Canaã.', ref: 'Gênesis 24:15-61', source: 'bible' },
      { year: -1926, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Casamento com Isaque no Neguebe', desc: 'Encontra Isaque no campo e é recebida na tenda de Sara como esposa e matriarca.', ref: 'Gênesis 24:62-67', source: 'bible' },
      { year: -1906, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Nascimento de Esaú e Jacó', desc: 'Após anos de espera e oração, dá à luz os gêmeos Esaú e Jacó no Neguebe.', ref: 'Gênesis 25:21-26', source: 'bible' },
      { year: -1830, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Sepultamento em Macpela (Hebrom)', desc: 'Sepultada ao lado de Isaque, Abraão e Sara na caverna de Macpela em Hebrom.', ref: 'Gênesis 49:31', source: 'bible', dashed: true }
    ]
  },
  {
    id: 'esau', name: 'Esaú', short: 'Esaú', initials: 'EU', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#9a3412', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Filho primogênito de Isaque e Rebeca, irmão gêmeo de Jacó e patriarca do povo de Edom (Monte Seir).',
    aliases: ['Edom'],
    nameNote: 'Também chamado Edom (Gênesis 25:30; 36:1).',
    events: [
      { year: -1906, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Nascimento em Berseba', desc: 'Nasce gêmeo de Jacó no Neguebe e torna-se caçador habilidoso.', ref: 'Gênesis 25:25-27', source: 'bible' },
      { year: -1830, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Disputa da bênção em Hebrom', desc: 'Retorna do campo em Hebrom após Jacó receber a bênção patriarcal de Isaque.', ref: 'Gênesis 27:30-41', source: 'bible' },
      { year: -1820, approx: true, place: 'moabe', subplace: 'edom_seir', title: 'Estabelece-se no Monte Seir (Edom)', desc: 'Instala sua família e seus rebanhos nas montanhas de Seir, ao sul do Mar Morto.', ref: 'Gênesis 32:3; 36:6-8', source: 'bible' },
      { year: -1808, approx: true, place: 'moabe', subplace: 'jaboque', title: 'Reconciliação com Jacó no vau de Jaboque', desc: 'Corre ao encontro de Jacó, abraça-o e perdoa o irmão em paz após vinte anos.', ref: 'Gênesis 33:1-16', source: 'bible' },
      { year: -1790, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Sepultamento de Isaque em Hebrom', desc: 'Reúne-se com Jacó em Manre para sepultar o pai Isaque na caverna de Macpela.', ref: 'Gênesis 35:27-29', source: 'bible' }
    ]
  },
  {
    id: 'jaco', name: 'Jacó (Israel)', short: 'Jacó', initials: 'JC', testament: 'ot',
    role: 'patriarca', icon: 'tent', color: '#b5651d', anchor: true,
    corpus: ['pentateuco'],
    bio: 'Pai das doze tribos de Israel; fugiu para Harã, retornou a Canaã e desceu ao Egito.',
    aliases: ['Israel'],
    nameNote: 'Recebeu o nome Israel após a luta no vau de Jaboque (Gênesis 32:28).',
    events: [
      { year: -1906, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Juventude em Berseba', desc: 'Cresce nas tendas de Isaque e Rebeca.', ref: 'Gênesis 25:27', source: 'bible' },
      { year: -1830, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Bênção patriarcal em Hebrom', desc: 'Recebe a bênção de Isaque em Hebrom antes de partir para Padã-Arã.', ref: 'Gênesis 27:1-46', source: 'bible' },
      { year: -1830, approx: true, place: 'benjamim_efraim', subplace: 'betel', title: 'Escada de Jacó em Betel', desc: 'Fugindo de Esaú, tem a visão da escada que toca o céu.', ref: 'Gênesis 28:10-19', source: 'bible' },
      { year: -1828, approx: true, place: 'hara', subplace: 'hara', title: '20 anos em Harã com Labão', desc: 'Casa-se com Lia e Raquel; nascem quase todos os seus filhos.', ref: 'Gênesis 29:1-30', source: 'bible' },
      { year: -1808, approx: true, place: 'moabe', subplace: 'jaboque', title: 'Luta no vau de Jaboque (Peniel)', desc: 'Recebe o novo nome de Israel após lutar com o anjo até o romper da alva.', ref: 'Gênesis 32:22-30', source: 'bible' },
      { year: -1808, approx: true, place: 'moabe', subplace: 'jaboque', title: 'Reconciliação com Esaú', desc: 'Após a noite em Peniel, reencontra seu irmão Esaú em abraço de perdão e paz.', ref: 'Gênesis 33:1-11', source: 'bible' },
      { year: -1805, approx: true, place: 'samaria_cesareia', subplace: 'siquem', title: 'Retorno a Siquém e Betel', desc: 'Estabelece-se em Canaã e retorna a Hebrom com sua família.', ref: 'Gênesis 33:18; 35:6', source: 'bible' },
      { year: -1804, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Morte de Raquel perto de Belém', desc: 'No caminho de Betel a Efrata (Belém), nasce Benjamim e Raquel é sepultada à beira da estrada.', ref: 'Gênesis 35:16-20', source: 'bible' },
      { year: -1798, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Convivência com José em Hebrom', desc: 'Habita no vale de Hebrom onde ouve os sonhos do filho José e o envia aos irmãos.', ref: 'Gênesis 37:1-14', source: 'bible' },
      { year: -1795, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Hebrom e perda de José', desc: 'Mora no vale de Hebrom; lamenta o desaparecimento de José.', ref: 'Gênesis 37:14, 34', source: 'bible' },
      { year: -1770, approx: true, place: 'egito', subplace: 'gosen', title: 'Reencontro com José em Gósen', desc: 'Desce ao Egito com toda a família de 70 pessoas e abençoa as 12 tribos.', ref: 'Gênesis 46:28-30; 49', source: 'bible' }
    ]
  },
  {
    id: 'jose', name: 'José', short: 'José', initials: 'JS', testament: 'ot',
    role: 'patriarca', icon: 'crown', color: '#2b7a78', anchor: true,
    corpus: ['pentateuco'],
    bio: 'Vendido pelos irmãos em Canaã, tornou-se governador do Egito e preservou sua família.',
    aliases: ['Zafenate-Paneia'],
    nameNote: 'Recebeu de Faraó o nome egípcio Zafenate-Paneia (Gênesis 41:45).',
    events: [
      { year: -1815, approx: true, place: 'hara', subplace: 'hara', title: 'Nascimento em Padã-Arã (Harã)', desc: 'Primeiro filho de Raquel e Jacó antes do retorno a Canaã.', ref: 'Gênesis 30:22-24', source: 'bible' },
      { year: -1798, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Os sonhos em Hebrom', desc: 'Aos 17 anos, relata seus sonhos e é enviado aos irmãos em Siquém/Dotã.', ref: 'Gênesis 37:2-17', source: 'bible' },
      { year: -1797, approx: true, place: 'samaria_cesareia', subplace: 'dota', title: 'Vendido em Dotã (perto de Siquém)', desc: 'Lançado na cisterna e vendido a mercadores ismaelitas rumo ao Egito.', ref: 'Gênesis 37:17-28', source: 'bible' },
      { year: -1796, approx: true, place: 'egito', subplace: 'menfis', title: 'Casa de Potifar e prisão', desc: 'Serve fielmente e interpreta sonhos na prisão real do Egito.', ref: 'Gênesis 39–40', source: 'bible' },
      { year: -1784, approx: true, place: 'egito', subplace: 'menfis', title: 'Governador do Egito', desc: 'Aos 30 anos, interpreta os sonhos de Faraó e administra os anos de fartura e fome.', ref: 'Gênesis 41:37-46', source: 'bible' },
      { year: -1770, approx: true, place: 'egito', subplace: 'gosen', title: 'Reencontro com Jacó e irmãos', desc: 'Perdoa os irmãos e instala Israel na terra fértil de Gósen.', ref: 'Gênesis 45–47', source: 'bible' },
      { year: -1705, approx: true, place: 'egito', subplace: 'gosen', title: 'Morte e promessa dos ossos', desc: 'Morre aos 110 anos pedindo que seus ossos subam com Israel no Êxodo.', ref: 'Gênesis 50:22-26', source: 'bible', dashed: true }
    ]
  },
  {
    id: 'moises', name: 'Moisés', short: 'Moisés', initials: 'MS', testament: 'ot',
    role: 'exodo', icon: 'tablets', color: '#9c3d24', anchor: true,
    corpus: ['pentateuco'],
    bio: 'Libertador de Israel, mediador da Lei no Monte Sinai e autor tradicional do Pentateuco.',
    events: [
      { year: -1526, approx: true, place: 'egito', subplace: 'gosen', title: 'Salvo das águas do Nilo', desc: 'Criado na corte de Faraó em meio à escravidão hebreia no Egito.', ref: 'Êxodo 2:1-10', source: 'bible' },
      { year: -1486, approx: true, place: 'sinai', subplace: 'midia', title: '40 anos em Midiã e Sarça Ardente', desc: 'Foge do Egito, pastoreia o rebanho de Jetro e recebe o chamado no Horebe.', ref: 'Êxodo 2:15; 3:1-10', source: 'bible', dashed: true },
      { year: -1446, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Encontro com Arão no Horebe', desc: 'Reúne-se com seu irmão Arão no monte de Deus antes de regressar ao Egito para falar a Faraó.', ref: 'Êxodo 4:27-30', source: 'bible' },
      { year: -1446, approx: true, place: 'egito', subplace: 'gosen', title: 'As Dez Pragas e a Páscoa', desc: 'Confronta Faraó ao lado de Arão e lidera a saída de Israel do Egito.', ref: 'Êxodo 7–12', source: 'bible' },
      { year: -1446, approx: true, place: 'sinai', subplace: 'mar_vermelho', title: 'Travessia do Mar Vermelho', desc: 'Estende o cajado, abre as águas e conduz Israel para fora da perseguição egípcia.', ref: 'Êxodo 14:21-31', source: 'bible' },
      { year: -1445, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Água da rocha em Horebe (Refidim)', desc: 'Com o povo sedento no deserto, fere a rocha em Horebe diante dos anciãos e jorra água para Israel.', ref: 'Êxodo 17:1-7', source: 'bible' },
      { year: -1445, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Aliança e Lei no Monte Sinai', desc: 'Recebe os Dez Mandamentos e ergue o Tabernáculo no deserto.', ref: 'Êxodo 19–20; 40', source: 'bible', books: ['Êxodo', 'Levítico'] },
      { year: -1444, approx: true, place: 'sinai', subplace: 'cades', title: 'Cades-Barneia e 40 anos no deserto', desc: 'Envio dos 12 espias e peregrinação pelo deserto até a nova geração.', ref: 'Números 13–14', source: 'bible', books: ['Números'] },
      { year: -1407, approx: true, place: 'sinai', subplace: 'cades', title: 'A serpente de bronze no deserto', desc: 'Ergue a serpente de bronze sobre uma haste para livramento do povo — imagem citada por Jesus em João 3:14.', ref: 'Números 21:4-9; João 3:14', source: 'bible' },
      { year: -1406, approx: true, place: 'moabe', subplace: 'moabe', title: 'Comissão a Josué nas planícies de Moabe', desc: 'Diante de todo Israel, impõe as mãos sobre Josué e o fortalece: “Sê forte e corajoso”.', ref: 'Deuteronômio 31:7-8, 23', source: 'bible' },
      { year: -1406, approx: true, place: 'moabe', subplace: 'nebo', title: 'Discursos em Moabe e Monte Nebo', desc: 'Renova a aliança, contempla a Terra Prometida e passa a liderança a Josué.', ref: 'Deuteronômio 34:1-8', source: 'bible', books: ['Deuteronômio'] }
    ]
  },
  {
    id: 'arao', name: 'Arão', short: 'Arão', initials: 'AR', testament: 'ot',
    role: 'exodo', icon: 'tablets', color: '#c06c2b', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Irmão mais velho de Moisés, porta-voz diante de Faraó e primeiro sumo sacerdote de Israel.',
    events: [
      { year: -1529, approx: true, place: 'egito', subplace: 'gosen', title: 'Juventude no Egito', desc: 'Nasce na tribo de Levi três anos antes de Moisés.', ref: 'Êxodo 7:7', source: 'bible' },
      { year: -1446, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Encontro com Moisés no Horebe', desc: 'Vai ao encontro do irmão no monte de Deus antes de voltar ao Egito.', ref: 'Êxodo 4:27-30', source: 'bible' },
      { year: -1446, approx: true, place: 'egito', subplace: 'gosen', title: 'Diante de Faraó', desc: 'Atua como porta-voz de Moisés nas pragas e na saída do Egito.', ref: 'Êxodo 7:1-12', source: 'bible' },
      { year: -1446, approx: true, place: 'sinai', subplace: 'mar_vermelho', title: 'Travessia do Mar Vermelho', desc: 'Atravessa as águas com Moisés, Miriã e todo o povo de Israel.', ref: 'Êxodo 14:21-31; 15:1', source: 'bible' },
      { year: -1445, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Consagração como Sumo Sacerdote', desc: 'Unção sacerdotal no Tabernáculo no pé do Monte Sinai.', ref: 'Levítico 8:1-12', source: 'bible' },
      { year: -1407, approx: true, place: 'moabe', subplace: 'edom_seir', title: 'Monte Hor (fronteira de Edom)', desc: 'Passa as vestes sacerdotais a Eleazar e morre aos 123 anos.', ref: 'Números 20:22-29', source: 'bible' }
    ]
  },
  {
    id: 'josue', name: 'Josué', short: 'Josué', initials: 'JO', testament: 'ot',
    role: 'exodo', icon: 'shield', color: '#4d7c0f', anchor: false,
    corpus: ['pentateuco', 'historicos'],
    bio: 'Auxiliar de Moisés, um dos dois espias fiéis e comandante da entrada em Canaã.',
    aliases: ['Oseias'],
    nameNote: 'Originalmente chamado Oseias, filho de Num; Moisés o chamou Josué (Números 13:8, 16).',
    events: [
      { year: -1446, approx: true, place: 'egito', subplace: 'gosen', title: 'Saída do Egito', desc: 'Sai jovem da escravidão e logo comanda Israel contra Amaleque.', ref: 'Êxodo 17:8-13', source: 'bible' },
      { year: -1446, approx: true, place: 'sinai', subplace: 'mar_vermelho', title: 'Travessia do Mar Vermelho', desc: 'Testemunha o livramento no Mar Vermelho antes da marcha até o Sinai.', ref: 'Êxodo 14:21-31', source: 'bible' },
      { year: -1445, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Auxiliar de Moisés no Sinai', desc: 'Acompanha Moisés no monte e permanece junto à Tenda do Encontro.', ref: 'Êxodo 24:13; 33:11', source: 'bible' },
      { year: -1444, approx: true, place: 'sinai', subplace: 'cades', title: 'Relatório fiel em Cades', desc: 'Com Calebe, encoraja Israel a confiar e entrar em Canaã.', ref: 'Números 14:6-9', source: 'bible' },
      { year: -1406, approx: true, place: 'moabe', subplace: 'moabe', title: 'Comissionado por Moisés', desc: 'Assume a liderança nacional nas planícies de Moabe.', ref: 'Deuteronômio 31:7-8; Josué 1', source: 'bible' },
      { year: -1405, approx: true, place: 'deserto_judeia', subplace: 'jerico', title: 'Travessia do Jordão e Jericó', desc: 'Atravessa o Jordão a pé enxuto e conquista Jericó.', ref: 'Josué 3–6', source: 'bible' },
      { year: -1404, approx: true, place: 'benjamim_efraim', subplace: 'betel', title: 'Vitória em Ai e altar no Monte Ebal', desc: 'Após a disciplina em Ai, renova a leitura da Lei no altar erguido entre Ebal e Gerizim.', ref: 'Josué 7–8', source: 'bible' },
      { year: -1404, approx: true, place: 'benjamim_efraim', subplace: 'gibeom', title: 'O sol se detém sobre Gibeom', desc: 'Na defesa dos gibeonitas, ora diante de Israel e testemunha o dia prolongado pelo Senhor.', ref: 'Josué 10:1-14', source: 'bible' },
      { year: -1398, approx: true, place: 'benjamim_efraim', subplace: 'silo', title: 'Tabernáculo em Siló', desc: 'Instala a Tenda do Encontro em Siló e reparte as tribos.', ref: 'Josué 18:1', source: 'bible' },
      { year: -1380, approx: true, place: 'samaria_cesareia', subplace: 'siquem', title: 'Aliança final em Siquém', desc: '“Eu e a minha casa serviremos ao Senhor”; morre aos 110 anos.', ref: 'Josué 24:1-29', source: 'bible', books: ['Josué'] }
    ]
  },
  {
    id: 'miria', name: 'Miriã', short: 'Miriã', initials: 'MI', testament: 'ot',
    role: 'exodo', icon: 'flame', color: '#be185d', anchor: false,
    corpus: ['pentateuco'],
    bio: 'Irmã mais velha de Moisés e Arão, profetisa que liderou o cântico de celebração após a travessia do Mar Vermelho.',
    events: [
      { year: -1526, approx: true, place: 'egito', subplace: 'gosen', title: 'Vigia o cesto de Moisés no Nilo', desc: 'Intermedia corajosamente junto à filha de Faraó para que a própria mãe amamente Moisés.', ref: 'Êxodo 2:4-8', source: 'bible' },
      { year: -1446, approx: true, place: 'egito', subplace: 'gosen', title: 'Páscoa e saída do Egito', desc: 'Ao lado de Moisés e Arão, conduz o povo na saída do Egito rumo à libertação.', ref: 'Êxodo 12:31-42; Miqueias 6:4', source: 'bible' },
      { year: -1446, approx: true, place: 'sinai', subplace: 'mar_vermelho', title: 'Cântico no Mar Vermelho', desc: 'Entoa com tamborins o cântico de vitória após a libertação do Egito.', ref: 'Êxodo 15:20-21', source: 'bible' },
      { year: -1445, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Acampamento e Aliança no Monte Sinai', desc: 'Permanece com Moisés, Arão e toda a congregação de Israel no Sinai durante a entrega da Lei.', ref: 'Êxodo 19:1-8; Miqueias 6:4', source: 'bible' },
      { year: -1407, approx: true, place: 'sinai', subplace: 'cades', title: 'Morte em Cades-Barneia', desc: 'Encerra sua peregrinação no deserto de Zim após décadas de liderança entre o povo.', ref: 'Números 20:1', source: 'bible' }
    ]
  },
  {
    id: 'calebe', name: 'Calebe', short: 'Calebe', initials: 'CL', testament: 'ot',
    role: 'exodo', icon: 'shield', color: '#15803d', anchor: false,
    corpus: ['pentateuco', 'historicos'],
    bio: 'Espia fiel da tribo de Judá ao lado de Josué; aos 85 anos ainda pediu e conquistou o monte Hebrom.',
    events: [
      { year: -1446, approx: true, place: 'egito', subplace: 'gosen', title: 'Saída do Egito', desc: 'Integra a geração do Êxodo que atravessa o Mar Vermelho rumo ao Sinai.', ref: 'Êxodo 12:37; Números 13:6', source: 'bible' },
      { year: -1446, approx: true, place: 'sinai', subplace: 'mar_vermelho', title: 'Travessia do Mar Vermelho', desc: 'Acompanha Moisés, Arão e Miriã no livramento do Mar Vermelho.', ref: 'Êxodo 14:21-31', source: 'bible' },
      { year: -1445, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Aliança no Monte Sinai', desc: 'Acompanha a tribo de Judá no acampamento do Sinai antes de ser escolhido entre os doze espias.', ref: 'Êxodo 19:1-8; Números 13:6', source: 'bible' },
      { year: -1444, approx: true, place: 'sinai', subplace: 'cades', title: 'Relatório fiel em Cades', desc: 'Acalma o povo em Cades-Barneia afirmando que Israel pode conquistar a Terra Prometida.', ref: 'Números 13:30; 14:24', source: 'bible' },
      { year: -1400, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: '“Dá-me este monte” (Hebrom)', desc: 'Aos 85 anos, recebe Hebrom por herança por ter perseverado fielmente.', ref: 'Josué 14:6-14', source: 'bible' }
    ]
  },
  {
    id: 'raabe', name: 'Raabe', short: 'Raabe', initials: 'RB', testament: 'ot',
    role: 'exodo', icon: 'shield', color: '#be123c', anchor: false,
    corpus: ['historicos'],
    bio: 'Mulher de Jericó que abrigou os espias de Israel pela fé; foi poupada na conquista e entrou na linhagem messiânica.',
    events: [
      { year: -1405, approx: true, place: 'deserto_judeia', subplace: 'jerico', title: 'Acolhe os espias e o cordão escarlate', desc: 'Esconde os mensageiros enviados por Josué em Jericó e firma aliança de proteção.', ref: 'Josué 2:1-24', source: 'bible' },
      { year: -1405, approx: true, place: 'deserto_judeia', subplace: 'jerico', title: 'Poupada na queda de Jericó', desc: 'Sua casa junto à muralha é preservada quando os muros caem; citada na genealogia de Cristo.', ref: 'Josué 6:22-25; Hebreus 11:31', source: 'bible' }
    ]
  },
  {
    id: 'debora', name: 'Débora', short: 'Débora', initials: 'DB', testament: 'ot',
    role: 'juiz_rei', icon: 'shield', color: '#9d174d', anchor: false,
    corpus: ['historicos'],
    bio: 'Profetisa e juíza de Israel; convocou Baraque e celebrou a vitória decisiva no Monte Tabor.',
    events: [
      { year: -1209, approx: true, place: 'benjamim_efraim', subplace: 'betel', title: 'Palmeira de Débora (Efraim)', desc: 'Julga Israel entre Ramá e Betel e convoca Baraque para libertar o povo da opressão.', ref: 'Juízes 4:4-9', source: 'bible' },
      { year: -1208, approx: true, place: 'galileia', subplace: 'tabor', title: 'Vitória no Monte Tabor e cântico', desc: 'Acompanha a batalha junto ao Monte Tabor e entoa um dos cânticos mais antigos da Bíblia.', ref: 'Juízes 4:14; 5:1-31', source: 'bible' }
    ]
  },
  {
    id: 'gideao', name: 'Gideão', short: 'Gideão', initials: 'GD', testament: 'ot',
    role: 'juiz_rei', icon: 'shield', color: '#3f6212', anchor: false,
    corpus: ['historicos'],
    bio: 'Juiz de Manassés chamado no lagar de Ofra; com apenas 300 homens libertou Israel dos midianitas.',
    aliases: ['Jerubaal'],
    nameNote: 'Também chamado Jerubaal após derrubar o altar de Baal (Juízes 6:32).',
    events: [
      { year: -1169, approx: true, place: 'galileia', subplace: 'jezreel', title: 'Chamado em Ofra (Vale de Jezreel)', desc: 'Recebe a saudação “valoroso guerreiro” e prova a promessa com o velo de lã.', ref: 'Juízes 6:11-40', source: 'bible' },
      { year: -1168, approx: true, place: 'galileia', subplace: 'jezreel', title: 'Os 300 na Fonte de Harode', desc: 'Com trombetas e cântaros, vence o exército midianita no vale de Jezreel.', ref: 'Juízes 7:1-22', source: 'bible' }
    ]
  },
  {
    id: 'sansao', name: 'Sansão', short: 'Sansão', initials: 'SN', testament: 'ot',
    role: 'juiz_rei', icon: 'shield', color: '#9a3412', anchor: false,
    corpus: ['historicos'],
    bio: 'Nazireu da tribo de Dã conhecido por sua força extraordinária nos conflitos contra os filisteus.',
    events: [
      { year: -1100, approx: true, place: 'neguebe', subplace: 'zora', title: 'Nascimento e chamado em Zorá', desc: 'Consagrado nazireu antes do nascimento para começar a livrar Israel da Filístia.', ref: 'Juízes 13:2-25', source: 'bible' },
      { year: -1078, approx: true, place: 'neguebe', subplace: 'zora', title: 'Dalila e a perda da força', desc: 'No vale de Soreque, revela o segredo do seu voto nazireu e é capturado pelos filisteus.', ref: 'Juízes 16:4-21', source: 'bible' },
      { year: -1075, approx: true, place: 'neguebe', subplace: 'gaza', title: 'Queda do templo de Dagom em Gaza', desc: 'Cego e cativo em Gaza, ora pela última vez e derruba as colunas do templo de Dagom.', ref: 'Juízes 16:21-30', source: 'bible' }
    ]
  },
  {
    id: 'rute', name: 'Rute', short: 'Rute', initials: 'RT', testament: 'ot',
    role: 'juiz_rei', icon: 'scroll', color: '#be4b78', anchor: false,
    corpus: ['historicos'],
    bio: 'Moabita fiel a Noemi que migrou para Belém e entrou na linhagem de Davi e de Jesus.',
    events: [
      { year: -1120, approx: true, place: 'moabe', subplace: 'moabe', title: 'Voto de fidelidade em Moabe', desc: '“O teu povo é o meu povo, o teu Deus é o meu Deus.”', ref: 'Rute 1:16-18', source: 'bible' },
      { year: -1118, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Colheita e resgate em Belém', desc: 'Colhe espigas nos campos de Boaz e casa-se com ele em Belém.', ref: 'Rute 2–4', source: 'bible' },
      { year: -1115, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Nascimento de Obede', desc: 'Nasce o avô do rei Davi em Belém de Judá.', ref: 'Rute 4:13-17', source: 'bible' }
    ]
  },
  {
    id: 'ana', name: 'Ana (mãe de Samuel)', short: 'Ana', initials: 'AA', testament: 'ot',
    role: 'juiz_rei', icon: 'star', color: '#9d174d', anchor: false,
    corpus: ['historicos'],
    bio: 'Mãe fiel do profeta Samuel; sua oração em Siló e seu cântico de louvor inspiraram gerações em Israel.',
    events: [
      { year: -1100, approx: true, place: 'benjamim_efraim', subplace: 'rama', title: 'Oração e voto em Ramá e Siló', desc: 'Em angústia por não ter filhos, ora fervorosamente e promete dedicar o menino ao Senhor.', ref: '1 Samuel 1:1-20', source: 'bible' },
      { year: -1095, approx: true, place: 'benjamim_efraim', subplace: 'silo', title: 'Dedicação de Samuel e cântico em Siló', desc: 'Apresenta Samuel ao sacerdote Eli e entoa um cântico profético de exaltação à justiça divina.', ref: '1 Samuel 1:24-28; 2:1-10', source: 'bible' }
    ]
  },
  {
    id: 'samuel', name: 'Samuel', short: 'Samuel', initials: 'SM', testament: 'ot',
    role: 'juiz_rei', icon: 'flame', color: '#6d4c41', anchor: false,
    corpus: ['historicos'],
    bio: 'Último juiz e grande profeta de transição; ungiu os dois primeiros reis, Saul e Davi.',
    events: [
      { year: -1095, approx: true, place: 'benjamim_efraim', subplace: 'silo', title: 'Chamado infantil em Siló', desc: 'Dedicado por Ana, serve sob Eli e ouve a voz de Deus no santuário.', ref: '1 Samuel 1–3', source: 'bible' },
      { year: -1080, approx: true, place: 'neguebe', subplace: 'asdode', title: 'A Arca capturada na Filístia', desc: 'Após a derrota em Afeque, a Arca é levada a Asdode e devolvida pelos filisteus após o colapso de Dagom.', ref: '1 Samuel 4–6', source: 'bible' },
      { year: -1079, approx: true, place: 'benjamim_efraim', subplace: 'quiriate_jearim', title: 'A Arca em Quiriate-Jearim', desc: 'Após o retorno da Filístia, a Arca da Aliança permanece 20 anos na casa de Abinadabe.', ref: '1 Samuel 7:1-2', source: 'bible' },
      { year: -1050, approx: true, place: 'benjamim_efraim', subplace: 'rama', title: 'Ministério em Ramá e unção de Saul', desc: 'Julga Israel em circuito e unge Saul como primeiro rei.', ref: '1 Samuel 7:15-17; 10:1', source: 'bible' },
      { year: -1050, approx: true, place: 'benjamim_efraim', subplace: 'gibea', title: 'Proclamação de Saul como rei em Gibea', desc: 'Apresenta Saul ao povo em Mispá e confirma as leis do reino em Gibea.', ref: '1 Samuel 10:17-26', source: 'bible' },
      { year: -1025, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Unção secreta de Davi em Belém', desc: 'Vai à casa de Jessé e unge o jovem pastor Davi.', ref: '1 Samuel 16:1-13', source: 'bible' },
      { year: -1015, approx: true, place: 'benjamim_efraim', subplace: 'rama', title: 'Abrigo a Davi e morte em Ramá', desc: 'Protege Davi em Naiote e é chorado por todo Israel em Ramá.', ref: '1 Samuel 19:18; 25:1', source: 'bible' }
    ]
  },
  {
    id: 'saul', name: 'Saul', short: 'Saul', initials: 'SL', testament: 'ot',
    role: 'juiz_rei', icon: 'crown', color: '#7c2d12', anchor: false,
    corpus: ['historicos'],
    bio: 'Primeiro rei de Israel, da tribo de Benjamim; começou bem mas sucumbiu ao ciúme de Davi.',
    events: [
      { year: -1050, approx: true, place: 'benjamim_efraim', subplace: 'gibea', title: 'Coroação e sede em Gibea', desc: 'Ungido por Samuel, estabelece sua corte militar em Gibea.', ref: '1 Samuel 10:24-26', source: 'bible' },
      { year: -1024, approx: true, place: 'hebrom_belem', subplace: 'vale_ela', title: 'Vale de Elá e chegada de Davi', desc: 'Davi vence Golias e passa a servir na corte real de Saul.', ref: '1 Samuel 17–18', source: 'bible' },
      { year: -1016, approx: true, place: 'deserto_judeia', subplace: 'adulao', title: 'Perseguição a Davi em En-Gedi', desc: 'Caça Davi pelo deserto da Judeia e tem sua vida poupada na caverna.', ref: '1 Samuel 24:1-22', source: 'bible' },
      { year: -1010, approx: true, place: 'galileia', subplace: 'jezreel', title: 'Batalha do Monte Gilboa', desc: 'Cai em batalha contra os filisteus junto com Jônatas.', ref: '1 Samuel 31:1-6', source: 'bible' }
    ]
  },
  {
    id: 'jonatas', name: 'Jônatas', short: 'Jônatas', initials: 'JÔ', testament: 'ot',
    role: 'juiz_rei', icon: 'crown', color: '#0d9488', anchor: false,
    corpus: ['historicos'],
    bio: 'Filho primogênito do rei Saul; guerreiro valente e amigo leal que firmou aliança de fidelidade com Davi.',
    events: [
      { year: -1020, approx: true, place: 'benjamim_efraim', subplace: 'gibea', title: 'Aliança de amizade com Davi em Gibea', desc: 'Reconhece o chamado de Deus sobre Davi, entrega-lhe sua túnica e armas e o protege da fúria de Saul.', ref: '1 Samuel 18:1-4; 20:1-42', source: 'bible' },
      { year: -1016, approx: true, place: 'deserto_judeia', subplace: 'adulao', title: 'Fortalece Davi em Hores (Deserto de Zife)', desc: 'Vai ao encontro de Davi no deserto da Judeia e “lhe fortaleceu a confiança em Deus”.', ref: '1 Samuel 23:16-18', source: 'bible' },
      { year: -1010, approx: true, place: 'galileia', subplace: 'jezreel', title: 'Morte ao lado de Saul no Monte Gilboa', desc: 'Tomba com seu pai na batalha contra os filisteus; Davi entoa por ele o Cântico do Arco.', ref: '1 Samuel 31:1-6; 2 Samuel 1:17-27', source: 'bible' }
    ]
  },
  {
    id: 'davi', name: 'Davi', short: 'Davi', initials: 'DV', testament: 'ot',
    role: 'juiz_rei', icon: 'crown', color: '#b45309', anchor: true,
    corpus: ['historicos', 'poeticos'],
    bio: 'Pastor de Belém, salmista e maior rei de Israel; conquistou Jerusalém como capital.',
    events: [
      { year: -1025, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Ungido por Samuel em Belém', desc: 'O caçula de Jessé é ungido rei ainda adolescente.', ref: '1 Samuel 16:11-13', source: 'bible' },
      { year: -1024, approx: true, place: 'hebrom_belem', subplace: 'vale_ela', title: 'Davi e Golias no Vale de Elá', desc: 'Enfrenta o gigante filisteu Golias com uma funda e cinco pedras lisas em nome do Senhor dos Exércitos.', ref: '1 Samuel 17:45-50', source: 'bible' },
      { year: -1020, approx: true, place: 'benjamim_efraim', subplace: 'gibea', title: 'Na corte de Saul em Gibea', desc: 'Toca harpa, vence batalhas e firma amizade com Jônatas.', ref: '1 Samuel 18:1-5', source: 'bible' },
      { year: -1016, approx: true, place: 'deserto_judeia', subplace: 'adulao', title: 'Fugitivo em Adulão e En-Gedi', desc: 'Refugia-se nas cavernas da Judeia e poupa a vida de Saul.', ref: '1 Samuel 22–24', source: 'bible', books: ['Salmos (caverna)'] },
      { year: -1015, approx: true, place: 'benjamim_efraim', subplace: 'rama', title: 'Abrigo com Samuel em Ramá', desc: 'Ao fugir de Saul, busca refúgio com Samuel em Naiote de Ramá.', ref: '1 Samuel 19:18-24', source: 'bible' },
      { year: -1012, approx: true, place: 'neguebe', subplace: 'ziclague', title: 'Exílio em Ziclague (Filístia)', desc: 'Abriga seus 600 homens na fronteira sul até a morte de Saul.', ref: '1 Samuel 27:5-7', source: 'bible' },
      { year: -1010, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Rei de Judá em Hebrom', desc: 'Reina 7 anos e meio em Hebrom antes de unificar todas as tribos.', ref: '2 Samuel 2:1-4', source: 'bible' },
      { year: -1003, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Conquista de Jerusalém (Sião)', desc: 'Toma a fortaleza de Jebus e estabelece Jerusalém como capital do reino unido.', ref: '2 Samuel 5:1-12', source: 'bible', books: ['Salmos de Sião'] },
      { year: -1000, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Chegada da Arca e Aliança Davídica', desc: 'Conduz a Arca da Aliança a Jerusalém em júbilo e recebe de Deus a promessa de um trono eterno.', ref: '2 Samuel 6:12-19; 7:1-17; 1 Crônicas 15–17', source: 'bible' },
      { year: -995, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Profeta Natã, arrependimento e Salmo 51', desc: 'Confrontado pelo profeta Natã após pecar contra Urias e Bate-Seba, Davi se arrepende e compõe o Salmo 51 (“Cria em mim, ó Deus, um coração puro”).', ref: '2 Samuel 12:1-13; Salmos 51:1-12', source: 'bible' },
      { year: -979, approx: true, place: 'moabe', subplace: 'maanaim', title: 'Revolta de Absalão e refúgio em Maanaim', desc: 'Cruza o Jordão até Gileade fugindo da rebelião de Absalão antes de retornar vitorioso a Jerusalém.', ref: '2 Samuel 15–19', source: 'bible' },
      { year: -970, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Sucessão a Salomão', desc: 'Consagra Salomão rei e prepara os planos do Templo em Jerusalém.', ref: '1 Reis 1–2; 1 Crônicas 28–29', source: 'bible' }
    ]
  },
  {
    id: 'nata', name: 'Natã (Profeta)', short: 'Natã', initials: 'NT', testament: 'ot',
    role: 'profeta', icon: 'flame', color: '#9f1239', anchor: false,
    corpus: ['historicos'],
    bio: 'Profeta da corte de Davi; anunciou a Aliança Davídica, confrontou o rei com a parábola da ovelha e ungiu Salomão.',
    events: [
      { year: -1000, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Anúncio da Aliança Davídica', desc: 'Transmite a Davi a promessa divina de uma dinastia eterna em Jerusalém.', ref: '2 Samuel 7:1-17', source: 'bible' },
      { year: -995, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Parábola da ovelha diante de Davi', desc: 'Confronta o rei com coragem (“Tu és esse homem!”) e anuncia o perdão após o arrependimento.', ref: '2 Samuel 12:1-14', source: 'bible' },
      { year: -970, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Unção de Salomão em Giom', desc: 'Atua decisivamente ao lado de Bate-Seba e Zadoque para confirmar Salomão como sucessor de Davi.', ref: '1 Reis 1:22-40', source: 'bible' }
    ]
  },
  {
    id: 'salomao', name: 'Salomão', short: 'Salomão', initials: 'SO', testament: 'ot',
    role: 'juiz_rei', icon: 'crown', color: '#ca8a04', anchor: false,
    corpus: ['historicos', 'poeticos'],
    bio: 'Filho de Davi, célebre pela sabedoria e pela construção do Primeiro Templo em Jerusalém.',
    aliases: ['Jedidias'],
    nameNote: 'Recebeu pelo profeta Natã o nome Jedidias, “amado do Senhor” (2 Samuel 12:25).',
    events: [
      { year: -970, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Coroação na fonte de Giom', desc: 'Assume o trono unido de Israel ainda jovem.', ref: '1 Reis 1:38-40', source: 'bible' },
      { year: -968, approx: true, place: 'benjamim_efraim', subplace: 'gibeom', title: 'Sonho em Gibeom', desc: 'Pede a Deus um coração sábio para governar o povo.', ref: '1 Reis 3:4-14', source: 'bible' },
      { year: -967, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'O Julgamento de Salomão', desc: 'Com sabedoria dada por Deus, discerne a verdadeira mãe diante de todo Israel.', ref: '1 Reis 3:16-28', source: 'bible' },
      { year: -966, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Construção e dedicação do Templo', desc: 'Ergue o Templo no Monte Moriá e o dedica em solene oração.', ref: '1 Reis 6–8', source: 'bible', books: ['Provérbios', 'Eclesiastes', 'Cânticos'] },
      { year: -955, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Visita da Rainha de Sabá', desc: 'A rainha de Sabá viaja de terras distantes a Jerusalém para provar a sabedoria de Salomão — episódio citado por Jesus em Mateus 12:42.', ref: '1 Reis 10:1-13; Mateus 12:42', source: 'bible' },
      { year: -930, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Fim do Reino Unido', desc: 'Após 40 anos de reinado, sua morte antecede a divisão em Israel e Judá.', ref: '1 Reis 11:41-43', source: 'bible' }
    ]
  },
  {
    id: 'elias', name: 'Elias', short: 'Elias', initials: 'EL', testament: 'ot',
    role: 'profeta', icon: 'flame', color: '#dc2626', anchor: true,
    corpus: ['historicos'],
    bio: 'Profeta tisbita do Reino do Norte que desafiou os profetas de Baal no Monte Carmelo.',
    events: [
      { year: -870, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Anúncio da seca ao rei Acabe', desc: 'Confronta a idolatria em Samaria e anuncia três anos sem chuva.', ref: '1 Reis 17:1', source: 'bible' },
      { year: -870, approx: true, place: 'moabe', subplace: 'querite', title: 'Riacho de Querite (alimentado pelos corvos)', desc: 'Esconde-se a leste do Jordão durante a seca, onde é sustentado diariamente junto ao ribeiro.', ref: '1 Reis 17:2-7', source: 'bible' },
      { year: -869, approx: true, place: 'fenicia_damasco', subplace: 'sarepta', title: 'Viúva de Sarepta (Fenícia)', desc: 'Multiplicação da farinha e do azeite e ressurreição do filho da viúva.', ref: '1 Reis 17:8-24', source: 'bible' },
      { year: -867, approx: true, place: 'galileia', subplace: 'carmelo', title: 'Fogo no Monte Carmelo', desc: 'Desafio aos 450 profetas de Baal e fim da seca.', ref: '1 Reis 18:19-45', source: 'bible' },
      { year: -866, approx: true, place: 'sinai', subplace: 'monte_sinai', title: 'Brisa suave no Monte Horebe', desc: 'Foge de Jezabel até o Sinai e recebe a missão de ungir Eliseu.', ref: '1 Reis 19:8-18', source: 'bible' },
      { year: -865, approx: true, place: 'galileia', subplace: 'jezreel', title: 'Chamado de Eliseu em Abel-Meolá', desc: 'Retornando do Horebe, lança seu manto profético sobre Eliseu enquanto este arava o campo.', ref: '1 Reis 19:19-21', source: 'bible' },
      { year: -852, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Arrebatamento junto ao Jordão', desc: 'Atravessa o Jordão com Eliseu e é levado em redemoinho de fogo.', ref: '2 Reis 2:1-12', source: 'bible' }
    ]
  },
  {
    id: 'eliseu', name: 'Eliseu', short: 'Eliseu', initials: 'ES', testament: 'ot',
    role: 'profeta', icon: 'flame', color: '#ea580c', anchor: false,
    corpus: ['historicos'],
    bio: 'Discípulo e sucessor de Elias; realizou inúmeros milagres entre o Jordão, Samaria e Damasco.',
    events: [
      { year: -865, approx: true, place: 'galileia', subplace: 'jezreel', title: 'Chamado enquanto arava', desc: 'Elias lança o manto sobre Eliseu em Abel-Meolá.', ref: '1 Reis 19:19-21', source: 'bible' },
      { year: -852, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Porção dobrada junto ao Jordão', desc: 'Recebe o manto de Elias e abre as águas do Jordão.', ref: '2 Reis 2:9-15', source: 'bible' },
      { year: -848, approx: true, place: 'galileia', subplace: 'jezreel', title: 'A mulher sunamita em Suném', desc: 'Hospedado em Suném no vale de Jezreel, promete um filho à sunamita e depois o devolve à vida.', ref: '2 Reis 4:8-37', source: 'bible' },
      { year: -848, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Cura do general Naamã', desc: 'De sua casa em Samaria, orienta o comandante sírio Naamã a banhar-se sete vezes no Rio Jordão.', ref: '2 Reis 5:1-19', source: 'bible' },
      { year: -845, approx: true, place: 'samaria_cesareia', subplace: 'dota', title: 'Cerco de Dotã e os carros de fogo', desc: 'Com o exército sírio cercando Dotã, ora para que o servo veja os montes cheios de cavalos e carros de fogo.', ref: '2 Reis 6:13-17', source: 'bible' },
      { year: -842, approx: true, place: 'fenicia_damasco', subplace: 'damasco', title: 'Visita profética a Damasco', desc: 'Anuncia a Hazael seu reinado sobre a Síria.', ref: '2 Reis 8:7-15', source: 'bible' },
      { year: -798, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Ministério final em Samaria', desc: 'Aconselha reis de Israel e morre em idade avançada.', ref: '2 Reis 13:14-20', source: 'bible', dashed: true }
    ]
  },
  {
    id: 'naama', name: 'Naamã', short: 'Naamã', initials: 'NA', testament: 'ot',
    role: 'profeta', icon: 'shield', color: '#0891b2', anchor: false,
    corpus: ['historicos'],
    bio: 'Comandante do exército da Síria curado da lepra no Rio Jordão pela palavra do profeta Eliseu, passando a confessar o Deus de Israel.',
    events: [
      { year: -848, approx: true, place: 'fenicia_damasco', subplace: 'damasco', title: 'Comandante da Síria e a jovem israelita', desc: 'Em Damasco, ouve de uma menina cativa de Israel que há um profeta em Samaria capaz de curá-lo.', ref: '2 Reis 5:1-5', source: 'bible' },
      { year: -848, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Diante da casa de Eliseu em Samaria', desc: 'Chega com carros e presentes à porta de Eliseu e recebe a ordem humilde de mergulhar no Jordão.', ref: '2 Reis 5:6-12', source: 'bible' },
      { year: -848, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Cura nas águas do Rio Jordão', desc: 'Mergulha sete vezes no Jordão, tem a pele restaurada como a de uma criança e confessa que só há Deus em Israel.', ref: '2 Reis 5:13-19', source: 'bible' }
    ]
  },
  {
    id: 'jonas', name: 'Jonas', short: 'Jonas', initials: 'JN', testament: 'ot',
    role: 'profeta', icon: 'scroll', color: '#0284c7', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Profeta da Galileia enviado à capital assíria Nínive para pregar o arrependimento.',
    events: [
      { year: -780, approx: true, place: 'galileia', subplace: 'gath_hepher', title: 'Profeta em Gate-Héfer (Galileia)', desc: 'Profetiza restauração de fronteiras nos dias de Jeroboão II.', ref: '2 Reis 14:25', source: 'bible' },
      { year: -760, approx: true, place: 'neguebe', subplace: 'jope', title: 'Embarque em Jope rumo a Társis', desc: 'Tenta fugir do chamado pelo Mediterrâneo, enfrenta a tempestade e o grande peixe.', ref: 'Jonas 1–2', source: 'bible' },
      { year: -759, approx: true, place: 'ninive', subplace: 'ninive', title: 'Pregação em Nínive', desc: 'A capital assíria se arrepende do rei ao povo diante de sua mensagem.', ref: 'Jonas 3–4', source: 'bible', books: ['Jonas'] }
    ]
  },
  {
    id: 'amos', name: 'Amós', short: 'Amós', initials: 'AM', testament: 'ot',
    role: 'profeta', icon: 'scroll', color: '#b45309', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Pastor e cultivador de sicômoros de Tecoa, enviado a denunciar a injustiça social e a falsa religiosidade em Betel e Samaria.',
    events: [
      { year: -762, approx: true, place: 'hebrom_belem', subplace: 'tecoa', title: 'Chamado entre os pastores de Tecoa', desc: 'Pastor e cultivador de sicômoros de Tecoa, próximo a Belém, chamado para profetizar ao Reino do Norte.', ref: 'Amós 1:1; 7:14-15', source: 'bible' },
      { year: -760, approx: true, place: 'benjamim_efraim', subplace: 'betel', title: 'Denúncia da injustiça em Betel e Samaria', desc: 'Proclama em Betel nos dias de Jeroboão II: “corra o juízo como as águas, e a justiça como ribeiro perene”.', ref: 'Amós 5:24; 7:10-13', source: 'bible', books: ['Amós'] }
    ]
  },
  {
    id: 'oseias', name: 'Oséias', short: 'Oséias', initials: 'OS', testament: 'ot',
    role: 'profeta', icon: 'scroll', color: '#0e7490', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Profeta do Reino do Norte que retratou o amor fiel de Deus por Israel através de sua própria família.',
    events: [
      { year: -750, approx: true, place: 'galileia', subplace: 'jezreel', title: 'Ministério em Jezreel e Samaria', desc: 'Inicia sua pregação nos dias de Jeroboão II anunciando juízo e restauração.', ref: 'Oséias 1:1-4', source: 'bible', books: ['Oséias'] },
      { year: -725, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Apelo final antes da queda', desc: 'Clama pelo arrependimento de Efraim às vésperas da invasão assíria.', ref: 'Oséias 11–14', source: 'bible' }
    ]
  },
  {
    id: 'miqueias', name: 'Miqueias', short: 'Miqueias', initials: 'MC', testament: 'ot',
    role: 'profeta', icon: 'scroll', color: '#9a3412', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Profeta contemporâneo de Isaías nas colinas de Judá; denunciou opressão e anunciou o nascimento do Messias em Belém.',
    events: [
      { year: -735, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Profeta de Moresete e a promessa de Belém', desc: 'Contemporâneo de Isaías nas colinas de Judá; anuncia que o governante de Israel nasceria em Belém Efrata.', ref: 'Miqueias 1:1; 5:2', source: 'bible', books: ['Miqueias'] },
      { year: -715, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Exortação à justiça nos dias de Ezequias', desc: 'Convoca Judá a praticar a justiça, amar a misericórdia e andar humildemente com Deus, comovendo o rei Ezequias (cf. Jeremias 26:18).', ref: 'Miqueias 6:8; Jeremias 26:18', source: 'bible' }
    ]
  },
  {
    id: 'isaias', name: 'Isaías', short: 'Isaías', initials: 'IA', testament: 'ot',
    role: 'profeta', icon: 'scroll', color: '#7e22ce', anchor: false,
    corpus: ['profetas_maiores'],
    bio: 'Profeta da corte de Jerusalém durante a expansão assíria; autor de grandes profecias messiânicas.',
    events: [
      { year: -740, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Visão no Templo (morte de Uzias)', desc: '“Eis-me aqui, envia-me a mim”; inicia 40+ anos de ministério em Judá.', ref: 'Isaías 6:1-8', source: 'bible', books: ['Isaías'] },
      { year: -734, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Sinal de Emanuel ao rei Acaz', desc: 'Encoraja Judá durante a crise siro-efraimita.', ref: 'Isaías 7:1-14', source: 'bible' },
      { year: -701, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Cerco de Senaqueribe e Ezequias', desc: 'Apoia o rei Ezequias quando a Assíria cerca Jerusalém e a cidade é livrada.', ref: 'Isaías 36–37', source: 'bible' },
      { year: -681, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Anos finais em Jerusalém', desc: 'Tradição judaica associa seu martírio ao reinado de Manassés.', ref: 'Tradição / Hebreus 11:37', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'ezequias', name: 'Ezequias', short: 'Ezequias', initials: 'EK', testament: 'ot',
    role: 'juiz_rei', icon: 'crown', color: '#b45309', anchor: false,
    corpus: ['historicos'],
    bio: 'Rei reformador de Judá que reabriu o Templo, construiu o túnel de Siloé e orou com Isaías no cerco de Senaqueribe.',
    events: [
      { year: -715, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Reforma e reabertura do Templo', desc: 'Purifica o santuário em Jerusalém e restaura a celebração nacional da Páscoa.', ref: '2 Crônicas 29–31', source: 'bible' },
      { year: -701, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Túnel de Siloé e cerco de Senaqueribe', desc: 'Assegura a água de Jerusalém e busca oração junto a Isaías até o livramento da Assíria.', ref: '2 Reis 18–19; Isaías 36–37', source: 'bible' },
      { year: -687, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Cura e últimos anos em Judá', desc: 'Após doença grave, recebe quinze anos extras de vida e encerra seu reinado em Jerusalém.', ref: '2 Reis 20:1-21', source: 'bible' }
    ]
  },
  {
    id: 'josias', name: 'Josias', short: 'Josias', initials: 'JY', testament: 'ot',
    role: 'juiz_rei', icon: 'crown', color: '#9a3412', anchor: false,
    corpus: ['historicos'],
    bio: 'Rei reformador de Judá coroado aos 8 anos; redescobriu o Livro da Lei no Templo e renovou a aliança em Jerusalém.',
    events: [
      { year: -640, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Coroação em Jerusalém aos 8 anos', desc: 'Assume o trono de Judá ainda criança; em seus dias iniciam-se os ministérios de Sofonias e Jeremias.', ref: '2 Reis 22:1-2; Jeremias 1:2; Sofonias 1:1', source: 'bible' },
      { year: -622, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Redescoberta do Livro da Lei e reforma', desc: 'No 18º ano de seu reinado, o sacerdote Hilquias encontra o Livro da Lei no Templo; Josias lidera uma profunda renovação espiritual em Judá.', ref: '2 Reis 22:8-13; 23:1-3; 2 Crônicas 34', source: 'bible' },
      { year: -609, approx: false, place: 'galileia', subplace: 'megido', title: 'Páscoa solene e batalha de Megido', desc: 'Após celebrar uma Páscoa marcante em Jerusalém, enfrenta o faraó Neco II na planície de Megido (Jezreel) e morre em combate.', ref: '2 Reis 23:21-29; 2 Crônicas 35:1-24', source: 'bible' }
    ]
  },
  {
    id: 'naum_sofonias', name: 'Naum & Sofonias', short: 'Naum & Sof.', initials: 'NS', testament: 'ot',
    role: 'profeta', icon: 'scroll', color: '#6d28d9', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Profetas do fim do século VII a.C.: Sofonias clamou por reforma em Jerusalém e Naum anunciou a queda de Nínive.',
    events: [
      { year: -630, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Sofonias clama por reforma nos dias de Josias', desc: 'Em Jerusalém, Sofonias adverte sobre o Dia do Senhor e anuncia restauração para o remanescente fiel.', ref: 'Sofonias 1:1; 3:14-17', source: 'bible', books: ['Sofonias'] },
      { year: -622, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Sofonias apoia a reforma de Josias', desc: 'Sua mensagem de arrependimento ecoa na reforma espiritual iniciada pelo rei Josias em Jerusalém.', ref: 'Sofonias 1:1; 2 Reis 22–23', source: 'bible' },
      { year: -612, approx: true, place: 'ninive', subplace: 'ninive', title: 'Oráculo de Naum e a queda de Nínive', desc: 'Cerca de um século após Jonas, Naum anuncia o juízo sobre a opressão assíria, cumprido na queda de Nínive em 612 a.C.', ref: 'Naum 1:1-7; 3:1-7', source: 'bible', books: ['Naum'] }
    ]
  },
  {
    id: 'habacuque', name: 'Habacuque', short: 'Habacuque', initials: 'HB', testament: 'ot',
    role: 'profeta', icon: 'scroll', color: '#86198f', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Profeta de Judá que dialogou com Deus sobre a justiça e proclamou: “o justo viverá pela sua fé”.',
    events: [
      { year: -607, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Clamor diante dos caldeus', desc: 'Questiona a violência em Judá e ouve a resposta divina sobre a ascensão babilônica.', ref: 'Habacuque 1–2', source: 'bible', books: ['Habacuque'] },
      { year: -605, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Cântico de confiança em Jerusalém', desc: '“Ainda que a figueira não floresça...” — ora pela renovação em meio à crise.', ref: 'Habacuque 3:17-19', source: 'bible' }
    ]
  },
  {
    id: 'jeremias', name: 'Jeremias', short: 'Jeremias', initials: 'JR', testament: 'ot',
    role: 'exilio', icon: 'scroll', color: '#9f1239', anchor: true,
    corpus: ['profetas_maiores'],
    bio: 'O “profeta chorão” que testemunhou a queda de Jerusalém em 586 a.C. e foi levado ao Egito.',
    events: [
      { year: -627, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Chamado em Anatote / Jerusalém', desc: 'Chamado jovem no 13º ano de Josias para advertir Judá.', ref: 'Jeremias 1:1-10', source: 'bible', books: ['Jeremias'] },
      { year: -622, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Reforma do Livro da Lei nos dias de Josias', desc: 'Acompanha a renovação da aliança em Jerusalém após a redescoberta da Lei no Templo.', ref: 'Jeremias 1:2; 2 Reis 22–23', source: 'bible' },
      { year: -605, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Profecia dos 70 anos e rolo de Baruque', desc: 'Anuncia o exílio babilônico no mesmo ano em que Daniel é deportado.', ref: 'Jeremias 25:11; 36', source: 'bible' },
      { year: -586, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Queda de Jerusalém e Lamentações', desc: 'Libertado da cisterna; chora a destruição do Templo por Nabucodonosor.', ref: 'Jeremias 39; Lamentações', source: 'bible', books: ['Lamentações'] },
      { year: -582, approx: true, place: 'egito', subplace: 'tafnes', title: 'Levado à força para Tafnes (Egito)', desc: 'Profetiza no Egito no mesmo período em que Daniel serve na Babilônia.', ref: 'Jeremias 43:5-13', source: 'bible' }
    ]
  },
  {
    id: 'ezequiel', name: 'Ezequiel', short: 'Ezequiel', initials: 'EQ', testament: 'ot',
    role: 'exilio', icon: 'flame', color: '#1e40af', anchor: false,
    corpus: ['profetas_maiores'],
    bio: 'Sacerdote e profeta deportado para a Babilônia; anunciou o vale de ossos secos e a glória restaurada.',
    events: [
      { year: -597, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Deportação com o rei Joaquim', desc: 'Levado de Jerusalém ao exílio babilônico onze anos antes da queda final.', ref: '2 Reis 24:14; Ezequiel 1:2', source: 'bible' },
      { year: -593, approx: false, place: 'ur_babilonia', subplace: 'rio_quebar', title: 'Chamado junto ao rio Quebar', desc: 'Tem a visão do trono celestial e é constituído atalaia para os exilados.', ref: 'Ezequiel 1:1-3; 3:17', source: 'bible', books: ['Ezequiel'] },
      { year: -573, approx: false, place: 'ur_babilonia', subplace: 'rio_quebar', title: 'Vale de ossos secos e novo templo', desc: 'Recebe promessas de renovação espiritual e da cidade “O Senhor Está Ali”.', ref: 'Ezequiel 37; 40–48', source: 'bible' }
    ]
  },
  {
    id: 'daniel', name: 'Daniel', short: 'Daniel', initials: 'DN', testament: 'ot',
    role: 'exilio', icon: 'scroll', color: '#1d4ed8', anchor: true,
    corpus: ['profetas_maiores'],
    bio: 'Jovem nobre de Judá deportado à Babilônia; estadista e profeta sob Nabucodonosor, Dario e Ciro.',
    aliases: ['Beltessazar'],
    nameNote: 'Recebeu na corte babilônica o nome Beltessazar (Daniel 1:7).',
    events: [
      { year: -605, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Primeira deportação de Jerusalém', desc: 'Levado adolescente por Nabucodonosor no 3º ano de Jeoaquim.', ref: 'Daniel 1:1-6', source: 'bible' },
      { year: -605, approx: false, place: 'ur_babilonia', subplace: 'babilonia', title: 'Propósito no coração na corte da Babilônia', desc: 'Com seus três amigos, recusa contaminar-se com as iguarias do rei e recebe sabedoria extraordinária.', ref: 'Daniel 1:8-20', source: 'bible' },
      { year: -603, approx: false, place: 'ur_babilonia', subplace: 'babilonia', title: 'Estátua de Nabucodonosor', desc: 'Interpreta o sonho dos impérios e torna-se conselheiro real na Babilônia.', ref: 'Daniel 2:1-49', source: 'bible' },
      { year: -586, approx: true, place: 'ur_babilonia', subplace: 'babilonia', title: 'A Fornalha Ardente (Daniel 3)', desc: 'No império de Nabucodonosor, seus três amigos são lançados na fornalha por recusar a estátua de ouro e são livrados ilesos.', ref: 'Daniel 3:1-30', source: 'bible' },
      { year: -582, approx: true, place: 'ur_babilonia', subplace: 'babilonia', title: 'Fidelidade no auge da Babilônia', desc: 'Enquanto Jeremias profetiza no Egito, Daniel testemunha no coração do império.', ref: 'Daniel 4', source: 'bible', dashed: true },
      { year: -539, approx: false, place: 'ur_babilonia', subplace: 'babilonia', title: 'Escrita na parede diante de Belsazar', desc: 'Interpreta a inscrição misteriosa no banquete real na noite da queda da Babilônia.', ref: 'Daniel 5:1-31', source: 'bible', books: ['Daniel'] },
      { year: -538, approx: false, place: 'ur_babilonia', subplace: 'babilonia', title: 'Livramento na cova dos leões sob Dario', desc: 'Mantém suas orações três vezes ao dia e é guardado ileso pelo anjo na cova dos leões.', ref: 'Daniel 6:1-28', source: 'bible' },
      { year: -536, approx: false, place: 'susa', subplace: 'susa', title: 'Visões junto ao Tigre e em Susã', desc: 'Recebe as visões finais no 3º ano de Ciro, rei da Pérsia.', ref: 'Daniel 8:2; 10:1-4', source: 'bible' }
    ]
  },
  {
    id: 'sadraque_mesaque_abedenego', name: 'Sadraque, Mesaque & Abede-Nego', short: 'Sadraque & Cia', initials: 'SQ', testament: 'ot',
    role: 'exilio', icon: 'flame', color: '#ea580c', anchor: false,
    corpus: ['profetas_maiores'],
    bio: 'Três jovens nobres de Judá (Hananias, Misael e Azarias) deportados com Daniel; testemunharam o livramento na Fornalha Ardente.',
    aliases: ['Hananias', 'Misael', 'Azarias'],
    nameNote: 'Seus nomes hebraicos originais eram Hananias, Misael e Azarias (Daniel 1:6-7).',
    events: [
      { year: -605, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Deportados de Jerusalém com Daniel', desc: 'Levados jovens à Babilônia, mantêm-se fiéis a Deus desde a mesa do palácio real.', ref: 'Daniel 1:3-7', source: 'bible' },
      { year: -586, approx: true, place: 'ur_babilonia', subplace: 'babilonia', title: 'Livramento na Fornalha Ardente', desc: 'Recusam adorar a estátua de ouro de Nabucodonosor e saem ilesos do fogo diante de todo o império.', ref: 'Daniel 3:1-30', source: 'bible' }
    ]
  },
  {
    id: 'joel_obadias', name: 'Joel & Obadias', short: 'Joel & Ob.', initials: 'JL', testament: 'ot',
    role: 'exilio', icon: 'flame', color: '#be123c', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Joel anunciou o derramamento do Espírito (citado em Pentecostes) e Obadias proclamou o juízo sobre Edom e a soberania do Senhor.',
    events: [
      { year: -590, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Joel e a promessa do derramamento do Espírito', desc: 'Diante de uma praga devastadora em Judá (datação aberta entre estudiosos), Joel convoca ao arrependimento e anuncia o derramamento do Espírito citado por Pedro no Pentecostes.', ref: 'Joel 1:1-4; 2:12-13, 28-32', source: 'bible', books: ['Joel'] },
      { year: -586, approx: true, place: 'moabe', subplace: 'edom_seir', title: 'Obadias: juízo sobre Edom e o Reino do Senhor', desc: 'No livro mais breve do Antigo Testamento, Obadias denuncia a hostilidade de Edom na queda de Jerusalém e assegura que “o reino será do Senhor”.', ref: 'Obadias 1:1-15, 21', source: 'bible', books: ['Obadias'] }
    ]
  },
  {
    id: 'ester', name: 'Ester', short: 'Ester', initials: 'ET', testament: 'ot',
    role: 'exilio', icon: 'crown', color: '#a21caf', anchor: false,
    corpus: ['historicos'],
    bio: 'Jovem judia elevada a rainha da Pérsia em Susã; salvou seu povo do decreto de Hamã.',
    aliases: ['Hadassa'],
    nameNote: 'Seu nome hebraico original era Hadassa (Ester 2:7).',
    events: [
      { year: -479, approx: false, place: 'susa', subplace: 'susa', title: 'Coroada rainha na cidadela de Susã', desc: 'Sob orientação de Mardoqueu, é escolhida pelo rei Assuero (Xerxes I).', ref: 'Ester 2:16-18', source: 'bible' },
      { year: -474, approx: false, place: 'susa', subplace: 'susa', title: 'Jejum e banquete diante de Assuero e Hamã', desc: 'Convoca três dias de jejum (“Se perecer, pereci”) e expõe a trama de Hamã no banquete real.', ref: 'Ester 4:14-16; 7:1-6', source: 'bible' },
      { year: -474, approx: false, place: 'susa', subplace: 'susa', title: 'Intercessão e livramento de Purim', desc: 'Garante o decreto real de defesa e institui a celebração de Purim pela sobrevivência dos judeus.', ref: 'Ester 8–9', source: 'bible' }
    ]
  },
  {
    id: 'zorobabel', name: 'Zorobabel', short: 'Zorobabel', initials: 'ZB', testament: 'ot',
    role: 'exilio', icon: 'crown', color: '#0369a1', anchor: false,
    corpus: ['historicos', 'profetas_menores'],
    bio: 'Governador de Judá da linhagem de Davi que conduziu o primeiro retorno da Babilônia e reconstruiu o Segundo Templo.',
    events: [
      { year: -538, approx: false, place: 'ur_babilonia', subplace: 'babilonia', title: 'Decreto de Ciro e partida da Babilônia', desc: 'Após o edito de Ciro, lidera a primeira caravana de exilados retornando a Judá com os utensílios do Templo.', ref: 'Esdras 1–2', source: 'bible' },
      { year: -536, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Alicerces do Segundo Templo', desc: 'Ergue o altar e lança os fundamentos da casa do Senhor em Jerusalém ao lado do sumo sacerdote Josué.', ref: 'Esdras 3:1-13', source: 'bible' },
      { year: -520, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Conclusão do Segundo Templo com Ageu e Zacarias', desc: 'Encorajado pelos profetas Ageu e Zacarias (“não por força nem por violência, mas pelo meu Espírito”), retoma e conclui o Templo.', ref: 'Esdras 5:1-2; Ageu 1–2; Zacarias 4:6-9', source: 'bible' }
    ]
  },
  {
    id: 'ageu_zacarias', name: 'Ageu & Zacarias', short: 'Ageu & Zac.', initials: 'AZ', testament: 'ot',
    role: 'exilio', icon: 'flame', color: '#0f766e', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Profetas do retorno da Babilônia que encorajaram a reconstrução do Segundo Templo e anunciaram o Rei humilde.',
    events: [
      { year: -520, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Reconstrução do Segundo Templo (Ageu e Zacarias)', desc: 'No 2º ano do rei persa Dario I, Ageu e Zacarias encorajam Zorobabel e o povo retornado a retomar a obra do Templo em Jerusalém.', ref: 'Esdras 5:1-2; Ageu 1:1-15; Zacarias 1:1-6', source: 'bible', books: ['Ageu', 'Zacarias'] },
      { year: -518, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Visões de Zacarias e a promessa do Rei humilde', desc: 'Zacarias proclama visões de restauração e a profecia messiânica do Rei que entraria em Jerusalém montado num jumentinho.', ref: 'Zacarias 4:6; 6:1-8; 9:9', source: 'bible' }
    ]
  },
  {
    id: 'esdras', name: 'Esdras', short: 'Esdras', initials: 'EZ', testament: 'ot',
    role: 'exilio', icon: 'scroll', color: '#0f766e', anchor: false,
    corpus: ['historicos'],
    bio: 'Escriba e sacerdote que conduziu a segunda caravana de retorno da Babilônia para restaurar a Lei.',
    events: [
      { year: -458, approx: false, place: 'ur_babilonia', subplace: 'babilonia', title: 'Decreto de Artaxerxes na Babilônia', desc: 'Reúne sacerdotes e levitas junto ao rio Aava para a jornada de 4 meses.', ref: 'Esdras 7:1-10; 8:15', source: 'bible' },
      { year: -457, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Reforma espiritual em Jerusalém', desc: 'Chega a Jerusalém e restaura o ensino da Lei de Deus.', ref: 'Esdras 7–10', source: 'bible', books: ['Esdras'] },
      { year: -444, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Leitura pública da Lei com Neemias', desc: 'Lê a Torá na Porta das Águas ao lado de Neemias após a reconstrução dos muros.', ref: 'Neemias 8:1-8', source: 'bible' }
    ]
  },
  {
    id: 'neemias', name: 'Neemias', short: 'Neemias', initials: 'NE', testament: 'ot',
    role: 'exilio', icon: 'shield', color: '#0369a1', anchor: false,
    corpus: ['historicos'],
    bio: 'Copeiro do rei Artaxerxes em Susã que reconstruiu os muros de Jerusalém em 52 dias.',
    events: [
      { year: -445, approx: false, place: 'susa', subplace: 'susa', title: 'Copeiro do rei em Susã', desc: 'Recebe notícias dos muros derrubados, ora e obtém licença de Artaxerxes.', ref: 'Neemias 1–2', source: 'bible' },
      { year: -444, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Muros reconstruídos em 52 dias', desc: 'Lidera a reconstrução e celebra a leitura da Lei com Esdras.', ref: 'Neemias 6:15; 8', source: 'bible', books: ['Neemias'] },
      { year: -433, approx: false, place: 'susa', subplace: 'susa', title: 'Retorno temporário à corte persa', desc: 'Retorna ao rei no 32º ano de Artaxerxes antes de sua segunda visita.', ref: 'Neemias 13:6', source: 'bible' },
      { year: -425, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Segunda reforma em Jerusalém', desc: 'Reorganiza o Templo, o sábado e a comunidade pós-exílica.', ref: 'Neemias 13:7-31', source: 'bible' }
    ]
  },

  {
    id: 'malaquias', name: 'Malaquias', short: 'Malaquias', initials: 'MQ', testament: 'ot',
    role: 'exilio', icon: 'scroll', color: '#0f766e', anchor: false,
    corpus: ['profetas_menores'],
    bio: 'Último profeta do Antigo Testamento; exortou a comunidade pós-exílica e anunciou o mensageiro da aliança.',
    events: [
      { year: -430, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Profecia no Segundo Templo', desc: 'Combate a apatia espiritual em Jerusalém e anuncia o “Sol da Justiça”.', ref: 'Malaquias 1–4', source: 'bible', books: ['Malaquias'] },
      { year: -425, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Promessa do Mensageiro da Aliança', desc: 'Encerra o Antigo Testamento apontando para o precursor que preparará o caminho do Senhor.', ref: 'Malaquias 3:1; 4:2-5', source: 'bible' }
    ]
  },

  // ===================== NOVO TESTAMENTO (39) =====================
  {
    id: 'jesus', name: 'Jesus', short: 'Jesus', initials: 'JE', testament: 'nt',
    role: 'evangelho', icon: 'star', color: '#d97706', anchor: true,
    corpus: ['evangelhos'],
    bio: 'Centro dos Evangelhos e de toda a história bíblica; nascido em Belém, criado em Nazaré, crucificado e ressurreto em Jerusalém.',
    events: [
      { year: -5, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Nascimento em Belém', desc: 'Nasce na cidade de Davi durante o censo nos dias de Herodes.', ref: 'Lucas 2:1-7; Mateus 2:1-6; Miqueias 5:2', source: 'bible' },
      { year: -5, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Visita dos Magos do Oriente', desc: 'Guiados pela estrela até Belém, magos do Oriente adoram o menino e oferecem ouro, incenso e mirra.', ref: 'Mateus 2:1-12', source: 'bible' },
      { year: -5, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Apresentação no Templo (Simeão e Ana)', desc: 'Aos 40 dias de vida, é apresentado no Templo em Jerusalém e reconhecido como a luz para as nações.', ref: 'Lucas 2:22-38', source: 'bible' },
      { year: -4, approx: true, place: 'egito', subplace: 'egito_refugio', title: 'Fuga para o Egito', desc: 'José e Maria levam o menino ao Egito para escapar de Herodes.', ref: 'Mateus 2:13-15', source: 'bible' },
      { year: -2, approx: true, place: 'nazare', subplace: 'nazare', title: 'Infância em Nazaré', desc: 'Cresce na Galileia aprendendo o ofício de carpinteiro.', ref: 'Mateus 2:23; Lucas 2:39', source: 'bible' },
      { year: 8, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Aos 12 anos no Templo', desc: 'Encontrado ouvindo e interrogando os mestres na Páscoa.', ref: 'Lucas 2:41-50', source: 'bible' },
      { year: 12, approx: true, place: 'nazare', subplace: 'nazare', title: 'Anos silenciosos em Nazaré', desc: 'Período de vida reservada antes do ministério público.', ref: 'Lucas 2:51-52', source: 'bible', dashed: true },
      { year: 27, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Batismo no Rio Jordão', desc: 'Batizado por João Batista nas águas do Jordão no início de seu ministério público.', ref: 'Mateus 3:13-17', source: 'bible' },
      { year: 27, approx: true, place: 'deserto_judeia', subplace: 'deserto_tentacao', title: 'Tentação no Deserto da Judeia', desc: 'Conduzido pelo Espírito ao deserto próximo a Jericó, jejua quarenta dias e resiste às tentações com as Escrituras.', ref: 'Mateus 4:1-11; Lucas 4:1-13', source: 'bible' },
      { year: 28, approx: true, place: 'galileia', subplace: 'cana', title: 'Bodas de Caná — Primeiro Sinal', desc: 'Transforma água em vinho em um casamento na Galileia, manifestando sua glória diante dos discípulos.', ref: 'João 2:1-11', source: 'bible' },
      { year: 28, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Encontro com Nicodemos (João 3:16)', desc: 'Ensina ao mestre fariseu sobre nascer de novo e anuncia o amor de Deus pelo mundo.', ref: 'João 3:1-21', source: 'bible' },
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Ministério na Galileia', desc: 'Chama os discípulos, ensina às margens do lago e realiza milagres em Cafarnaum.', ref: 'Marcos 1–5', source: 'bible' },
      { year: 28, approx: true, place: 'galileia', subplace: 'naim', title: 'A Filha de Jairo e o Filho da Viúva de Naim', desc: 'Restaura à vida o filho único da viúva às portas de Naim e a filha de Jairo na Galileia, revelando compaixão e poder sobre a morte.', ref: 'Lucas 7:11-17; Marcos 5:21-43', source: 'bible' },
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Parábolas no Mar da Galileia (O Semeador)', desc: 'Ensina multidões de um barco junto às margens do lago por meio das parábolas do Reino, como o Semeador e o Grão de Mostarda.', ref: 'Mateus 13:1-52; Marcos 4:1-34', source: 'bible' },
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Sermão da Montanha', desc: 'Proclama as Bem-Aventuranças, o Pai-Nosso e a ética do Reino nas colinas próximas a Cafarnaum.', ref: 'Mateus 5–7; Lucas 6:17-49', source: 'bible' },
      { year: 28, approx: true, place: 'samaria_cesareia', subplace: 'siquem', title: 'A Mulher Samaritana no Poço de Jacó', desc: 'Conversa junto a Siquém sobre a água viva e revela sua identidade messiânica.', ref: 'João 4:1-42', source: 'bible' },
      { year: 28, approx: true, place: 'galileia', subplace: 'gadara', title: 'Tempestade acalmada no lago', desc: 'Repreende os ventos e as ondas na travessia rumo a Gadara e liberta o homem na margem oriental.', ref: 'Marcos 4:35-41; 5:1-20', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'betsaida', title: 'Multiplicação dos pães em Betsaida', desc: 'Alimenta mais de cinco mil pessoas com cinco pães e dois peixes nas cercanias de Betsaida.', ref: 'Lucas 9:10-17; João 6:1-14', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Jesus anda sobre as águas', desc: 'Caminha sobre o Mar da Galileia durante a tempestade noturna e estende a mão a Pedro.', ref: 'Mateus 14:22-33; Marcos 6:45-52', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'cesareia_filipe', title: 'Confissão de Pedro em Cesareia de Filipe', desc: 'Ao pé do Hermom, Pedro declara: “Tu és o Cristo, o Filho do Deus vivo”, e Jesus anuncia a edificação da sua Igreja.', ref: 'Mateus 16:13-20; Marcos 8:27-30', source: 'bible' },
      { year: 29, approx: true, place: 'fenicia_damasco', subplace: 'sarepta', title: 'A Mulher Siro-Fenícia em Tiro e Sidom', desc: 'Além das fronteiras de Israel, na região fenícia, Jesus elogia a fé perseverante de uma mãe estrangeira e cura sua filha.', ref: 'Marcos 7:24-30; Mateus 15:21-28', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'tabor', title: 'A Transfiguração', desc: 'Revela sua glória diante de Pedro, Tiago e João, conversando com Moisés e Elias.', ref: 'Mateus 17:1-9; Marcos 9:2-8', source: 'bible' },
      { year: 29, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Curas nos Tanques de Betesda e Siloé', desc: 'Em Jerusalém, restaura o paralítico de trinta e oito anos junto a Betesda e dá visão ao cego de nascença no Tanque de Siloé.', ref: 'João 5:1-15; 9:1-12', source: 'bible' },
      { year: 29, approx: true, place: 'deserto_judeia', subplace: 'estrada_jerico', title: 'Parábola do Bom Samaritano', desc: 'Na íngreme estrada desértica que desce cerca de mil metros de Jerusalém a Jericó, Jesus responde “quem é o meu próximo?” com a parábola da misericórdia sem fronteiras.', ref: 'Lucas 10:25-37', source: 'bible' },
      { year: 29, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Parábolas da Graça (O Filho Pródigo)', desc: 'No caminho além do Jordão rumo a Jerusalém, revela a misericórdia do Pai nas parábolas da Ovelha Perdida e do Filho Pródigo.', ref: 'Lucas 15:1-32', source: 'bible' },
      { year: 30, approx: true, place: 'deserto_judeia', subplace: 'jerico', title: 'Zaqueu e o Cego Bartimeu em Jericó', desc: 'Na subida final a Jerusalém, restaura a visão de Bartimeu e traz salvação à casa do publicano Zaqueu.', ref: 'Lucas 18:35–19:10; Marcos 10:46-52', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'betania', title: 'Ressurreição de Lázaro e unção em Betânia', desc: 'Ressuscita Lázaro e é ungido por Maria na casa de Marta, Maria e Lázaro antes da Páscoa.', ref: 'João 11:1-44; 12:1-8', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Entrada Triunfal em Jerusalém', desc: 'Aclamado com ramos de palmeira sobre um jumentinho, entra em Jerusalém cumprindo Zacarias 9:9.', ref: 'Mateus 21:1-11; Zacarias 9:9', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Expulsão dos Vendilhões no Templo', desc: 'Purifica o pátio do Templo e afirma: “A minha casa será chamada casa de oração”.', ref: 'Mateus 21:12-17; Marcos 11:15-18', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia (Última Ceia no Cenáculo)', desc: 'Jesus celebra a Páscoa com os Doze no Cenáculo, lava os pés dos discípulos e institui a Nova Aliança no pão e no cálice.', ref: 'Mateus 26:17-30; Lucas 22:7-20; 1 Coríntios 11:23-26', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'getsemani', title: 'Agonia no Getsêmani e Prisão', desc: 'Ora em angústia no Monte das Oliveiras, é traído com um beijo por Judas e preso pelos guardas.', ref: 'Mateus 26:36-56; Lucas 22:39-53', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'pretorio', title: 'Julgamento diante de Pilatos no Pretório', desc: 'Apresentado ao governador romano na Fortaleza Antônia, é açoitado, coroado de espinhos e condenado injustamente à cruz.', ref: 'João 18:28–19:16; Mateus 27:11-31', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'via_dolorosa', title: 'Caminho do Calvário (Carregando a Cruz)', desc: 'Carregando sua própria cruz pelas ruas de Jerusalém rumo ao Gólgota, recebe a ajuda de Simão de Cirene e consola as mulheres.', ref: 'João 19:17; Lucas 23:26-31', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'golgota', title: 'Crucificação no Gólgota', desc: 'Julgado por Pilatos e crucificado no Calvário entre dois malfeitores; entrega o espírito declarando “Está consumado!” e é sepultado num túmulo novo.', ref: 'Mateus 27:32-61; João 19:17-42', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'golgota', title: 'Descida da Cruz e Sepultamento', desc: 'José de Arimateia e Nicodemos retiram o corpo de Jesus da cruz, envolvem-no em lençóis com especiarias e o depositam em um túmulo novo.', ref: 'João 19:38-42; Mateus 27:57-61', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'golgota', title: 'Ressurreição e Túmulo Vazio', desc: 'Na madrugada do terceiro dia vence a morte, aparece a Maria Madalena junto ao sepulcro vazio e envia a boa-nova aos discípulos.', ref: 'Mateus 28:1-10; João 20:1-18; 1 Coríntios 15:3-8', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'emaus', title: 'Caminho de Emaús', desc: 'Caminha com dois discípulos até Emaús explicando as Escrituras e é reconhecido ao partir o pão.', ref: 'Lucas 24:13-35', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Aparição no Cenáculo a Tomé', desc: 'Aparece aos discípulos a portas fechadas em Jerusalém e leva Tomé à confissão: “Senhor meu e Deus meu!”.', ref: 'João 20:19-29', source: 'bible' },
      { year: 30, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'A Grande Comissão e Restauração de Pedro', desc: 'Reencontra os discípulos na Galileia, restaura Pedro às margens do lago e ordena: “Ide, portanto, fazei discípulos de todas as nações”.', ref: 'Mateus 28:16-20; João 21:1-19', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'monte_oliveiras', title: 'Ascensão no Monte das Oliveiras', desc: 'Após aparecer por quarenta dias aos discípulos, abençoa os apóstolos e ascende aos céus.', ref: 'Lucas 24:50-53; Atos 1:9-11', source: 'bible' }
    ]
  },
  {
    id: 'maria', name: 'Maria (mãe de Jesus)', short: 'Maria', initials: 'MR', testament: 'nt',
    role: 'evangelho', icon: 'star', color: '#0284c7', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Mãe de Jesus; presente desde o anúncio do anjo Gabriel em Nazaré até o Cenáculo em Jerusalém no Pentecostes.',
    events: [
      { year: -6, approx: true, place: 'nazare', subplace: 'nazare', title: 'O Anúncio do Anjo Gabriel em Nazaré', desc: 'Recebe a visita do anjo Gabriel na Galileia.', ref: 'Lucas 1:26-38', source: 'bible' },
      { year: -5, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Visita a Isabel e cântico Magnificat', desc: 'Viaja às montanhas da Judeia para visitar Isabel e entoa o hino “A minha alma engrandece ao Senhor”.', ref: 'Lucas 1:39-56', source: 'bible' },
      { year: -5, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Nascimento de Jesus em Belém', desc: 'Dá à luz em Belém e recebe os pastores.', ref: 'Lucas 2:4-19', source: 'bible' },
      { year: -5, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Apresentação de Jesus no Templo', desc: 'Com José, apresenta o menino ao Senhor em Jerusalém e ouve as bênçãos proféticas de Simeão e Ana.', ref: 'Lucas 2:22-38', source: 'bible' },
      { year: -4, approx: true, place: 'egito', subplace: 'egito_refugio', title: 'Refúgio no Egito', desc: 'Foge com José e o menino Jesus até a morte de Herodes.', ref: 'Mateus 2:13-21', source: 'bible' },
      { year: -2, approx: true, place: 'nazare', subplace: 'nazare', title: 'Vida familiar em Nazaré', desc: 'Cria Jesus na Galileia.', ref: 'Lucas 2:39-40', source: 'bible' },
      { year: 8, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Busca por Jesus aos 12 anos no Templo', desc: 'Com José, encontra Jesus entre os mestres no Templo e guarda todas essas palavras no coração.', ref: 'Lucas 2:41-51', source: 'bible' },
      { year: 28, approx: true, place: 'galileia', subplace: 'cana', title: 'Bodas de Caná e Galileia', desc: 'Presente no primeiro sinal de Jesus na Galileia.', ref: 'João 2:1-12', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'golgota', title: 'Aos pés da cruz no Gólgota', desc: 'Permanece junto à cruz com João e Maria Madalena, sendo confiada por Jesus aos cuidados do discípulo amado.', ref: 'João 19:25-27', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Permanece em oração unânime com os apóstolos no Cenáculo em Jerusalém após a Ascensão.', ref: 'Atos 1:14; 2:1-4', source: 'bible' },
      { year: 48, approx: true, place: 'efeso', subplace: 'efeso', title: 'Tradição de estadia em Éfeso', desc: 'Segundo tradição antiga pós-bíblica (não registrada nas Escrituras), seus últimos anos teriam ocorrido sob os cuidados do apóstolo João em Éfeso.', ref: 'Tradição histórica pós-bíblica (Éfeso)', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'jose_nazare', name: 'José (esposo de Maria)', short: 'José (NT)', initials: 'JZ', testament: 'nt',
    role: 'evangelho', icon: 'tent', color: '#0369a1', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Carpinteiro justo de Nazaré, esposo de Maria e pai terreno de Jesus; protegeu a família na jornada até Belém e na fuga ao Egito.',
    events: [
      { year: -6, approx: true, place: 'nazare', subplace: 'nazare', title: 'Sonho do anjo em Nazaré', desc: 'Acolhe a mensagem divina em sonho e recebe Maria como sua esposa na Galileia.', ref: 'Mateus 1:18-25', source: 'bible' },
      { year: -5, approx: true, place: 'hebrom_belem', subplace: 'belem', title: 'Censo e nascimento de Jesus em Belém', desc: 'Sobe da Galileia à cidade de Davi com Maria, onde Jesus nasce e é visitado por pastores e magos.', ref: 'Lucas 2:1-16; Mateus 2:11', source: 'bible' },
      { year: -5, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Apresentação de Jesus no Templo', desc: 'Leva o menino com Maria a Jerusalém para cumprir a Lei e testemunha o reconhecimento de Simeão e Ana.', ref: 'Lucas 2:22-38', source: 'bible' },
      { year: -4, approx: true, place: 'egito', subplace: 'egito_refugio', title: 'Fuga para o Egito', desc: 'Avisado em sonho, conduz Maria e o menino Jesus ao Egito para escapar de Herodes.', ref: 'Mateus 2:13-15', source: 'bible' },
      { year: -2, approx: true, place: 'nazare', subplace: 'nazare', title: 'Retorno e oficina em Nazaré', desc: 'Retorna à Galileia e cria Jesus no ofício da carpintaria.', ref: 'Mateus 2:19-23', source: 'bible' },
      { year: 8, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Busca por Jesus aos 12 anos no Templo', desc: 'Sobe à Páscoa com Maria e encontra Jesus conversando entre os mestres no Templo.', ref: 'Lucas 2:41-50', source: 'bible' }
    ]
  },
  {
    id: 'zacarias_isabel', name: 'Zacarias & Isabel', short: 'Zac. & Isabel', initials: 'ZI', testament: 'nt',
    role: 'evangelho', icon: 'star', color: '#7c2d12', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Sacerdote e sua esposa justa nas montanhas da Judeia; pais de João Batista e ponte viva entre as promessas do AT e os Evangelhos.',
    events: [
      { year: -6, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Anúncio do anjo Gabriel no Templo', desc: 'Enquanto oferece incenso no santuário, Zacarias recebe a promessa do nascimento de João Batista.', ref: 'Lucas 1:5-25', source: 'bible' },
      { year: -5, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Visita de Maria e cântico de Zacarias', desc: 'Isabel acolhe Maria nas montanhas de Judá e Zacarias entoa o cântico profético da visitação divina.', ref: 'Lucas 1:39-79', source: 'bible' }
    ]
  },
  {
    id: 'joao_batista', name: 'João Batista', short: 'J. Batista', initials: 'JB', testament: 'nt',
    role: 'evangelho', icon: 'flame', color: '#78350f', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Precursor do Messias; pregou o arrependimento no deserto da Judeia e batizou Jesus no Jordão.',
    events: [
      { year: -5, approx: true, place: 'hebrom_belem', subplace: 'hebrom', title: 'Nascimento nas montanhas da Judeia', desc: 'Filho de Zacarias e Isabel na região montanhosa de Judá.', ref: 'Lucas 1:39, 57-66', source: 'bible' },
      { year: 15, approx: true, place: 'deserto_judeia', subplace: 'adulao', title: 'Preparo no deserto da Judeia', desc: 'Cresce no deserto até o dia de sua manifestação a Israel.', ref: 'Lucas 1:80', source: 'bible', dashed: true },
      { year: 27, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Batismo de Jesus no Jordão', desc: '“Eis o Cordeiro de Deus!” — batiza multidões e o próprio Jesus.', ref: 'João 1:29-34; Mateus 3', source: 'bible' },
      { year: 29, approx: true, place: 'moabe', subplace: 'maquero', title: 'Prisão e martírio em Maquero', desc: 'Preso e executado por Herodes Antipas a leste do Mar Morto.', ref: 'Marcos 6:17-29', source: 'bible' }
    ]
  },
  {
    id: 'pedro', name: 'Pedro (Simão)', short: 'Pedro', initials: 'PE', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#e11d48', anchor: true,
    corpus: ['evangelhos', 'atos', 'epistolas'],
    bio: 'Pescador de Cafarnaum, líder dos Doze em Jerusalém e coluna da Igreja primitiva.',
    aliases: ['Simão', 'Cefas', 'Simão Pedro'],
    nameNote: 'Chamado Simão; Jesus lhe deu o nome Cefas (aramaico) / Pedro (grego), “pedra” (João 1:42; Mateus 16:18).',
    events: [
      { year: 27, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Apresentado a Jesus no Jordão', desc: 'Conduzido por seu irmão André junto ao Jordão, recebe de Jesus o nome Cefas (Pedro).', ref: 'João 1:40-42', source: 'bible' },
      { year: 27, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado junto ao Mar da Galileia', desc: 'Simão deixa as redes em Cafarnaum para seguir Jesus, que lhe dá o nome de Cefas (Pedro).', ref: 'Marcos 1:16-18; João 1:42', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'betsaida', title: 'Multiplicação dos pães em Betsaida', desc: 'Distribui os cinco pães e dois peixes às multidões com Jesus e os demais discípulos.', ref: 'Mateus 14:13-21; João 6:1-14', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Anda sobre as águas ao encontro de Jesus', desc: 'Sai do barco na tempestade no Mar da Galileia e é amparado pela mão de Jesus.', ref: 'Mateus 14:28-33', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'cesareia_filipe', title: 'Confissão em Cesareia de Filipe', desc: 'Declara diante dos discípulos: “Tu és o Cristo, o Filho do Deus vivo”.', ref: 'Mateus 16:13-20; Marcos 8:27-30', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'tabor', title: 'Testemunha da Transfiguração', desc: 'Sobe ao monte com Jesus, Tiago e João e contempla a glória de Cristo com Moisés e Elias.', ref: 'Mateus 17:1-9; 2 Pedro 1:16-18', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia no Cenáculo', desc: 'Participa da Última Ceia com Jesus e os Doze; tem os pés lavados pelo Mestre.', ref: 'Lucas 22:8-14; João 13:6-9', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'getsemani', title: 'Getsêmani e negação no pátio', desc: 'Vigia com Jesus no Getsêmani, saca a espada na prisão do Mestre e chora amargamente após negá-lo.', ref: 'Mateus 26:36-46, 69-75; João 18:10', source: 'bible' },
      { year: 30, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Restauração no Mar da Galileia', desc: 'Após a ressurreição, Jesus reencontra os discípulos na pesca e restaura Pedro três vezes: “Apascenta as minhas ovelhas”.', ref: 'João 21:1-19', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Pentecostes e liderança em Jerusalém', desc: 'Prega no Pentecostes (3.000 conversões) e lidera a comunidade inicial.', ref: 'Atos 2–5; Joel 2:28-32', source: 'bible' },
      { year: 31, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Cura do coxo na Porta Formosa', desc: 'Ao lado de João no Templo, cura o coxo de nascença em nome de Jesus e prega com ousadia diante do Sinédrio.', ref: 'Atos 3:1-16; 4:1-20', source: 'bible' },
      { year: 36, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Missão em Samaria', desc: 'Confirma a obra de Filipe em Samaria ao lado de João.', ref: 'Atos 8:14-17', source: 'bible' },
      { year: 37, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Recebe Saulo apresentado por Barnabé', desc: 'Hospeda Saulo por quinze dias em Jerusalém após o encontro mediado por Barnabé.', ref: 'Atos 9:26-28; Gálatas 1:18', source: 'bible' },
      { year: 38, approx: true, place: 'neguebe', subplace: 'lida', title: 'Cura de Eneias em Lida', desc: 'Cura o paralítico Eneias na planície de Sarom e muitos se voltam ao Senhor.', ref: 'Atos 9:32-35', source: 'bible' },
      { year: 39, approx: true, place: 'neguebe', subplace: 'jope', title: 'Ressurreição de Dorcas e visão do lençol em Jope', desc: 'Restaura Dorcas (Tabita) à vida e recebe em Jope a visão que o envia aos gentios em Cesareia.', ref: 'Atos 9:36–10:23', source: 'bible' },
      { year: 40, approx: true, place: 'samaria_cesareia', subplace: 'cesareia', title: 'Casa de Cornélio em Cesareia', desc: 'Após a visão em Jope, abre oficialmente a fé aos gentios.', ref: 'Atos 10:1-48', source: 'bible' },
      { year: 44, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Libertação da prisão de Herodes', desc: 'Libertado milagrosamente da prisão em Jerusalém.', ref: 'Atos 12:1-17', source: 'bible' },
      { year: 49, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Concílio de Jerusalém', desc: 'Defende a graça para os gentios ao lado de Paulo, Barnabé e Tiago.', ref: 'Atos 15:7-11', source: 'bible' },
      { year: 50, approx: true, place: 'antioquia', subplace: 'antioquia', title: 'Encontro e debate em Antioquia', desc: 'Visita a igreja de Antioquia e dialoga com Paulo sobre a comunhão com gentios.', ref: 'Gálatas 2:11-14', source: 'bible' },
      { year: 64, approx: true, place: 'roma', subplace: 'roma', title: 'Epístolas e martírio em Roma', desc: 'Escreve 1 Pedro (“Babilônia”) e sofre martírio sob Nero segundo a tradição antiga.', ref: '1 Pedro 5:13; Tradição', source: 'tradition', dashed: true, books: ['1 Pedro', '2 Pedro'] }
    ]
  },
  {
    id: 'paulo', name: 'Paulo (Saulo)', short: 'Paulo', initials: 'PA', testament: 'nt',
    role: 'missao', icon: 'scroll', color: '#4f46e5', anchor: true,
    corpus: ['atos', 'epistolas'],
    bio: 'Fariseu de Tarso transformado em apóstolo dos gentios; realizou três viagens missionárias até Roma.',
    aliases: ['Saulo', 'Saulo de Tarso'],
    nameNote: 'Tinha o nome hebraico Saulo e o nome romano Paulo, predominante na missão aos gentios (Atos 13:9).',
    events: [
      { year: 15, approx: true, place: 'asia_menor', subplace: 'tarso', title: 'Origem em Tarso da Cilícia', desc: 'Cidadão romano nascido na próspera cidade universitária de Tarso.', ref: 'Atos 22:3', source: 'bible', dashed: true },
      { year: 33, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Aos pés de Gamaliel e morte de Estêvão', desc: 'Estuda em Jerusalém e aprova o apedrejamento de Estêvão.', ref: 'Atos 7:58; 22:3', source: 'bible' },
      { year: 34, approx: true, place: 'fenicia_damasco', subplace: 'damasco', title: 'Conversão na estrada de Damasco', desc: 'Encontro com Cristo ressurreto e batismo por Ananias.', ref: 'Atos 9:1-19', source: 'bible' },
      { year: 35, approx: true, place: 'fenicia_damasco', subplace: 'damasco', title: 'Fuga no cesto e retiro na Arábia', desc: 'Após pregar em Damasco e passar pela Arábia, escapa em um cesto pela muralha da cidade.', ref: 'Atos 9:23-25; Gálatas 1:17', source: 'bible' },
      { year: 37, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Apresentado por Barnabé a Pedro e Tiago', desc: 'Acolhido em Jerusalém por intermédio de Barnabé, convive com Cefas e Tiago, irmão do Senhor.', ref: 'Atos 9:26-28; Gálatas 1:18-19', source: 'bible' },
      { year: 38, approx: true, place: 'asia_menor', subplace: 'tarso', title: 'Anos de preparo em Tarso da Cilícia', desc: 'Retorna à sua cidade natal na Cilícia antes de Barnabé buscá-lo para Antioquia.', ref: 'Atos 9:30; 11:25', source: 'bible', dashed: true },
      { year: 44, approx: true, place: 'antioquia', subplace: 'antioquia', title: 'Ensino em Antioquia com Barnabé', desc: 'Base missionária onde os discípulos são chamados cristãos pela primeira vez.', ref: 'Atos 11:25-26', source: 'bible' },
      { year: 46, approx: true, place: 'chipre', subplace: 'chipre', title: '1ª Viagem: Chipre', desc: 'Prega em Salamina e Pafos com Barnabé e João Marcos; ali Lucas registra “Saulo, também chamado Paulo”.', ref: 'Atos 13:4-12', source: 'bible' },
      { year: 46, approx: true, place: 'asia_menor', subplace: 'perge', title: 'Chegada a Perge da Panfília', desc: 'Desembarca na costa sul da Ásia Menor; ali João Marcos retorna a Jerusalém.', ref: 'Atos 13:13', source: 'bible' },
      { year: 46, approx: true, place: 'asia_menor', subplace: 'antioquia_pisidia', title: 'Sermão na sinagoga em Antioquia da Pisídia', desc: 'Proclama a ressurreição de Cristo nas Escrituras e volta-se aos gentios da Galácia.', ref: 'Atos 13:14-52', source: 'bible' },
      { year: 47, approx: true, place: 'asia_menor', subplace: 'listra', title: '1ª Viagem: Galácia (Icônio e Listra)', desc: 'Funda igrejas na Ásia Menor central e sobrevive ao apedrejamento em Listra.', ref: 'Atos 14:1-20', source: 'bible', books: ['Gálatas'] },
      { year: 49, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Concílio de Jerusalém', desc: 'Com Barnabé, Pedro e Tiago, define a inclusão dos gentios sem circuncisão.', ref: 'Atos 15:1-29', source: 'bible' },
      { year: 49, approx: false, place: 'antioquia', subplace: 'antioquia', title: 'Retorno a Antioquia, debate com Pedro e escolha de Silas', desc: 'De volta a Antioquia após o Concílio, defende a coerência do Evangelho diante de Pedro e escolhe Silas para a 2ª viagem.', ref: 'Atos 15:30-40; Gálatas 2:11-14', source: 'bible' },
      { year: 49, approx: false, place: 'asia_menor', subplace: 'listra', title: 'Chama Timóteo em Listra (2ª Viagem)', desc: 'Na 2ª viagem missionária, incorpora o jovem Timóteo à equipe junto com Silas.', ref: 'Atos 16:1-3', source: 'bible' },
      { year: 50, approx: false, place: 'asia_menor', subplace: 'troade', title: 'Visão do homem macedônio em Trôade', desc: 'Em Trôade, Lucas se junta à equipe missionária e Paulo recebe a visão chamando-os para a Macedônia.', ref: 'Atos 16:8-11', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'filipos', title: '2ª Viagem: Macedônia (Filipos)', desc: 'Leva o Evangelho à Europa com Silas, Timóteo e Lucas.', ref: 'Atos 16:11-40', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'tessalonica', title: 'Tessalônica e Bereia (2ª Viagem)', desc: 'Prega nas sinagogas de Tessalônica e encontra em Bereia ouvintes nobres que examinam diariamente as Escrituras.', ref: 'Atos 17:1-15', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'bereia', title: 'Os bereanos examinam as Escrituras', desc: 'Elogia os judeus e gregos de Bereia por conferirem diariamente sua pregação nas Escrituras.', ref: 'Atos 17:10-14', source: 'bible' },
      { year: 51, approx: false, place: 'grecia', subplace: 'atenas', title: 'Discurso no Areópago em Atenas', desc: 'Diante dos filósofos gregos, anuncia o “Deus Desconhecido” — Criador de tudo e juiz ressurreto.', ref: 'Atos 17:16-34', source: 'bible' },
      { year: 51, approx: false, place: 'grecia', subplace: 'corinto', title: '18 meses em Corinto', desc: 'Trabalha com Priscila e Áquila e escreve às igrejas de Tessalônica.', ref: 'Atos 18:1-18', source: 'bible', books: ['1 Tessalonicenses', '2 Tessalonicenses'] },
      { year: 54, approx: false, place: 'efeso', subplace: 'efeso', title: '3ª Viagem: 3 anos em Éfeso', desc: 'Centro de ensino na escola de Tirano; escreve aos Coríntios.', ref: 'Atos 19:1-41', source: 'bible', books: ['1 Coríntios', '2 Coríntios'] },
      { year: 56, approx: true, place: 'grecia', subplace: 'macedonia', title: 'Relata três naufrágios anteriores', desc: 'Paulo afirma que já havia sofrido três naufrágios. As datas e os locais desses episódios não são informados; este marco aproxima o contexto da carta na Macedônia e não localiza os naufrágios.', ref: '2 Coríntios 2:13; 7:5; 11:25', source: 'bible', locationNote: 'contexto aproximado da carta; naufrágios sem local conhecido' },
      { year: 57, approx: false, place: 'grecia', subplace: 'corinto', title: 'Carta aos Romanos (Corinto)', desc: 'Passa o inverno na Grécia e redige sua grande exposição teológica a Roma.', ref: 'Atos 20:2-3; Romanos 16', source: 'bible', books: ['Romanos'] },
      { year: 57, approx: false, place: 'grecia', subplace: 'filipos', title: 'Reencontro com Lucas em Filipos rumo a Jerusalém', desc: 'Após os Pães Asmos em Filipos, zarpa com Lucas levando a coleta das igrejas gentílicas para Jerusalém.', ref: 'Atos 20:5-6', source: 'bible' },
      { year: 57, approx: false, place: 'efeso', subplace: 'mileto', title: 'Despedida aos presbíteros de Éfeso em Mileto', desc: 'No porto de Mileto, entrega com lágrimas seu discurso pastoral final aos anciãos de Éfeso.', ref: 'Atos 20:17-38', source: 'bible' },
      { year: 58, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Recebido por Tiago e prisão em Jerusalém', desc: 'Relata a Tiago a obra entre os gentios, é preso no pátio do Templo e discursa à multidão.', ref: 'Atos 21:17-40; 22:1-22', source: 'bible' },
      { year: 58, approx: false, place: 'samaria_cesareia', subplace: 'cesareia', title: 'Dois anos detido em Cesareia', desc: 'Hospedado antes na casa de Filipe e depois mantido sob custódia em Cesareia, testemunha diante de Félix, Festo e Agripa e apela a César.', ref: 'Atos 21:8; 23:33–26:32', source: 'bible' },
      { year: 60, approx: true, place: 'grecia', subplace: 'creta', title: 'Parada em Bons Portos (Creta) rumo a Roma', desc: 'Durante a viagem marítima como prisioneiro, adverte sobre a tempestade invernal antes de zarpar de Creta.', ref: 'Atos 27:8-13', source: 'bible' },
      { year: 60, approx: true, place: 'malta', subplace: 'malta', title: 'Naufrágio em Malta (Melite)', desc: 'Na viagem como prisioneiro rumo a Roma, o navio encalha e se despedaça perto da ilha; Paulo e todos a bordo chegam a salvo à praia. c. 60 d.C. é uma datação editorial aproximada.', ref: 'Atos 27:39-44; 28:1-10', source: 'bible' },
      { year: 61, approx: false, place: 'roma', subplace: 'roma', title: 'Prisão domiciliar em Roma', desc: 'Prega livremente sob guarda romana por dois anos e escreve as Cartas da Prisão.', ref: 'Atos 28:16-31', source: 'bible', books: ['Efésios', 'Filipenses', 'Colossenses', 'Filemom'] },
      { year: 67, approx: true, place: 'roma', subplace: 'roma', title: 'Última carta e martírio em Roma', desc: 'Escreve 2 Timóteo (“combati o bom combate”) antes da execução sob Nero.', ref: '2 Timóteo 4:6-8; Tradição', source: 'tradition', dashed: true, books: ['1 Timóteo', 'Tito', '2 Timóteo'] }
    ]
  },
  {
    id: 'joao_apostolo', name: 'João (Apóstolo)', short: 'João Ap.', initials: 'JA', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#059669', anchor: true,
    corpus: ['evangelhos', 'atos', 'epistolas', 'apocalipse'],
    bio: 'O “discípulo amado”, autor do 4º Evangelho, três epístolas e o Apocalipse em Patmos.',
    events: [
      { year: 27, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado no Mar da Galileia', desc: 'Filho de Zebedeu, deixa o barco com seu irmão Tiago para seguir Jesus.', ref: 'Marcos 1:19-20', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'tabor', title: 'Testemunha da Transfiguração', desc: 'Com Pedro e Tiago, contempla a glória de Jesus transfigurado no monte.', ref: 'Mateus 17:1-9; Marcos 9:2-8', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia no Cenáculo', desc: 'Prepara a Páscoa com Pedro e reclina-se junto a Jesus na Última Ceia.', ref: 'Lucas 22:8; João 13:23-25', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'getsemani', title: 'Vigília no jardim do Getsêmani', desc: 'Acompanha Jesus com Pedro e Tiago na noite de agonia antes da prisão.', ref: 'Mateus 26:36-46; Marcos 14:32-42', source: 'bible' },
      { year: 30, approx: false, place: 'jerusalem', subplace: 'golgota', title: 'Aos pés da cruz com Maria', desc: 'Único apóstolo registrado junto à cruz no Gólgota, recebe de Jesus o cuidado de Maria.', ref: 'João 19:25-27', source: 'bible' },
      { year: 30, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Reencontro com Jesus na Galileia', desc: 'Reconhece o Senhor na margem do Mar da Galileia (“É o Senhor!”) e testemunha a restauração de Pedro e a Grande Comissão.', ref: 'João 21:1-24; Mateus 28:16-20', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Túmulo vazio e Igreja inicial em Jerusalém', desc: 'Corre ao túmulo vazio com Pedro, testemunha o Pentecostes e cura o coxo no Templo.', ref: 'João 20:1-10; Atos 3', source: 'bible' },
      { year: 31, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Com Pedro na Porta Formosa e diante do Sinédrio', desc: 'Testemunha a cura do coxo no Templo e declara com Pedro que não podem deixar de falar do que viram e ouviram.', ref: 'Atos 3:1-11; 4:13-20', source: 'bible' },
      { year: 36, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Missão em Samaria com Pedro', desc: 'Ora para que os samaritanos recebam o Espírito Santo.', ref: 'Atos 8:14-17', source: 'bible' },
      { year: 49, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Coluna da Igreja em Jerusalém', desc: 'Reconhecido por Paulo como uma das colunas ao lado de Tiago e Pedro.', ref: 'Gálatas 2:9', source: 'bible' },
      { year: 70, approx: true, place: 'efeso', subplace: 'efeso', title: 'Ministério pastoral em Éfeso', desc: 'Tradição histórica situa sua liderança das igrejas da Ásia e redação do Evangelho em Éfeso.', ref: 'Tradição (Irineu / Eusébio)', source: 'tradition', dashed: true, books: ['Evangelho de João', '1-3 João'] },
      { year: 95, approx: true, place: 'patmos', subplace: 'patmos', title: 'Exílio na Ilha de Patmos', desc: 'Recebe as visões do Apocalipse para as sete igrejas da Ásia.', ref: 'Apocalipse 1:9-11', source: 'bible', books: ['Apocalipse'] }
    ]
  },
  {
    id: 'barnabe', name: 'Barnabé', short: 'Barnabé', initials: 'BN', testament: 'nt',
    role: 'missao', icon: 'scroll', color: '#ea580c', anchor: false,
    corpus: ['atos'],
    bio: 'Levita de Chipre, o “Filho da Consolação”; apresentou Paulo aos apóstolos e liderou a 1ª viagem.',
    aliases: ['José'],
    nameNote: 'Seu nome original era José; os apóstolos o chamaram Barnabé, “Filho da Consolação” (Atos 4:36).',
    events: [
      { year: 32, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Generosidade na igreja de Jerusalém', desc: 'Vende um campo para apoiar os irmãos e acolhe Paulo após a conversão.', ref: 'Atos 4:36-37; 9:27', source: 'bible' },
      { year: 37, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Apresenta Saulo aos apóstolos em Jerusalém', desc: 'Estende a mão ao ex-perseguidor e relata aos apóstolos como Saulo viu o Senhor em Damasco.', ref: 'Atos 9:26-28', source: 'bible' },
      { year: 43, approx: true, place: 'antioquia', subplace: 'antioquia', title: 'Enviado a Antioquia', desc: 'Confirma o avivamento entre gentios e busca Paulo em Tarso.', ref: 'Atos 11:22-26', source: 'bible' },
      { year: 46, approx: true, place: 'chipre', subplace: 'chipre', title: '1ª Viagem: Chipre', desc: 'Evangeliza sua terra natal com Paulo e João Marcos.', ref: 'Atos 13:4-12', source: 'bible' },
      { year: 46, approx: true, place: 'asia_menor', subplace: 'perge', title: 'Chegada a Perge da Panfília', desc: 'Desembarca na Ásia Menor com Paulo e se despede do primo João Marcos.', ref: 'Atos 13:13', source: 'bible' },
      { year: 46, approx: true, place: 'asia_menor', subplace: 'antioquia_pisidia', title: 'Pregação em Antioquia da Pisídia', desc: 'Anuncia a Palavra junto a Paulo na sinagoga e entre os gentios da região.', ref: 'Atos 13:14-52', source: 'bible' },
      { year: 47, approx: true, place: 'asia_menor', subplace: 'listra', title: '1ª Viagem: Galácia', desc: 'Funda igrejas em Antioquia da Pisídia, Icônio, Listra e Derbe.', ref: 'Atos 14:1-23', source: 'bible' },
      { year: 49, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Concílio de Jerusalém', desc: 'Relata os sinais entre os gentios ao lado de Paulo.', ref: 'Atos 15:2, 12', source: 'bible' },
      { year: 50, approx: false, place: 'chipre', subplace: 'chipre', title: 'Retorno missionário a Chipre', desc: 'Segue para Chipre levando João Marcos para uma segunda chance.', ref: 'Atos 15:39', source: 'bible' }
    ]
  },
  {
    id: 'lucas', name: 'Lucas', short: 'Lucas', initials: 'LC', testament: 'nt',
    role: 'missao', icon: 'scroll', color: '#0891b2', anchor: false,
    corpus: ['evangelhos', 'atos', 'epistolas'],
    bio: 'O “médico amado”, autor do Evangelho de Lucas e de Atos; cronista das viagens de Paulo.',
    events: [
      { year: 50, approx: false, place: 'asia_menor', subplace: 'troade', title: 'Junta-se a Paulo em Trôade', desc: 'Início das “seções nós” de Atos na passagem para a Europa.', ref: 'Atos 16:10-11', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'filipos', title: 'Igreja em Filipos', desc: 'Acompanha a fundação da primeira igreja na Europa e ali permanece anos.', ref: 'Atos 16:12-40', source: 'bible' },
      { year: 57, approx: false, place: 'grecia', subplace: 'filipos', title: 'Reencontro com Paulo rumo a Jerusalém', desc: 'Retoma a narrativa em primeira pessoa navegando de Filipos até a Judeia.', ref: 'Atos 20:5-6', source: 'bible' },
      { year: 57, approx: false, place: 'efeso', subplace: 'mileto', title: 'Registra a despedida de Paulo em Mileto', desc: 'Testemunha ocular do emocionante encontro de Paulo com os anciãos de Éfeso.', ref: 'Atos 20:17-38', source: 'bible' },
      { year: 59, approx: false, place: 'samaria_cesareia', subplace: 'cesareia', title: 'Pesquisa histórica em Cesareia', desc: 'Acompanha a prisão de Paulo e colhe relatos de testemunhas oculares.', ref: 'Atos 21:17; Lucas 1:1-4', source: 'bible', books: ['Evangelho de Lucas'] },
      { year: 60, approx: true, place: 'malta', subplace: 'malta', title: 'Narra o naufrágio em Malta', desc: 'Lucas acompanha Paulo na viagem em que o navio se perde perto de Malta; os sobreviventes passam o inverno na ilha.', ref: 'Atos 27:39-44; 28:1-10', source: 'bible', books: ['Atos dos Apóstolos'] },
      { year: 61, approx: false, place: 'roma', subplace: 'roma', title: 'Chegada de Paulo a Roma', desc: 'Acompanha Paulo até Roma, onde ele fica em prisão domiciliar e continua anunciando o Evangelho.', ref: 'Atos 28:11-16, 30-31; 2 Timóteo 4:11', source: 'bible', books: ['Atos dos Apóstolos'] }
    ]
  },
  {
    id: 'maria_madalena', name: 'Maria Madalena', short: 'M. Madalena', initials: 'MM', testament: 'nt',
    role: 'evangelho', icon: 'star', color: '#db2777', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Discípula fiel da Galileia; primeira testemunha ocular da ressurreição de Jesus.',
    events: [
      { year: 28, approx: true, place: 'galileia', subplace: 'magdala', title: 'Curada e discípula na Galileia', desc: 'Liberta por Jesus, apoia o ministério com seus bens na Galileia.', ref: 'Lucas 8:2-3', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'golgota', title: 'Aos pés da cruz no Gólgota', desc: 'Permanece fielmente junto à cruz de Jesus ao lado de Maria, mãe de Jesus, e observa onde o corpo é sepultado.', ref: 'João 19:25; Marcos 15:40, 47', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Primeira testemunha da Ressurreição', desc: 'Permanece junto à cruz e anuncia aos apóstolos: “Vi o Senhor!”', ref: 'João 20:1-18', source: 'bible' }
    ]
  },
  {
    id: 'andre', name: 'André', short: 'André', initials: 'AN', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#0369a1', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Irmão de Pedro, natural de Betsaida; primeiro discípulo a apresentar Pedro a Jesus.',
    events: [
      { year: 27, approx: true, place: 'deserto_judeia', subplace: 'jordao', title: 'Encontro com Jesus no Jordão', desc: 'Discípulo de João Batista no Jordão, reconhece Jesus como o Cordeiro de Deus e traz seu irmão Simão Pedro.', ref: 'João 1:35-42', source: 'bible' },
      { year: 27, approx: true, place: 'galileia', subplace: 'betsaida', title: 'Chamado junto ao Mar da Galileia', desc: 'Discípulo de João Batista, encontra o Messias e leva seu irmão Simão Pedro a Jesus.', ref: 'João 1:40-42', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'betsaida', title: 'O menino com cinco pães e dois peixes', desc: 'Apresenta a Jesus o lanche do menino na multiplicação dos pães em Betsaida.', ref: 'João 6:8-9', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Apresenta os gregos a Jesus no Templo', desc: 'Com Filipe, leva até Jesus os gregos que desejavam vê-lo na semana da Páscoa.', ref: 'João 12:20-22', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia no Cenáculo', desc: 'Presente na Última Ceia com os Doze e em oração no Cenáculo após a ascensão.', ref: 'Marcos 14:17; Atos 1:13', source: 'bible' },
      { year: 30, approx: false, place: 'galileia', subplace: 'cafarnaum', title: 'A Grande Comissão na Galileia', desc: 'Com os demais onze apóstolos, encontra Jesus ressurreto na Galileia e recebe o envio para fazer discípulos de todas as nações.', ref: 'Mateus 28:16-20', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Persevera em oração com os onze apóstolos em Jerusalém após a Ascensão e testemunha o Pentecostes.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' },
      { year: 60, approx: true, place: 'grecia', subplace: 'corinto', title: 'Tradição missionária na Acaia (Grécia)', desc: 'Tradição cristã antiga situa sua pregação e martírio em Patras, na Grécia.', ref: 'Tradição antiga (Eusébio / Atos de André)', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'tiago_zebedeu', name: 'Tiago (filho de Zebedeu)', short: 'Tiago Zeb.', initials: 'TZ', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#0f766e', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Irmão mais velho do apóstolo João, integrante do círculo íntimo de Jesus e primeiro apóstolo mártir.',
    events: [
      { year: 27, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado com João no Mar da Galileia', desc: 'Pescador em Cafarnaum, deixa o barco e o pai Zebedeu para seguir Jesus.', ref: 'Marcos 1:19-20', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'tabor', title: 'Testemunha da Transfiguração', desc: 'Faz parte do círculo íntimo com Pedro e João na Transfiguração de Jesus.', ref: 'Mateus 17:1-9; Marcos 9:2-8', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia no Cenáculo', desc: 'Participa da Última Ceia e acompanha Jesus logo depois até o Getsêmani.', ref: 'Marcos 14:17, 33', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'getsemani', title: 'Vigília no Getsêmani com Jesus', desc: 'Acompanha Jesus com Pedro e João no jardim do Getsêmani na véspera da cruz.', ref: 'Mateus 26:36-46; Marcos 14:32-42', source: 'bible' },
      { year: 30, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Pesca no Mar da Galileia (João 21)', desc: 'Reencontra Jesus ressurreto junto ao lago com Pedro, Tomé, Natanael e João.', ref: 'João 21:1-14', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Persevera unânime em oração com os apóstolos após a Ascensão e recebe o Espírito no Pentecostes.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' },
      { year: 44, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Martírio em Jerusalém', desc: 'Morto à espada por Herodes Agripa I — primeiro dos Doze a sofrer o martírio.', ref: 'Atos 12:1-2', source: 'bible' }
    ]
  },
  {
    id: 'filipe_apostolo', name: 'Filipe (Apóstolo)', short: 'Filipe Ap.', initials: 'FA', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#047857', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Apóstolo natural de Betsaida que convidou Natanael e pediu a Jesus na Ceia: “Mostra-nos o Pai”.',
    events: [
      { year: 27, approx: true, place: 'galileia', subplace: 'betsaida', title: 'Chamado em Betsaida', desc: 'Chamado diretamente por Jesus, convida Natanael (Bartolomeu): “Vem e vê!”.', ref: 'João 1:43-46', source: 'bible' },
      { year: 29, approx: true, place: 'galileia', subplace: 'betsaida', title: 'Diálogo na multiplicação dos pães', desc: 'Natural de Betsaida, é desafiado por Jesus a crer no milagre diante de cinco mil homens.', ref: 'João 6:5-7', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Intermedeia os gregos que buscam Jesus', desc: 'Abordado por gregos no pátio do Templo, consulta André e leva o pedido a Jesus.', ref: 'João 12:20-22', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia: “Mostra-nos o Pai”', desc: 'Na Última Ceia, ouve de Jesus: “Quem me vê a mim vê o Pai”.', ref: 'João 14:8-9; Atos 1:13', source: 'bible' },
      { year: 30, approx: false, place: 'galileia', subplace: 'cafarnaum', title: 'A Grande Comissão na Galileia', desc: 'Com os demais onze apóstolos, encontra Jesus ressurreto na Galileia e recebe o envio para fazer discípulos de todas as nações.', ref: 'Mateus 28:16-20', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Persevera em oração com os onze apóstolos em Jerusalém após a Ascensão e testemunha o Pentecostes.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' },
      { year: 80, approx: true, place: 'asia_menor', subplace: 'laodiceia', title: 'Tradição na Frígia (Hierápolis)', desc: 'Tradição antiga relata seu ministério final na região de Hierápolis, próxima a Laodiceia.', ref: 'Tradição antiga (Pápias / Eusébio)', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'bartolomeu', name: 'Bartolomeu (Natanael)', short: 'Bartolomeu', initials: 'BT', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#4f46e5', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Discípulo de Caná elogiado por Jesus como “um verdadeiro israelita, em quem não há dolo”.',
    aliases: ['Natanael'],
    nameNote: 'Tradicionalmente identificado com Natanael de Caná (João 1:45; Mateus 10:3).',
    events: [
      { year: 27, approx: true, place: 'galileia', subplace: 'cana', title: 'Encontro com Jesus em Caná', desc: 'Reconhece Jesus como Filho de Deus e Rei de Israel ao ser chamado debaixo da figueira.', ref: 'João 1:45-51; 21:2', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia e Cenáculo', desc: 'Reunido com Jesus e os Doze em Jerusalém antes e depois da ressurreição.', ref: 'Mateus 26:20; Atos 1:13', source: 'bible' },
      { year: 30, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Pesca no Mar da Galileia (João 21)', desc: 'Citado como Natanael de Caná entre os sete discípulos que reencontram Jesus ressurreto no lago.', ref: 'João 21:1-14', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Permanece em oração com os apóstolos em Jerusalém até o derramamento do Espírito.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' },
      { year: 60, approx: true, place: 'hara', subplace: 'edessa', title: 'Tradição missionária oriental', desc: 'Fontes antigas vinculam sua missão ao Oriente Próximo e à Armênia.', ref: 'Tradição antiga (Eusébio)', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'tiago_alfeu', name: 'Tiago (filho de Alfeu)', short: 'Tiago Alf.', initials: 'TA', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#64748b', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Um dos Doze apóstolos escolhido por Jesus na Galileia e presente no Cenáculo em Jerusalém.',
    events: [
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado entre os Doze', desc: 'Nomeado apóstolo nas listas dos Evangelhos sinóticos ao lado de Mateus e Tadeu.', ref: 'Mateus 10:3; Marcos 3:18', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia e Cenáculo', desc: 'Celebra a Última Ceia com os Doze e persevera em oração em Jerusalém.', ref: 'Lucas 22:14; Atos 1:13', source: 'bible' },
      { year: 30, approx: false, place: 'galileia', subplace: 'cafarnaum', title: 'A Grande Comissão na Galileia', desc: 'Com os demais onze apóstolos, encontra Jesus ressurreto na Galileia e recebe o envio para fazer discípulos de todas as nações.', ref: 'Mateus 28:16-20', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Persevera em oração com os onze apóstolos em Jerusalém após a Ascensão e testemunha o Pentecostes.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' }
    ]
  },
  {
    id: 'tadeu', name: 'Tadeu (Judas, filho de Tiago)', short: 'Tadeu', initials: 'TD', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#0d9488', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Apóstolo também chamado Judas, filho de Tiago; perguntou a Jesus na Santa Ceia sobre sua manifestação.',
    aliases: ['Judas Tadeu', 'Judas, filho de Tiago', 'Lebeu'],
    nameNote: 'Também chamado Judas, filho de Tiago, em Lucas 6:16 e Atos 1:13.',
    events: [
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado entre os Doze', desc: 'Escolhido entre os apóstolos na Galileia para anunciar o Reino de Deus.', ref: 'Lucas 6:16; Mateus 10:3', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Pergunta na Santa Ceia', desc: '“Senhor, como é que te manifestarás a nós?” — ouve a promessa de morada do Pai e do Filho.', ref: 'João 14:22-23; Atos 1:13', source: 'bible' },
      { year: 30, approx: false, place: 'galileia', subplace: 'cafarnaum', title: 'A Grande Comissão na Galileia', desc: 'Com os demais onze apóstolos, encontra Jesus ressurreto na Galileia e recebe o envio para fazer discípulos de todas as nações.', ref: 'Mateus 28:16-20', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Persevera em oração com os onze apóstolos em Jerusalém após a Ascensão e testemunha o Pentecostes.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' },
      { year: 62, approx: true, place: 'hara', subplace: 'edessa', title: 'Tradição missionária em Edessa', desc: 'Tradição síria antiga associa seu ministério apostólico à região de Edessa.', ref: 'Tradição antiga (Eusébio)', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'simao_zelote', name: 'Simão (o Zelote)', short: 'Simão Zel.', initials: 'SZ', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#78350f', anchor: false,
    corpus: ['evangelhos', 'atos'],
    bio: 'Apóstolo de histórico zelota chamado a caminhar ao lado de Mateus, o publicano, no grupo dos Doze.',
    aliases: ['Simão Cananeu'],
    nameNote: 'Chamado “Zelote” em Lucas 6:15 e “Cananeu” (termo aramaico equivalente) em Mateus 10:4.',
    events: [
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado entre os Doze', desc: 'Deixa o fervor político nacionalista para integrar a comunidade reconciliada de Jesus.', ref: 'Lucas 6:15; Mateus 10:4', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia e Cenáculo', desc: 'Presente na Última Ceia e nas reuniões de oração após a ascensão.', ref: 'Lucas 22:14; Atos 1:13', source: 'bible' },
      { year: 30, approx: false, place: 'galileia', subplace: 'cafarnaum', title: 'A Grande Comissão na Galileia', desc: 'Com os demais onze apóstolos, encontra Jesus ressurreto na Galileia e recebe o envio para fazer discípulos de todas as nações.', ref: 'Mateus 28:16-20', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Persevera em oração com os onze apóstolos em Jerusalém após a Ascensão e testemunha o Pentecostes.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' }
    ]
  },
  {
    id: 'judas_iscariotes', name: 'Judas Iscariotes', short: 'Judas Isc.', initials: 'JI', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#450a0a', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Um dos Doze e tesoureiro do grupo apostólico; traiu Jesus por trinta moedas de prata no Getsêmani.',
    events: [
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado entre os Doze', desc: 'Integrante do grupo dos Doze e encarregado da bolsa de recursos.', ref: 'Mateus 10:4; João 12:6', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'betania', title: 'Protesto na unção em Betânia', desc: 'Critica o perfume de nardo derramado por Maria sobre Jesus em Betânia.', ref: 'João 12:4-6', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia e saída à noite', desc: 'Recebe o bocado de Jesus no Cenáculo e sai para entregar o Mestre.', ref: 'João 13:21-30; Mateus 26:20-25', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'getsemani', title: 'Traição no Getsêmani', desc: 'Identifica Jesus com um beijo diante da guarda armada no Monte das Oliveiras.', ref: 'Mateus 26:47-50', source: 'bible' }
    ]
  },
  {
    id: 'tiago', name: 'Tiago (irmão de Jesus)', short: 'Tiago (Ir.)', initials: 'TG', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#65a30d', anchor: false,
    corpus: ['atos', 'epistolas'],
    bio: 'Irmão do Senhor, líder da igreja em Jerusalém e autor da Epístola de Tiago.',
    events: [
      { year: 28, approx: true, place: 'nazare', subplace: 'nazare', title: 'Família em Nazaré', desc: 'Mencionado entre os irmãos de Jesus na Galileia.', ref: 'Marcos 6:3', source: 'bible', dashed: true },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Encontro com o Ressurreto', desc: 'Jesus aparece a Tiago; une-se aos discípulos no Cenáculo.', ref: '1 Coríntios 15:7; Atos 1:14', source: 'bible' },
      { year: 37, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Encontra Saulo recém-convertido em Jerusalém', desc: 'Recebe Saulo ao lado de Pedro quando Barnabé o apresenta aos líderes em Jerusalém.', ref: 'Gálatas 1:18-19', source: 'bible' },
      { year: 49, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Preside o Concílio de Jerusalém', desc: 'Proclama a resolução de paz para os gentios convertidos.', ref: 'Atos 15:13-21', source: 'bible', books: ['Epístola de Tiago'] },
      { year: 58, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Recebe Paulo em Jerusalém', desc: 'Acolhe o relatório missionário de Paulo antes de sua prisão.', ref: 'Atos 21:18-20', source: 'bible' },
      { year: 60, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Circulação da Epístola de Judas (seu irmão)', desc: 'Judas, irmão de Tiago, escreve às comunidades cristãs exortando a batalhar pela fé entregue de uma vez por todas aos santos.', ref: 'Judas 1:1-4, 24-25', source: 'bible', books: ['Judas'] },
      { year: 62, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Martírio em Jerusalém', desc: 'Executado pelo Sinédrio segundo relato do historiador Flávio Josefo.', ref: 'Flávio Josefo (Antig. 20.9)', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'estevao', name: 'Estêvão', short: 'Estêvão', initials: 'EV', testament: 'nt',
    role: 'apostolo', icon: 'flame', color: '#dc2626', anchor: false,
    corpus: ['atos'],
    bio: 'Um dos sete diáconos e primeiro mártir cristão; seu testemunho marcou profundamente Saulo.',
    events: [
      { year: 32, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Escolhido entre os Sete Diáconos', desc: 'Cheio de fé e do Espírito, serve às mesas e realiza sinais em Jerusalém.', ref: 'Atos 6:5-8', source: 'bible' },
      { year: 33, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Discurso e martírio diante de Saulo', desc: 'Apedrejado enquanto perdoa seus algozes; Saulo guarda as vestes.', ref: 'Atos 7:54-60', source: 'bible' }
    ]
  },
  {
    id: 'filipe', name: 'Filipe (Evangelista)', short: 'Filipe Ev.', initials: 'FL', testament: 'nt',
    role: 'apostolo', icon: 'flame', color: '#0d9488', anchor: false,
    corpus: ['atos'],
    bio: 'Diácono e evangelista que levou a fé a Samaria, ao eunuco etíope e estabeleceu-se em Cesareia.',
    events: [
      { year: 32, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Um dos Sete em Jerusalém', desc: 'Escolhido com Estêvão para o serviço da igreja.', ref: 'Atos 6:5', source: 'bible' },
      { year: 35, approx: true, place: 'samaria_cesareia', subplace: 'samaria', title: 'Avivamento em Samaria', desc: 'Após a dispersão, prega em Samaria com grandes multidões.', ref: 'Atos 8:5-13', source: 'bible' },
      { year: 36, approx: true, place: 'neguebe', subplace: 'berseba', title: 'Estrada de Gaza: o eunuco etíope', desc: 'Explica Isaías 53 e batiza o tesoureiro da Etiópia no caminho do sul.', ref: 'Atos 8:26-40', source: 'bible' },
      { year: 58, approx: false, place: 'samaria_cesareia', subplace: 'cesareia', title: 'Hospeda Paulo e Lucas em Cesareia', desc: 'Vive em Cesareia Marítima com suas quatro filhas profetisas.', ref: 'Atos 21:8-9', source: 'bible' }
    ]
  },
  {
    id: 'joao_marcos', name: 'João Marcos', short: 'J. Marcos', initials: 'JM', testament: 'nt',
    role: 'missao', icon: 'scroll', color: '#7c3aed', anchor: false,
    corpus: ['evangelhos', 'atos', 'epistolas'],
    bio: 'Primo de Barnabé, autor do Evangelho de Marcos; cooperou com Pedro e reconciliou-se com Paulo.',
    aliases: ['Marcos'],
    nameNote: 'Chamado João, de sobrenome Marcos (Atos 12:12).',
    events: [
      { year: 44, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Casa de oração em Jerusalém', desc: 'A igreja orava na casa de sua mãe Maria quando Pedro foi liberto.', ref: 'Atos 12:12', source: 'bible' },
      { year: 45, approx: true, place: 'antioquia', subplace: 'antioquia', title: 'Sobe a Antioquia com Barnabé e Saulo', desc: 'Deixa Jerusalém com seu primo Barnabé e Saulo para servir à igreja em Antioquia antes da 1ª viagem.', ref: 'Atos 12:25', source: 'bible' },
      { year: 46, approx: true, place: 'chipre', subplace: 'chipre', title: '1ª Viagem em Chipre', desc: 'Acompanha Paulo e Barnabé como auxiliar antes de retornar a Jerusalém.', ref: 'Atos 13:5, 13', source: 'bible' },
      { year: 46, approx: true, place: 'asia_menor', subplace: 'perge', title: 'Retorno a Jerusalém a partir de Perge', desc: 'Ao chegar à Panfília na 1ª viagem, separa-se de Paulo e Barnabé e regressa a Jerusalém.', ref: 'Atos 13:13', source: 'bible' },
      { year: 50, approx: false, place: 'chipre', subplace: 'chipre', title: 'Missão em Chipre com Barnabé', desc: 'Amadurece no ministério ao lado de Barnabé.', ref: 'Atos 15:39', source: 'bible' },
      { year: 61, approx: true, place: 'roma', subplace: 'roma', title: 'Reconciliado em Roma com Paulo', desc: 'Citado por Paulo em Colossenses (“útil para o ministério”) e posteriormente por Pedro (“meu filho Marcos”).', ref: 'Colossenses 4:10; 1 Pedro 5:13', source: 'bible', books: ['Evangelho de Marcos'] },
      { year: 63, approx: true, place: 'roma', subplace: 'roma', title: 'Companheiro de Pedro em Roma', desc: 'Auxilia Pedro em Roma, sendo chamado “meu filho Marcos” na conclusão de 1 Pedro.', ref: '1 Pedro 5:13', source: 'bible' }
    ]
  },
  {
    id: 'timoteo', name: 'Timóteo', short: 'Timóteo', initials: 'TM', testament: 'nt',
    role: 'missao', icon: 'shield', color: '#2563eb', anchor: false,
    corpus: ['atos', 'epistolas'],
    bio: 'Jovem discípulo de Listra, filho espiritual de Paulo e pastor enviado a Éfeso.',
    events: [
      { year: 49, approx: false, place: 'asia_menor', subplace: 'listra', title: 'Chamado em Listra', desc: 'De excelente testemunho, une-se à 2ª viagem missionária de Paulo.', ref: 'Atos 16:1-3', source: 'bible' },
      { year: 50, approx: false, place: 'asia_menor', subplace: 'troade', title: 'Passagem por Trôade rumo à Europa', desc: 'Com Paulo, Silas e Lucas em Trôade, embarcam rumo à Macedônia após a visão do homem macedônio.', ref: 'Atos 16:8-11', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'filipos', title: 'Missão na Macedônia e Corinto', desc: 'Apoia Filipos, Tessalônica e Corinto como enviado de confiança de Paulo.', ref: 'Atos 17–18; 1 Ts 3:2', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'tessalonica', title: 'Missão em Tessalônica e Bereia', desc: 'Acompanha Paulo na pregação na Macedônia e permanece em Bereia para fortalecer os novos discípulos.', ref: 'Atos 17:1-15', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'bereia', title: 'Permanece em Bereia com Silas', desc: 'Fica em Bereia apoiando a jovem comunidade após a partida de Paulo rumo a Atenas.', ref: 'Atos 17:14-15', source: 'bible' },
      { year: 51, approx: false, place: 'grecia', subplace: 'corinto', title: 'Reencontro com Paulo em Corinto', desc: 'Chega da Macedônia com Silas para apoiar Paulo e coassina as cartas aos Tessalonicenses.', ref: 'Atos 18:5; 1 Tessalonicenses 1:1', source: 'bible' },
      { year: 55, approx: false, place: 'efeso', subplace: 'efeso', title: 'Ministério com Paulo em Éfeso', desc: 'Serve na Ásia e viaja entre Éfeso e a Grécia.', ref: 'Atos 19:22', source: 'bible' },
      { year: 61, approx: false, place: 'roma', subplace: 'roma', title: 'Coautor das Cartas da Prisão', desc: 'Ao lado de Paulo em Roma (Filipenses, Colossenses, Filemom).', ref: 'Filipenses 1:1; Colossenses 1:1', source: 'bible' },
      { year: 65, approx: true, place: 'efeso', subplace: 'efeso', title: 'Liderança pastoral em Éfeso', desc: 'Recebe as duas epístolas pastorais de Paulo orientando a igreja de Éfeso.', ref: '1 Timóteo 1:3; 2 Timóteo', source: 'bible' }
    ]
  },
  {
    id: 'silas', name: 'Silas (Silvano)', short: 'Silas', initials: 'SI', testament: 'nt',
    role: 'missao', icon: 'shield', color: '#4338ca', anchor: false,
    corpus: ['atos', 'epistolas'],
    bio: 'Líder de Jerusalém, companheiro de prisão de Paulo em Filipos e secretário de Pedro.',
    aliases: ['Silvano'],
    nameNote: 'Chamado Silas em Atos e Silvano (forma latina) nas epístolas (2 Coríntios 1:19; 1 Pedro 5:12).',
    events: [
      { year: 49, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Enviado do Concílio de Jerusalém', desc: 'Escolhido para levar a carta do Concílio até Antioquia.', ref: 'Atos 15:22-32', source: 'bible' },
      { year: 49, approx: false, place: 'antioquia', subplace: 'antioquia', title: 'Parceria com Paulo em Antioquia', desc: 'Escolhido por Paulo para a 2ª viagem missionária.', ref: 'Atos 15:40', source: 'bible' },
      { year: 49, approx: false, place: 'asia_menor', subplace: 'listra', title: 'Chama Timóteo com Paulo em Listra', desc: 'Integra o jovem Timóteo à equipe missionária na Galácia.', ref: 'Atos 16:1-3', source: 'bible' },
      { year: 50, approx: false, place: 'asia_menor', subplace: 'troade', title: 'Passagem por Trôade rumo à Europa', desc: 'Com Paulo e Lucas em Trôade, embarcam rumo à Macedônia após a visão do homem macedônio.', ref: 'Atos 16:8-11', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'filipos', title: 'Louvor na prisão em Filipos', desc: 'Canta hinos à meia-noite com Paulo; terremoto e conversão do carcereiro.', ref: 'Atos 16:25-34', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'tessalonica', title: 'Missão em Tessalônica e Bereia', desc: 'Acompanha Paulo na pregação na Macedônia e permanece em Bereia para fortalecer os novos discípulos.', ref: 'Atos 17:1-15', source: 'bible' },
      { year: 50, approx: false, place: 'grecia', subplace: 'bereia', title: 'Permanece em Bereia fortalecendo os discípulos', desc: 'Fica em Bereia ao lado de Timóteo antes de reencontrar Paulo em Corinto.', ref: 'Atos 17:14-15', source: 'bible' },
      { year: 51, approx: false, place: 'grecia', subplace: 'corinto', title: 'Ensino em Corinto', desc: 'Reencontra Paulo em Corinto e assina 1 e 2 Tessalonicenses.', ref: 'Atos 18:5; 1 Ts 1:1', source: 'bible' },
      { year: 63, approx: true, place: 'roma', subplace: 'roma', title: 'Secretário de 1 Pedro', desc: 'Identificado como Silvano, portador/escrevente da 1ª carta de Pedro.', ref: '1 Pedro 5:12', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'tito', name: 'Tito', short: 'Tito', initials: 'TT', testament: 'nt',
    role: 'missao', icon: 'scroll', color: '#0f766e', anchor: false,
    corpus: ['epistolas'],
    bio: 'Cooperador gentio de confiança de Paulo; atuou em Jerusalém, pacificou Corinto e organizou as igrejas na Ilha de Creta.',
    events: [
      { year: 49, approx: false, place: 'jerusalem', subplace: 'jerusalem', title: 'Com Paulo no Concílio de Jerusalém', desc: 'Acompanha Paulo e Barnabé a Jerusalém como exemplo vivo da inclusão dos gentios pela graça.', ref: 'Gálatas 2:1-3', source: 'bible' },
      { year: 56, approx: true, place: 'grecia', subplace: 'corinto', title: 'Reconciliação e coleta em Corinto', desc: 'Leva consolo pastoral entre Paulo e a igreja de Corinto e coordena a coleta fraterna para Jerusalém.', ref: '2 Coríntios 7:6-15; 8:16-23', source: 'bible' },
      { year: 64, approx: true, place: 'grecia', subplace: 'creta', title: 'Liderança pastoral na Ilha de Creta', desc: 'Permanece em Creta para pôr em ordem a igreja nas cidades da ilha e recebe a epístola de Paulo.', ref: 'Tito 1:5; 3:12', source: 'bible', books: ['Tito'] }
    ]
  },
  {
    id: 'mateus', name: 'Mateus (Levi)', short: 'Mateus', initials: 'MT', testament: 'nt',
    role: 'apostolo', icon: 'scroll', color: '#155e75', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Coletor de impostos em Cafarnaum chamado por Jesus; autor tradicional do primeiro Evangelho.',
    aliases: ['Levi'],
    nameNote: 'Também chamado Levi, filho de Alfeu, nos evangelhos de Marcos e Lucas (Marcos 2:14; Lucas 5:27).',
    events: [
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado na coletoria em Cafarnaum', desc: 'Deixa a coletoria de impostos para seguir Jesus e promove um banquete em sua casa.', ref: 'Mateus 9:9-13; Marcos 2:14', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia no Cenáculo', desc: 'Reunido com Jesus e os Doze na Última Ceia; preserva a narrativa da instituição.', ref: 'Mateus 26:17-30; Atos 1:13', source: 'bible' },
      { year: 30, approx: false, place: 'galileia', subplace: 'cafarnaum', title: 'A Grande Comissão na Galileia', desc: 'Com os demais onze apóstolos, encontra Jesus ressurreto na Galileia e recebe o envio para fazer discípulos de todas as nações.', ref: 'Mateus 28:16-20', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Cenáculo e testemunho em Jerusalém', desc: 'Permanece com os apóstolos após a ascensão; sua memória preserva os ensinos do Reino.', ref: 'Atos 1:13', source: 'bible', books: ['Evangelho de Mateus'] }
    ]
  },
  {
    id: 'tome', name: 'Tomé', short: 'Tomé', initials: 'TO', testament: 'nt',
    role: 'apostolo', icon: 'cross', color: '#57534e', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Um dos Doze apóstolos; proclamou “Senhor meu e Deus meu!” diante de Cristo ressurreto.',
    aliases: ['Dídimo'],
    nameNote: 'Também chamado Dídimo, que significa “gêmeo” (João 11:16; 20:24).',
    events: [
      { year: 28, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Chamado entre os Doze', desc: 'Acompanha o ministério na Galileia e expressa coragem em ir com Jesus à Judeia.', ref: 'Mateus 10:3; João 11:16', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: 'Santa Ceia no Cenáculo', desc: 'Pergunta a Jesus pelo caminho; ouve “Eu sou o caminho, a verdade e a vida”.', ref: 'João 14:5-6; Lucas 22:14', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'cenaculo', title: '“Senhor meu e Deus meu!”', desc: 'Encontra Jesus ressurreto em Jerusalém e faz uma das mais altas confissões dos Evangelhos.', ref: 'João 20:24-29', source: 'bible' },
      { year: 30, approx: true, place: 'galileia', subplace: 'cafarnaum', title: 'Pesca no Mar da Galileia (João 21)', desc: 'Presente com Pedro, Natanael, Tiago e João no reencontro com Jesus ressurreto às margens do lago.', ref: 'João 21:1-14', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Oração no Cenáculo e Pentecostes', desc: 'Reunido em oração com os onze apóstolos em Jerusalém após a Ascensão.', ref: 'Atos 1:13-14; 2:1-4', source: 'bible' },
      { year: 52, approx: true, place: 'hara', subplace: 'edessa', title: 'Tradição missionária ao Oriente', desc: 'Fontes antigas associam seu ministério posterior à rota oriental por Edessa até a Índia.', ref: 'Tradição antiga (Atos de Tomé / Eusébio)', source: 'tradition', dashed: true }
    ]
  },
  {
    id: 'marta_maria_lazaro', name: 'Marta, Maria & Lázaro', short: 'Marta & Láz.', initials: 'ML', testament: 'nt',
    role: 'evangelho', icon: 'star', color: '#c026d3', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Família querida de Jesus em Betânia; palco da ressurreição de Lázaro e da unção antes da cruz.',
    events: [
      { year: 29, approx: true, place: 'jerusalem', subplace: 'betania', title: 'Hospedagem a Jesus em Betânia', desc: 'Marta serve com dedicação enquanto Maria se assenta aos pés do Mestre.', ref: 'Lucas 10:38-42', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'betania', title: 'Ressurreição de Lázaro', desc: '“Eu sou a ressurreição e a vida”; Jesus chama Lázaro para fora do sepulcro após quatro dias.', ref: 'João 11:1-44', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'betania', title: 'Unção de Jesus em Betânia', desc: 'Seis dias antes da Páscoa, Maria unge os pés de Jesus com perfume de nardo puro.', ref: 'João 12:1-8', source: 'bible' }
    ]
  },
  {
    id: 'nicodemos', name: 'Nicodemos', short: 'Nicodemos', initials: 'NC', testament: 'nt',
    role: 'evangelho', icon: 'scroll', color: '#334155', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Mestre fariseu e membro do Sinédrio que buscou Jesus à noite e cuidou de seu sepultamento.',
    events: [
      { year: 28, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Diálogo noturno sobre o novo nascimento', desc: 'Ouve de Jesus as célebres palavras sobre nascer de novo e o amor de Deus (João 3:16).', ref: 'João 3:1-21', source: 'bible' },
      { year: 29, approx: true, place: 'jerusalem', subplace: 'jerusalem', title: 'Defesa legal no Sinédrio', desc: 'Questiona os colegas sobre julgar alguém antes de ouvi-lo.', ref: 'João 7:50-52', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'golgota', title: 'Sepultamento de Jesus', desc: 'Leva cerca de trinta quilos de mirra e aloés para honrar o corpo de Jesus com José de Arimateia.', ref: 'João 19:39-42', source: 'bible' }
    ]
  },
  {
    id: 'jose_arimateia', name: 'José de Arimateia', short: 'J. Arimateia', initials: 'JT', testament: 'nt',
    role: 'evangelho', icon: 'scroll', color: '#475569', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Membro respeitado do Sinédrio e discípulo oculto de Jesus que cedeu seu túmulo novo para o sepultamento do Senhor.',
    events: [
      { year: 29, approx: true, place: 'jerusalem', subplace: 'arimateia', title: 'Discípulo de Arimateia aguardando o Reino', desc: 'Homem bom e justo oriundo de Arimateia que não consentira na condenação de Jesus.', ref: 'Lucas 23:50-51; Marcos 15:43', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'pretorio', title: 'Pede o corpo de Jesus a Pilatos', desc: 'Cria coragem e apresenta-se ao governador romano solicitando permissão para sepultar Jesus.', ref: 'Marcos 15:43-45; Mateus 27:57-58', source: 'bible' },
      { year: 30, approx: true, place: 'jerusalem', subplace: 'golgota', title: 'Sepultamento no túmulo novo', desc: 'Com Nicodemos, envolve o corpo de Jesus em lençol de linho e o deposita em seu sepulcro esculpido na rocha.', ref: 'João 19:38-42; Mateus 27:59-60', source: 'bible' }
    ]
  },
  {
    id: 'zaqueu', name: 'Zaqueu', short: 'Zaqueu', initials: 'ZQ', testament: 'nt',
    role: 'evangelho', icon: 'star', color: '#b45309', anchor: false,
    corpus: ['evangelhos'],
    bio: 'Chefe dos publicanos em Jericó cuja vida foi transformada após receber Jesus em sua casa.',
    events: [
      { year: 30, approx: true, place: 'deserto_judeia', subplace: 'jerico', title: 'Encontro no sicômoro em Jericó', desc: 'Sobe numa árvore para ver Jesus em meio à multidão e é chamado pelo nome.', ref: 'Lucas 19:1-6', source: 'bible' },
      { year: 30, approx: true, place: 'deserto_judeia', subplace: 'jerico', title: 'Restituição e salvação em sua casa', desc: 'Hospeda Jesus em Jericó, compromete-se a restituir os bens e ouve: “Hoje houve salvação nesta casa”.', ref: 'Lucas 19:7-10', source: 'bible' }
    ]
  },
  {
    id: 'ananias_damasco', name: 'Ananias de Damasco', short: 'Ananias', initials: 'AD', testament: 'nt',
    role: 'apostolo', icon: 'flame', color: '#0d9488', anchor: false,
    corpus: ['atos'],
    bio: 'Discípulo devoto em Damasco enviado por Deus para acolher, orar pela cura da visão e batizar Saulo de Tarso.',
    events: [
      { year: 34, approx: true, place: 'fenicia_damasco', subplace: 'damasco', title: 'Visão na Rua Direita e batismo de Saulo', desc: 'Obedece ao chamado do Senhor, impõe as mãos sobre o ex-perseguidor e o chama “Irmão Saulo”.', ref: 'Atos 9:10-19', source: 'bible' },
      { year: 34, approx: true, place: 'fenicia_damasco', subplace: 'damasco', title: 'Testemunho fiel da igreja em Damasco', desc: 'Lembra posteriormente por Paulo como homem piedoso segundo a Lei e de bom testemunho entre todos.', ref: 'Atos 22:12-16', source: 'bible' }
    ]
  },
  {
    id: 'cornelio', name: 'Cornélio', short: 'Cornélio', initials: 'CN', testament: 'nt',
    role: 'apostolo', icon: 'shield', color: '#475569', anchor: false,
    corpus: ['atos'],
    bio: 'Centurião romano em Cesareia Marítima; primeiro gentio convertido com sua casa pelo ministério de Pedro.',
    events: [
      { year: 40, approx: true, place: 'samaria_cesareia', subplace: 'cesareia', title: 'Visão do anjo e envio a Jope', desc: 'Homem temente a Deus, recebe visão em Cesareia e envia mensageiros a Jope para chamar Pedro.', ref: 'Atos 10:1-8', source: 'bible' },
      { year: 40, approx: true, place: 'samaria_cesareia', subplace: 'cesareia', title: 'Abertura da fé aos gentios', desc: 'Recebe Pedro em Cesareia; o Espírito Santo cai sobre todos os que ouvem a palavra.', ref: 'Atos 10:24-48', source: 'bible' }
    ]
  },
  {
    id: 'apolo', name: 'Apolo', short: 'Apolo', initials: 'AP', testament: 'nt',
    role: 'missao', icon: 'flame', color: '#0369a1', anchor: false,
    corpus: ['atos', 'epistolas'],
    bio: 'Judeu eloquente de Alexandria instruído por Priscila & Áquila em Éfeso e líder muito amado em Corinto.',
    events: [
      { year: 52, approx: true, place: 'egito', subplace: 'alexandria', title: 'Origem erudita em Alexandria', desc: 'Conhecedor poderoso das Escrituras criado no grande centro cultural do Egito.', ref: 'Atos 18:24', source: 'bible' },
      { year: 53, approx: false, place: 'efeso', subplace: 'efeso', title: 'Instruído por Priscila & Áquila', desc: 'Ensina em Éfeso e acolhe com humildade a exposição mais exata do Evangelho.', ref: 'Atos 18:24-26', source: 'bible' },
      { year: 54, approx: false, place: 'grecia', subplace: 'corinto', title: 'Ministério na Acaia (Corinto)', desc: 'Rega a obra plantada por Paulo e fortalece publicamente os discípulos em Corinto.', ref: 'Atos 18:27-28; 1 Coríntios 3:6', source: 'bible' }
    ]
  },
  {
    id: 'lidia', name: 'Lídia', short: 'Lídia', initials: 'LD', testament: 'nt',
    role: 'missao', icon: 'tent', color: '#7e22ce', anchor: false,
    corpus: ['atos'],
    bio: 'Comerciante de púrpura natural de Tiatira; primeira convertida na Europa e anfitriã da igreja em Filipos.',
    events: [
      { year: 49, approx: true, place: 'asia_menor', subplace: 'tiatira', title: 'Origem em Tiatira (comércio de púrpura)', desc: 'Natural da cidade famosa por seus tecidos tingidos de púrpura na Ásia Menor.', ref: 'Atos 16:14', source: 'bible', dashed: true },
      { year: 50, approx: false, place: 'grecia', subplace: 'filipos', title: 'Primeira convertida da Europa', desc: 'Tem o coração aberto junto ao rio em Filipos e transforma sua casa em base da igreja.', ref: 'Atos 16:14-15, 40', source: 'bible' }
    ]
  },
  {
    id: 'priscila_aquila', name: 'Priscila & Áquila', short: 'Priscila & Áq.', initials: 'PÁ', testament: 'nt',
    role: 'missao', icon: 'tent', color: '#9333ea', anchor: false,
    corpus: ['atos', 'epistolas'],
    bio: 'Casal fabricante de tendas expulso de Roma; mentores de Apolo e pilares em Corinto, Éfeso e Roma.',
    events: [
      { year: 49, approx: false, place: 'roma', subplace: 'roma', title: 'Expulsos de Roma por Cláudio', desc: 'Deixam Roma após o decreto imperial e seguem para Corinto.', ref: 'Atos 18:2', source: 'bible' },
      { year: 51, approx: false, place: 'grecia', subplace: 'corinto', title: 'Oficina de tendas com Paulo', desc: 'Hospedam Paulo em Corinto e trabalham juntos no ministério.', ref: 'Atos 18:2-3, 18', source: 'bible' },
      { year: 53, approx: false, place: 'efeso', subplace: 'efeso', title: 'Igreja na casa em Éfeso e Apolo', desc: 'Instruem o eloquente Apolo com maior exatidão no caminho de Deus.', ref: 'Atos 18:24-26; 1 Co 16:19', source: 'bible' },
      { year: 57, approx: false, place: 'roma', subplace: 'roma', title: 'Retorno e igreja doméstica em Roma', desc: 'Saudados com carinho por Paulo na carta aos Romanos.', ref: 'Romanos 16:3-5', source: 'bible' }
    ]
  },
  {
    id: 'onesimo_filemom', name: 'Onésimo & Filemom', short: 'Onés. & Filem.', initials: 'OF', testament: 'nt',
    role: 'missao', icon: 'scroll', color: '#6d28d9', anchor: false,
    corpus: ['epistolas'],
    bio: 'Filemom hospedava a igreja em Colossos; seu servo fugitivo Onésimo converteu-se com Paulo em Roma e retornou como irmão em Cristo.',
    events: [
      { year: 55, approx: true, place: 'asia_menor', subplace: 'colossos', title: 'Igreja na casa de Filemom em Colossos', desc: 'Líder generoso da igreja no Vale do Lico, conhecido pelo amor aos santos.', ref: 'Filemom 1:1-2; Colossenses 4:9', source: 'bible' },
      { year: 61, approx: true, place: 'roma', subplace: 'roma', title: 'Conversão de Onésimo com Paulo em Roma', desc: 'Ao encontrar Paulo preso em Roma, Onésimo crê no Evangelho e torna-se “filho gerado nas prisões”.', ref: 'Filemom 1:10-16', source: 'bible' },
      { year: 62, approx: true, place: 'asia_menor', subplace: 'colossos', title: 'Retorno e reconciliação em Colossos', desc: 'Onésimo volta levando a carta de Paulo a Filemom para ser recebido “não mais como servo, mas como irmão amado”.', ref: 'Filemom 1:15-21; Colossenses 4:9', source: 'bible', books: ['Filemom'] }
    ]
  },
  {
    id: 'febe', name: 'Febe', short: 'Febe', initials: 'FB', testament: 'nt',
    role: 'missao', icon: 'scroll', color: '#a21caf', anchor: false,
    corpus: ['epistolas'],
    bio: 'Diaconisa da igreja em Cencreia (porto de Corinto), recomendada por Paulo como portadora da Carta aos Romanos.',
    events: [
      { year: 57, approx: false, place: 'grecia', subplace: 'corinto', title: 'Diaconisa em Cencreia (porto de Corinto)', desc: 'Líder e benfeitora de muitos irmãos, confiada por Paulo para levar sua carta à igreja em Roma.', ref: 'Romanos 16:1-2', source: 'bible' },
      { year: 57, approx: false, place: 'roma', subplace: 'roma', title: 'Portadora da Carta aos Romanos até Roma', desc: 'Entrega a carta de Paulo às comunidades domésticas de Roma, entre elas a casa de Priscila e Áquila.', ref: 'Romanos 16:1-5', source: 'bible' }
    ]
  }
];

export const CHAR_MAP = Object.fromEntries(CHARACTERS.map(c => [c.id, c]));

// Grandes encontros históricos destacados (com halo duplo)
/** @type {AtlasEncounter[]} */
export const ENCOUNTERS = [
  { id: 'enc_ur_2000', year: -2000, place: 'ur_babilonia', subplace: 'ur', testament: 'ot', title: 'Partida de Ur dos Caldeus', desc: 'Abrão, Sarai e Ló deixam Ur dos Caldeus rumo a Harã sob a condução de Terá.', ref: 'Gênesis 11:31; 12:1-5', chars: ['abraao', 'sara', 'lo'] },
  { id: 'enc_manre_1975', year: -1975, place: 'hebrom_belem', subplace: 'hebrom', testament: 'ot', title: 'Abraão, Sara e Hagar em Manre (Hebrom)', desc: 'Nos Carvalhos de Manre, desenrolam-se o nascimento de Ismael e a promessa solene do filho da aliança.', ref: 'Gênesis 16:1-16; 18:1-15', chars: ['abraao', 'sara', 'hagar_ismael'] },
  { id: 'enc_nascimento_isaque', year: -1966, place: 'neguebe', subplace: 'berseba', testament: 'ot', title: 'Nascimento de Isaque em Berseba', desc: 'No Neguebe, Abraão e Sara celebram o nascimento do filho prometido, Isaque.', ref: 'Gênesis 21:1-14', chars: ['abraao', 'sara', 'isaque'] },
  { id: 'enc_moria', year: -1950, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Abraão e Isaque no Monte Moriá', desc: 'Prova de fé na terra de Moriá, o mesmo monte onde mil anos depois Salomão ergueria o Templo.', ref: 'Gênesis 22:1-14', chars: ['abraao', 'isaque'] },
  { id: 'enc_rebeca_isaque', year: -1926, place: 'neguebe', subplace: 'berseba', testament: 'ot', title: 'Casamento de Isaque e Rebeca', desc: 'Vinda de Harã após o encontro no poço com Eliezer, Rebeca encontra Isaque no Neguebe.', ref: 'Gênesis 24:62-67', chars: ['isaque', 'rebeca'] },
  { id: 'enc_gosen', year: -1770, place: 'egito', subplace: 'gosen', testament: 'ot', title: 'Reencontro de Jacó e José no Egito', desc: 'Após mais de 20 anos separados, pai e filho se abraçam em Gósen, iniciando a permanência de Israel no Egito.', ref: 'Gênesis 46:28-30', chars: ['jaco', 'jose'] },
  { id: 'enc_nilo_moises', year: -1526, place: 'egito', subplace: 'gosen', testament: 'ot', title: 'Miriã vigia o cesto de Moisés no Nilo', desc: 'Às margens do Nilo, a jovem Miriã protege o irmão Moisés e o confia aos cuidados de sua própria mãe.', ref: 'Êxodo 2:1-10', chars: ['moises', 'miria'] },
  { id: 'enc_pascoa_egito', year: -1446, place: 'egito', subplace: 'gosen', testament: 'ot', title: 'Páscoa e saída do Egito', desc: 'Moisés, Arão, Miriã, Josué e Calebe conduzem o povo liberto na noite da primeira Páscoa em Gósen.', ref: 'Êxodo 12:21-42', chars: ['moises', 'arao', 'miria', 'josue', 'calebe'] },
  { id: 'enc_mar_vermelho', year: -1446, place: 'sinai', subplace: 'mar_vermelho', testament: 'ot', title: 'Travessia e cântico no Mar Vermelho', desc: 'Moisés, Arão, Miriã, Josué e Calebe celebram juntos a libertação do Egito.', ref: 'Êxodo 14–15', chars: ['moises', 'arao', 'miria', 'josue', 'calebe'] },
  { id: 'enc_sinai', year: -1445, place: 'sinai', subplace: 'monte_sinai', testament: 'ot', title: 'A Aliança no Monte Sinai', desc: 'Moisés, Arão e Josué juntos na entrega da Lei e na montagem do Tabernáculo.', ref: 'Êxodo 19–24; 40', chars: ['moises', 'arao', 'miria', 'josue', 'calebe'] },
  { id: 'enc_cades_espias', year: -1444, place: 'sinai', subplace: 'cades', testament: 'ot', title: 'Relatório fiel em Cades-Barneia', desc: 'Diante de Moisés, apenas Josué e Calebe confiam na promessa de Deus para entrar em Canaã.', ref: 'Números 13–14', chars: ['moises', 'josue', 'calebe'] },
  { id: 'enc_moabe_josue', year: -1406, place: 'moabe', subplace: 'moabe', testament: 'ot', title: 'Comissão a Josué em Moabe', desc: 'Nas planícies de Moabe, Moisés transmite oficialmente a liderança de Israel a Josué antes de subir o Monte Nebo.', ref: 'Deuteronômio 31–34', chars: ['moises', 'josue'] },
  { id: 'enc_jerico_1405', year: -1405, place: 'deserto_judeia', subplace: 'jerico', testament: 'ot', title: 'Josué e Raabe na tomada de Jericó', desc: 'Pela fé e pelo cordão escarlate na janela, Raabe e sua família são preservadas quando os muros de Jericó caem.', ref: 'Josué 2; 6:22-25', chars: ['josue', 'raabe'] },
  { id: 'enc_ana_samuel', year: -1095, place: 'benjamim_efraim', subplace: 'silo', testament: 'ot', title: 'Ana dedica Samuel em Siló', desc: 'Cumprindo seu voto, Ana apresenta o menino Samuel ao serviço do santuário em Siló e entoa seu cântico.', ref: '1 Samuel 1:24-28; 2:1-10', chars: ['ana', 'samuel'] },
  { id: 'enc_belem_davi', year: -1025, place: 'hebrom_belem', subplace: 'belem', testament: 'ot', title: 'Samuel unge Davi em Belém', desc: 'O último juiz de Israel unge em segredo o jovem pastor de Belém que substituiria Saul.', ref: '1 Samuel 16:1-13', chars: ['samuel', 'davi'] },
  { id: 'enc_davi_golias', year: -1024, place: 'hebrom_belem', subplace: 'vale_ela', testament: 'ot', title: 'Davi e Golias diante de Saul', desc: 'No Vale de Elá, o jovem Davi vence Golias sob o olhar do rei Saul e entra a serviço da corte.', ref: '1 Samuel 17:1-54', chars: ['davi', 'saul'] },
  { id: 'enc_engedi_1016', year: -1016, place: 'deserto_judeia', subplace: 'adulao', testament: 'ot', title: 'Davi poupa Saul em En-Gedi', desc: 'Na caverna de En-Gedi e no deserto de Zife (Hores), Davi recebe apoio de Jônatas e poupa a vida do rei Saul.', ref: '1 Samuel 23:16-18; 24:1-22', chars: ['davi', 'saul', 'jonatas'] },
  { id: 'enc_sucessao_salomao', year: -970, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Davi transmite o trono a Salomão', desc: 'Em Jerusalém, Davi e o profeta Natã ungem Salomão como rei e entregam os planos do futuro Templo do Senhor.', ref: '1 Reis 1:28-40; 1 Crônicas 28–29', chars: ['davi', 'salomao', 'nata'] },
  { id: 'enc_chamado_eliseu', year: -865, place: 'galileia', subplace: 'jezreel', testament: 'ot', title: 'Elias chama Eliseu em Abel-Meolá', desc: 'Enquanto Eliseu arava com doze juntas de bois, Elias lança seu manto sobre ele como sucessor profético.', ref: '1 Reis 19:19-21', chars: ['elias', 'eliseu'] },
  { id: 'enc_jordao_elias', year: -852, place: 'deserto_judeia', subplace: 'jordao', testament: 'ot', title: 'Manto de Elias passado a Eliseu', desc: 'Junto às águas do Rio Jordão, Eliseu recebe porção dobrada antes do arrebatamento de Elias.', ref: '2 Reis 2:1-15', chars: ['elias', 'eliseu'] },
  { id: 'enc_ezequias_miqueias', year: -715, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Ezequias ouve a exortação de Miqueias', desc: 'Durante a reforma espiritual em Jerusalém, o rei Ezequias dá ouvidos à profecia de Miqueias e busca o Senhor.', ref: 'Jeremias 26:18-19; Miqueias 3:12', chars: ['ezequias', 'miqueias'] },
  { id: 'enc_senaqueribe_701', year: -701, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Isaías e Ezequias no cerco de Senaqueribe', desc: 'Quando o exército assírio cerca Jerusalém, o rei Ezequias e o profeta Isaías clamam ao Senhor e testemunham o livramento da cidade.', ref: '2 Reis 19; Isaías 36–37', chars: ['isaias', 'ezequias'] },
  { id: 'enc_exilio_605', year: -605, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Jeremias, Habacuque e Daniel na crise de 605 a.C.', desc: 'Enquanto Jeremias e Habacuque profetizam diante da ascensão babilônica, Daniel e seus três amigos são deportados de Jerusalém.', ref: 'Jeremias 25:11; Habacuque 1:6; Daniel 1:1-7', chars: ['jeremias', 'daniel', 'sadraque_mesaque_abedenego', 'habacuque'] },
  { id: 'enc_fornalha_babilonia', year: -586, place: 'ur_babilonia', subplace: 'babilonia', testament: 'ot', title: 'A Fornalha Ardente na Babilônia', desc: 'Sadraque, Mesaque e Abede-Nego recusam adorar a estátua de Nabucodonosor e são livrados do fogo.', ref: 'Daniel 3:1-30', chars: ['daniel', 'sadraque_mesaque_abedenego'] },
  { id: 'enc_esdras_neemias', year: -444, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Esdras e Neemias na Porta das Águas', desc: 'Muros reconstruídos e leitura solene da Lei para o povo restaurado em Jerusalém.', ref: 'Neemias 8:1-9', chars: ['esdras', 'neemias'] },
  { id: 'enc_visita_maria_isabel', year: -5, place: 'hebrom_belem', subplace: 'hebrom', testament: 'nt', title: 'Visita de Maria a Isabel (Magnificat)', desc: 'Nas montanhas de Judá, Isabel saúda Maria, o pequeno João estremece no ventre e Zacarias entoa seu cântico profético.', ref: 'Lucas 1:39-79', chars: ['maria', 'zacarias_isabel', 'joao_batista'] },
  { id: 'enc_belem_natal', year: -5, place: 'hebrom_belem', subplace: 'belem', testament: 'nt', title: 'Nascimento de Jesus em Belém', desc: 'José e Maria chegam à cidade de Davi para o censo; Jesus nasce e é visitado pelos pastores e pelos Magos do Oriente.', ref: 'Lucas 2:1-19; Mateus 2:1-12', chars: ['jesus', 'maria', 'jose_nazare'] },
  { id: 'enc_fuga_egito', year: -4, place: 'egito', subplace: 'egito_refugio', testament: 'nt', title: 'Fuga da Sagrada Família para o Egito', desc: 'Avisado em sonho pelo anjo, José leva Maria e o menino Jesus para o Egito escapando de Herodes.', ref: 'Mateus 2:13-15', chars: ['jesus', 'maria', 'jose_nazare'] },
  { id: 'enc_templo_12', year: 8, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Jesus aos 12 anos no Templo', desc: 'Após três dias de busca na Páscoa, José e Maria encontram Jesus dialogando com os doutores da Lei no Templo.', ref: 'Lucas 2:41-52', chars: ['jesus', 'maria', 'jose_nazare'] },
  { id: 'enc_jordao_jesus', year: 27, place: 'deserto_judeia', subplace: 'jordao', testament: 'nt', title: 'Batismo de Jesus e primeiros discípulos no Jordão', desc: 'Jesus é batizado por João Batista; André reconhece o Cordeiro de Deus e traz seu irmão Simão Pedro.', ref: 'Mateus 3:13-17; João 1:35-42', chars: ['jesus', 'joao_batista', 'andre', 'pedro'] },
  { id: 'enc_cana_28', year: 28, place: 'galileia', subplace: 'cana', testament: 'nt', title: 'Bodas de Caná da Galileia', desc: 'Com Maria e Natanael (Bartolomeu) entre os presentes, Jesus realiza seu primeiro sinal transformando água em vinho.', ref: 'João 2:1-11', chars: ['jesus', 'maria', 'bartolomeu'] },
  { id: 'enc_nicodemos_jesus', year: 28, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Jesus e Nicodemos (João 3:16)', desc: 'Em diálogo noturno em Jerusalém, Jesus explica o novo nascimento e revela o amor salvador de Deus.', ref: 'João 3:1-21', chars: ['jesus', 'nicodemos'] },
  { id: 'enc_cesareia_filipe_29', year: 29, place: 'galileia', subplace: 'cesareia_filipe', testament: 'nt', title: 'Confissão de Pedro em Cesareia de Filipe', desc: 'Diante da pergunta “Quem dizeis que eu sou?”, Pedro confessa: “Tu és o Cristo, o Filho do Deus vivo”.', ref: 'Mateus 16:13-20', chars: ['jesus', 'pedro'] },
  { id: 'enc_transfiguracao_29', year: 29, place: 'galileia', subplace: 'tabor', testament: 'nt', title: 'Transfiguração de Jesus no Monte', desc: 'Jesus revela sua glória diante de Pedro, Tiago e João, conversando com Moisés e Elias.', ref: 'Mateus 17:1-9; Marcos 9:2-8', chars: ['jesus', 'pedro', 'tiago_zebedeu', 'joao_apostolo'] },
  { id: 'enc_jerico_zaqueu', year: 30, place: 'deserto_judeia', subplace: 'jerico', testament: 'nt', title: 'Jesus e Zaqueu em Jericó', desc: 'Ao passar por Jericó rumo a Jerusalém, Jesus chama Zaqueu do sicômoro e transforma sua casa.', ref: 'Lucas 19:1-10', chars: ['jesus', 'zaqueu'] },
  { id: 'enc_betania_30', year: 30, place: 'jerusalem', subplace: 'betania', testament: 'nt', title: 'Jesus na casa de Marta, Maria e Lázaro', desc: 'Milagre da ressurreição de Lázaro e unção em Betânia poucos dias antes da Páscoa (com protesto de Judas Iscariotes).', ref: 'João 11–12', chars: ['jesus', 'marta_maria_lazaro', 'judas_iscariotes'] },
  { id: 'enc_santa_ceia_30', year: 30, place: 'jerusalem', subplace: 'cenaculo', testament: 'nt', title: 'Santa Ceia (Última Ceia no Cenáculo)', desc: 'Na véspera da cruz, Jesus reúne os 12 Apóstolos no Cenáculo em Jerusalém e institui a Ceia da Nova Aliança.', ref: 'Mateus 26:17-30; Lucas 22:14-20; João 13–17', chars: ['jesus', 'pedro', 'andre', 'tiago_zebedeu', 'joao_apostolo', 'filipe_apostolo', 'bartolomeu', 'mateus', 'tome', 'tiago_alfeu', 'tadeu', 'simao_zelote', 'judas_iscariotes'] },
  { id: 'enc_getsemani_30', year: 30, place: 'jerusalem', subplace: 'getsemani', testament: 'nt', title: 'Agonia e prisão no Getsêmani', desc: 'Após a Ceia, Jesus ora com Pedro, Tiago e João no Getsêmani e é entregue pelo beijo de Judas.', ref: 'Mateus 26:36-50; Lucas 22:39-53', chars: ['jesus', 'pedro', 'tiago_zebedeu', 'joao_apostolo', 'judas_iscariotes'] },
  { id: 'enc_crucificacao_30', year: 30, place: 'jerusalem', subplace: 'golgota', testament: 'nt', title: 'Crucificação e sepultamento no Gólgota', desc: 'Aos olhos de Maria, Maria Madalena e João, Jesus entrega o espírito; Nicodemos e José de Arimateia preparam seu sepultamento.', ref: 'João 19:17-42', chars: ['jesus', 'maria', 'maria_madalena', 'joao_apostolo', 'nicodemos', 'jose_arimateia'] },
  { id: 'enc_galileia_comissao', year: 30, place: 'galileia', subplace: 'cafarnaum', testament: 'nt', title: 'Restauração de Pedro e Grande Comissão na Galileia', desc: 'Jesus ressurreto reencontra os onze apóstolos fiéis na Galileia, restaura Pedro e comissiona a Igreja às nações.', ref: 'Mateus 28:16-20; João 21:1-19', chars: ['jesus', 'pedro', 'andre', 'tiago_zebedeu', 'joao_apostolo', 'filipe_apostolo', 'bartolomeu', 'mateus', 'tome', 'tiago_alfeu', 'tadeu', 'simao_zelote'] },
  { id: 'enc_jerusalem_30', year: 30, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Páscoa, Ressurreição e Pentecostes em Jerusalém', desc: 'Maior convergência do Novo Testamento: Jesus, Maria, Maria Madalena, os onze apóstolos fiéis e Tiago reunidos em Jerusalém.', ref: 'João 19–20; Atos 1–2', chars: ['jesus', 'maria', 'maria_madalena', 'pedro', 'andre', 'tiago_zebedeu', 'joao_apostolo', 'filipe_apostolo', 'bartolomeu', 'mateus', 'tome', 'tiago_alfeu', 'tadeu', 'simao_zelote', 'tiago'] },
  { id: 'enc_estevao_saulo', year: 33, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Martírio de Estêvão diante de Saulo', desc: 'O testemunho do primeiro mártir marca o jovem fariseu Saulo de Tarso.', ref: 'Atos 7:54-60', chars: ['estevao', 'paulo'] },
  { id: 'enc_samaria_36', year: 36, place: 'samaria_cesareia', subplace: 'samaria', testament: 'nt', title: 'Avivamento em Samaria', desc: 'Pedro e João descem de Jerusalém para confirmar a pregação de Filipe em Samaria e orar pelo Espírito Santo.', ref: 'Atos 8:5-17', chars: ['filipe', 'pedro', 'joao_apostolo'] },
  { id: 'enc_cesareia_40', year: 40, place: 'samaria_cesareia', subplace: 'cesareia', testament: 'nt', title: 'Pedro na casa de Cornélio', desc: 'Encontro histórico em Cesareia que oficializa a abertura do Evangelho aos gentios.', ref: 'Atos 10:1-48', chars: ['pedro', 'cornelio'] },
  { id: 'enc_prisao_pedro_44', year: 44, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Libertação de Pedro e casa de João Marcos', desc: 'Liberto da prisão de Herodes, Pedro segue direto para a casa de Maria, mãe de João Marcos, onde a igreja orava.', ref: 'Atos 12:1-17', chars: ['pedro', 'joao_marcos'] },
  { id: 'enc_chipre_46', year: 46, place: 'chipre', subplace: 'chipre', testament: 'nt', title: '1ª Viagem Missionária em Chipre', desc: 'Paulo, Barnabé e João Marcos atravessam a ilha de Salamina a Pafos anunciando o Evangelho.', ref: 'Atos 13:4-12', chars: ['paulo', 'barnabe', 'joao_marcos'] },
  { id: 'enc_concilio_49', year: 49, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Concílio de Jerusalém (~49 d.C.)', desc: 'Pedro, Paulo, Barnabé, Tiago, João, Silas e Tito decidem a abertura da Igreja aos gentios.', ref: 'Atos 15:1-29; Gálatas 2:1-10', chars: ['pedro', 'paulo', 'barnabe', 'tiago', 'joao_apostolo', 'silas', 'tito'] },
  { id: 'enc_antioquia_50', year: 50, place: 'antioquia', subplace: 'antioquia', testament: 'nt', title: 'Encontro em Antioquia e início da 2ª viagem', desc: 'Pedro, Paulo e Silas estão em Antioquia logo após o Concílio de Jerusalém; ali ocorre o diálogo registrado em Gálatas 2 e a partida da 2ª viagem.', ref: 'Atos 15:35-40; Gálatas 2:11-14', chars: ['pedro', 'paulo', 'silas'] },
  { id: 'enc_troade_50', year: 50, place: 'asia_menor', subplace: 'troade', testament: 'nt', title: 'Visão da Macedônia em Trôade', desc: 'Paulo, Silas, Timóteo e Lucas se reúnem em Trôade e partem levando o Evangelho para a Europa.', ref: 'Atos 16:8-11', chars: ['paulo', 'silas', 'timoteo', 'lucas'] },
  { id: 'enc_filipos_50', year: 50, place: 'grecia', subplace: 'filipos', testament: 'nt', title: 'Evangelho chega à Europa: Filipos e Lídia', desc: 'Paulo, Silas, Timóteo e Lucas fundam a primeira comunidade cristã europeia, acolhida na casa de Lídia.', ref: 'Atos 16:11-40', chars: ['paulo', 'silas', 'timoteo', 'lucas', 'lidia'] },
  { id: 'enc_corinto_51', year: 51, place: 'grecia', subplace: 'corinto', testament: 'nt', title: 'Base missionária em Corinto', desc: 'Paulo trabalha com Priscila & Áquila e reencontra Silas e Timóteo.', ref: 'Atos 18:1-18', chars: ['paulo', 'priscila_aquila', 'silas', 'timoteo'] },
  { id: 'enc_efeso_apolo', year: 53, place: 'efeso', subplace: 'efeso', testament: 'nt', title: 'Priscila, Áquila e Apolo em Éfeso', desc: 'O casal de fabricantes de tendas instrui Apolo com maior exatidão no caminho de Deus.', ref: 'Atos 18:24-26', chars: ['priscila_aquila', 'apolo'] },
  { id: 'enc_paulo_tiago_58', year: 58, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Paulo relata a missão a Tiago', desc: 'Ao retornar com a coleta a Jerusalém, Paulo é recebido por Tiago e pelos presbíteros antes de sua prisão no Templo.', ref: 'Atos 21:17-26', chars: ['paulo', 'tiago'] },
  { id: 'enc_cesareia_58', year: 58, place: 'samaria_cesareia', subplace: 'cesareia', testament: 'nt', title: 'Hospedagem com Filipe e custódia em Cesareia', desc: 'Filipe recebe Paulo e Lucas em Cesareia Marítima, onde Paulo fica detido por dois anos antes de partir para Roma.', ref: 'Atos 21:8-14; 24:27', chars: ['paulo', 'lucas', 'filipe'] },
  { id: 'enc_malta_60', year: 60, place: 'malta', subplace: 'malta', testament: 'nt', title: 'Naufrágio em Malta com Paulo e Lucas', desc: 'Rumo a Roma, Paulo e Lucas escapam ilesos do naufrágio na ilha de Malta (Melite) e ali ministram curas.', ref: 'Atos 27:27-44; 28:1-10', chars: ['paulo', 'lucas'] },
  { id: 'enc_roma_61', year: 61, place: 'roma', subplace: 'roma', testament: 'nt', title: 'Rede apostólica em Roma', desc: 'Paulo em prisão domiciliar ao lado de Lucas, Timóteo, João Marcos e Onésimo (Pedro e Silas chegam nos anos seguintes, ~63–64 d.C.).', ref: 'Atos 28; Colossenses 4:10-14', chars: ['paulo', 'lucas', 'timoteo', 'joao_marcos', 'onesimo_filemom'] },
  { id: 'enc_davi_jonatas', year: -1020, place: 'benjamim_efraim', subplace: 'gibea', testament: 'ot', title: 'Aliança de amizade entre Davi e Jônatas', desc: 'Em Gibea, o príncipe Jônatas firma aliança leal com Davi e o protege diante do rei Saul.', ref: '1 Samuel 18:1-4; 20:1-42', chars: ['davi', 'jonatas'] },
  { id: 'enc_gilboa_1010', year: -1010, place: 'galileia', subplace: 'jezreel', testament: 'ot', title: 'Queda de Saul e Jônatas no Monte Gilboa', desc: 'Pai e filho tombam lado a lado na batalha contra os filisteus; Davi entoa o Cântico do Arco.', ref: '1 Samuel 31:1-6', chars: ['saul', 'jonatas'] },
  { id: 'enc_eliseu_naama', year: -848, place: 'samaria_cesareia', subplace: 'samaria', testament: 'ot', title: 'Eliseu e Naamã em Samaria', desc: 'Diante da casa do profeta Eliseu, o comandante sírio Naamã recebe a palavra que o conduz à cura no Jordão.', ref: '2 Reis 5:8-15', chars: ['eliseu', 'naama'] },
  { id: 'enc_nazare_infancia', year: -2, place: 'nazare', subplace: 'nazare', testament: 'nt', title: 'Infância de Jesus em Nazaré', desc: 'Após o retorno do Egito, José e Maria estabelecem o lar em Nazaré, onde o menino cresce em sabedoria e graça.', ref: 'Mateus 2:23; Lucas 2:39-40', chars: ['jesus', 'maria', 'jose_nazare'] },
  { id: 'enc_porta_formosa_31', year: 31, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Pedro e João na Porta Formosa', desc: 'Na entrada do Templo, Pedro e João curam o coxo em nome de Jesus e testemunham com ousadia diante do Sinédrio.', ref: 'Atos 3:1-16; 4:13-20', chars: ['pedro', 'joao_apostolo'] },
  { id: 'enc_antioquia_44', year: 44, place: 'antioquia', subplace: 'antioquia', testament: 'nt', title: 'Paulo e Barnabé ensinam em Antioquia', desc: 'Durante um ano inteiro, consolidam a primeira igreja gentílica, onde os discípulos são chamados cristãos pela primeira vez.', ref: 'Atos 11:25-26', chars: ['paulo', 'barnabe'] },
  { id: 'enc_tessalonica_50', year: 50, place: 'grecia', subplace: 'tessalonica', testament: 'nt', title: 'Missão em Tessalônica e Bereia', desc: 'Paulo, Silas e Timóteo pregam na Macedônia e firmam discípulos que examinam diariamente as Escrituras.', ref: 'Atos 17:1-15', chars: ['paulo', 'silas', 'timoteo'] },
  { id: 'enc_febe_corinto_57', year: 57, place: 'grecia', subplace: 'corinto', testament: 'nt', title: 'Paulo confia a Carta aos Romanos a Febe', desc: 'Em Cencreia (porto de Corinto), Paulo recomenda a diaconisa Febe como portadora de sua carta à igreja em Roma.', ref: 'Romanos 16:1-2', chars: ['paulo', 'febe'] },
  { id: 'enc_febe_roma_57', year: 57, place: 'roma', subplace: 'roma', testament: 'nt', title: 'Febe entrega Romanos em Roma', desc: 'Chegando à capital do Império, Febe entrega a epístola às igrejas domésticas, incluindo a casa de Priscila e Áquila.', ref: 'Romanos 16:1-5', chars: ['febe', 'priscila_aquila'] },
  { id: 'enc_hara_1990', year: -1990, place: 'hara', subplace: 'hara', testament: 'ot', title: 'Partida de Harã rumo a Canaã', desc: 'Aos 75 anos, Abraão parte de Harã com Sara e Ló obedecendo ao chamado divino.', ref: 'Gênesis 12:1-5', chars: ['abraao', 'sara', 'lo'] },
  { id: 'enc_menfis_1982', year: -1982, place: 'egito', subplace: 'menfis', testament: 'ot', title: 'Estadia patriarcal no Egito', desc: 'Durante a fome em Canaã, Abraão, Sara e Ló descem ao Egito, de onde provém Hagar.', ref: 'Gênesis 12:10; 13:1; 16:1', chars: ['abraao', 'sara', 'hagar_ismael', 'lo'] },
  { id: 'enc_berseba_1906', year: -1906, place: 'neguebe', subplace: 'berseba', testament: 'ot', title: 'Nascimento de Esaú e Jacó em Berseba', desc: 'Isaque e Rebeca acolhem os filhos gêmeos no Neguebe.', ref: 'Gênesis 25:21-26', chars: ['isaque', 'rebeca', 'jaco', 'esau'] },
  { id: 'enc_hebrom_1830', year: -1830, place: 'hebrom_belem', subplace: 'hebrom', testament: 'ot', title: 'Bênção patriarcal em Hebrom', desc: 'Em Hebrom, Isaque abençoa Jacó diante da tensão familiar com Esaú e Rebeca.', ref: 'Gênesis 27:1-46', chars: ['isaque', 'rebeca', 'jaco', 'esau'] },
  { id: 'enc_jaboque_1808', year: -1808, place: 'moabe', subplace: 'jaboque', testament: 'ot', title: 'Reconciliação de Jacó e Esaú no Jaboque', desc: 'Após a noite em Peniel, os irmãos gêmeos se abraçam em perdão e paz.', ref: 'Gênesis 33:1-16', chars: ['jaco', 'esau'] },
  { id: 'enc_hebrom_1798', year: -1798, place: 'hebrom_belem', subplace: 'hebrom', testament: 'ot', title: 'Os sonhos de José junto a Jacó em Hebrom', desc: 'No vale de Hebrom, José relata seus sonhos ao pai antes de partir rumo a Dotã.', ref: 'Gênesis 37:2-14', chars: ['jaco', 'jose'] },
  { id: 'enc_horebe_1446', year: -1446, place: 'sinai', subplace: 'monte_sinai', testament: 'ot', title: 'Reencontro de Moisés e Arão no Horebe', desc: 'Irmãos se reencontram no monte de Deus antes de voltar ao Egito.', ref: 'Êxodo 4:27-30', chars: ['moises', 'arao'] },
  { id: 'enc_samuel_saul_1050', year: -1050, place: 'benjamim_efraim', subplace: 'gibea', testament: 'ot', title: 'Samuel proclama Saul rei em Gibea', desc: 'Samuel apresenta Saul ao povo e registra as leis da monarquia em Israel.', ref: '1 Samuel 10:17-26', chars: ['samuel', 'saul'] },
  { id: 'enc_rama_1015', year: -1015, place: 'benjamim_efraim', subplace: 'rama', testament: 'ot', title: 'Samuel abriga Davi em Ramá', desc: 'Fugindo de Saul, Davi busca proteção junto ao profeta Samuel em Naiote de Ramá.', ref: '1 Samuel 19:18-24', chars: ['samuel', 'davi'] },
  { id: 'enc_nata_davi_995', year: -995, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Natã confronta Davi em Jerusalém', desc: 'Com a parábola da ovelha, Natã leva Davi ao arrependimento e ao Salmo 51.', ref: '2 Samuel 12:1-13; Salmos 51', chars: ['davi', 'nata'] },
  { id: 'enc_josias_622', year: -622, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Reforma do Livro da Lei sob Josias', desc: 'Josias lidera a renovação da aliança em Jerusalém nos dias de Jeremias e Sofonias.', ref: '2 Reis 22–23; Jeremias 1:2; Sofonias 1:1', chars: ['josias', 'jeremias', 'naum_sofonias'] },
  { id: 'enc_segundo_templo_520', year: -520, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Reconstrução do Segundo Templo', desc: 'Ageu e Zacarias encorajam o governador Zorobabel a concluir a casa do Senhor.', ref: 'Esdras 5:1-2; Ageu 1–2', chars: ['zorobabel', 'ageu_zacarias'] },
  { id: 'enc_neemias_malaquias_425', year: -425, place: 'jerusalem', subplace: 'jerusalem', testament: 'ot', title: 'Segunda reforma e voz de Malaquias', desc: 'Na comunidade pós-exílica de Jerusalém, Neemias e Malaquias clamam por fidelidade à aliança.', ref: 'Neemias 13; Malaquias 3–4', chars: ['neemias', 'malaquias'] },
  { id: 'enc_apresentacao_templo', year: -5, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Apresentação de Jesus no Templo', desc: 'José e Maria levam o menino Jesus ao Templo, onde Simeão e Ana reconhecem o Messias.', ref: 'Lucas 2:22-38', chars: ['jesus', 'maria', 'jose_nazare'] },
  { id: 'enc_paes_betsaida_29', year: 29, place: 'galileia', subplace: 'betsaida', testament: 'nt', title: 'Multiplicação dos pães em Betsaida', desc: 'Com Filipe, André e Pedro, Jesus alimenta mais de cinco mil pessoas junto ao lago.', ref: 'João 6:1-14; Lucas 9:10-17', chars: ['jesus', 'pedro', 'andre', 'filipe_apostolo'] },
  { id: 'enc_damasco_34', year: 34, place: 'fenicia_damasco', subplace: 'damasco', testament: 'nt', title: 'Ananias acolhe e batiza Saulo em Damasco', desc: 'Na Rua Direita, Ananias impõe as mãos sobre Saulo, devolvendo-lhe a visão.', ref: 'Atos 9:10-19', chars: ['paulo', 'ananias_damasco'] },
  { id: 'enc_barnabe_saulo_37', year: 37, place: 'jerusalem', subplace: 'jerusalem', testament: 'nt', title: 'Barnabé apresenta Saulo aos apóstolos', desc: 'Por intermédio de Barnabé, Saulo é acolhido por Pedro e Tiago em Jerusalém.', ref: 'Atos 9:26-28; Gálatas 1:18-19', chars: ['paulo', 'barnabe', 'pedro', 'tiago'] },
  { id: 'enc_perge_46', year: 46, place: 'asia_menor', subplace: 'perge', testament: 'nt', title: 'Passagem por Perge da Panfília', desc: 'Paulo e Barnabé avançam para o interior da Ásia Menor enquanto João Marcos volta a Jerusalém.', ref: 'Atos 13:13', chars: ['paulo', 'barnabe', 'joao_marcos'] },
  { id: 'enc_pisidia_46', year: 46, place: 'asia_menor', subplace: 'antioquia_pisidia', testament: 'nt', title: 'Pregação em Antioquia da Pisídia', desc: 'Paulo e Barnabé anunciam o Evangelho na sinagoga e aos gentios da Galácia.', ref: 'Atos 13:14-52', chars: ['paulo', 'barnabe'] },
  { id: 'enc_listra_47', year: 47, place: 'asia_menor', subplace: 'listra', testament: 'nt', title: 'Paulo e Barnabé em Listra (1ª Viagem)', desc: 'Evangelizam a Galácia e perseveram firmes após o apedrejamento em Listra.', ref: 'Atos 14:1-20', chars: ['paulo', 'barnabe'] },
  { id: 'enc_listra_49', year: 49, place: 'asia_menor', subplace: 'listra', testament: 'nt', title: 'Chamado de Timóteo em Listra', desc: 'Na 2ª viagem missionária, Paulo e Silas integram Timóteo à equipe.', ref: 'Atos 16:1-3', chars: ['paulo', 'silas', 'timoteo'] },
  { id: 'enc_chipre_50', year: 50, place: 'chipre', subplace: 'chipre', testament: 'nt', title: 'Barnabé e João Marcos em Chipre', desc: 'Após a divergência em Antioquia, Barnabé discipula João Marcos em sua terra natal.', ref: 'Atos 15:39', chars: ['barnabe', 'joao_marcos'] },
  { id: 'enc_bereia_50', year: 50, place: 'grecia', subplace: 'bereia', testament: 'nt', title: 'Igreja de Bereia', desc: 'Paulo, Silas e Timóteo ensinam ouvintes que examinam diariamente as Escrituras.', ref: 'Atos 17:10-15', chars: ['paulo', 'silas', 'timoteo'] },
  { id: 'enc_efeso_54', year: 54, place: 'efeso', subplace: 'efeso', testament: 'nt', title: 'Centro missionário em Éfeso', desc: 'Paulo ministra por três anos em Éfeso apoiado por Timóteo e pela casa de Priscila e Áquila.', ref: 'Atos 19:1-22; 1 Coríntios 16:19', chars: ['paulo', 'timoteo', 'priscila_aquila'] },
  { id: 'enc_mileto_57', year: 57, place: 'efeso', subplace: 'mileto', testament: 'nt', title: 'Despedida de Paulo e Lucas em Mileto', desc: 'Paulo exorta os presbíteros de Éfeso em Mileto antes de navegar rumo a Jerusalém.', ref: 'Atos 20:17-38', chars: ['paulo', 'lucas'] },
  { id: 'enc_pedro_roma_63', year: 63, place: 'roma', subplace: 'roma', testament: 'nt', title: 'Pedro, Silvano e Marcos em Roma', desc: 'Na conclusão de 1 Pedro, os três cooperam juntos no cuidado das igrejas dispersas.', ref: '1 Pedro 5:12-13', chars: ['pedro', 'silas', 'joao_marcos'] }
];

// 20 Roteiros Guiados (sazonais, temáticos e narrativos)
/** @type {AtlasTour[]} */
export const TOURS = [
  {
    id: 'tour_seven_churches',
    tag: 'Apocalipse',
    title: 'As 7 Igrejas do Apocalipse',
    subtitle: '8 passos · Circuito postal da Ásia Menor a partir de Patmos (~95 d.C.)',
    testament: 'nt',
    chars: ['joao_apostolo', 'paulo', 'timoteo', 'lidia'],
    steps: [
      { year: 95, place: 'patmos', subplace: 'patmos', camera: 'seven_churches', char: 'joao_apostolo', title: '1. Ilha de Patmos', text: 'Exilado no mar Egeu, João recebe as visões e as sete cartas destinadas às igrejas da província da Ásia (Apocalipse 1:9-11).' },
      { year: 95, place: 'efeso', subplace: 'efeso', camera: 'seven_churches', char: 'joao_apostolo', title: '2. Éfeso', text: 'Primeira parada no continente: elogiada pelo zelo doutrinário, mas chamada a voltar ao primeiro amor (Apocalipse 2:1-7).' },
      { year: 95, place: 'asia_menor', subplace: 'esmirna', camera: 'seven_churches', char: 'joao_apostolo', title: '3. Esmirna', text: 'Cidade portuária próspera; igreja fiel sob perseguição e pobreza: “Sê fiel até à morte” (Apocalipse 2:8-11).' },
      { year: 95, place: 'asia_menor', subplace: 'pergamo', camera: 'seven_churches', char: 'joao_apostolo', title: '4. Pérgamo', text: 'Capital administrativa e religiosa do culto imperial, chamada a não negociar a verdade (Apocalipse 2:12-17).' },
      { year: 95, place: 'asia_menor', subplace: 'tiatira', camera: 'seven_churches', char: 'joao_apostolo', title: '5. Tiatira', text: 'Terra natal de Lídia (mencionada em Atos 16, ~49 d.C.) e polo de guildas comerciais; elogiada pelo amor e serviço crescente (Apocalipse 2:18-29).' },
      { year: 95, place: 'asia_menor', subplace: 'sardes', camera: 'seven_churches', char: 'joao_apostolo', title: '6. Sardes', text: 'Antiga capital da Lídia com reputação passada; chamada a despertar e vigiar (Apocalipse 3:1-6).' },
      { year: 95, place: 'asia_menor', subplace: 'filadelfia', camera: 'seven_churches', char: 'joao_apostolo', title: '7. Filadélfia', text: 'Igreja perseverante com uma “porta aberta” diante de si para o testemunho (Apocalipse 3:7-13).' },
      { year: 95, place: 'asia_menor', subplace: 'laodiceia', camera: 'seven_churches', char: 'joao_apostolo', title: '8. Laodiceia', text: 'Cidade rica abastecida por aquedutos mornos; chamada ao arrependimento sincero e à comunhão (Apocalipse 3:14-22).' }
    ]
  },
  {
    id: 'tour_passion_week',
    tag: 'Páscoa',
    title: 'A Semana da Paixão',
    subtitle: '7 passos · De Betânia à Ressurreição e ao Caminho de Emaús (~30 d.C.)',
    testament: 'nt',
    chars: ['jesus', 'maria', 'maria_madalena', 'pedro', 'joao_apostolo', 'marta_maria_lazaro', 'nicodemos'],
    steps: [
      { year: 30, place: 'jerusalem', subplace: 'betania', camera: 'holy_land', char: 'marta_maria_lazaro', title: '1. Unção em Betânia', text: 'Na casa de Marta, Maria e Lázaro, Maria unge os pés de Jesus preparando-o para a sepultura (João 12:1-8).' },
      { year: 30, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'jesus', eventTitle: 'Entrada Triunfal em Jerusalém', title: '2. Entrada Triunfal', text: 'Aclamado com ramos de palmeira sobre um jumentinho, Jesus entra em Jerusalém cumprindo Zacarias 9:9.' },
      { year: 30, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'jesus', eventTitle: 'Expulsão dos Vendilhões no Templo', title: '3. Expulsão dos Vendilhões no Templo', text: 'Purifica o pátio do Templo, responde aos mestres da Lei e anuncia a nova aliança às portas da Páscoa.' },
      { year: 30, place: 'jerusalem', subplace: 'cenaculo', camera: 'holy_land', char: 'jesus', eventTitle: 'Santa Ceia (Última Ceia no Cenáculo)', title: '4. Última Ceia e Getsêmani', text: 'No Cenáculo, Jesus lava os pés dos discípulos e institui a Ceia; depois ora em angústia no jardim do Getsêmani.' },
      { year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'holy_land', char: 'nicodemos', title: '5. Crucificação e Sepultamento', text: 'Crucificado no Gólgota aos olhos de Maria e João; Nicodemos e José de Arimateia o sepultam em um túmulo novo.' },
      { year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'holy_land', char: 'jesus', eventTitle: 'Ressurreição e Túmulo Vazio', title: '6. Túmulo Vazio e Ressurreição', text: 'Na madrugada do terceiro dia, Jesus vence a morte e anuncia a boa-nova da ressurreição por meio de Maria Madalena: “Vi o Senhor!”' },
      { year: 30, place: 'jerusalem', subplace: 'emaus', camera: 'holy_land', char: 'jesus', eventTitle: 'Caminho de Emaús', title: '7. Caminho de Emaús', text: 'Na tarde da ressurreição, Jesus caminha com dois discípulos até Emaús e é reconhecido ao partir o pão (Lucas 24:13-35).' }
    ]
  },
  {
    id: 'tour_via_sacra',
    tag: 'Páscoa',
    title: 'O Caminho da Cruz (Via Dolorosa)',
    subtitle: '8 passos · Do Getsêmani ao Gólgota e ao Túmulo Vazio (~30 d.C.)',
    testament: 'nt',
    chars: ['jesus', 'maria', 'maria_madalena', 'pedro', 'joao_apostolo', 'nicodemos'],
    steps: [
      { year: 30, place: 'jerusalem', subplace: 'getsemani', camera: 'jerusalem_passion', char: 'jesus', eventTitle: 'Agonia no Getsêmani e Prisão', title: '1. Agonia no Getsêmani e Prisão', text: 'Confirmação bíblica: após a Santa Ceia, Jesus ora em angústia no Monte das Oliveiras e é preso (Lucas 22:39-53; Marcos 14:32-50).' },
      { year: 30, place: 'jerusalem', subplace: 'pretorio', camera: 'jerusalem_passion', char: 'jesus', eventTitle: 'Julgamento diante de Pilatos no Pretório', title: '2. Julgamento diante de Pilatos', text: 'Confirmação bíblica: diante de Pilatos na Fortaleza Antônia, Jesus é flagelado e condenado à cruz (João 19:1-16; Mateus 27:24-31).' },
      { year: 30, place: 'jerusalem', subplace: 'via_dolorosa', camera: 'jerusalem_passion', char: 'jesus', eventTitle: 'Caminho do Calvário (Carregando a Cruz)', title: '3. Jesus carrega a cruz', text: 'Confirmação bíblica: carregando sua própria cruz, sai da fortaleza rumo ao lugar chamado Gólgota (João 19:17).' },
      { year: 30, place: 'jerusalem', subplace: 'via_dolorosa', camera: 'jerusalem_passion', char: 'jesus', eventTitle: 'Caminho do Calvário (Carregando a Cruz)', title: '4. Simão de Cirene ajuda a carregar a cruz', text: 'Confirmação bíblica: os soldados obrigam Simão de Cirene, que vinha do campo, a carregar a cruz atrás de Jesus (Mateus 27:32; Marcos 15:21; Lucas 23:26).' },
      { year: 30, place: 'jerusalem', subplace: 'via_dolorosa', camera: 'jerusalem_passion', char: 'maria', narrativeOnly: true, title: '5. Jesus consola as mulheres de Jerusalém', text: 'Confirmação bíblica: uma grande multidão e mulheres lamentavam por Jesus; voltando-se a elas, Ele profere palavras de consolo e alerta sobre Jerusalém (Lucas 23:27-31).' },
      { year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'jerusalem_passion', char: 'jesus', eventTitle: 'Crucificação no Gólgota', title: '6. Crucificação no Gólgota', text: 'Confirmação bíblica: crucificado entre dois malfeitores, perdoa seus algozes e exclama “Está consumado!” (Lucas 23:33-46; João 19:25-30).' },
      { year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'jerusalem_passion', char: 'jesus', eventTitle: 'Descida da Cruz e Sepultamento', title: '7. Descida da Cruz e Sepultamento', text: 'Confirmação bíblica: José de Arimateia e Nicodemos retiram o corpo de Jesus e o depositam em um sepulcro novo (João 19:38-42).' },
      { year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'jerusalem_passion', char: 'jesus', eventTitle: 'Ressurreição e Túmulo Vazio', title: '8. A Vitória do Túmulo Vazio', text: 'Confirmação bíblica: na madrugada do primeiro dia da semana, o sepulcro é encontrado vazio e Maria Madalena anuncia o Cristo ressurreto (Mateus 28:1-10; João 20:1-18).' }
    ]
  },
  {
    id: 'tour_christmas',
    tag: 'Natal',
    title: 'A Jornada do Natal',
    subtitle: '5 passos · De Nazaré a Belém, os Magos e o refúgio no Egito (~6–2 a.C.)',
    testament: 'nt',
    chars: ['jesus', 'maria', 'jose_nazare'],
    steps: [
      { year: -6, place: 'nazare', subplace: 'nazare', camera: 'holy_land', char: 'maria', title: '1. O Anúncio do Anjo Gabriel em Nazaré', text: 'O anjo Gabriel visita Maria na Galileia e anuncia o nascimento do Salvador prometido (Lucas 1:26-38).' },
      { year: -5, place: 'hebrom_belem', subplace: 'belem', camera: 'holy_land', char: 'jesus', eventTitle: 'Nascimento em Belém', title: '2. Nascimento em Belém', text: 'Por causa do censo imperial, Jesus nasce na cidade de Davi e é visitado pelos pastores (Lucas 2:1-19).' },
      { year: -5, place: 'hebrom_belem', subplace: 'belem', camera: 'holy_land', char: 'jesus', eventTitle: 'Visita dos Magos do Oriente', title: '3. Os Magos do Oriente', text: 'Guiados pela estrela até Belém, magos do Oriente adoram o Rei recém-nascido com ouro, incenso e mirra (Mateus 2:1-12).' },
      { year: -4, place: 'egito', subplace: 'egito_refugio', camera: 'fertile', char: 'jose_nazare', title: '4. Fuga para o Egito', text: 'Avisado em sonho, José conduz Maria e o menino Jesus ao Egito até o fim do reinado de Herodes (Mateus 2:13-15).' },
      { year: -2, place: 'nazare', subplace: 'nazare', camera: 'holy_land', char: 'jose_nazare', title: '5. Retorno a Nazaré', text: 'A família retorna à Galileia, onde José cria Jesus na oficina de carpintaria (Mateus 2:23; Lucas 2:39-40).' }
    ]
  },
  {
    id: 'tour_women',
    tag: 'Mulheres',
    title: 'Mulheres da Bíblia no Mapa',
    subtitle: '12 passos · De Sara em Hebrom a Priscila em Éfeso (~1975 a.C.–53 d.C.)',
    testament: 'all',
    chars: ['sara', 'hagar_ismael', 'rebeca', 'miria', 'debora', 'rute', 'ana', 'ester', 'maria', 'maria_madalena', 'lidia', 'priscila_aquila'],
    steps: [
      { year: -1975, place: 'hebrom_belem', subplace: 'hebrom', camera: 'fertile', char: 'sara', title: '1. Sara em Hebrom', text: 'Matriarca da aliança; nos Carvalhos de Manre recebe a promessa impossível do nascimento de Isaque (Gênesis 18).' },
      { year: -1963, place: 'neguebe', subplace: 'berseba', camera: 'holy_land', char: 'hagar_ismael', title: '2. Hagar no deserto de Berseba', text: 'Aflita e sem água no deserto, é ouvida pelo “Deus que vê”, que abre uma fonte e preserva Ismael (Gênesis 21:14-21).' },
      { year: -1926, place: 'hara', subplace: 'hara', camera: 'fertile', char: 'rebeca', eventTitle: 'Encontro no poço em Harã (Padã-Arã)', title: '3. Rebeca no poço em Harã', text: 'Sua hospitalidade junto ao poço sela a jornada de fé até Canaã para casar-se com Isaque (Gênesis 24).' },
      { year: -1446, place: 'sinai', subplace: 'mar_vermelho', camera: 'fertile', char: 'miria', title: '4. Miriã no Mar Vermelho', text: 'Profetisa do Êxodo que lidera o cântico de celebração pela libertação do Egito (Êxodo 15:20-21).' },
      { year: -1208, place: 'galileia', subplace: 'tabor', camera: 'holy_land', char: 'debora', title: '5. Débora no Monte Tabor', text: 'Juíza e profetisa cuja coragem inspira a vitória de Israel nos tempos dos Juízes (Juízes 4–5).' },
      { year: -1118, place: 'hebrom_belem', subplace: 'belem', camera: 'holy_land', char: 'rute', title: '6. Rute em Belém', text: 'Sua lealdade a Noemi a conduz de Moabe aos campos de Boaz e à linhagem de Davi e Jesus.' },
      { year: -1095, place: 'benjamim_efraim', subplace: 'silo', camera: 'holy_land', char: 'ana', title: '7. Ana em Siló', text: 'Após anos de oração fervorosa, dedica o profeta Samuel no santuário de Siló e entoa seu cântico (1 Samuel 1–2).' },
      { year: -474, place: 'susa', subplace: 'susa', camera: 'fertile', char: 'ester', title: '8. Ester em Susã', text: '“Se perecer, pereci”; intercede diante do rei da Pérsia e salva o povo judeu da destruição (Ester 4–9).' },
      { year: -6, place: 'nazare', subplace: 'nazare', camera: 'holy_land', char: 'maria', title: '9. Maria em Nazaré', text: 'Responde “faça-se em mim segundo a tua palavra” e acompanha Jesus da manjedoura ao Cenáculo.' },
      { year: 30, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'maria_madalena', title: '10. Maria Madalena em Jerusalém', text: 'Discípula fiel junto à cruz e primeira testemunha ocular da ressurreição de Cristo (João 20).' },
      { year: 50, place: 'grecia', subplace: 'filipos', camera: 'mediterranean', char: 'lidia', title: '11. Lídia em Filipos', text: 'Comerciante de púrpura natural de Tiatira que se torna a primeira convertida da Europa (Atos 16).' },
      { year: 53, place: 'efeso', subplace: 'efeso', camera: 'mediterranean', char: 'priscila_aquila', title: '12. Priscila & Áquila em Éfeso', text: 'Mestra e anfitriã de igrejas domésticas; instrui o eloquente Apolo em Éfeso ao lado do esposo.' }
    ]
  },
  {
    id: 'tour_galilee_miracles',
    tag: 'Evangelhos',
    title: 'Milagres ao redor do Mar da Galileia',
    subtitle: '5 passos · De Caná a Betsaida (~28–29 d.C.)',
    testament: 'nt',
    chars: ['jesus', 'maria', 'pedro', 'joao_apostolo', 'mateus'],
    steps: [
      { year: 28, place: 'galileia', subplace: 'cana', camera: 'galilee', char: 'jesus', eventTitle: 'Bodas de Caná — Primeiro Sinal', title: '1. Caná da Galileia', text: 'Primeiro sinal público de Jesus: transformação da água em vinho durante as bodas (João 2:1-11).' },
      { year: 28, place: 'galileia', subplace: 'cafarnaum', camera: 'galilee', char: 'jesus', eventTitle: 'Ministério na Galileia', title: '2. Cafarnaum', text: 'Base do ministério galileu: cura do paralítico, da sogra de Pedro e do servo do centurião (Marcos 1–2).' },
      { year: 28, place: 'galileia', subplace: 'naim', camera: 'galilee', char: 'jesus', eventTitle: 'A Filha de Jairo e o Filho da Viúva de Naim', title: '3. Naim', text: 'Movido de compaixão, Jesus ressuscita o filho único da viúva às portas da cidade (Lucas 7:11-17).' },
      { year: 28, place: 'galileia', subplace: 'gadara', camera: 'galilee', char: 'jesus', eventTitle: 'Tempestade acalmada no lago', title: '4. Gadara / Decápolis', text: 'Após acalmar a tempestade no lago, Jesus liberta o homem atormentado na margem oriental (Marcos 5).' },
      { year: 29, place: 'galileia', subplace: 'betsaida', camera: 'galilee', char: 'jesus', eventTitle: 'Multiplicação dos pães em Betsaida', title: '5. Betsaida', text: 'Cenário da multiplicação dos pães e da cura gradual do cego de Betsaida (Lucas 9:10; Marcos 8:22).' }
    ]
  },
  {
    id: 'tour_jesus_teachings',
    tag: 'Evangelhos',
    title: 'Ensinos & Sinais de Jesus',
    subtitle: '7 passos · Do Sermão da Montanha à Ascensão (~28–30 d.C.)',
    testament: 'nt',
    chars: ['jesus', 'maria_madalena', 'marta_maria_lazaro', 'pedro', 'joao_apostolo'],
    steps: [
      { year: 28, place: 'galileia', subplace: 'cafarnaum', camera: 'galilee', char: 'jesus', eventTitle: 'Sermão da Montanha', title: '1. Sermão da Montanha', text: 'As Bem-Aventuranças, o Pai-Nosso e a ética do Reino proclamadas nas colinas da Galileia (Mateus 5–7).' },
      { year: 28, place: 'samaria_cesareia', subplace: 'siquem', camera: 'holy_land', char: 'jesus', eventTitle: 'A Mulher Samaritana no Poço de Jacó', title: '2. Mulher Samaritana no Poço', text: 'Junto a Siquém, Jesus oferece a água viva e revela sua identidade messiânica além das barreiras culturais (João 4:1-42).' },
      { year: 28, place: 'galileia', subplace: 'cafarnaum', camera: 'galilee', char: 'jesus', eventTitle: 'Parábolas no Mar da Galileia (O Semeador)', title: '3. Ensino no Mar da Galileia', text: 'Parábolas do Reino e curas nas margens de Cafarnaum diante das multidões (Marcos 1–5).' },
      { year: 29, place: 'galileia', subplace: 'tabor', camera: 'galilee', char: 'jesus', eventTitle: 'A Transfiguração', title: '4. A Transfiguração', text: 'Diante de Pedro, Tiago e João, Jesus manifesta sua glória e conversa com Moisés e Elias (Mateus 17:1-9).' },
      { year: 29, place: 'deserto_judeia', subplace: 'estrada_jerico', camera: 'holy_land', char: 'jesus', eventTitle: 'Parábola do Bom Samaritano', title: '5. Parábola do Bom Samaritano', text: '“Descia um homem de Jerusalém para Jericó”: na descida desértica de quase mil metros, Jesus ensina o amor prático ao próximo (Lucas 10:25-37).' },
      { year: 30, place: 'jerusalem', subplace: 'betania', camera: 'holy_land', char: 'jesus', eventTitle: 'Ressurreição de Lázaro e unção em Betânia', title: '6. Lázaro em Betânia', text: '“Eu sou a ressurreição e a vida”: o maior sinal público de Jesus antes da Páscoa (João 11:1-44).' },
      { year: 30, place: 'jerusalem', subplace: 'monte_oliveiras', camera: 'holy_land', char: 'jesus', eventTitle: 'Ascensão no Monte das Oliveiras', title: '7. Ascensão no Monte das Oliveiras', text: 'Após quarenta dias ressurreto, Jesus comissiona os apóstolos e ascende aos céus (Lucas 24:50-53; Atos 1:9-11).' }
    ]
  },
  {
    id: 'tour_resurrection_40days',
    tag: 'Ressurreição',
    title: 'Os 40 Dias de Jesus Ressurreto',
    subtitle: '6 passos · Do Túmulo Vazio à Grande Comissão e Ascensão (~30 d.C.)',
    testament: 'nt',
    chars: ['jesus', 'maria_madalena', 'tome', 'pedro', 'joao_apostolo'],
    steps: [
      { year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'holy_land', char: 'jesus', eventTitle: 'Ressurreição e Túmulo Vazio', title: '1. Túmulo Vazio em Jerusalém', text: 'Na madrugada do terceiro dia, o anjo anuncia que Cristo ressuscitou; Maria Madalena leva a boa-nova aos discípulos (Mateus 28:1-10; João 20:1-18).' },
      { year: 30, place: 'jerusalem', subplace: 'emaus', camera: 'holy_land', char: 'jesus', eventTitle: 'Caminho de Emaús', title: '2. Caminho de Emaús', text: 'Explicando as Escrituras pela estrada, Jesus é reconhecido pelos dois discípulos ao partir o pão (Lucas 24:13-35).' },
      { year: 30, place: 'jerusalem', subplace: 'cenaculo', camera: 'holy_land', char: 'jesus', eventTitle: 'Aparição no Cenáculo a Tomé', title: '3. Aparição no Cenáculo a Tomé', text: 'A portas fechadas em Jerusalém, Jesus mostra as mãos e o lado e ouve de Tomé: “Senhor meu e Deus meu!” (João 20:19-29).' },
      { year: 30, place: 'galileia', subplace: 'cafarnaum', camera: 'galilee', char: 'pedro', eventTitle: 'Restauração no Mar da Galileia', title: '4. Restauração de Pedro na Galileia', text: 'Às margens do Mar da Galileia, Jesus restaura Pedro três vezes: “Apascenta as minhas ovelhas” (João 21:1-19).' },
      { year: 30, place: 'galileia', subplace: 'cafarnaum', camera: 'galilee', char: 'jesus', eventTitle: 'A Grande Comissão e Restauração de Pedro', title: '5. A Grande Comissão', text: 'Com toda autoridade no céu e na terra, Jesus envia os discípulos a fazer discípulos de todas as nações (Mateus 28:16-20).' },
      { year: 30, place: 'jerusalem', subplace: 'monte_oliveiras', camera: 'holy_land', char: 'jesus', eventTitle: 'Ascensão no Monte das Oliveiras', title: '6. Ascensão no Monte das Oliveiras', text: 'Abençoa os apóstolos, promete o Espírito Santo e ascende aos céus diante de suas testemunhas (Lucas 24:50-53; Atos 1:8-11).' }
    ]
  },
  {
    id: 'tour_jesus_encounters',
    tag: 'Evangelhos',
    title: 'Encontros com Jesus que Transformaram Vidas',
    subtitle: '6 passos · De Nicodemos (João 3:16) à Restauração de Pedro (~28–30 d.C.)',
    testament: 'nt',
    chars: ['jesus', 'nicodemos', 'zaqueu', 'marta_maria_lazaro', 'pedro'],
    steps: [
      { year: 28, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'jesus', eventTitle: 'Encontro com Nicodemos (João 3:16)', title: '1. Nicodemos à noite (João 3:16)', text: 'Diante do mestre fariseu, Jesus ensina sobre nascer de novo e declara o amor redentor de Deus (João 3:1-21).' },
      { year: 28, place: 'samaria_cesareia', subplace: 'siquem', camera: 'holy_land', char: 'jesus', eventTitle: 'A Mulher Samaritana no Poço de Jacó', title: '2. Mulher Samaritana no Poço', text: 'Quebrando barreiras culturais junto a Siquém, Jesus oferece a água viva e transforma uma cidade inteira (João 4:1-42).' },
      { year: 29, place: 'galileia', subplace: 'cesareia_filipe', camera: 'holy_land', char: 'jesus', eventTitle: 'Confissão de Pedro em Cesareia de Filipe', title: '3. Confissão de Pedro', text: 'Ao pé do Hermom, Pedro confessa: “Tu és o Cristo, o Filho do Deus vivo!” (Mateus 16:13-20).' },
      { year: 30, place: 'deserto_judeia', subplace: 'jerico', camera: 'holy_land', char: 'jesus', eventTitle: 'Zaqueu e o Cego Bartimeu em Jericó', title: '4. Zaqueu e o Cego Bartimeu', text: 'Subindo a Jerusalém, Jesus cura Bartimeu e leva salvação à casa de Zaqueu em Jericó (Lucas 18:35–19:10).' },
      { year: 30, place: 'jerusalem', subplace: 'betania', camera: 'holy_land', char: 'jesus', eventTitle: 'Ressurreição de Lázaro e unção em Betânia', title: '5. Marta, Maria e Lázaro em Betânia', text: 'Na dor da perda, Jesus declara “Eu sou a ressurreição e a vida” e chama Lázaro para fora do sepulcro (João 11:1-44).' },
      { year: 30, place: 'galileia', subplace: 'cafarnaum', camera: 'galilee', char: 'pedro', eventTitle: 'Restauração no Mar da Galileia', title: '6. Restauração de Pedro na Galileia', text: 'Após a negação e a cruz, Jesus acolhe Pedro na praia e o confirma na missão (João 21:15-19).' }
    ]
  },
  {
    id: 'tour_ark',
    tag: 'Antigo Testamento',
    title: 'A Rota da Arca da Aliança',
    subtitle: '6 passos · Do Monte Sinai até Jerusalém (~1445–1003 a.C.)',
    testament: 'ot',
    chars: ['moises', 'josue', 'samuel', 'davi', 'salomao'],
    steps: [
      { year: -1445, place: 'sinai', subplace: 'monte_sinai', camera: 'fertile', char: 'moises', title: '1. Monte Sinai', text: 'A Arca da Aliança é construída por Bezalel e posta no Santo dos Santos do Tabernáculo (Êxodo 25; 40).' },
      { year: -1405, place: 'deserto_judeia', subplace: 'jerico', camera: 'holy_land', char: 'josue', title: '2. Rio Jordão e Jericó', text: 'Os sacerdotes carregam a Arca abrindo o Jordão e marcham sete dias ao redor de Jericó (Josué 3–6).' },
      { year: -1398, place: 'benjamim_efraim', subplace: 'silo', camera: 'holy_land', char: 'josue', title: '3. Siló', text: 'O Tabernáculo e a Arca se estabelecem em Siló por séculos, até o final do período dos Juízes.' },
      { year: -1080, place: 'neguebe', subplace: 'asdode', camera: 'holy_land', char: 'samuel', title: '4. Captura em Asdode (Filístia)', text: 'Capturada em batalha, a Arca derruba a estátua de Dagom em Asdode e é devolvida pelos filisteus (1 Samuel 5).' },
      { year: -1079, place: 'benjamim_efraim', subplace: 'quiriate_jearim', camera: 'holy_land', char: 'samuel', title: '5. Quiriate-Jearim', text: 'A Arca repousa por vinte anos na colina de Quiriate-Jearim durante o avivamento liderado por Samuel.' },
      { year: -1003, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'davi', title: '6. Jerusalém (Sião)', text: 'Davi traz a Arca com cânticos para Jerusalém, onde Salomão mais tarde a colocaria no Templo (2 Samuel 6).' }
    ]
  },
  {
    id: 'tour_exodus',
    tag: 'Antigo Testamento',
    title: 'O Caminho do Êxodo',
    subtitle: '4 passos · Do Egito ao Rio Jordão (~1446–1405 a.C.)',
    testament: 'ot',
    chars: ['moises', 'arao', 'josue'],
    steps: [
      { year: -1446, place: 'egito', subplace: 'gosen', camera: 'fertile', char: 'moises', title: '1. A saída de Gósen (Egito)', text: 'Moisés e Arão confrontam Faraó e lideram Israel para fora da escravidão após a Páscoa (Êxodo 12).' },
      { year: -1445, place: 'sinai', subplace: 'monte_sinai', camera: 'fertile', char: 'moises', title: '2. A Aliança no Monte Sinai', text: 'No deserto do Sinai, Israel recebe os Dez Mandamentos e ergue o Tabernáculo; Arão é consagrado sumo sacerdote.' },
      { year: -1406, place: 'moabe', subplace: 'nebo', camera: 'holy_land', char: 'moises', title: '3. O Monte Nebo e a passagem de bastão', text: 'Após 40 anos no deserto, Moisés contempla a Terra Prometida do Monte Nebo e comissiona Josué.' },
      { year: -1405, place: 'deserto_judeia', subplace: 'jerico', camera: 'holy_land', char: 'josue', title: '4. Travessia do Jordão e Jericó', text: 'Josué cruza o Jordão a pé enxuto e inicia a entrada de Israel em Canaã (Josué 3–6).' }
    ]
  },
  {
    id: 'tour_david',
    tag: 'Antigo Testamento',
    title: 'A Fuga e o Trono de Davi',
    subtitle: '4 passos · De Belém à conquista de Jerusalém (~1025–966 a.C.)',
    testament: 'ot',
    chars: ['samuel', 'saul', 'davi', 'salomao'],
    steps: [
      { year: -1025, place: 'hebrom_belem', subplace: 'belem', camera: 'holy_land', char: 'davi', title: '1. Unção secreta em Belém', text: 'Samuel viaja a Belém e unge o jovem pastor Davi enquanto Saul ainda reina em Gibea (1 Samuel 16).' },
      { year: -1016, place: 'deserto_judeia', subplace: 'adulao', camera: 'holy_land', char: 'davi', title: '2. Fugitivo nas cavernas da Judeia', text: 'Perseguido por Saul, Davi se esconde em Adulão e En-Gedi, onde poupa a vida do rei e compõe salmos.' },
      { year: -1003, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'davi', title: '3. Conquista de Jerusalém (Sião)', text: 'Após 7 anos reinando em Hebrom, Davi toma Jerusalém e a transforma na capital espiritual e política de Israel.' },
      { year: -966, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'salomao', title: '4. O Templo de Salomão', text: 'Salomão sucede o pai e ergue o Primeiro Templo sobre o mesmo Monte Moriá onde Abraão subira com Isaque.' }
    ]
  },
  {
    id: 'tour_paul',
    tag: 'Missões',
    title: 'A Rota de Paulo até Roma',
    subtitle: '5 passos · De Damasco ao coração do Império (~34–61 d.C.)',
    testament: 'nt',
    chars: ['paulo', 'barnabe', 'pedro', 'silas', 'timoteo', 'lucas'],
    steps: [
      { year: 34, place: 'fenicia_damasco', subplace: 'damasco', camera: 'holy_land', char: 'paulo', title: '1. Conversão em Damasco', text: 'Perseguidor da igreja após a morte de Estêvão, Saulo encontra Cristo na estrada de Damasco (Atos 9).' },
      { year: 49, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'paulo', title: '2. O Concílio de Jerusalém', text: 'Após a 1ª viagem com Barnabé, Paulo se reúne com Pedro e Tiago para confirmar a fé aos gentios (Atos 15).' },
      { year: 50, place: 'grecia', subplace: 'filipos', camera: 'mediterranean', char: 'paulo', title: '3. Travessia para a Europa', text: 'Acompanhado por Silas, Timóteo e Lucas, Paulo leva o Evangelho a Filipos e Corinto (Atos 16–18).' },
      { year: 54, place: 'efeso', subplace: 'efeso', camera: 'mediterranean', char: 'paulo', title: '4. Três anos em Éfeso', text: 'Na 3ª viagem, Éfeso torna-se o centro de irradiação para toda a Ásia Menor — onde redige as cartas aos Coríntios.' },
      { year: 61, place: 'roma', subplace: 'roma', camera: 'mediterranean', char: 'paulo', title: '5. Prisão e testemunho em Roma', text: 'Após dois anos detido em Cesareia e um naufrágio, Paulo chega a Roma com Lucas e escreve Efésios e Filipenses.' }
    ]
  },
  {
    id: 'tour_ot_miracles',
    tag: 'Antigo Testamento',
    title: 'Grandes Milagres & Livramentos do Antigo Testamento',
    subtitle: '8 passos · Da Arca de Noé à Cova dos Leões (~2350–539 a.C.)',
    testament: 'ot',
    chars: ['noe', 'moises', 'josue', 'elias', 'jonas', 'sadraque_mesaque_abedenego', 'daniel'],
    steps: [
      { year: -2350, place: 'ninive', subplace: 'ararate', camera: 'panoramic', char: 'noe', title: '1. Arca de Noé no Monte Ararate', text: 'Após o Dilúvio, a arca repousa nos montes de Ararate e Deus sela a aliança do arco-íris (Gênesis 8–9).' },
      { year: -1486, place: 'sinai', subplace: 'midia', camera: 'fertile', char: 'moises', title: '2. A Sarça Ardente no Horebe', text: 'Do meio da sarça que arde sem se consumir, Deus chama Moisés para libertar Israel do Egito (Êxodo 3).' },
      { year: -1446, place: 'sinai', subplace: 'mar_vermelho', camera: 'fertile', char: 'moises', title: '3. Abertura do Mar Vermelho', text: 'Diante da perseguição egípcia, Deus abre o mar em terra seca e salva toda a nação (Êxodo 14).' },
      { year: -1405, place: 'deserto_judeia', subplace: 'jerico', camera: 'holy_land', char: 'josue', title: '4. Queda dos Muros de Jericó', text: 'Ao sétimo dia, ao som das trombetas e da marcha com a Arca, as muralhas de Jericó desabam (Josué 6).' },
      { year: -867, place: 'galileia', subplace: 'carmelo', camera: 'holy_land', char: 'elias', title: '5. Fogo no Monte Carmelo', text: 'Em resposta à oração de Elias, fogo desce do céu sobre o altar encharcado e põe fim à seca (1 Reis 18).' },
      { year: -760, place: 'neguebe', subplace: 'jope', camera: 'fertile', char: 'jonas', title: '6. Jonas: Tempestade e o Grande Peixe', text: 'Fugindo de Jope rumo a Társis, Jonas é salvo pelo grande peixe e redirecionado para Nínive (Jonas 1–2).' },
      { year: -586, place: 'ur_babilonia', subplace: 'babilonia', camera: 'fertile', char: 'sadraque_mesaque_abedenego', title: '7. A Fornalha Ardente na Babilônia', text: 'Lançados no fogo por recusar a estátua de ouro, Sadraque, Mesaque e Abede-Nego saem ilesos (Daniel 3).' },
      { year: -539, place: 'ur_babilonia', subplace: 'babilonia', camera: 'fertile', char: 'daniel', title: '8. Daniel na Cova dos Leões', text: 'Sob o domínio medo-persa, Daniel permanece fiel em oração e é protegido por Deus na cova dos leões (Daniel 6).' }
    ]
  },
  {
    id: 'tour_acts_church',
    tag: 'Atos',
    title: 'Atos dos Apóstolos: de Jerusalém até Roma',
    subtitle: '9 passos · A expansão da Igreja do Pentecostes à capital do Império (30–61 d.C.)',
    testament: 'nt',
    chars: ['pedro', 'estevao', 'paulo', 'filipe', 'cornelio', 'barnabe', 'lidia', 'lucas'],
    steps: [
      { year: 30, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'pedro', eventTitle: 'Pentecostes e liderança em Jerusalém', title: '1. Pentecostes em Jerusalém', text: 'O Espírito Santo desce sobre os discípulos reunidos; Pedro prega e cerca de três mil pessoas creem (Atos 2).' },
      { year: 33, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'estevao', title: '2. Testemunho e Martírio de Estêvão', text: 'O primeiro mártir cristão vê os céus abertos e perdoa seus algozes diante de Saulo (Atos 7).' },
      { year: 34, place: 'fenicia_damasco', subplace: 'damasco', camera: 'holy_land', char: 'paulo', title: '3. Conversão na Estrada de Damasco', text: 'Saulo encontra Cristo ressurreto no caminho e torna-se o apóstolo enviado aos gentios (Atos 9).' },
      { year: 36, place: 'neguebe', subplace: 'berseba', camera: 'holy_land', char: 'filipe', title: '4. Filipe e o Eunuco na Estrada de Gaza', text: 'Explica Isaías 53 e batiza o tesoureiro da Etiópia no caminho sul rumo à África (Atos 8:26-40).' },
      { year: 40, place: 'samaria_cesareia', subplace: 'cesareia', camera: 'holy_land', char: 'pedro', eventTitle: 'Casa de Cornélio em Cesareia', title: '5. Pedro e Cornélio em Cesareia', text: 'Na casa do centurião romano Cornélio, a Igreja testemunha o Espírito derramado sobre os gentios (Atos 10).' },
      { year: 44, place: 'antioquia', subplace: 'antioquia', camera: 'mediterranean', char: 'paulo', title: '6. Base Missionária em Antioquia', text: 'Com Barnabé, Paulo consolida a igreja onde os discípulos são chamados cristãos pela primeira vez (Atos 11:25-26).' },
      { year: 50, place: 'grecia', subplace: 'filipos', camera: 'mediterranean', char: 'lidia', title: '7. Filipos e Lídia: Chegada à Europa', text: 'À beira do rio em Filipos, Lídia tem o coração aberto e acolhe a primeira comunidade europeia (Atos 16).' },
      { year: 60, place: 'malta', subplace: 'malta', camera: 'mediterranean', char: 'paulo', title: '8. Naufrágio em Malta (Melite)', text: 'A caminho de Roma, Paulo e todos os passageiros escapam ilesos do naufrágio na ilha de Malta (Atos 27–28).' },
      { year: 61, place: 'roma', subplace: 'roma', camera: 'mediterranean', char: 'paulo', eventTitle: 'Prisão domiciliar em Roma', title: '9. Testemunho em Roma', text: 'Em prisão domiciliar sob guarda imperial, Paulo prega sem impedimento e redige as Cartas da Prisão (Atos 28).' }
    ]
  },
  {
    id: 'tour_covenant_thread',
    tag: 'Panorama',
    title: 'O Fio da Aliança: Do Gênesis ao Apocalipse',
    subtitle: '10 passos · A história contínua das promessas de Deus do AT ao NT (~2350 a.C.–95 d.C.)',
    testament: 'all',
    chars: ['noe', 'abraao', 'moises', 'davi', 'daniel', 'jesus', 'pedro', 'paulo', 'joao_apostolo'],
    steps: [
      { year: -2350, place: 'ninive', subplace: 'ararate', camera: 'panoramic', char: 'noe', title: '1. Aliança após o Dilúvio', text: 'Deus preserva a criação através de Noé e firma o sinal do arco-íris como promessa eterna à terra (Gênesis 8–9).' },
      { year: -2000, place: 'ur_babilonia', subplace: 'ur', camera: 'fertile', char: 'abraao', title: '2. Promessa a Abraão', text: 'Chamado de Ur dos Caldeus, Abraão recebe a promessa de bênção para todas as famílias da terra (Gênesis 12:1-3).' },
      { year: -1445, place: 'sinai', subplace: 'monte_sinai', camera: 'fertile', char: 'moises', title: '3. Êxodo e Aliança no Sinai', text: 'Resgatado do Egito, Israel recebe a Lei e o Tabernáculo para caminhar na presença de Deus (Êxodo 19–24; 40).' },
      { year: -1003, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'davi', title: '4. Trono e Promessa a Davi', text: 'Em Jerusalém, Deus promete a Davi uma descendência e um reino que jamais terão fim (2 Samuel 7).' },
      { year: -539, place: 'ur_babilonia', subplace: 'babilonia', camera: 'fertile', char: 'daniel', title: '5. Exílio e Esperança Profética', text: 'Mesmo em cativeiro na Babilônia, Deus garante que os impérios passam e o reino do Filho do Homem permanece (Daniel 7).' },
      { year: -5, place: 'hebrom_belem', subplace: 'belem', camera: 'holy_land', char: 'jesus', eventTitle: 'Nascimento em Belém', title: '6. O Messias nasce em Belém', text: 'Cumprindo as promessas a Abraão e Davi, o Filho de Deus nasce na cidade de Davi (Mateus 1–2; Lucas 2).' },
      { year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'holy_land', char: 'jesus', eventTitle: 'Ressurreição e Túmulo Vazio', title: '7. Cruz e Ressurreição em Jerusalém', text: 'Na cruz e no túmulo vazio, Jesus sela a Nova Aliança e vence definitivamente o pecado e a morte (João 19–20).' },
      { year: 30, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'pedro', eventTitle: 'Pentecostes e liderança em Jerusalém', title: '8. Pentecostes e a Nova Comunidade', text: 'O Espírito Santo capacita os apóstolos em Jerusalém para anunciar o Cristo ressurreto a povos de todas as línguas (Atos 2).' },
      { year: 50, place: 'grecia', subplace: 'filipos', camera: 'mediterranean', char: 'paulo', title: '9. O Evangelho chega às Nações', text: 'De Antioquia à Europa, as boas novas alcançam gentios como Lídia e integram uma só família em Cristo (Atos 16).' },
      { year: 95, place: 'patmos', subplace: 'patmos', camera: 'seven_churches', char: 'joao_apostolo', title: '10. Nova Criação em Patmos', text: 'No Apocalipse, o fio iniciado no Gênesis se completa: Deus habita para sempre com seu povo em novos céus e nova terra (Apocalipse 21–22).' }
    ]
  },
  {
    id: 'tour_nt_epistles',
    tag: 'Epístolas',
    title: 'As Cartas do Novo Testamento no Mapa',
    subtitle: '8 passos · De onde cada epístola foi escrita e para qual igreja seguiu (~47–95 d.C.)',
    testament: 'nt',
    chars: ['tiago', 'paulo', 'joao_apostolo'],
    steps: [
      { year: 49, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', char: 'tiago', title: '1. Jerusalém → Diáspora (Tiago e Judas)', text: 'De Jerusalém partem a carta prática de Tiago sobre fé em ação e a exortação posterior de seu irmão Judas.' },
      { year: 47, place: 'asia_menor', subplace: 'listra', camera: 'mediterranean', char: 'paulo', title: '2. Galácia (Carta aos Gálatas)', text: 'Escrita às igrejas fundadas na 1ª viagem missionária, defende a justificação pela graça e fé (Gálatas 1–6).' },
      { year: 51, place: 'grecia', subplace: 'corinto', camera: 'mediterranean', char: 'paulo', title: '3. Corinto → Tessalônica (1–2 Tessalonicenses)', text: 'Durante 18 meses em Corinto, Paulo escreve para consolar e firmar os tessalonicenses na esperança da volta de Jesus.' },
      { year: 54, place: 'efeso', subplace: 'efeso', camera: 'mediterranean', char: 'paulo', title: '4. Éfeso → Corinto (1–2 Coríntios)', text: 'De Éfeso e da Macedônia, Paulo trata unidade, dons e o triunfo da ressurreição com a igreja em Corinto.' },
      { year: 57, place: 'grecia', subplace: 'corinto', camera: 'mediterranean', char: 'paulo', title: '5. Corinto → Roma (Carta aos Romanos)', text: 'No inverno em Corinto, Paulo redige sua grande exposição do Evangelho preparando sua ida a Roma (Romanos 1–16).' },
      { year: 61, place: 'roma', subplace: 'roma', camera: 'mediterranean', char: 'paulo', eventTitle: 'Prisão domiciliar em Roma', title: '6. Roma → Éfeso, Filipos e Colossos (Prisão)', text: 'Da prisão domiciliar em Roma partem as Cartas da Prisão: Efésios, Filipenses, Colossenses e o bilhete pessoal a Filemom.' },
      { year: 67, place: 'grecia', subplace: 'creta', camera: 'mediterranean', char: 'paulo', title: '7. Creta e Éfeso (Tito e 1–2 Timóteo)', text: 'As cartas pastorais fortalecem líderes locais em Creta (Tito) e Éfeso (Timóteo) às vésperas do martírio de Paulo em Roma.' },
      { year: 95, place: 'patmos', subplace: 'patmos', camera: 'seven_churches', char: 'joao_apostolo', title: '8. Patmos → 7 Igrejas (Apocalipse)', text: 'Após as cartas de João (1–3 João) na Ásia, o Apocalipse parte de Patmos como encorajamento final às sete igrejas.' }
    ]
  },
  {
    id: 'tour_messianic_prophecies',
    tag: 'Promessa & Cumprimento',
    title: 'Profecias Messiânicas no Mapa: Do AT a Jesus',
    subtitle: '7 passos · Onde promessas antigas encontraram cumprimento nos Evangelhos',
    testament: 'all',
    chars: ['abraao', 'miqueias', 'ageu_zacarias', 'jesus'],
    steps: [
      { char: 'abraao', year: -1950, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', eventTitle: 'Sacrifício no Monte Moriá', title: '1. Monte Moriá: “Deus proverá o cordeiro”', text: 'No monte onde Abraão confiou em Deus para poupar Isaque (Gênesis 22:8), o Novo Testamento aponta o sacrifício perfeito de Cristo.' },
      { char: 'miqueias', year: -735, place: 'hebrom_belem', subplace: 'hebrom', camera: 'holy_land', eventTitle: 'Profeta de Moresete e a promessa de Belém', title: '2. Miqueias 5:2: a promessa sobre Belém', text: 'Cerca de sete séculos antes do Natal, Miqueias anuncia que o governante de Israel sairia da pequena Belém Efrata.' },
      { char: 'ageu_zacarias', year: -518, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', eventTitle: 'Visões de Zacarias e a promessa do Rei humilde', title: '3. Zacarias 9:9: o Rei humilde em Jerusalém', text: 'No pós-exílio, Zacarias proclama o Rei justo e salvador que entraria em Jerusalém montado num jumentinho.' },
      { char: 'jesus', year: -5, place: 'hebrom_belem', subplace: 'belem', camera: 'holy_land', eventTitle: 'Nascimento em Belém', title: '4. Cumprimento em Belém (Mateus 2:1-6)', text: 'Jesus nasce na cidade de Davi durante o censo de Augusto, cumprindo literalmente a profecia de Miqueias 5:2.' },
      { char: 'jesus', year: -4, place: 'egito', subplace: 'egito_refugio', camera: 'fertile', eventTitle: 'Fuga para o Egito', title: '5. Oséias 11:1: “Do Egito chamei o meu filho”', text: 'A proteção da Sagrada Família no Egito recapitula o Êxodo e cumpre a palavra profética de Oséias (Mateus 2:15).' },
      { char: 'jesus', year: 28, place: 'galileia', subplace: 'cafarnaum', camera: 'galilee', eventTitle: 'Ministério na Galileia', title: '6. Isaías 9:1-2: Luz na Galileia dos gentios', text: 'Ao fixar seu ministério em Cafarnaum, Jesus leva luz às terras de Zebulom e Naftali anunciadas por Isaías (Mateus 4:13-16).' },
      { char: 'jesus', year: 30, place: 'jerusalem', subplace: 'golgota', camera: 'jerusalem_passion', eventTitle: 'Ressurreição e Túmulo Vazio', title: '7. Isaías 53 e Salmo 22: Cruz e Ressurreição', text: 'O Servo Sofredor de Isaías 53 e o Salmo 22 culminam na vitória do túmulo vazio em Jerusalém.' }
    ]
  },
  {
    id: 'tour_patriarchs',
    tag: 'Gênesis',
    title: 'A Jornada dos Patriarcas: De Ur ao Egito',
    subtitle: '8 passos · Abraão, Isaque, Jacó e José da Mesopotâmia a Gósen (~2000–1770 a.C.)',
    testament: 'ot',
    chars: ['abraao', 'sara', 'isaque', 'rebeca', 'jaco', 'jose'],
    steps: [
      { char: 'abraao', year: -2000, place: 'ur_babilonia', subplace: 'ur', camera: 'fertile', title: '1. Partida de Ur dos Caldeus', text: 'Obedecendo ao chamado de Deus, Abrão deixa a próspera Ur com Sarai e Ló rumo à terra que ainda não conhecia (Gênesis 11:31; 12:1-5).' },
      { char: 'abraao', year: -1990, place: 'hara', subplace: 'hara', camera: 'fertile', title: '2. A Promessa em Harã', text: 'Em Harã, Deus confirma a aliança: “Em ti serão benditas todas as famílias da terra” (Gênesis 12:1-4).' },
      { char: 'abraao', year: -1975, place: 'hebrom_belem', subplace: 'hebrom', camera: 'holy_land', title: '3. Carvalhos de Manre (Hebrom)', text: 'Estabelecido em Hebrom, Abraão recebe os três visitantes que confirmam o nascimento de Isaque para Sara (Gênesis 18).' },
      { char: 'abraao', year: -1950, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', eventTitle: 'Sacrifício no Monte Moriá', title: '4. Monte Moriá: “Deus proverá”', text: 'Na prova suprema de fé, Abraão confia na promessa com Isaque no mesmo monte onde depois seria erguido o Templo (Gênesis 22).' },
      { char: 'rebeca', year: -1926, place: 'neguebe', subplace: 'berseba', camera: 'holy_land', title: '5. Casamento de Isaque e Rebeca', text: 'Vinda de Harã após o encontro com Eliezer junto ao poço, Rebeca encontra Isaque no Neguebe (Gênesis 24).' },
      { char: 'jaco', year: -1830, place: 'benjamim_efraim', subplace: 'betel', camera: 'holy_land', title: '6. A Escada de Jacó em Betel', text: 'Fugindo para Harã, Jacó sonha com a escada entre o céu e a terra e ouve a renovação da promessa patriarcal (Gênesis 28).' },
      { char: 'jaco', year: -1808, place: 'moabe', subplace: 'jaboque', camera: 'holy_land', eventTitle: 'Reconciliação com Esaú', title: '7. Jaboque e Reconciliação com Esaú', text: 'Transformado em Israel junto ao vau de Jaboque, Jacó reencontra o irmão Esaú em abraço de perdão (Gênesis 32–33).' },
      { char: 'jose', year: -1770, place: 'egito', subplace: 'gosen', camera: 'fertile', title: '8. Reencontro de Jacó e José em Gósen', text: 'Vendido por irmãos e exaltado como governador do Egito, José acolhe Jacó e toda a família em Gósen (Gênesis 46).' }
    ]
  },
  {
    id: 'tour_prophets',
    tag: 'Profetas',
    title: 'Os Profetas de Israel e Judá: Do Carmelo ao Retorno',
    subtitle: '8 passos · A linha cronológica dos profetas do século IX ao V a.C. (~867–520 a.C.)',
    testament: 'ot',
    chars: ['elias', 'eliseu', 'jonas', 'isaias', 'jeremias', 'ezequiel', 'daniel', 'ageu_zacarias'],
    steps: [
      { char: 'elias', year: -867, place: 'galileia', subplace: 'carmelo', camera: 'holy_land', title: '1. Fogo no Monte Carmelo (Elias)', text: 'Diante de Acabe e dos profetas de Baal, Elias clama e fogo cai do céu encerrando três anos de seca (1 Reis 18).' },
      { char: 'eliseu', year: -848, place: 'samaria_cesareia', subplace: 'samaria', camera: 'holy_land', eventTitle: 'Cura do general Naamã', title: '2. Eliseu e Naamã em Samaria', text: 'Sucessor de Elias, Eliseu anuncia a cura do comandante sírio Naamã no Rio Jordão (2 Reis 5).' },
      { char: 'jonas', year: -760, place: 'ninive', subplace: 'ninive', camera: 'fertile', title: '3. Jonas prega em Nínive', text: 'Enviado à capital da Assíria, Jonas testemunha a misericórdia divina alcançando uma nação estrangeira (Jonas 3).' },
      { char: 'isaias', year: -701, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', title: '4. Isaías no cerco de Senaqueribe', text: 'Enquanto a Assíria cerca Jerusalém, Isaías conforta Ezequias com a promessa de livramento (Isaías 36–37).' },
      { char: 'jeremias', year: -605, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', title: '5. Jeremias e a crise de 605 a.C.', text: 'Em lágrimas, Jeremias anuncia os setenta anos de cativeiro e a esperança da Nova Aliança (Jeremias 25; 31).' },
      { char: 'ezequiel', year: -571, place: 'ur_babilonia', subplace: 'babilonia', camera: 'fertile', title: '6. Vale de ossos secos (Ezequiel)', text: 'Entre os exilados na Babilônia, Ezequiel contempla a restauração de Israel pela força do Espírito (Ezequiel 37).' },
      { char: 'daniel', year: -539, place: 'ur_babilonia', subplace: 'babilonia', camera: 'fertile', title: '7. Daniel na cova dos leões', text: 'Sob o domínio medo-persa, Daniel permanece fiel em oração e testemunha que o reino de Deus nunca passa (Daniel 6).' },
      { char: 'ageu_zacarias', year: -520, place: 'jerusalem', subplace: 'jerusalem', camera: 'holy_land', title: '8. Ageu e Zacarias no Segundo Templo', text: 'De volta do exílio, os profetas reacendem a reconstrução do Templo em Jerusalém e renovam a esperança messiânica.' }
    ]
  }
];

// Cartões "Você sabia?" / Curiosidade do Dia (rotacionam automaticamente pela data)
export const DID_YOU_KNOW = [
  {
    id: 'dyk_jer_dan',
    text: 'Jeremias e Daniel profetizaram na mesma época (~582 a.C.) — um levado ao Egito, outro na corte da Babilônia.',
    testament: 'ot',
    chars: ['jeremias', 'daniel', 'ezequiel'],
    year: -582,
    camera: 'fertile',
    selectChar: 'daniel',
    selectYear: -582
  },
  {
    id: 'dyk_belem',
    text: 'Rute, Davi e Jesus compartilham o mesmo ponto no mapa: Belém, separados por mais de mil anos de história.',
    testament: 'all',
    chars: ['rute', 'davi', 'jesus', 'maria'],
    year: -5,
    camera: 'holy_land',
    selectChar: 'jesus',
    selectYear: -5,
    selectTitle: 'Nascimento em Belém'
  },
  {
    id: 'dyk_concilio',
    text: 'Em ~49 d.C., Pedro, Paulo, Barnabé, Tiago, João e Silas estiveram juntos em Jerusalém no primeiro concílio da Igreja.',
    testament: 'nt',
    chars: ['pedro', 'paulo', 'barnabe', 'tiago', 'joao_apostolo', 'silas'],
    year: 49,
    camera: 'holy_land',
    selectChar: 'paulo',
    selectYear: 49,
    selectTitle: 'Concílio de Jerusalém'
  },
  {
    id: 'dyk_santa_ceia',
    text: 'Na véspera da cruz (30 d.C.), Jesus reuniu todos os 12 Apóstolos no Cenáculo, no Monte Sião, para instituir a Santa Ceia.',
    testament: 'nt',
    chars: ['jesus', 'pedro', 'andre', 'tiago_zebedeu', 'joao_apostolo', 'filipe_apostolo', 'bartolomeu', 'mateus', 'tome', 'tiago_alfeu', 'tadeu', 'simao_zelote', 'judas_iscariotes'],
    year: 30,
    camera: 'holy_land',
    selectChar: 'jesus',
    selectYear: 30,
    selectTitle: 'Santa Ceia (Última Ceia no Cenáculo)'
  },
  {
    id: 'dyk_moria_templo',
    text: 'O mesmo Monte Moriá onde Abraão subiu com Isaque recebeu, cerca de mil anos depois, o Templo construído por Salomão.',
    testament: 'ot',
    chars: ['abraao', 'isaque', 'salomao'],
    year: -966,
    camera: 'holy_land',
    selectChar: 'salomao',
    selectYear: -966
  },
  {
    id: 'dyk_ur_harã',
    text: 'A jornada de Abraão de Ur dos Caldeus até Canaã passou por Harã — quase a mesma distância de São Paulo a Salvador a pé!',
    testament: 'ot',
    chars: ['abraao', 'sara'],
    year: -1990,
    camera: 'fertile',
    selectChar: 'abraao',
    selectYear: -1990
  },
  {
    id: 'dyk_jonas_ninive',
    text: 'Jonas tentou fugir pelo mar em Jope na direção oposta a Nínive, capital do poderoso Império Neoassírio.',
    testament: 'ot',
    chars: ['jonas'],
    year: -759,
    camera: 'fertile',
    selectChar: 'jonas',
    selectYear: -759
  },
  {
    id: 'dyk_miria_exodo',
    text: 'Miriã, irmã mais velha de Moisés, vigiou o cesto no rio Nilo e décadas depois liderou o cântico no Mar Vermelho.',
    testament: 'ot',
    chars: ['miria', 'moises', 'arao'],
    year: -1446,
    camera: 'fertile',
    selectChar: 'miria',
    selectYear: -1446,
    selectTitle: 'Cântico no Mar Vermelho'
  },
  {
    id: 'dyk_debora_tabor',
    text: 'A juíza e profetisa Débora julgou Israel em Efraim e celebrou no Monte Tabor um dos cânticos mais antigos da Bíblia.',
    testament: 'ot',
    chars: ['debora'],
    year: -1208,
    camera: 'holy_land',
    selectChar: 'debora',
    selectYear: -1208
  },
  {
    id: 'dyk_elias_eliseu',
    text: 'Junto às águas do Rio Jordão, Elias passou o manto profético ao seu discípulo Eliseu antes de ser arrebatado.',
    testament: 'ot',
    chars: ['elias', 'eliseu'],
    year: -852,
    camera: 'holy_land',
    selectChar: 'elias',
    selectYear: -852
  },
  {
    id: 'dyk_ezequiel_quebar',
    text: 'Enquanto Jeremias ainda avisava Judá e Daniel servia na corte, Ezequiel pregava aos exilados junto ao rio Quebar.',
    testament: 'ot',
    chars: ['ezequiel', 'daniel', 'jeremias'],
    year: -593,
    camera: 'fertile',
    selectChar: 'ezequiel',
    selectYear: -593
  },
  {
    id: 'dyk_ester_susa',
    text: 'Ester salvou o povo judeu em Susã, capital persa onde também serviu Neemias antes de reconstruir os muros de Jerusalém.',
    testament: 'ot',
    chars: ['ester', 'neemias'],
    year: -474,
    camera: 'fertile',
    selectChar: 'ester',
    selectYear: -474,
    selectTitle: 'Intercessão e livramento de Purim'
  },
  {
    id: 'dyk_esdras_neemias',
    text: 'Reconstruídos os muros em 52 dias, Esdras e Neemias reuniram o povo na Porta das Águas para a leitura pública da Lei.',
    testament: 'ot',
    chars: ['esdras', 'neemias'],
    year: -444,
    camera: 'holy_land',
    selectChar: 'neemias',
    selectYear: -444
  },
  {
    id: 'dyk_calebe_85',
    text: 'Calebe saiu jovem do Egito, trouxe relatório fiel em Cades e, aos 85 anos, pediu Hebrom dizendo: “Dá-me este monte”.',
    testament: 'ot',
    chars: ['calebe', 'josue'],
    year: -1400,
    camera: 'holy_land',
    selectChar: 'calebe',
    selectYear: -1400
  },
  {
    id: 'dyk_lidia_tiatira',
    text: 'Lídia, a primeira convertida na Europa (Filipos, 50 d.C.), era comerciante de púrpura natural de Tiatira — uma das 7 Igrejas!',
    testament: 'nt',
    chars: ['lidia', 'paulo', 'silas', 'timoteo', 'lucas'],
    year: 50,
    camera: 'mediterranean',
    selectChar: 'lidia',
    selectYear: 50
  },
  {
    id: 'dyk_apolo_alexandria',
    text: 'Apolo era natural de Alexandria, no Egito; viajou até Éfeso, onde Priscila & Áquila o instruíram antes de ir a Corinto.',
    testament: 'nt',
    chars: ['apolo', 'priscila_aquila', 'paulo'],
    year: 53,
    camera: 'mediterranean',
    selectChar: 'apolo',
    selectYear: 53
  },
  {
    id: 'dyk_cornelio_cesareia',
    text: 'Em Cesareia Marítima, o encontro de Pedro com o centurião romano Cornélio marcou a abertura oficial da fé aos gentios.',
    testament: 'nt',
    chars: ['pedro', 'cornelio'],
    year: 40,
    camera: 'holy_land',
    selectChar: 'cornelio',
    selectYear: 40,
    selectTitle: 'Abertura da fé aos gentios'
  },
  {
    id: 'dyk_filipos_europa',
    text: 'Em Filipos (50 d.C.), Paulo, Silas, Timóteo e Lucas fundaram a primeira comunidade cristã em solo europeu.',
    testament: 'nt',
    chars: ['paulo', 'silas', 'timoteo', 'lucas', 'lidia'],
    year: 50,
    camera: 'mediterranean',
    selectChar: 'paulo',
    selectYear: 50,
    selectTitle: '2ª Viagem: Macedônia (Filipos)'
  },
  {
    id: 'dyk_patmos_apocalipse',
    text: 'De Patmos, no mar Egeu, o apóstolo João enviou as cartas do Apocalipse para o circuito postal das 7 Igrejas da Ásia.',
    testament: 'nt',
    chars: ['joao_apostolo'],
    year: 95,
    camera: 'seven_churches',
    selectChar: 'joao_apostolo',
    selectYear: 95
  },
  {
    id: 'dyk_marta_betania',
    text: 'Betânia ficava a apenas ~4 km de Jerusalém — ali Jesus ressuscitou Lázaro e foi ungido por Maria antes da Páscoa.',
    testament: 'nt',
    chars: ['jesus', 'marta_maria_lazaro', 'judas_iscariotes'],
    year: 30,
    camera: 'holy_land',
    selectChar: 'marta_maria_lazaro',
    selectYear: 30,
    selectTitle: 'Ressurreição de Lázaro'
  },
  {
    id: 'dyk_fornalha',
    text: 'Na Babilônia de Nabucodonosor (~586 a.C.), Sadraque, Mesaque e Abede-Nego saíram ilesos da Fornalha Ardente — mesmo enquanto Jeremias profetizava no Egito.',
    testament: 'ot',
    chars: ['sadraque_mesaque_abedenego', 'daniel', 'jeremias'],
    year: -586,
    camera: 'fertile',
    selectChar: 'sadraque_mesaque_abedenego',
    selectYear: -586
  },
  {
    id: 'dyk_emaus',
    text: 'Na tarde da ressurreição, dois discípulos caminharam ~11 km de Jerusalém a Emaús sem perceber que era Jesus ao lado deles — até o partir do pão.',
    testament: 'nt',
    chars: ['jesus', 'maria_madalena'],
    year: 30,
    camera: 'holy_land',
    selectChar: 'jesus',
    selectYear: 30,
    selectTitle: 'Caminho de Emaús'
  },
  {
    id: 'dyk_bom_samaritano',
    text: 'A estrada de Jerusalém a Jericó da Parábola do Bom Samaritano desce cerca de 1.000 metros em 25 km pelo Deserto da Judeia — motivo real das emboscadas de salteadores (Lucas 10:30).',
    testament: 'nt',
    chars: ['jesus'],
    year: 29,
    camera: 'holy_land',
    selectChar: 'jesus',
    selectYear: 29,
    selectTitle: 'Parábola do Bom Samaritano'
  },
  {
    id: 'dyk_josias_lei',
    text: 'Coroado aos 8 anos, o rei Josias mandou restaurar o Templo e ali redescobriu o Livro da Lei — dando início a um dos maiores avivamentos de Judá (2 Reis 22).',
    testament: 'ot',
    chars: ['josias', 'jeremias'],
    year: -622,
    camera: 'holy_land',
    selectChar: 'josias',
    selectYear: -622
  },
  {
    id: 'dyk_paulo_atenas',
    text: 'No Areópago de Atenas (51 d.C.), Paulo dialogou com filósofos estoicos e epicureus usando o altar “Ao Deus Desconhecido” para anunciar a ressurreição (Atos 17).',
    testament: 'nt',
    chars: ['paulo'],
    year: 51,
    camera: 'mediterranean',
    selectChar: 'paulo',
    selectYear: 51,
    selectTitle: 'Discurso no Areópago em Atenas'
  },
  {
    id: 'dyk_febe_romanos',
    text: 'A maior carta teológica de Paulo — Romanos — percorreu cerca de 1.000 km pelo Mediterrâneo confiada à diaconisa Febe, de Cencreia até Roma (Romanos 16:1-2).',
    testament: 'nt',
    chars: ['paulo', 'febe', 'priscila_aquila'],
    year: 57,
    camera: 'mediterranean',
    selectChar: 'febe',
    selectYear: 57,
    selectTitle: 'Portadora da Carta aos Romanos até Roma'
  }
];
