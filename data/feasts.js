// data/feasts.js — As 7 Festas Solenes de Levítico 23 e sua conexão com o Novo Testamento e o mapa
// Textos 100% autorais em PT-BR com consenso amplo entre igrejas evangélicas.

export const BIBLICAL_FEASTS = [
  {
    id: 'pascoa',
    name: 'Páscoa',
    hebrew: 'Pessach',
    season: 'spring',
    pilgrimage: true,
    hebrewDate: '14 de Nisã',
    approxSeason: 'Março–Abril',
    otRef: 'Êxodo 12:1-14; Levítico 23:5',
    ntRef: '1 Coríntios 5:7; Lucas 22:15-20',
    otMeaning: 'Memória da libertação de Israel do Egito pelo sangue do cordeiro passado nas ombreiras das portas.',
    ntConnection: 'Jesus instituiu a Nova Aliança na Páscoa e entregou-se na cruz como o Cordeiro de Deus.',
    jump: { charId: 'moises', year: -1446, titleMatch: 'Páscoa' }
  },
  {
    id: 'paes_asmos',
    name: 'Pães Asmos',
    hebrew: 'Matzot',
    season: 'spring',
    pilgrimage: true,
    hebrewDate: '15–21 de Nisã',
    approxSeason: 'Março–Abril',
    otRef: 'Levítico 23:6-8; Êxodo 12:15-20',
    ntRef: '1 Coríntios 5:7-8',
    otMeaning: 'Sete dias comendo pão sem fermento, lembrando a saída apressada do Egito e o chamado à pureza.',
    ntConnection: 'Paulo aplica o pão sem fermento à vida renovada em sinceridade e verdade em Cristo.',
    jump: { charId: 'jesus', year: 30, titleMatch: 'Santa Ceia' }
  },
  {
    id: 'primicias',
    name: 'Primícias',
    hebrew: 'Bikkurim',
    season: 'spring',
    pilgrimage: false,
    hebrewDate: '16 de Nisã (após o sábado da Páscoa)',
    approxSeason: 'Março–Abril',
    otRef: 'Levítico 23:9-14',
    ntRef: '1 Coríntios 15:20-23',
    otMeaning: 'Apresentação do primeiro feixe da colheita de cevada como gratidão e confiança no cuidado de Deus.',
    ntConnection: 'Jesus ressuscitou no dia das Primícias, tornando-se “as primícias dos que dormem”.',
    jump: { charId: 'jesus', year: 30, titleMatch: 'Ressurreição' }
  },
  {
    id: 'pentecostes',
    name: 'Pentecostes (Semanas)',
    hebrew: 'Shavuot',
    season: 'spring',
    pilgrimage: true,
    hebrewDate: '6 de Sivã (50 dias após Primícias)',
    approxSeason: 'Maio–Junho',
    otRef: 'Levítico 23:15-21; Deuteronômio 16:9-12',
    ntRef: 'Atos 2:1-11',
    otMeaning: 'Festa da colheita do trigo e peregrinação a Jerusalém; tradicionalmente associada à entrega da Lei no Sinai.',
    ntConnection: 'Com peregrinos de muitas nações reunidos em Jerusalém, o Espírito Santo foi derramado sobre a Igreja.',
    jump: { charId: 'pedro', year: 30, titleMatch: 'Pentecostes' }
  },
  {
    id: 'trombetas',
    name: 'Festa das Trombetas',
    hebrew: 'Yom Teruah',
    season: 'autumn',
    pilgrimage: false,
    hebrewDate: '1 de Tisri',
    approxSeason: 'Setembro–Outubro',
    otRef: 'Levítico 23:23-25; Neemias 8:1-3',
    ntRef: '1 Tessalonicenses 4:16',
    otMeaning: 'Toque solene de shofar abrindo o 7º mês; nesse mesmo dia Esdras e Neemias leram a Lei na Porta das Águas.',
    ntConnection: 'Evoca o chamado solene à vigilância e a esperança da vinda do Senhor.',
    jump: { charId: 'esdras', year: -444, titleMatch: 'Leitura pública' }
  },
  {
    id: 'expiacao',
    name: 'Dia da Expiação',
    hebrew: 'Yom Kippur',
    season: 'autumn',
    pilgrimage: false,
    hebrewDate: '10 de Tisri',
    approxSeason: 'Setembro–Outubro',
    otRef: 'Levítico 16:1-34; 23:26-32',
    ntRef: 'Hebreus 9:7-14, 24-28',
    otMeaning: 'Dia de jejum e arrependimento em que o sumo sacerdote entrava uma vez por ano no Santo dos Santos.',
    ntConnection: 'Hebreus apresenta Cristo como o Sumo Sacerdote perfeito que entrou uma vez por todas com o próprio sangue.',
    jump: { charId: 'moises', year: -1445, titleMatch: 'Sinai' }
  },
  {
    id: 'tabernaculos',
    name: 'Tabernáculos (Cabanas)',
    hebrew: 'Sukkot',
    season: 'autumn',
    pilgrimage: true,
    hebrewDate: '15–21 de Tisri',
    approxSeason: 'Setembro–Outubro',
    otRef: 'Levítico 23:33-43; 1 Reis 8:2',
    ntRef: 'João 7:2, 37-39; Apocalipse 21:3',
    otMeaning: 'Sete dias em tendas lembrando o cuidado de Deus no deserto; foi a época da dedicação do Templo de Salomão.',
    ntConnection: 'No último dia da festa em Jerusalém, Jesus proclamou: “Se alguém tem sede, venha a mim e beba”.',
    jump: { charId: 'salomao', year: -966, titleMatch: 'Templo' }
  }
];
