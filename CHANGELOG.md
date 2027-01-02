# Changelog

Todas as mudanças relevantes deste projeto seguem este arquivo.

## 2027-01-02 — Acessibilidade & Simplicidade (Modo Letra Grande `A+`, Popover `Opções` e Toque Confortável)

- **Modo Leitura Confortável (`A+`)**: novo botão no topo (`#btn-text-size`) e atalho nas Boas-Vindas que amplia texto (`.detail-desc` `13,5px → 17px`), botões, rótulos do mapa/linha do tempo e largura do painel, com persistência em `localStorage` (`atlas_text_size`) sem FOUC.
- **Mapa mais limpo (`Opções`)**: controles `Ícones/Iniciais/Pontos`, `Até o ano/Rota inteira` e `Por eventos/Anos reais` reunidos no popover `#map-options-popover` (`Esc` ou clique fora fecha), liberando espaço na faixa de eras e no mapa.
- **Linguagem do dia a dia & busca visível**: `Filtros` → **`Buscar`** (com ícone de lupa), `1:1` → **`Ajustar`**, `Card PNG` → **`Salvar imagem`**, `Radar do Ano` → **`Nesta época`**, `Âncoras` → **`Principais`**, `Corpus Bíblico` → **`Seção da Bíblia`**, e aviso recolhido no celular → **`▲ Ler explicação e destaques`**.
- **Conforto de toque no celular**: alvos de `36–42px`, alça do slider de `22px` (`26px` em `A+`) e barra recolhida de `52px` com destaque visual.
- **Testes & PWA**: 5 novos checks em `test/browser-smoke.html` (`191` checks) e `sw.js` em `2027-01-02-40`.

## 2027-01-02 — Lote Agendado Onda 2 (parte 1): 10 Capas de Patriarcas & Êxodo (`42/181` Arte Original)

- **10 novas capas exclusivas autorais (`720×450` WebP, `Atlas Bíblico · Arte Original`)**: `noah_ark.webp`, `job_friends.webp`, `abraham_angels.webp`, `hagar_ishmael.webp`, `lot_sodom.webp`, `isaac_moriah.webp`, `rebekah_eliezer.webp`, `jacob_ladder.webp`, `joseph_egypt.webp` e `moses_sinai.webp`.
- **Progresso visual**: **`42` Arte Original + `139` Domínio Público** (`181` pranchas totais); `205` páginas SEO regeneradas; `sw.js` em `2027-01-02-39`.

## 2027-01-01 — Tema Claro Editorial Padrão na 1ª Visita & Correções de Conflito

- **Primeira visita sempre no Tema Claro Editorial**: `index.html` inicia com `data-theme="light"` e um micro-script inline no `<head>` restaura `dark` (e `theme-color #0C1320`) antes da primeira pintura apenas se o usuário tiver salvo `atlas_theme = 'dark'` em `localStorage`.
- **Zero conflito com `prefers-color-scheme`**: `getPreferredTheme()` em `js/app.js` não troca mais o tema automaticamente após o carregamento inicial.
- **Controles nativos & paleta atualizada**: adicionado `color-scheme: light` / `color-scheme: dark` em `styles.css`, corrigido hover de `.btn-accent` (`#7c2d12` → `#0B4654`) e atualizado `test/pwa.test.js` (`#7a3b1f` → `#0F5C6E`).
- **Testes & PWA**: novo check em `test/browser-smoke.html` (`186` checks) e `sw.js` em `2027-01-01-38`.

## 2027-01-01 — Correção de Notas Históricas (`DID_YOU_KNOW`) & Contexto Local de Jerusalém

- **Câmera regional nas Notas Históricas**: `dyk_marta_betania` e `dyk_santa_ceia` passaram de `jerusalem_passion` (zoom extremo sem costas/rios/rótulos) para `holy_land`, exibindo Jerusalém, Betânia, Mar Morto, Jordão e a Judeia.
- **Limpeza de filtro de livro ao abrir Nota Histórica**: `applyDyk()` agora encerra eventual roteiro aberto e limpa `state.bookFilter` (e `setTestament()` limpa livro incompatível com o novo testamento), impedindo que o evento selecionado suma deixando o painel sem descrição.
- **Desambiguação exata de eventos**: adicionado `selectTitle` em `dyk_concilio`, `dyk_miria_exodo`, `dyk_ester_susa`, `dyk_filipos_europa` e `dyk_marta_betania`.
- **Contexto topográfico local em zoom extremo (`this.k >= 25`)**: `js/map.js` agora desenha discretamente o contorno da **Cidade Antiga · Jerusalém**, o **Vale do Cedrom**, **Monte das Oliveiras** e **Betânia (~4 km)** no zoom `jerusalem_passion`.
- **Testes & PWA**: validação anti-regressão em `test/atlas-data.test.js` e `test/browser-smoke.html`; `sw.js` em `2027-01-01-37`.

## 2027-01-01 — Entrada Editorial de Boas-Vindas, Tour Guiado (4 passos) & Painel Inicial

- **Boas-vindas editorial na 1ª visita** (`#welcome-modal` em `index.html`, `js/onboarding.js`): banner com ilustração autoral (`sermon_mount.webp`), selo `Gratuito · Offline · 66 livros` e 3 caminhos em 1 clique (**Começar Jornada Guiada**, **Fazer Tour Rápido**, **Escolher livro que estou lendo**). Persiste em `localStorage` (`atlas_onboarding_v1`) e nunca interrompe links compartilhados ou salas de quiz.
- **Passo a passo guiado interativo (Spotlight de 4 passos)**: destaca **Controle do Tempo & Play**, **Mapa & Linha do Tempo**, **20 Roteiros Guiados** e **Filtros & 66 Livros** com posicionamento responsivo, suporte a `prefers-reduced-motion`, foco acessível e `Escape`. Reabrível pelo botão **`?`**.
- **Painel inicial enriquecido** (`scene-intro-card`): miniatura autoral contextual (`abraham_canaan.webp` no AT; `sermon_mount.webp` no NT / Completa) e atalhos rápidos (**Fio da Aliança**, **66 Livros**, **Tour rápido**).
- **Testes & PWA**: novo `test/onboarding.test.js`, 7 novos checks em `test/browser-smoke.html`, `js/onboarding.js` incluído no `APP_SHELL` de `sw.js` (`2027-01-01-36`).

## 2027-01-01 — Blocos A & B: 15 Sublocais Reais, 26 Novos Encontros e 5 Personagens (`90` total)

