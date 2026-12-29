// data/book-guides.js — Resumos autorais, estrutura literária em blocos, rotas de epístolas e links oficiais BibleProject PT-BR
// Textos 100% autorais em português; links externos abrem os vídeos gratuitos oficiais do BibleProject PT-BR (zero hospedagem local).

const BP = (slug, label) => ({
  label,
  url: `https://bibleproject.com/pt-br/videos/${slug}/`
});

const BP_GUIDE = (slug, label) => ({
  label,
  url: `https://bibleproject.com/pt-br/guides/${slug}/`
});

export const NT_OVERVIEW_VIDEO = {
  label: 'Panorama do Novo Testamento',
  url: 'https://bibleproject.com/pt-br/videos/panorama-do-novo-testamento/'
};

export const BOOK_GUIDES = {
  // ==================== ANTIGO TESTAMENTO (39/39 livros completos) ====================
  GEN: {
    theme: 'Apresenta as origens da Criação, a queda humana e o início da aliança de Deus com a família de Abraão, Isaque, Jacó e José.',
    sections: [
      { range: 'Cap. 1–11', title: 'Origens da Criação, Dilúvio e Babel' },
      { range: 'Cap. 12–25', title: 'Chamado e aliança com Abraão' },
      { range: 'Cap. 26–36', title: 'Isaque e Jacó em Canaã e Harã' },
      { range: 'Cap. 37–50', title: 'José no Egito e preservação da família' }
    ],
    videos: [BP_GUIDE('genesis', 'Guia de Gênesis')]
  },
  EXO: {
    theme: 'Narra a libertação de Israel da escravidão egípcia, a travessia do Mar Vermelho e o estabelecimento da aliança e do Tabernáculo no Sinai.',
    sections: [
      { range: 'Cap. 1–15', title: 'Opressão, pragas, Páscoa e Mar Vermelho' },
      { range: 'Cap. 16–24', title: 'Jornada ao Sinai e os Dez Mandamentos' },
      { range: 'Cap. 25–40', title: 'Projeto e construção do Tabernáculo' }
    ],
    videos: [BP_GUIDE('exodo', 'Guia de Êxodo')]
  },
  LEV: {
    theme: 'Estabelece os caminhos da santidade, adoração e expiação para que um Deus santo habite no meio do seu povo no acampamento do Sinai.',
    sections: [
      { range: 'Cap. 1–10', title: 'Sacrifícios e serviço dos sacerdotes' },
      { range: 'Cap. 11–16', title: 'Pureza ritual e o Dia da Expiação' },
      { range: 'Cap. 17–27', title: 'Ética de santidade e festas anuais' }
    ],
    videos: [BP_GUIDE('levitico', 'Guia de Levítico')]
  },
  NUM: {
    theme: 'Acompanha a caminhada de Israel do Sinai até as planícies de Moabe, contrastando a incredulidade humana com a fidelidade perseverante de Deus.',
    sections: [
      { range: 'Cap. 1–10', title: 'Preparo e partida do Monte Sinai' },
      { range: 'Cap. 11–25', title: 'Deserto de Cades-Barneia e rebeliões' },
      { range: 'Cap. 26–36', title: 'Nova geração às portas de Canaã' }
    ],
    videos: [BP_GUIDE('numeros', 'Guia de Números')]
  },
  DEU: {
    theme: 'Reúne os discursos finais de Moisés em Moabe, renovando a aliança com a nova geração antes da travessia do Jordão para Canaã.',
    sections: [
      { range: 'Cap. 1–11', title: 'Memória da jornada e chamado a amar a Deus' },
      { range: 'Cap. 12–26', title: 'Leis da aliança para a vida na terra' },
      { range: 'Cap. 27–34', title: 'Bênçãos, renovação e morte de Moisés no Nebo' }
    ],
    videos: [BP_GUIDE('deutoronomio', 'Guia de Deuteronômio')]
  },
  JOS: {
    theme: 'Relata a entrada de Israel em Canaã sob a liderança de Josué, o cumprimento das promessas territoriais e a renovação da aliança em Siquém.',
    sections: [
      { range: 'Cap. 1–5', title: 'Travessia do Jordão e preparo em Gilgal' },
      { range: 'Cap. 6–12', title: 'Jericó, Raabe e campanhas em Canaã' },
      { range: 'Cap. 13–24', title: 'Partilha da terra e discurso final em Siquém' }
    ],
    videos: [BP_GUIDE('josue', 'Guia de Josué')]
  },
  JDG: {
    theme: 'Mostra o ciclo de apostasia, opressão, clamor e livramento em Israel por meio de juízes como Débora, Gideão e Sansão.',
    sections: [
      { range: 'Cap. 1–3', title: 'O ciclo espiritual após Josué' },
      { range: 'Cap. 4–16', title: 'Débora, Gideão, Sansão e outros juízes' },
      { range: 'Cap. 17–21', title: 'Crise moral sem um rei justo' }
    ],
    videos: [BP_GUIDE('juizes', 'Guia de Juízes')]
  },
  RUT: {
    theme: 'Conta uma história de lealdade e redenção entre Moabe e Belém, conduzindo a moabita Rute diretamente à genealogia de Davi e de Jesus.',
    sections: [
      { range: 'Cap. 1', title: 'Retorno de Noemi e voto de Rute' },
      { range: 'Cap. 2–3', title: 'Encontro nos campos de Boaz em Belém' },
      { range: 'Cap. 4', title: 'Resgate familiar e linhagem de Davi' }
    ],
    videos: [BP_GUIDE('rute', 'Guia de Rute')]
  },
  '1SA': {
    theme: 'Acompanha a transição de juízes para a monarquia em Israel, passando por Ana e Samuel, a ascensão e queda de Saul e a unção de Davi.',
    sections: [
      { range: 'Cap. 1–7', title: 'Ana, Samuel e o santuário em Siló' },
      { range: 'Cap. 8–15', title: 'Reinado e rejeição de Saul' },
      { range: 'Cap. 16–31', title: 'Davi, Golias e a fuga até Gilboa' }
    ],
    videos: [BP_GUIDE('samuel', 'Guia de 1–2 Samuel')]
  },
  '2SA': {
    theme: 'Descreve o reinado de Davi em Hebrom e Jerusalém, a promessa de uma dinastia eterna e as consequências dolorosas do seu pecado.',
    sections: [
      { range: 'Cap. 1–10', title: 'Conquista de Jerusalém e aliança com Davi' },
      { range: 'Cap. 11–20', title: 'Queda moral, crise familiar e arrependimento' },
      { range: 'Cap. 21–24', title: 'Salmos finais e esperança do reino' }
    ],
    videos: [BP_GUIDE('samuel', 'Guia de 1–2 Samuel')]
  },
  '1KI': {
    theme: 'Inicia com a sabedoria e o Templo de Salomão, registra a divisão do reino em Israel e Judá e destaca o ministério profético de Elias.',
    sections: [
      { range: 'Cap. 1–11', title: 'Salomão, sabedoria e o Templo em Jerusalém' },
      { range: 'Cap. 12–16', title: 'Divisão entre Norte (Israel) e Sul (Judá)' },
      { range: 'Cap. 17–22', title: 'Elias em Sarepta e no Monte Carmelo' }
    ],
    videos: [BP_GUIDE('reis', 'Guia de 1–2 Reis')]
  },
  '2KI': {
    theme: 'Acompanha Eliseu e os reis divididos até a queda de Samaria pela Assíria (722 a.C.) e o exílio de Jerusalém pela Babilônia (586 a.C.).',
    sections: [
      { range: 'Cap. 1–8', title: 'Ministério de Eliseu após Elias' },
      { range: 'Cap. 9–17', title: 'Queda do Reino do Norte (Samaria)' },
      { range: 'Cap. 18–25', title: 'Ezequias, Isaías e o exílio babilônico' }
    ],
    videos: [BP_GUIDE('reis', 'Guia de 1–2 Reis')]
  },
  '1CH': {
    theme: 'Relembra a linhagem desde Adão até o reinado de Davi em Jerusalém, destacando a Arca da Aliança, o louvor levítico e os preparativos do Templo.',
    sections: [
      { range: 'Cap. 1–9', title: 'Genealogias da promessa até o retorno' },
      { range: 'Cap. 10–21', title: 'Davi em Jerusalém, a Arca e a Aliança' },
      { range: 'Cap. 22–29', title: 'Culto levítico e preparativos do Templo' }
    ],
    videos: [BP_GUIDE('cronicas', 'Guia de 1–2 Crônicas')]
  },
  '2CH': {
    theme: 'Revisita a história de Judá a partir de Salomão com foco no Templo, na oração, nos avivamentos espirituais e na esperança do retorno.',
    sections: [
      { range: 'Cap. 1–9', title: 'Glória do Templo de Salomão' },
      { range: 'Cap. 10–35', title: 'Reformas de Ezequias e Josias' },
      { range: 'Cap. 36', title: 'Queda de Jerusalém e decreto de Ciro' }
    ],
    videos: [BP_GUIDE('cronicas', 'Guia de 1–2 Crônicas')]
  },
  EZR: {
    theme: 'Registra o retorno dos exilados da Babilônia sob o decreto persa, a reconstrução do Templo e o ensino público da Lei por Esdras.',
    sections: [
      { range: 'Cap. 1–6', title: 'Retorno e reconstrução do Segundo Templo' },
      { range: 'Cap. 7–10', title: 'Chegada e reforma espiritual de Esdras' }
    ],
    videos: [BP_GUIDE('esdras-neemias', 'Guia de Esdras e Neemias')]
  },
  NEH: {
    theme: 'Mostra a reconstrução dos muros de Jerusalém em 52 dias sob Neemias e a renovação da aliança na Porta das Águas ao lado de Esdras.',
    sections: [
      { range: 'Cap. 1–7', title: 'Oração, missão e muros reerguidos' },
      { range: 'Cap. 8–13', title: 'Leitura da Lei e renovação comunitária' }
    ],
    videos: [BP_GUIDE('esdras-neemias', 'Guia de Esdras e Neemias')]
  },
  EST: {
    theme: 'Narra a providência silenciosa de Deus em Susã, capital persa, preservando o povo judeu por meio da coragem da rainha Ester.',
    sections: [
      { range: 'Cap. 1–4', title: 'Ester no palácio e a ameaça de Hamã' },
      { range: 'Cap. 5–10', title: 'Coragem, livramento e origem do Purim' }
    ],
    videos: [BP_GUIDE('ester', 'Guia de Ester')]
  },
  JOB: {
    theme: 'Aborda o sofrimento do justo na Terra de Uz, questionando fórmulas fáceis e levando o leitor a confiar na sabedoria soberana de Deus.',
    sections: [
      { range: 'Cap. 1–2', title: 'Provação de Jó e silêncio dos amigos' },
      { range: 'Cap. 3–37', title: 'Diálogos sobre justiça e sofrimento' },
      { range: 'Cap. 38–42', title: 'Resposta de Deus e restauração' }
    ],
    videos: [BP_GUIDE('jo', 'Guia de Jó')]
  },
  PSA: {
    theme: 'Reúne o hinário inspirado de Israel — orações de louvor, lamento, confiança e esperança messiânica para todas as estações da vida.',
    sections: [
      { range: 'Livros 1–2', title: 'Salmos 1–72: Davi, refúgio e o rei justo' },
      { range: 'Livros 3–4', title: 'Salmos 73–106: Crise do exílio e soberania divina' },
      { range: 'Livro 5', title: 'Salmos 107–150: Romagem e louvor final' }
    ],
    videos: [BP_GUIDE('salmos', 'Guia de Salmos')]
  },
  PRO: {
    theme: 'Ensina a sabedoria prática enraizada no temor do Senhor para tomar decisões justas no lar, no trabalho e na comunidade.',
    sections: [
      { range: 'Cap. 1–9', title: 'Convite à sabedoria e temor do Senhor' },
      { range: 'Cap. 10–29', title: 'Ditos práticos para a vida cotidiana' },
      { range: 'Cap. 30–31', title: 'Palavras finais e retrato da mulher virtuosa' }
    ],
    videos: [BP_GUIDE('proverbios', 'Guia de Provérbios')]
  },
  ECC: {
    theme: 'Examina honestamente a fugacidade da vida “debaixo do sol” para lembrar que o sentido duradouro está em temer a Deus e desfrutar de seus dons.',
    sections: [
      { range: 'Cap. 1–2', title: 'Busca por sentido no prazer e no trabalho' },
      { range: 'Cap. 3–11', title: 'Tempo, injustiças e limites humanos' },
      { range: 'Cap. 12', title: 'Conclusão: temor a Deus e obediência' }
    ],
    videos: [BP_GUIDE('eclesiastes', 'Guia de Eclesiastes')]
  },
  SNG: {
    theme: 'Celebra em poesia o amor fiel, a beleza e o compromisso conjugal como um reflexo luminoso da criação de Deus.',
    sections: [
      { range: 'Cap. 1–3', title: 'Desejo, encontro e celebração' },
      { range: 'Cap. 4–8', title: 'Alegria mútua e força do amor fiel' }
    ],
    videos: [BP_GUIDE('cantico-dos-canticos', 'Guia de Cânticos')]
  },
  ISA: {
    theme: 'Confronta o orgulho de Judá e das nações diante da Assíria e Babilônia, anunciando o Servo Sofredor e uma nova criação restaurada.',
    sections: [
      { range: 'Cap. 1–39', title: 'Juízo, cerco de Senaqueribe e promessa real' },
      { range: 'Cap. 40–55', title: 'Consolo do exílio e o Servo Sofredor' },
      { range: 'Cap. 56–66', title: 'Justiça, redenção e novos céus e terra' }
    ],
    videos: [BP_GUIDE('isaias', 'Guia de Isaías')]
  },
  JER: {
    theme: 'Testemunha a dor profética na queda de Jerusalém (586 a.C.), mas anuncia a promessa da Nova Aliança gravada no coração humano.',
    sections: [
      { range: 'Cap. 1–25', title: 'Chamado em Anatote e denúncia a Judá' },
      { range: 'Cap. 26–45', title: 'Nova Aliança, cerco e rolo de Baruque' },
      { range: 'Cap. 46–52', title: 'Profecias às nações e queda final' }
    ],
    videos: [BP_GUIDE('jeremias', 'Guia de Jeremias')]
  },
  LAM: {
    theme: 'Cinco poemas de luto pelas ruínas de Jerusalém que abrem espaço para a esperança: “as misericórdias do Senhor se renovam a cada manhã”.',
    sections: [
      { range: 'Cap. 1–2', title: 'Lamento sobre a cidade devastada' },
      { range: 'Cap. 3', title: 'Esperança em meio à dor' },
      { range: 'Cap. 4–5', title: 'Clamor final por restauração' }
    ],
    videos: [BP_GUIDE('lamentacoes', 'Guia de Lamentações')]
  },
  EZK: {
    theme: 'Proclama desde o Rio Quebar, na Babilônia, que a glória de Deus acompanha os exilados e ressuscitará um povo renovado como ossos secos.',
    sections: [
      { range: 'Cap. 1–24', title: 'Visões no Quebar e juízo sobre Jerusalém' },
      { range: 'Cap. 25–39', title: 'Nações, vale de ossos secos e novo coração' },
      { range: 'Cap. 40–48', title: 'Visão do novo Templo e presença de Deus' }
    ],
    videos: [BP_GUIDE('ezequiel', 'Guia de Ezequiel')]
  },
  DAN: {
    theme: 'Mostra fidelidade inegociável na corte babilônica e persa (fornalha e cova dos leões) e assegura o reino eterno do Filho do Homem.',
    sections: [
      { range: 'Cap. 1–6', title: 'Testemunho fiel, fornalha e cova dos leões' },
      { range: 'Cap. 7–12', title: 'Visões dos impérios e soberania do Reino' }
    ],
    videos: [BP_GUIDE('daniel', 'Guia de Daniel')]
  },
  HOS: {
    theme: 'Usa o próprio casamento de Oséias para retratar a dor da infidelidade de Israel e o amor persistente e restaurador de Deus.',
    sections: [
      { range: 'Cap. 1–3', title: 'A metáfora da aliança rompida e renovada' },
      { range: 'Cap. 4–14', title: 'Acusação ao Norte e convite ao retorno' }
    ],
    videos: [BP_GUIDE('oseias', 'Guia de Oséias')]
  },
  JOL: {
    theme: 'Parte de uma praga devastadora de gafanhotos em Judá para convocar ao arrependimento e prometer o derramamento do Espírito sobre toda carne.',
    sections: [
      { range: 'Cap. 1–2:17', title: 'Praga, lamento e chamado à conversão' },
      { range: 'Cap. 2:18–3', title: 'Restauração, Espírito Santo e Dia do Senhor' }
    ],
    videos: [BP_GUIDE('joel', 'Guia de Joel')]
  },
  AMO: {
    theme: 'O pastor de Tecoa confronta a riqueza sem justiça e o culto vazio no Reino do Norte, exigindo que a retidão corra como rio perene.',
    sections: [
      { range: 'Cap. 1–2', title: 'Juízo sobre as nações e sobre Israel' },
      { range: 'Cap. 3–6', title: 'Denúncias de injustiça e culto hipócrita' },
      { range: 'Cap. 7–9', title: 'Visões em Betel e promessa de restauração' }
    ],
    videos: [BP_GUIDE('amos', 'Guia de Amós')]
  },
  OBA: {
    theme: 'O menor livro do Antigo Testamento condena o orgulho e a traição de Edom contra Judá, afirmando a justiça soberana do Reino de Deus.',
    sections: [
      { range: 'v. 1–14', title: 'Orgulho e hostilidade de Edom' },
      { range: 'v. 15–21', title: 'Dia do Senhor e vitória do Reino' }
    ],
    videos: [BP_GUIDE('obadias', 'Guia de Obadias')]
  },
  JON: {
    theme: 'Narra a fuga de Jonas rumo a Társis e a surpreendente misericórdia de Deus sobre a pagã Nínive, confrontando o orgulho religioso.',
    sections: [
      { range: 'Cap. 1–2', title: 'Embarque em Jope, tempestade e oração' },
      { range: 'Cap. 3–4', title: 'Arrependimento de Nínive e lição da graça' }
    ],
    videos: [BP_GUIDE('jonas', 'Guia de Jonas')]
  },
  MIC: {
    theme: 'Contemporâneo de Isaías em Judá, denuncia líderes corruptos e anuncia que de Belém Efrata virá o governante humilde que trará paz.',
    sections: [
      { range: 'Cap. 1–3', title: 'Denúncia de opressão em Samaria e Jerusalém' },
      { range: 'Cap. 4–5', title: 'Esperança messiânica e promessa de Belém' },
      { range: 'Cap. 6–7', title: 'Justiça, misericórdia e perdão de Deus' }
    ],
    videos: [BP_GUIDE('miqueias', 'Guia de Miqueias')]
  },
  NAM: {
    theme: 'Consola Judá oprimida anunciando a queda justa da cruel Nínive (612 a.C.) e lembrando que o Senhor é refúgio no dia da angústia.',
    sections: [
      { range: 'Cap. 1', title: 'Soberania divina e consolo para Judá' },
      { range: 'Cap. 2–3', title: 'Queda anunciada da capital assíria' }
    ],
    videos: [BP_GUIDE('naum', 'Guia de Naum')]
  },
  HAB: {
    theme: 'Um diálogo sincero de clamor diante da injustiça dos caldeus que culmina em fé inabalável: “o justo viverá pela sua fé”.',
    sections: [
      { range: 'Cap. 1–2', title: 'Questionamentos e promessa da justiça divina' },
      { range: 'Cap. 3', title: 'Cântico de confiança em Deus' }
    ],
    videos: [BP_GUIDE('habacuque', 'Guia de Habacuque')]
  },
  ZEP: {
    theme: 'Nos dias do rei Josias, adverte sobre o Dia do Senhor contra o orgulho e encerra com promessa de alegria: Deus exulta sobre o seu povo.',
    sections: [
      { range: 'Cap. 1–2', title: 'Advertência a Judá e às nações vizinhas' },
      { range: 'Cap. 3', title: 'Remanescente humilde e cântico de restauração' }
    ],
    videos: [BP_GUIDE('sofonias', 'Guia de Sofonias')]
  },
  HAG: {
    theme: 'Chama os exilados que voltaram da Babilônia a reorganizar suas prioridades e concluir o Segundo Templo, prometendo glória maior futura.',
    sections: [
      { range: 'Cap. 1', title: 'Chamado para reconstruir a casa do Senhor' },
      { range: 'Cap. 2', title: 'Ânimo ao povo e promessa da glória futura' }
    ],
    videos: [BP_GUIDE('ageu', 'Guia de Ageu')]
  },
  ZEC: {
    theme: 'Encoraja os exilados que voltavam a Jerusalém com visões de restauração e profecias precisas do Rei humilde entrando em um jumentinho.',
    sections: [
      { range: 'Cap. 1–8', title: 'Visões noturnas e reconstrução do Templo' },
      { range: 'Cap. 9–14', title: 'Promessas messiânicas e vitória final' }
    ],
    videos: [BP_GUIDE('zacarias', 'Guia de Zacarias')]
  },
  MAL: {
    theme: 'Fecha o Antigo Testamento confrontando a adoração mecânica no Segundo Templo e anunciando o mensageiro que prepararia o caminho do Senhor.',
    sections: [
      { range: 'Cap. 1–2', title: 'Amor de Deus e culto sincero' },
      { range: 'Cap. 3–4', title: 'Fidelidade e promessa do precursor' }
    ],
    videos: [BP_GUIDE('malaquias', 'Guia de Malaquias')]
  },

  // ==================== NOVO TESTAMENTO (27/27 livros completos) ====================
  MAT: {
    theme: 'Apresenta Jesus como o Rei messiânico da linhagem de Davi, cumprindo as profecias e a aliança do Antigo Testamento até a Grande Comissão.',
    sections: [
      { range: 'Cap. 1–13', title: 'Genealogia, Sermão da Montanha e parábolas' },
      { range: 'Cap. 14–28', title: 'Confissão de Pedro, Cruz e Grande Comissão' }
    ],
    videos: [BP('mateus-1-13', 'Mateus 1–13'), BP('mateus-14-28', 'Mateus 14–28')]
  },
  MRK: {
    theme: 'Relato ágil e direto do ministério de Jesus que desafia os discípulos a descobrir quem ele realmente é — o Messias que serve e se entrega na cruz.',
    sections: [
      { range: 'Cap. 1–8', title: 'Ações e milagres: quem é este homem?' },
      { range: 'Cap. 9–16', title: 'O caminho do sofrimento e da ressurreição' }
    ],
    videos: [BP('marcos-2', 'Panorama de Marcos')]
  },
  LUK: {
    theme: 'Mostra o Reino de Deus alcançando pobres, marginalizados e estrangeiros por meio do amor sacrificial de Jesus, culminando em Emaús e na Ascensão.',
    sections: [
      { range: 'Cap. 1–9', title: 'Nascimento em Belém e ministério na Galileia' },
      { range: 'Cap. 10–24', title: 'Caminho a Jerusalém, parábolas e Emaús' }
    ],
    videos: [BP('lucas-1-9', 'Lucas 1–9'), BP('lucas-10-24', 'Lucas 10–24')]
  },
  JHN: {
    theme: 'Revela a identidade divina de Jesus por meio de sete sinais e declarações “Eu Sou”, chamando o leitor à fé, ao novo nascimento e à vida eterna.',
    sections: [
      { range: 'Cap. 1–12', title: 'O Verbo encarnado e os sinais públicos' },
      { range: 'Cap. 13–21', title: 'Última Ceia, cruz, ressurreição e Galileia' }
    ],
    videos: [BP('joao-1-12', 'João 1–12'), BP('joao-13-21', 'João 13–21')]
  },
  ACT: {
    theme: 'Continua o relato de Lucas mostrando como o Espírito Santo capacita a Igreja a levar o Evangelho de Jerusalém, passando por Antioquia, até Roma.',
    sections: [
      { range: 'Cap. 1–12', title: 'Pentecostes, Estêvão, Samaria e Cornélio' },
      { range: 'Cap. 13–28', title: 'Viagens de Paulo, naufrágio e Roma' }
    ],
    videos: [BP('atos-1-12', 'Atos 1–12'), BP('atos-13-28', 'Atos 13–28')]
  },
  ROM: {
    theme: 'A grande síntese missionária de Paulo sobre o Evangelho: justificação pela fé em Jesus, vida no Espírito e inclusão de judeus e gentios na aliança.',
    sections: [
      { range: 'Cap. 1–4', title: 'Justificação pela fé e promessa a Abraão' },
      { range: 'Cap. 5–8', title: 'Vida nova em Cristo pelo Espírito' },
      { range: 'Cap. 9–11', title: 'Fidelidade de Deus a Israel e às nações' },
      { range: 'Cap. 12–16', title: 'Ética cristã e missão à Espanha' }
    ],
    epistleRoute: { from: 'Corinto', to: 'Igreja em Roma' },
    videos: [BP('romanos-1-4', 'Romanos 1–4'), BP('romanos-5-16', 'Romanos 5–16')]
  },
  '1CO': {
    theme: 'Exorta a igreja de Corinto à unidade, pureza e amor sacrificial à luz da cruz e da realidade histórica da ressurreição de Jesus.',
    sections: [
      { range: 'Cap. 1–4', title: 'Unidade sob a sabedoria da cruz' },
      { range: 'Cap. 5–14', title: 'Santidade, Ceia e dons espirituais em amor' },
      { range: 'Cap. 15–16', title: 'A ressurreição de Cristo e esperança final' }
    ],
    epistleRoute: { from: 'Éfeso', to: 'Corinto' },
    videos: [BP('1corintios', '1 Coríntios')]
  },
  '2CO': {
    theme: 'Convida os cristãos a enxergar a vida e o ministério pelo paradoxo da cruz: na fraqueza humana se manifesta o poder transformador de Deus.',
    sections: [
      { range: 'Cap. 1–7', title: 'Reconciliação e consolo nas tribulações' },
      { range: 'Cap. 8–9', title: 'Generosidade e coleta para Jerusalém' },
      { range: 'Cap. 10–13', title: 'Autoridade apostólica na fraqueza' }
    ],
    epistleRoute: { from: 'Macedônia', to: 'Corinto' },
    videos: [BP('2corintios', '2 Coríntios')]
  },
  GAL: {
    theme: 'Defende com vigor a liberdade do Evangelho: somos justificados pela fé em Jesus, não por obras da lei, formando uma só família guiada pelo Espírito.',
    sections: [
      { range: 'Cap. 1–2', title: 'Defesa da verdade do Evangelho' },
      { range: 'Cap. 3–4', title: 'Herdeiros da promessa a Abraão pela fé' },
      { range: 'Cap. 5–6', title: 'Liberdade em amor e fruto do Espírito' }
    ],
    epistleRoute: { from: 'Antioquia (trad.)', to: 'Igrejas da Galácia' },
    videos: [BP('galatas', 'Gálatas')]
  },
  EPH: {
    theme: 'Celebra o plano cósmico de Deus de unir judeus e gentios em uma nova família em Cristo e chama a igreja a andar em unidade, amor e firmeza espiritual.',
    sections: [
      { range: 'Cap. 1–3', title: 'A nova humanidade unida em Cristo' },
      { range: 'Cap. 4–6', title: 'Vida diária, unidade e armadura de Deus' }
    ],
    epistleRoute: { from: 'Roma (prisão)', to: 'Éfeso e Ásia' },
    videos: [BP('efesios', 'Efésios')]
  },
  PHP: {
    theme: 'Escrita da prisão com profunda alegria, apresenta o exemplo humilde de Cristo (Fp 2) e lembra que nossa cidadania está no céu.',
    sections: [
      { range: 'Cap. 1–2', title: 'Alegria no Evangelho e exemplo de Cristo' },
      { range: 'Cap. 3–4', title: 'Cidadania celestial e paz em toda circunstância' }
    ],
    epistleRoute: { from: 'Roma (prisão)', to: 'Filipos (Macedônia)' },
    videos: [BP('filipenses', 'Filipenses')]
  },
  COL: {
    theme: 'Exalta a supremacia absoluta de Cristo sobre toda a criação e ensina que, unidos à sua ressurreição, os crentes são renovados em amor.',
    sections: [
      { range: 'Cap. 1–2', title: 'Supremacia de Cristo sobre todos os poderes' },
      { range: 'Cap. 3–4', title: 'Nova vida prática na comunidade cristã' }
    ],
    epistleRoute: { from: 'Roma (prisão)', to: 'Colossos (Vale do Lico)' },
    videos: [BP('colossenses', 'Colossenses')]
  },
  '1TH': {
    theme: 'Carta cheia de afeto elogiando a perseverança da jovem igreja de Tessalônica em meio à perseguição e fortalecendo a esperança na volta de Jesus.',
    sections: [
      { range: 'Cap. 1–3', title: 'Gratidão pela fé ativa sob provação' },
      { range: 'Cap. 4–5', title: 'Santidade, consolo e espera do retorno de Cristo' }
    ],
    epistleRoute: { from: 'Corinto', to: 'Tessalônica' },
    videos: [BP('1tessalonicenses', '1 Tessalonicenses')]
  },
  '2TH': {
    theme: 'Encoraja os tessalonicenses a permanecerem firmes, serenos e trabalhadores enquanto aguardam a vinda do Senhor e a derrota definitiva do mal.',
    sections: [
      { range: 'Cap. 1–2', title: 'Fidelidade sob perseguição e Dia do Senhor' },
      { range: 'Cap. 3', title: 'Oração, trabalho honrado e perseverança' }
    ],
    epistleRoute: { from: 'Corinto', to: 'Tessalônica' },
    videos: [BP('2tessalonicenses', '2 Tessalonicenses')]
  },
  '1TI': {
    theme: 'Orienta Timóteo a enfrentar ensinos enganosos em Éfeso e a cuidar de uma igreja marcada por integridade, oração e serviço aos vulneráveis.',
    sections: [
      { range: 'Cap. 1–3', title: 'Sã doutrina e liderança íntegra' },
      { range: 'Cap. 4–6', title: 'Cuidado pastoral, viúvas e contentamento' }
    ],
    epistleRoute: { from: 'Macedônia', to: 'Timóteo em Éfeso' },
    videos: [BP('1timoteo', '1 Timóteo')]
  },
  '2TI': {
    theme: 'O testamento final de Paulo na prisão em Roma: um chamado corajoso a guardar o Evangelho, perseverar no sofrimento e formar novos líderes fiéis.',
    sections: [
      { range: 'Cap. 1–2', title: 'Fidelidade ao Evangelho e discipulado' },
      { range: 'Cap. 3–4', title: 'Escrituras, “bom combate” e coroa da justiça' }
    ],
    epistleRoute: { from: 'Roma (prisão)', to: 'Timóteo em Éfeso' },
    videos: [BP('2timoteo', '2 Timóteo')]
  },
  TIT: {
    theme: 'Instruções práticas a Tito na ilha de Creta mostrando como a graça salvadora de Deus transforma culturas difíceis em comunidades de boas obras.',
    sections: [
      { range: 'Cap. 1', title: 'Presbíteros íntegros e proteção da verdade' },
      { range: 'Cap. 2–3', title: 'A graça que ensina a viver em boas obras' }
    ],
    epistleRoute: { from: 'Macedônia / Nicópolis', to: 'Tito na Ilha de Creta' },
    videos: [BP('tito', 'Tito')]
  },
  PHM: {
    theme: 'Uma carta pessoal revolucionária: Paulo pede que Filemom acolha o escravo Onésimo não mais como servo, mas como irmão amado em Cristo.',
    sections: [
      { range: 'v. 1–7', title: 'Ação de graças pelo amor de Filemom' },
      { range: 'v. 8–25', title: 'Perdão e reconciliação em Cristo' }
    ],
    epistleRoute: { from: 'Roma (prisão)', to: 'Filemom em Colossos' },
    videos: [BP('filemom', 'Filemom')]
  },
  HEB: {
    theme: 'Demonstra que Jesus é superior a toda sombra e personagem da antiga aliança, exortando cristãos perseguidos a manterem os olhos firmes nele.',
    sections: [
      { range: 'Cap. 1–10', title: 'Supremacia de Cristo e Nova Aliança' },
      { range: 'Cap. 11–13', title: 'Galeria da fé e perseverança cristã' }
    ],
    epistleRoute: { from: 'Desconhecido (séc. I)', to: 'Cristãos de origem judaica' },
    videos: [BP('hebreus', 'Hebreus')]
  },
  JAS: {
    theme: 'Sabedoria direta e prática que conecta fé genuína a obras de justiça, domínio da língua, cuidado com os pobres e paciência nas provações.',
    sections: [
      { range: 'Cap. 1–2', title: 'Fé que se expressa em prática e justiça' },
      { range: 'Cap. 3–5', title: 'Sabedoria, humildade e oração perseverante' }
    ],
    epistleRoute: { from: 'Jerusalém', to: 'Tribos na dispersão' },
    videos: [BP('tiago', 'Tiago')]
  },
  '1PE': {
    theme: 'Encoraja igrejas perseguidas na Ásia Menor a viverem como peregrinos esperançosos, respondendo à hostilidade com o amor e a mansidão de Jesus.',
    sections: [
      { range: 'Cap. 1–2', title: 'Identidade escolhida e esperança viva' },
      { range: 'Cap. 3–5', title: 'Testemunho íntegro em meio ao sofrimento' }
    ],
    epistleRoute: { from: 'Roma (“Babilônia”)', to: 'Igrejas da Ásia Menor' },
    videos: [BP('1pedro', '1 Pedro')]
  },
  '2PE': {
    theme: 'Alerta contra falsos mestres que negam o retorno de Jesus e chama a igreja à santidade enquanto aguarda novos céus e nova terra.',
    sections: [
      { range: 'Cap. 1', title: 'Crescimento na virtude e testemunho ocular' },
      { range: 'Cap. 2–3', title: 'Falsos mestres e o Dia do Senhor' }
    ],
    epistleRoute: { from: 'Roma', to: 'Igrejas da Ásia Menor' },
    videos: [BP('2pedro', '2 Pedro')]
  },
  '1JN': {
    theme: 'Reafirma que Jesus é o Messias encarnado diante de divisões na igreja e ensina que conhecer a Deus se comprova no amor sacrificial aos irmãos.',
    sections: [
      { range: 'Cap. 1–2', title: 'Andar na luz e permanecer na verdade' },
      { range: 'Cap. 3–5', title: 'Amor fraternal e certeza da vida eterna' }
    ],
    epistleRoute: { from: 'Éfeso (tradição)', to: 'Igrejas da Ásia' },
    videos: [BP('1-3joao', '1, 2 e 3 João')]
  },
  '2JN': {
    theme: 'Breve exortação a unir verdade e amor: acolher os irmãos fiéis sem apoiar ensinos que negam a encarnação de Cristo.',
    sections: [
      { range: 'v. 1–6', title: 'Andar em verdade e amor' },
      { range: 'v. 7–13', title: 'Discernimento diante de enganadores' }
    ],
    epistleRoute: { from: 'Éfeso (tradição)', to: 'Comunidade local na Ásia' },
    videos: [BP('1-3joao', '1, 2 e 3 João')]
  },
  '3JN': {
    theme: 'Celebra a hospitalidade generosa de Gaio para com missionários itinerantes e contrasta seu exemplo com o orgulho autoritário de Diótrefes.',
    sections: [
      { range: 'v. 1–8', title: 'Elogio à hospitalidade de Gaio' },
      { range: 'v. 9–14', title: 'Alerta contra o orgulho e imitação do bem' }
    ],
    epistleRoute: { from: 'Éfeso (tradição)', to: 'Gaio na Ásia' },
    videos: [BP('1-3joao', '1, 2 e 3 João')]
  },
  JUD: {
    theme: 'Carta urgente escrita por Judas, irmão de Tiago, convocando a igreja a defender com firmeza a fé apostólica e viver com integridade e misericórdia.',
    sections: [
      { range: 'v. 1–16', title: 'Batalhar pela fé e exemplos do AT' },
      { range: 'v. 17–25', title: 'Perseverança no amor e doxologia final' }
    ],
    epistleRoute: { from: 'Jerusalém / Judeia', to: 'Comunidades cristãs' },
    videos: [BP('judas', 'Judas')]
  },
  REV: {
    theme: 'Carta apocalíptica de João em Patmos às 7 Igrejas da Ásia: desmascara a idolatria dos impérios humanos e anuncia a vitória eterna do Cordeiro e a Nova Criação.',
    sections: [
      { range: 'Cap. 1–11', title: 'As 7 Igrejas, o trono celestial e testemunho fiel' },
      { range: 'Cap. 12–22', title: 'Queda de Babilônia, volta do Rei e Nova Jerusalém' }
    ],
    epistleRoute: { from: 'Ilha de Patmos', to: '7 Igrejas da Ásia' },
    videos: [BP('apocalipse-1-11', 'Apocalipse 1–11'), BP('apocalipse-12-22', 'Apocalipse 12–22')]
  }
};

export function getBookGuide(usfm) {
  return BOOK_GUIDES[String(usfm || '').toUpperCase()] || null;
}

export function getBookSlug(name) {
  return String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
