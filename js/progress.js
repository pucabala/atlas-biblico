// js/progress.js — Progresso local de exploração e selos (100% privado em localStorage)

const STORAGE_KEY = 'atlas_progress_v1';

const TWELVE_APOSTLE_IDS = new Set([
  'pedro', 'andre', 'tiago_zebedeu', 'joao_apostolo',
  'filipe_apostolo', 'bartolomeu', 'mateus', 'tome',
  'tiago_alfeu', 'tadeu', 'simao_zelote', 'judas_iscariotes'
]);

export const BADGES = [
  {
    id: 'first_step',
    icon: '🧭',
    title: 'Peregrino Iniciante',
    desc: 'Explore 5 personagens bíblicos.',
    check: (d) => d.chars.length >= 5
  },
  {
    id: 'twelve_apostles',
    icon: '🍞',
    title: 'Círculo dos Doze',
    desc: 'Explore 6 dos 12 Apóstolos ou conclua Semana da Paixão / O Caminho da Cruz.',
    check: (d) =>
      d.chars.filter(id => TWELVE_APOSTLE_IDS.has(id)).length >= 6 ||
      d.tours.includes('tour_passion_week') ||
      d.tours.includes('tour_via_sacra')
  },
  {
    id: 'exodus_walker',
    icon: '🏜️',
    title: 'Explorador do Êxodo',
    desc: 'Conclua O Caminho do Êxodo ou A Rota da Arca da Aliança.',
    check: (d) => d.tours.includes('tour_exodus') || d.tours.includes('tour_ark')
  },
  {
    id: 'paul_tracker',
    icon: '⛵',
    title: 'Companheiro de Paulo',
    desc: 'Conclua A Rota de Paulo ou As 7 Igrejas do Apocalipse.',
    check: (d) => d.tours.includes('tour_paul') || d.tours.includes('tour_seven_churches')
  },
  {
    id: 'world_traveler',
    icon: '🗺️',
    title: 'Cartógrafo Bíblico',
    desc: 'Visite 5 das 8 regiões geográficas.',
    check: (d) => d.regions.length >= 5
  },
  {
    id: 'quiz_champion',
    icon: '🏆',
    title: 'Mestre da Cronologia',
    desc: 'Acerte 4 ou 5 perguntas em um Desafio Diário.',
    check: (d) => d.bestQuizScore >= 4
  }
];

function emptyData() {
  return {
    chars: [],
    tours: [],
    regions: [],
    quizzes: 0,
    bestQuizScore: 0,
    unlocked: []
  };
}

export function createProgressStore(storage, totals = { totalChars: 68, totalTours: 11, totalRegions: 8 }) {
  function read() {
    try {
      const raw = storage?.getItem(STORAGE_KEY);
      if (!raw) return emptyData();
      const parsed = JSON.parse(raw);
      return {
        chars: Array.isArray(parsed.chars) ? parsed.chars : [],
        tours: Array.isArray(parsed.tours) ? parsed.tours : [],
        regions: Array.isArray(parsed.regions) ? parsed.regions : [],
        quizzes: Number(parsed.quizzes) || 0,
        bestQuizScore: Number(parsed.bestQuizScore) || 0,
        unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : []
      };
    } catch (_) {
      return emptyData();
    }
  }

  function write(data) {
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function evaluateNewBadges(data) {
    const newlyUnlocked = [];
    for (const badge of BADGES) {
      if (!data.unlocked.includes(badge.id) && badge.check(data)) {
        data.unlocked.push(badge.id);
        newlyUnlocked.push({ id: badge.id, icon: badge.icon, title: badge.title, desc: badge.desc });
      }
    }
    return newlyUnlocked;
  }

  function recordCharacterVisit(charId, regionId) {
    const data = read();
    if (charId && !data.chars.includes(charId)) data.chars.push(charId);
    if (regionId && !data.regions.includes(regionId)) data.regions.push(regionId);
    const newly = evaluateNewBadges(data);
    write(data);
    return newly;
  }

  function recordTourComplete(tourId) {
    const data = read();
    if (tourId && !data.tours.includes(tourId)) data.tours.push(tourId);
    const newly = evaluateNewBadges(data);
    write(data);
    return newly;
  }

  function recordQuizResult(score, total) {
    const data = read();
    if (total > 0) {
      data.quizzes += 1;
      if (score > data.bestQuizScore) data.bestQuizScore = score;
    }
    const newly = evaluateNewBadges(data);
    write(data);
    return newly;
  }

  function getSummary() {
    const data = read();
    return {
      charsVisited: data.chars.length,
      totalChars: totals.totalChars,
      toursCompleted: data.tours.length,
      totalTours: totals.totalTours,
      regionsVisited: data.regions.length,
      totalRegions: totals.totalRegions,
      quizzesCompleted: data.quizzes,
      unlockedCount: data.unlocked.length,
      badges: BADGES.map(b => ({
        id: b.id,
        icon: b.icon,
        title: b.title,
        desc: b.desc,
        unlocked: data.unlocked.includes(b.id)
      }))
    };
  }

  return { recordCharacterVisit, recordTourComplete, recordQuizResult, getSummary };
}