- **15 novos sublocais bíblicos reais (`89 → 104`)** em `data/geography.js`: **Dotã**, **Vale de Elá**, **Tecoa**, **Gibeom**, **Megido**, **Maquero**, **Riacho de Querite**, **Maanaim**, **Monte Seir / Edom**, **Lida**, **Arimateia**, **Bereia**, **Antioquia da Pisídia**, **Perge** e **Mileto** — com realocação precisa dos eventos que antes caiam em cidades vizinhas.
- **5 novos personagens geograficamente ancorados (`85 → 90`: `51 AT + 39 NT`)**: **Esaú**, **Natã (Profeta)**, **Zorobabel**, **José de Arimateia** e **Ananias de Damasco** (mantendo rigor geográfico sem incluir Adão & Eva).
- **Novos eventos icônicos e +26 encontros (`65 → 91`)**: Apresentação de Jesus no Templo, multiplicação dos pães (Pedro/André/Filipe), Pedro em Lida e Jope, fuga no cesto/Arábia, Barnabé apresentando Saulo em Jerusalém, Perge, Antioquia da Pisídia, Bereia, Mileto, Creta (Bons Portos), Água da rocha em Horebe, Serpente de bronze, Ai/Monte Ebal, Gibeom, Querite, Maanaim, Dotã (Eliseu), reforma de Josias (`-622`), Daniel 1/5/6 separados, e 3 encontros enriquecidos (`enc_engedi_1016`, `enc_sucessao_salomao`, `enc_crucificacao_30`).
- **Cobertura visual & SEO**: `90/90` capas exclusivas, `104/104` sublocais ilustrados, `0` regras mortas, `205` páginas SEO regeneradas, `og-cover.png` atualizado para `90 personagens`, `sw.js` em `2027-01-01-35`.

## 2027-01-01 — **Onda 1 100% Concluída**: Júlio César & Arco de Tito (`32/181` Arte Original)

- **2 novos marcos mundiais autorais (`720×450` WebP, `Atlas Bíblico · Arte Original`)**: `world_caesar.webp` (`77,5 KB`, Júlio César no Senado romano) e `world_temple_70.webp` (`67,5 KB`, Arco de Tito sem inscrições).
- **Marco histórico da Onda 1 (100%)**: novo `og-cover.png` Estúdio Editorial + **`20/20` capas de roteiros** + **`12/12` marcos mundiais** concluídos (**`32` Arte Original + `149` Domínio Público** = `181` pranchas). Próxima etapa: **Onda 2** (capas exclusivas dos personagens).
- `200` páginas SEO regeneradas; `sw.js` em `2027-01-01-34`.

## 2027-01-01 — Lote Agendado: 8 Marcos Mundiais Autorais (`30/181` Arte Original)

- **8 novos marcos mundiais autorais (`720×450` WebP, `Atlas Bíblico · Arte Original`)**: `world_hammurabi.webp` (`72,4 KB`), `world_kadesh.webp` (`70,5 KB`), `world_olympia.webp` (`68,1 KB`), `world_rome_forum.webp` (`68,6 KB`), `world_nineveh.webp` (`62,5 KB`), `world_cyrus.webp` (`66,8 KB`), `world_alexander.webp` (`66,5 KB`) e `maccabean_revolt.webp` (`65,1 KB`).
- **Progresso visual**: **`30` Arte Original + `151` Domínio Público** (`181` pranchas totais; **20/20 roteiros** e **10/12 marcos mundiais** concluídos — restam `world_caesar` e `world_temple_70` para fechar a Onda 1!); `200` páginas SEO regeneradas; `sw.js` em `2027-01-01-33`. (*Observação:* `world_caesar` atingiu a cota `HTTP 429` — reset em ~4h21m; o agendamento segue ativo.)

## 2026-12-31 — 20/20 Roteiros em Arte Original + Torre de Babel (`22/181`)

- **2 novas artes autorais (`720×450` WebP, `Atlas Bíblico · Arte Original`)**: `paul_in_prison.webp` (`62,8 KB`, concluindo **100% — 20/20 capas de roteiros** em Arte Original!) e `tower_babel.webp` (`73,0 KB`, marco mundial da Torre de Babel).
- **Progresso visual**: **`22` Arte Original + `159` Domínio Público** (`181` pranchas totais); `200` páginas SEO regeneradas; `sw.js` em `2026-12-31-32`. (*Observação:* `world_hammurabi` atingiu a cota `HTTP 429` do modelo — reset em ~2h58m; o agendamento segue ativo para retomar automaticamente.)

## 2026-12-31 — Lote Agendado: 10 Capas Autorais de Roteiros (`20/181` Arte Original)

- **10 novas capas autorais (`720×450` WebP, `Atlas Bíblico · Arte Original`)**: `resurrection_tomb.webp` (`78,3 KB`), `pentecost_spirit.webp` (`74,2 KB`), `patmos_vision.webp` (`56,5 KB`), `exodus_red_sea.webp` (`73,0 KB`), `ark_covenant.webp` (`80,3 KB`), `ruth_boaz.webp` (`70,1 KB`), `david_goliath.webp` (`68,1 KB`), `elijah_carmel.webp` (`71,2 KB`), `fiery_furnace.webp` (`73,0 KB`) e `paul_conversion.webp` (`83,9 KB`).
- **Progresso visual**: **`20` Arte Original + `161` Domínio Público** (`181` pranchas totais; **19/20 roteiros** já com capa autoral — resta apenas `paul_in_prison` para fechar 20/20!); `200` páginas SEO regeneradas; `sw.js` em `2026-12-31-31`.

## 2026-12-30 — Onda 1A (parte 2): 3 Novas Capas Autorais dos Evangelhos (`10` Arte Original)

- **3 novas capas autorais (`720×450` WebP, `Atlas Bíblico · Arte Original`)**: `samaritan_woman.webp` (`71,8 KB`), `last_supper.webp` (`63,9 KB`, 12 discípulos + Jesus ao centro) e `via_sacra_cross.webp` (`77,9 KB`, Simão de Cirene ajudando a carregar a cruz, sem iconografia não bíblica).
- **Progresso visual**: **`10` Arte Original + `171` Domínio Público** (`181` pranchas totais); check #17 de `test/browser-smoke.html` atualizado para validar `last_supper` em cores plenas; `200` páginas SEO regeneradas; `sw.js` em `2026-12-30-30`. (*Observação:* `resurrection_tomb` atingiu a cota `HTTP 429` do modelo de imagem — reset em ~4h13m — e fica para retomar junto com `pentecost_spirit` e `patmos_vision`.)

## 2026-12-30 — Onda 1A: Novo `og-cover.png` Estúdio Editorial + 3 Capas de Roteiros do NT

- **`og-cover.png` (`1200×630`)** redesenhado no tema **Estúdio Editorial** (`#0F5C6E` / `#F7F8FA` / `#14243B` / `#D97706`) com o mapa ao vivo e destaque colorido de `sermon_mount.webp` (*Arte Original*).
- **3 novas capas autorais (`720×450` WebP, `Atlas Bíblico · Arte Original`)**: `annunciation.webp` (`56,5 KB`), `nativity_bethlehem.webp` (`72,5 KB`) e `jesus_walking_sea.webp` (`64,3 KB`), elevando o total para **`7` Arte Original + `174` Domínio Público** (`181` pranchas).
- **SEO & PWA**: `200` páginas regeneradas; `sw.js` em `2026-12-30-29`. (*Observação:* `samaritan_woman` esbarrou em `HTTP 503` temporário no modelo de imagem; as demais capas da Onda 1 seguem no próximo lote.)

## 2026-12-30 — Tema **Estúdio Editorial** & Suporte a Arte Original (`style: 'original'`)

- **Nova identidade visual em todo o app (`styles.css`, `js/map.js`, `js/timeline.js`, `icon.svg`, `index.html`, `manifest.webmanifest`)**:
  - **Tema claro (*Estúdio Editorial*)**: off-white `#F7F8FA`, superfícies `#FFFFFF`, azul-petróleo `#0F5C6E`, âmbar `#D97706` e mapa cartográfico suave (`#DFEEF3` / `#F5F2EA` / `#CBDCC7`).
  - **Tema escuro (*Azul-Ardósia*)**: fundo `#0C1320`, superfícies `#131D2E`, turquesa `#22A6B8` e âmbar `#F59E0B`.
- **Cards PNG (`js/share-card.js`)**: `CARD_THEMES.light` e `CARD_THEMES.dark` atualizados com a nova paleta + suporte a `illustrationStyle: 'original'` (renderização colorida plena sem filtro sépia).
- **Infraestrutura híbrida (`data/illustrations.js`, `js/app.js`, `js/quiz-ui.js`, `js/print-ebd.js`, `roteiros/roteiros.css`)**: adicionada fábrica `ORIGINAL()`, classe `.is-original-art` (cores plenas para artes autorais enquanto as demais gravuras permanecem em sépia) e crédito dinâmico `Atlas Bíblico · Arte Original`.
- **Onda 0 — 4 artes-piloto autorais integradas (`720×450` WebP, `< 70 KB` cada)**: `sermon_mount.webp` (`62,7 KB`), `abraham_canaan.webp` (`57,3 KB`), `church_smyrna.webp` (`67,2 KB`) e `world_pyramids.webp` (`48,1 KB`) — mantendo as `181` pranchas totais (`4` Arte Original + `177` Domínio Público).
- **SEO & PWA**: `200` páginas estáticas regeneradas no tema Estúdio Editorial; `sw.js` em `2026-12-30-28`.

## 2026-12-30 — Adequação Evangélica: 13 Gravuras Bíblicas/Topográficas + Caminho da Cruz 100% Bíblico

- **13 gravuras substituídas (`data/illustrations.js`, mantendo `181` pranchas e `110` Doré intactas)**: removidas todas as imagens com nicho de altar, auréolas ou inscrições `"SS."` / latinas (`apostle_andrew`, `apostle_james_great`, `apostle_philip`, `apostle_bartholomew`, `apostle_james_less`, `apostle_thaddaeus`, `apostle_simon_zealot`, `evangelist_luke`, `evangelist_mark`, `james_jerusalem`, `aquila_priscilla`, `titus_crete` e `lydia_philippi`), substituídas por cenas narrativas de **Julius Schnorr von Carolsfeld (1860)** e vistas históricas limpas (**David Roberts**, **Stackelberg**, Creta e rio de Filipos).
- **Textos e nomenclatura 100% bíblicos**:
  - `tour_via_sacra` (`data/characters.js`): etapa 4 (*Quedas e Verônica*) substituída e desdobrada em dois episódios registrados nos 4 Evangelhos (*4. Simão de Cirene ajuda a carregar a cruz* e *5. Jesus consola as mulheres de Jerusalém*).
  - `data/geography.js`: sublocal `golgota` renomeado de *Gólgota / Santo Sepulcro* para **`Gólgota (Calvário)`**.
  - `maria` e `tour_christmas`: termo *Anunciação* suavizado para ***O Anúncio do Anjo Gabriel em Nazaré*** e tradição de Éfeso explicitada como pós-bíblica.
  - `js/progress.js`: referência *Via Sacra* atualizada para *O Caminho da Cruz*.
  - `sw.js` em `2026-12-30-27`; 200 páginas SEO regeneradas.

## 2026-12-30 — Cobertura Visual 100% em Domínio Público (Fases 1, 2 e 3 · `181` gravuras)

- **+71 novas gravuras e vistas históricas em Domínio Público (`110 → 181`)**, mantendo intactas todas as **110 pranchas originais de Gustave Doré (1866)**:
  - **Cenas bíblicas**: **Julius Schnorr von Carolsfeld** (*Die Bibel in Bildern*, 1860 — Sarça Ardente, Monte Nebo, Davi em Jerusalém, Arca a Jerusalém, Isaque e Rebeca, Filipe e o Eunuco, Zacarias, Tomé, Miriã, Calebe, Samuel, Ana, Eliseu, Josias, Paulo e Barnabé em Listra, Rute em Moabe, Sansão e Dalila).
  - **Profetas, Apóstolos e Evangelistas**: coleções unificadas de museu em Domínio Público — Rijksmuseum (*Icones Prophetarum Veteris Testamenti*, 1613; *Apostolische Oudheden*, 1698; *Lydia Purpuraria*; *Naamã*; *Mateus*; *Judas*), Metropolitan Museum of Art (*The Four Evangelists*, 1539; *Habacuque*; *Joel*; *Priscila & Áquila*; *Zaqueu*) e British Museum (*Paulo e Silas em Filipos*).
  - **Lugares, 7 Igrejas e Contexto Mundial**: **Thomas Allom / Robert Walsh** (1836 — todas as 6 Igrejas restantes do Apocalipse e Vale do Lico/Colossos), **W. H. Bartlett / John Carne** (1836 — Antioquia e Tarso), **David Roberts** (1846–1855 — Alexandria, Pirâmides de Gizé, Filístia e Galileia/Magdala), **Giovanni Battista Piranesi** (Fórum Romano e Arco de Tito), **Austen Henry Layard** (Nínive), **Choiseul-Gouffier** (Trôade), **Matson Photo Collection** (Tafnes e Gate-Héfer) e registros históricos de Hamurabi, Cades, Olímpia, Ciro, Alexandre, Júlio César, Edessa e Tessalônica.
- **100% em todas as métricas**: `85/85` personagens com evento ilustrado e **capa exclusiva própria** (`0` duplicadas), `20/20` roteiros e `141/141` etapas, `12/12` marcos mundiais, `24/24` polos (`PLACE_ILLUSTRATIONS` + `getIllustrationForPlace()`), `89/89` sublocais, `0` regras mortas e `0` conflitos geográficos.
- **Créditos dinâmicos e harmonia visual**: `formatIllustrationCredit()` aplicado em `js/app.js`, lightbox, `js/share-card.js` e 200 páginas SEO (corrigido também o total dinâmico `48 AT + 37 NT`); `grayscale(1)` reforçado antes de `sepia(...)` em `styles.css`; todas as `181` WebPs otimizadas `< 200 KB` (máx. `184,6 KB`, `0 KB` no carregamento inicial); `sw.js` em `2026-12-30-26`.

## 2026-12-30 — Correção Geral dos Filtros de Era, Grupo, Corpus, Região, Conexões e Presets

- **Causa-raiz corrigida (`js/app.js` + `data/geography.js`)**: no modo padrão `trail` (*Trilha*), clicar em Eras usava o meio geométrico do período (ex.: `2115 a.C.`, `1450 a.C.`, `1077 a.C.`), deixando personagens ocultos no mapa e mantendo só as 8 âncoras; já os filtros de *Grupo/Papel*, *Corpus*, *Região* e *Conexões* não avançavam o `currentYear` nem expandiam o recorte (ex.: `Grupo: Profetas` e `Exílio & Retorno` no AT mostravam `0` pinos no mapa em `1003 a.C.`).
- **Novo `syncFilterViewport()`**: todos os filtros (*Eras*, *Grupo*, *Corpus*, *Região*, *Conexões* e *Cenas prontas*) agora posicionam o scrubber no fim dos eventos filtrados, enquadram a câmera no mapa, expandem o recorte quando necessário e sincronizam o hash da URL.
- **Era `Profetas` em `Completa`**: adicionada entre `Monarquia` e `Exílio & Retorno` em `ERAS.all` (`data/geography.js`), igualando o modo `Antigo`.
- **Blindagem**: check #39 em `test/browser-smoke.html` validando todas as 5 eras do AT, `Grupo: Profetas`, `Grupo: Exílio & Retorno`, `Região: Grécia & Roma`, `Conexão: Febe` e `Livro: Ester` com pinos visíveis no mapa; `sw.js` em `2026-12-29-25`.

## 2026-12-30 — Rigor Geográfico nas Gravuras (Opção A) & Otimização `< 200 KB`

- **Fim das inconsistências local da gravura × local do fato (`data/illustrations.js`)**: `getIllustrationForEvent()` agora retorna apenas gravuras daquela cena/local exato (sem fallback geográfico enganoso de `CHAR_ILLUSTRATIONS`, exposto via `getIllustrationForCharacter()` para capas de `/personagens/`), e `getIllustrationForTourStep()` não reaproveita mais capas de outras cidades.
- **12 conflitos diretos corrigidos**: `maria` (`30: jerusalem` renomeado para *Oração no Cenáculo e Pentecostes* → `pentecost_spirit`), `zacarias_isabel`, `eliseu`, `naama`, `jesus` (*Anos silenciosos* → `jesus_children`), `jaco` (`Escada de Jacó`), `sansao` (*Dalila*), `isaque`/`rebeca` (*Casamento em Berseba*), `hagar_ismael` (*Hebrom*), e etapas de `tour_women`, `tour_paul`, `tour_prophets`, `tour_exodus`, `tour_nt_epistles`, `tour_christmas`, `tour_ot_miracles`, `tour_passion_week`, `tour_patriarchs` e `tour_seven_churches`.
- **Otimização CI (`< 200 KB`)**: 6 gravuras WebP do Bloco 14 re-encodadas para `≤ 184 KB` (todos os `110` arquivos abaixo do teto de `200 KB` de `test/illustrations.test.js`); `sw.js` em `2026-12-29-24`.
- **Blindagem automatizada**: teste de coerência geográfica entre `subplace` e legenda da gravura em `test/atlas-credibility.test.js` e atualização de `test/illustrations.test.js` (`20` roteiros, `85` personagens).

## 2026-12-30 — Bloco 14: Precisão Visual Doré (`110` gravuras), Lacunas Bíblicas, 2 Roteiros do AT e 3 Novos Personagens (`85` · `200` URLs)

- **+11 pranchas autênticas de Gustave Doré (1866 · `99 → 110`)**: `noah_deluge`, `jacob_esau`, `moses_rock_horeb`, `samson_death`, `samuel_saul`, `david_jonathan`, `elijah_angel`, `esther_haman`, `peter_john_gate`, `paul_ephesus` e `new_jerusalem` (otimizadas em WebP P&B lazy, `0 KB` na abertura).
- **Precisão visual (`data/illustrations.js`)**: removidas/corrigidas as **4 regras mortas** (`noe`, `arao`, `joao_batista`, `paulo`) e corrigidos ~35 fallbacks destoantes (Santa Ceia → `last_supper` em todos os apóstolos; Getsêmani de Judas → `gethsemane_kiss`; Tomé/João → `resurrection_tomb`; Êxodo alinhado entre Moisés/Arão/Miriã/Josué/Calebe; Saul → `samuel_saul`; Jacó em Gósen → `joseph_egypt` e com Esaú → `jacob_esau`; Paulo em Éfeso → `paul_ephesus` e Tessalônica → `paul_preaching`; passo final do *Fio da Aliança* → `new_jerusalem`).
- **Lacunas em personagens existentes (`data/characters.js`)**: fechados os 2 sublocais órfãos de **Paulo** (`tessalonica` e **Areópago em `atenas`**, com **Silas** e **Timóteo** em Tessalônica); adicionados *Porta Formosa* (**Pedro** e **João**, `At 3–4`), *Reconciliação com Esaú* (**Jacó**), *Dalila* (**Sansão**), *Chegada da Arca e Aliança Davídica* (**Davi**), *Cura de Naamã em Samaria* (**Eliseu**, corrigindo `2 Rs 5:3, 9`) e *Jejum e banquete de Hamã* (**Ester**).
- **3 novos personagens (`82 → 85` · `48 AT + 37 NT`)**: **Jônatas**, **Naamã** e **Febe** (portadora de Romanos).
- **+9 encontros (`56 → 65`)** e **+2 roteiros guiados do AT (`18 → 20`)**: **A Jornada dos Patriarcas: De Ur ao Egito** (`/roteiros/jornada-dos-patriarcas/`) e **Os Profetas de Israel e Judá: Do Carmelo ao Retorno** (`/roteiros/profetas-israel-juda/`), além de 2 novas curiosidades (*Areópago* e *Febe*).
- **SEO, Capa & Blindagem**: `sitemap.xml` em **200 URLs**; `og-cover.png` atualizada; `sw.js` em `2026-12-29-23`; trava anti-regressão de **0 regras mortas** em `test/atlas-credibility.test.js` e check #38 em `test/browser-smoke.html`.

## 2026-12-29 — Encontros Bíblicos Completos (`56`) & Correção de UX na Aba Encontros

- **UX da aba Encontros (`js/app.js`)**: cada cartão agora lista **todos os participantes** do encontro (não apenas os já selecionados) e sinaliza quando há membros ocultos (ex.: `3/13 no mapa · clique para exibir todos`). Ao clicar em um encontro, `focusEncounter(enc)` expande automaticamente o testamento/recorte/filtros conflitantes, ativa **todos os `enc.chars`** no mapa e na linha do tempo e preserva os detalhes selecionados.
- **Lacunas fechadas em `data/characters.js` (`33 → 56` encontros)**:
  - **Paradas individuais**: **Miriã** em Gósen (`-1446`, Páscoa), **André** e **Pedro** no Jordão (`27`, `Jo 1:35-42`), **João** no Gólgota (`30`, `Jo 19:25-27`) e os 6 apóstolos restantes (**André, Filipe, Mateus, Tiago de Alfeu, Tadeu e Simão Zelote**) na Grande Comissão na Galileia (`30`, `Mt 28:16-20`).
  - **Deduplicação e expansão**: `enc_filipos_lidia` mesclado em `enc_filipos_50` (`5` membros com Lídia); `enc_jerusalem_30` expandido para `15` fiéis (11 apóstolos), `enc_galileia_comissao` para `12` (`Jesus + 11`), `enc_exilio_605` (+`Habacuque`), `enc_visita_maria_isabel` (+`João Batista`) e `enc_jordao_jesus` (+`André` e `Pedro`).
  - **24 novos encontros bíblicos (12 NT + 12 AT)**: *Partida de Ur*, *Manre*, *Nascimento de Isaque*, *Miriã e Moisés no Nilo*, *Páscoa no Egito*, *Cades-Barneia*, *Moabe (Josué)*, *Davi e Golias*, *En-Gedi*, *Sucessão de Salomão*, *Chamado de Eliseu*, *Ezequias e Miqueias*, *Fuga para o Egito*, *Templo aos 12 anos*, *Bodas de Caná*, *Cesareia de Filipe*, *Getsêmani*, *Crucificação no Gólgota*, *Samaria*, *Libertação de Pedro*, *Chipre*, *Paulo e Tiago*, *Cesareia (Filipe e Lucas)* e *Naufrágio em Malta*.
- **Gravuras & Blindagem**: associações em `data/illustrations.js` para as novas cenas; teste automatizado de unicidade `(subplace, year)`, coerência de `place` e contagem de participantes em `test/atlas-credibility.test.js`; check #37 em `test/browser-smoke.html`; páginas SEO regeneradas (`195` URLs); `sw.js` em `2026-12-29-22`.

## 2026-12-29 — Sincronização Completa de Trilhas Compartilhadas (`33` encontros)

- **Simetria de trilhas bíblicas (`data/characters.js`)**: fechadas lacunas onde um episódio aparecia em apenas um dos participantes em **24 personagens** nos 5 grupos: *Patriarcas* (**Sara** em Siquém, **Ló** em Ur e Egito, **Rebeca** em Macpela), *Êxodo* (**Miriã** e **Calebe** no Sinai, **Moisés** em Moabe), *Profetas & Monarquia* (**Elias** chamando Eliseu em Jezreel, **Josias** coroado em 640 a.C.), *Sagrada Família* (**Maria** na Visitação, aos 12 anos no Templo e no Gólgota), *Jesus & Apóstolos* (**Pedro** em Cesareia de Filipe, **Pedro/Tiago/João** na Transfiguração e Getsêmani, **Tiago/Tomé/Bartolomeu** em João 21, e os 11 apóstolos fiéis em Atos 1–2) e *Equipe de Paulo* (**Paulo** em Antioquia 49, Trôade 50, Filipos 57 e separado em Jerusalém/Cesareia 58; **Silas** e **Timóteo** em Trôade 50; **João Marcos** em Antioquia 45).
- **Sublocais alinhados & `ENCOUNTERS` (`29 → 33`)**: **Tomé** alinhado em `cenaculo` e **Nicodemos** em `golgota`; expandidos `enc_sinai`, `enc_concilio_49`, `enc_roma_61` e `enc_galileia_comissao`; adicionados *Visita de Maria a Isabel*, *Transfiguração no Monte*, *Encontro em Antioquia* e *Visão da Macedônia em Trôade*.
- **Blindagem anti-regressão**: novo teste automatizado de simetria de trilhas em `test/atlas-credibility.test.js`; páginas SEO regeneradas (`195` URLs); `sw.js` em `2026-12-29-21`.

## 2026-12-29 — Guia das 7 Festas Bíblicas & Calendário (`Levítico 23`)

- **Catálogo [`data/feasts.js`](data/feasts.js)**: as 7 festas solenes (*Páscoa, Pães Asmos, Primícias, Pentecostes, Trombetas, Dia da Expiação e Tabernáculos*) com data hebraica, época aproximada, significado no AT, conexão com Cristo/NT, links YouVersion e atalho direto **`Ver no mapa →`**.
- **Modal `#feasts-modal`**: filtros rápidos (*Todas*, *Primavera*, *Outono*, *Peregrinação*), acessível pela gaveta de filtros e pela Legenda Rápida (`?`).
- **Sincronia de UI**: contadores do modal de roteiros atualizados (`18 narrativas`, `82 personagens`, `66 livros bíblicos`); `sw.js` em `2026-12-29-20` (precacheando `./data/feasts.js`).

## 2026-12-29 — Bloco 13: Profundidade Bíblica (82 personagens · 18 roteiros · 195 URLs)

- **Lacunas icônicas fechadas (`data/characters.js`)**: adicionados *Encontro com Melquisedeque em Salém* (**Abraão**, `Gn 14:18-20`), *Davi e Golias no Vale de Elá* e *Profeta Natã e Salmo 51* (**Davi**), *Visita da Rainha de Sabá* (**Salomão**, `1 Rs 10`), *Mulher Siro-Fenícia em Tiro e Sidom* e *Curas nos Tanques de Betesda e Siloé* (**Jesus**) e *Aos pés da cruz no Gólgota* (**Maria Madalena**).
- **4 novos personagens cirúrgicos (`78 → 82` · `46 AT + 36 NT`)**: **Josias** (`2 Rs 22–23`), **Zacarias & Isabel** (`Lc 1`), **Tito** (ligando *Creta* e a epístola de *Tito*) e **Onésimo & Filemom** (ligando *Colossos*, *Roma* e *Filemom*).
- **18º roteiro guiado**: **Profecias Messiânicas no Mapa: Do AT a Jesus** (`/roteiros/profecias-messianicas/`, 7 etapas: Moriá, Miqueias 5:2, Zacarias 9:9, Belém, Oséias 11:1, Isaías 9:1-2 e Isaías 53/Ressurreição).
- **SEO & PWA**: `sitemap.xml` expandido para **195 URLs canônicas**; `og-cover.png` atualizada; `sw.js` em `2026-12-29-19`.

## 2026-12-29 — Camadas Territoriais Bíblicas no Mapa (`#terr=`) & Nota Cronológica

- **3 camadas territoriais opcionais (`data/territories.js`)**: **Províncias do NT** (*Galileia, Samaria, Judeia, Idumeia, Pereia, Decápolis, Itureia e Fenícia*), **Reino Dividido (`930–722 a.C.`)** (*Israel × Judá*, *Filístia, Arã, Amom, Moabe e Edom*) e **As 12 Tribos de Israel (`Josué 13–19`)** com polígonos translúcidos recortados pela costa real (`#map-land-clip`), fronteiras tracejadas e rótulos sem distorção.
- **UX & Deep-link**: seletor compacto `Territórios` no mapa (com enquadramento suave em *Terra Santa*), tag removível em `#active-tags`, nota bíblica no painel de detalhes e parâmetro `#terr=` em `js/scene-url.js`.
- **Transparência cronológica**: nota explícita na gaveta de filtros sobre a adoção da cronologia evangélica clássica (*Êxodo c. 1446 a.C.*, *Cruz c. 30 d.C.*) reconhecendo respeitosamente datações alternativas tradicionais (*c. 1260 a.C.* e *33 d.C.*); `sw.js` em `2026-12-29-18` (precacheando `./data/territories.js`).

## 2026-12-29 — Nomes Alternativos & Trocas de Nome na Bíblia (`aliases` + `alternateName`)

- **Catálogo estruturado (`data/characters.js`)**: adicionados `aliases` e `nameNote` com referência bíblica em **20 personagens** com troca de nome ou nome duplo (*Abrão/Abraão*, *Sarai/Sara*, *Jacó/Israel*, *Oseias/Josué*, *Jerubaal/Gideão*, *Zafenate-Paneia/José*, *Jedidias/Salomão*, *Beltessazar/Daniel*, *Hananias, Misael e Azarias*, *Hadassa/Ester*, *Simão/Cefas/Pedro*, *Saulo/Paulo*, *Levi/Mateus*, *José/Barnabé*, *João Marcos*, *Natanael/Bartolomeu*, *Judas Tadeu/Lebeu*, *Dídimo/Tomé*, *Silvano/Silas*, *Simão Cananeu/Zelote*).
- **Precisão bíblica nos marcos**: corrigidos *Ur* (*Abrão e Sarai*), *Manre* (*Gênesis 17:5, 15*), *Chamado de Pedro* (*Cefas*, *João 1:42*) e *1ª Viagem em Chipre* (*Atos 13:9*, *Saulo, também chamado Paulo*).
- **Busca priorizada (`js/atlas-selectors.js` + `js/app.js`)**: novas funções `matchesCharacterFilter` e `searchCharacters` dão prioridade a nome/alias exato acima da `bio` (resolvendo buscas como *Abrão*, *Sarai*, *Cefas*, *Levi* → *Mateus* em 1º e *Israel* → *Jacó* em 1º), com selo discreto `também <alias>` na Omnibox e nota **Nomes na Bíblia** no painel de detalhes.
- **SEO `/personagens/`**: JSON-LD `Person` agora inclui `"alternateName"` e exibe a nota editorial `Nomes na Bíblia`; `sw.js` em `2026-12-29-17`.

## 2026-12-29 — Bloco 12: Cânon Completo 66/66 Livros & Guias BibleProject PT-BR em Todo o AT (190 URLs)

- **Bíblia completa no mapa (`58 → 66/66` livros · `39/39 AT + 27/27 NT`)**: adicionados 5 perfis proféticos enxutos em suas datas históricas reais em `data/characters.js` (**Amós**, **Miqueias**, **Naum & Sofonias**, **Joel & Obadias**, **Ageu & Zacarias** — `73 → 78` personagens, `0 KB` de novas imagens), além de referências canônicas exatas em **Davi** (`1 Crônicas 15–17; 28–29`), **Jesus** (`Miqueias 5:2`) e **Pedro** (`Joel 2:28-32`).
- **Zacarias no pós-exílio**: além da citação messiânica na Entrada Triunfal (`30 d.C.`), Zacarias e Ageu agora têm seu contexto histórico original em Jerusalém (`520–518 a.C.`, reconstrução do Segundo Templo).
- **100% BibleProject PT-BR (`AT + NT`)**: `data/book-guides.js` ampliado com os 8 novos resumos autorais e links oficiais `/guides/...` do BibleProject PT-BR para todos os **39 livros do Antigo Testamento** (incluindo slugs combinados e a grafia oficial `/guides/deutoronomio/`).
- **SEO & PWA**: `sitemap.xml` expandido para **190 URLs canônicas** (`78` personagens + `66` livros + `24` lugares + `17` roteiros + 4 hubs + home); `og-cover.png` atualizada; `sw.js` em `2026-12-29-16`.

## 2026-12-29 — Bloco 11: 27/27 do NT (58 livros), Guias Autorais + BibleProject PT-BR & 2 Novos Roteiros (177 URLs)

- **Novo Testamento completo (`23 → 27/27` livros · `54 → 58` totais)**: corrigida a expansão de intervalos em `js/bible-links.js` (`'1-3 João'` → `1JN`, `2JN`, `3JN`) e adicionado o marco da *Epístola de Judas* na linha de Tiago (`data/characters.js`).
- **Catálogo editorial [`data/book-guides.js`](data/book-guides.js)**: resumos autorais originais, divisão literária em blocos, rotas *Origem → Destino* para todas as 21 epístolas do NT e links oficiais gratuitos para os vídeos panorâmicos do **BibleProject PT-BR** (no filtro **Por Livro** do app e nas **58 páginas `/livros/`**).
- **Card Editorial do Livro no App**: ao selecionar um livro em *Estou lendo agora*, o painel lateral exibe o resumo, rota da carta, blocos literários e botões para **YouVersion**, **BibleProject PT-BR** e **Guia EBD**.
- **Geografia das Epístolas & 2 novos roteiros (`15 → 17`)**: adicionados `Ilha de Creta` e `Colossos (Vale do Lico)` em `data/geography.js`; criados **O Fio da Aliança: Do Gênesis ao Apocalipse** (`/roteiros/fio-da-alianca/`, 10 passos) e **As Cartas do Novo Testamento no Mapa** (`/roteiros/cartas-do-novo-testamento/`, 8 passos).
- `sitemap.xml` expandido para **177 URLs canônicas**; `og-cover.png` atualizada; `sw.js` em `2026-12-29-15` (precacheando `./data/book-guides.js`).

## 2026-12-29 — Bloco 10: Pacote Completo "Jesus nos Evangelhos" (15 roteiros · 98 gravuras · 171 URLs)

- **Geografia corrigida**: adicionados `Deserto da Judeia (Tentação)` (corrige o marco da Tentação de Jesus que antes apontava para *Adulão/En-Gedi*), `Cesareia de Filipe (Hermom)` e `Monte das Oliveiras`.
- **Parábola do Bom Samaritano (`99 gravuras` · `37` marcos de Jesus)**: adicionado sublocal real `Estrada Jerusalém–Jericó`, evento `Parábola do Bom Samaritano` (`Lucas 10:25-37`), passo 5 no roteiro **Ensinos & Sinais de Jesus**, nota histórica *"Você sabia?"* (`dyk_bom_samaritano`) e gravura autêntica de Gustave Doré (`good_samaritan.webp`, `75,2 KB`).
- **Jesus nos Evangelhos (`22 → 36` marcos)**: `Crucificação` e `Ressurreição e Túmulo Vazio` separados em marcos próprios; adicionados *Bodas de Caná*, *Encontro com Nicodemos (João 3:16)*, *A Filha de Jairo e o Filho da Viúva de Naim*, *Parábolas no Mar da Galileia (O Semeador)*, *Jesus anda sobre as águas*, *Confissão de Pedro em Cesareia de Filipe*, *Parábolas da Graça (O Filho Pródigo)*, *Zaqueu e o Cego Bartimeu em Jericó*, *Julgamento diante de Pilatos no Pretório*, *Caminho do Calvário (Carregando a Cruz)*, *Descida da Cruz e Sepultamento*, *Aparição no Cenáculo a Tomé* e *A Grande Comissão e Restauração de Pedro*; `ENCOUNTERS` expandido (`26 → 29`).
- **Sensibilidade evangélica**: roteiro `tour_via_sacra` renomeado para **O Caminho da Cruz (Via Dolorosa)** (mantendo slug `/roteiros/via-sacra/`), priorizando os textos bíblicos diretos e identificando claramente tradições devocionais medievais.
- **2 novos roteiros (`13 → 15`)**: **Os 40 Dias de Jesus Ressurreto** (`/roteiros/40-dias-jesus-ressurreto/`) e **Encontros com Jesus que Transformaram Vidas** (`/roteiros/encontros-com-jesus/`).
- **7 novas gravuras autênticas de Gustave Doré (`91 → 98`)**: *O anjo junto ao túmulo vazio (Ressurreição)*, *Jesus abençoa as crianças*, *Jesus anda sobre as águas*, *Jesus cura os enfermos*, *Jesus ressuscita a filha de Jairo*, *Jesus dialoga com mestres e fariseus* e *O retorno do filho pródigo*.
- `sitemap.xml` expandido para **171 URLs canônicas**; `og-cover.png` atualizada; `sw.js` em `2026-12-29-12`.

## 2026-12-29 — Bloco 9: SEO `/livros/` (169 URLs), Desafios Temáticos, Performance 4G & Kit de Divulgação

- **Performance 4G**: `og-cover.png` recomprimida (`465,6 KB → 125,6 KB`, `-73%`, mantendo `1200×630` PNG) e carregamento não-bloqueante do CSS do Google Fonts em `index.html`.
- **Desafios Temáticos Compartilháveis (`#quiz=<tema>-<YYYY-MM-DD>`)**: adicionados 6 temas (*Viagens de Paulo & Atos*, *Êxodo & Deserto*, *Vida & Milagres de Jesus*, *Mulheres da Bíblia*, *Antigo Testamento*, *Novo Testamento*) em `js/daily-quiz.js` e `js/quiz-ui.js`, com botão **Copiar link da sala** para grupos de WhatsApp, células e EBD.
- **SEO por Livro da Bíblia (`/livros/`)**: gerados hub `livros/index.html` e **54 páginas estáticas** (`31 AT + 23 NT`) com Schema.org (`Book`, `Article`, `BreadcrumbList`), gravura Doré, passagens na YouVersion, roteiros relacionados e cross-linking completo; `sitemap.xml` expandido para **169 URLs canônicas** e micro-rodapé EBD atualizado com os 4 hubs.
- **Kit de Divulgação**: adicionado `docs/DIVULGACAO.md` com mensagens para WhatsApp, 5 roteiros de Reels/Status (30s), calendário sazonal no Brasil e checklist pós-deploy.
- `sw.js` atualizado para `2026-12-29-11`; `ci.yml` e `pages.yml` incluem `livros/`.

## 2026-12-29 — Bloco 8: SEO de Personagens (73 páginas · 114 URLs) & Polimento CI/CD

- **SEO biográfico (`/personagens/`)**: gerados hub `personagens/index.html` e **73 páginas estáticas** em `personagens/<slug>/index.html` com Schema.org (`Person`, `Article`, `BreadcrumbList`), links diretos para leitura na YouVersion, contemporâneos e encontros clicáveis, lugares e roteiros relacionados.
- **Cross-linking completo**: `/roteiros/`, `/lugares/` e `/personagens/` interligados entre si e com links de retorno para o mapa interativo; `sitemap.xml` expandido para **114 URLs canônicas**.
- **CI/CD**: inclusão de `personagens/` no preview de pull request em `.github/workflows/ci.yml`, asserções correspondentes em `test/release.test.js`, resolução de rotas `/` → `index.html` e folga no timeout (`60000 ms`) em `scripts/browser-smoke.js`.

## 2026-12-29 — Bloco 7: Busca sem Acentos, Filtro "Estou lendo agora" & Compartilhamento 1-Toque

- **Busca e leitura por livro**: normalização sem acentos na Omnibox e filtros, seletor **Por Livro** (`#book=USFM`) integrado ao link YouVersion e grupo `Livros da Bíblia` na Omnibox.
- **Compartilhamento viral**: suporte a 1-toque (`WhatsApp / Stories` via Web Share API com fallback) e geração de Cards PNG para o **Comparador**, **Roteiros** e **Curiosidades**.
- `sw.js` atualizado para `2026-12-29-9`.

## 2026-12-29 — Bloco 6: Mapa Estendido Natural Earth 1:10m & Expansão Editorial (73 personagens · 13 roteiros · 91 gravuras Doré)

- **Cartografia estendida**: `data/world-map.js` reconstruído (`BBOX -24, -18, 82, 72`), eliminando faixas azuis no modo panorâmico/retrato, com grade e rótulos ampliados e desfoque de relevo suavizado.
- **Expansão do catálogo**: adicionados **5 personagens** (`Hagar e Ismael`, `Rebeca`, `Ana`, `Sadraque, Mesaque e Abede-Nego`, `José de Nazaré`), **2 roteiros** (`Grandes Milagres do Antigo Testamento`, `Atos dos Apóstolos`), novos marcos cirúrgicos (Julgamento de Salomão, Fornalha Ardente, Magos do Oriente, Expulsão dos Vendilhões, Caminho de Emaús) e os sublocais `Emaús` e `Jaboque` (**73 personagens**, **26 encontros**, **13 roteiros**).
- **91 gravuras de Gustave Doré (1866 · Domínio Público)**: adicionadas 19 novas pranchas autênticas (`72 → 91`), além da conexão de pranchas existentes aos eventos correspondentes.

## 2026-12-29 — Bloco 5: SEO de Lugares Bíblicos (24 polos) & og-cover 72 gravuras

- **SEO geográfico (`/lugares/`)**: gerados hub `lugares/index.html` (agrupado pelas 8 regiões bíblicas) e **24 páginas estáticas** em `lugares/<slug>/index.html` com gravura Doré, sublocais incluídos, linha do tempo completa do local, encontros históricos, roteiros relacionados e Schema.org (`Place` com `GeoCoordinates`, `Article`, `BreadcrumbList`).
- **Cross-links**: etapas em `/roteiros/` agora apontam para suas respectivas páginas em `/lugares/`; modal de roteiros no app oferece acesso direto a `/lugares/`.
- **`sitemap.xml` expandido para 38 URLs** e **`og-cover.png` atualizada** para refletir `72 gravuras clássicas`.
- Workflows (`pages.yml`, `ci.yml`), `test/seo-print.test.js` e `test/browser-smoke.html` atualizados.

## 2026-12-29 — Bloco 4: 100% de Gravuras Doré (72 pranchas) & Polimento EBD

- **72 gravuras de Gustave Doré (1866 · Domínio Público)**: adicionadas 13 novas pranchas (Nascimento em Belém, Jesus aos 12 anos no Templo, Marta e Maria em Betânia, Multiplicação dos pães, Tempestade acalmada, Pesca maravilhosa, João Batista no deserto, Ecce Homo, Sepultamento, Igreja primitiva, O fariseu e o publicano, Miqueias e Visão de Zacarias) atingindo **68/68 personagens cobertos (100%)**.
- **Profundidade mínima garantida**: Malaquias, Zaqueu e Cornélio enriquecidos para que todos os 68 personagens tenham `>= 2` eventos cronológicos.
- **Folha EBD mais limpa**: `js/print-ebd.js` omite miniaturas de etapas quando a gravura é idêntica à capa do roteiro.
- `sw.js` atualizado para `2026-12-29-5`.

## 2026-12-29 — Bloco 3: SEO Estático, Folha EBD e Modularização

- **SEO orgânico**: adicionados `robots.txt`, `sitemap.xml` (13 URLs canônicas), hub `roteiros/index.html` e 11 páginas estáticas dedicadas (`/roteiros/<slug>/index.html`) com Open Graph, Schema.org (`Article`, `BreadcrumbList`, `ItemList`) e links diretos para cada etapa no mapa interativo.
- **Folha imprimível de EBD / PDF (`@media print`)**: novo módulo `js/print-ebd.js` e botões *Imprimir EBD* em roteiros e eventos com gravura de Gustave Doré, QR Code SVG e linhas de anotação em folha A4.
- **Modularização**: extraídos `js/compare-ui.js` e `js/quiz-ui.js` de `js/app.js` (~255 linhas a menos no orquestrador central).
- Workflows de CI/Pages (`ci.yml`, `pages.yml`), `sw.js` (`2026-12-29-4`) e `package.json` atualizados.

## 2026-12-29 — Evolução Editorial, Viralização e First-Load

- Correção do bug de primeiro carregamento no desktop via `ResizeObserver` em `#timeline-stage` e `#map-stage` + `syncViewport()` em `js/map.js`.
- Experiência mobile otimizada: abertura direta em modo **Mapa** (`Terra Santa`) sem `#hash`, ocultação do botão de projeção em telas `<= 560px` e fade lateral na barra de eras.
- Vitrine WhatsApp / Open Graph atualizada: nova `og-cover.png` (`1200×630` com mapa Natural Earth e gravura Doré), URLs absolutas (`og:image`, `og:url`, `canonical`) e `screenshots` no `manifest.webmanifest`.
- Cache offline dedicado (`stale-while-revalidate`) em `sw.js` para fontes Google (`Newsreader` e `Plus Jakarta Sans`).
- **Card PNG com Gravuras de Gustave Doré**: layouts `1080×1080` (lado a lado) e `1080×1920` (empilhado) com alternador `Mapa + Gravura` / `Só Mapa`.
- **Desafio Diário 2.0**: pergunta de Geografia com mini-mapa vetorial interativo (`A–D`) e miniatura Doré no feedback de resposta.
- Expansão do catálogo: **68 personagens (`36 AT + 32 NT`)**, **11 roteiros guiados**, **22 encontros** e **59 gravuras de Gustave Doré (1866 · Domínio Público)**.
- Limpeza de código morto em `data/geography.js` (removidos arrays legados substituídos por `data/world-map.js`).

## Fases anteriores

- Fase 1: validação de dados e CI.
- Fase 2: smoke tests desktop e móvel.
- Fase 3: compartilhamento completo da cena.
- Fase 4: semântica, teclado e foco acessíveis.
- Fase 5: estado, seletores, auditoria e documentação técnica separados.
- Fase 6: PWA, cache offline e atualização controlada.
- Fase 7: distinção entre confirmação textual, tradição e reconstrução editorial.
- Fase 8: publicação automatizada, preview de pull requests e diagnóstico de inicialização.
