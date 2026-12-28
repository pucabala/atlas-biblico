// js/distance-compare.js — Comparador de distâncias bíblicas com equivalências brasileiras e tempo estimado a pé

export function describeBrazilianDistance(km) {
  if (!Number.isFinite(km) || km <= 0) return null;
  const rounded = Math.round(km);

  if (rounded < 15) {
    const hours = Math.max(1, Math.round(rounded / 4));
    const walkingLabel = hours === 1 ? '~1 hora a pé' : `~${hours} horas a pé`;
    const comparison = '≈ caminhada curta na mesma região';
    return { km: rounded, comparison, walkingLabel, summary: `${comparison} · ${walkingLabel}` };
  }

  const days = Math.max(1, Math.round(rounded / 28));
  const walkingLabel = days === 1 ? '~1 dia a pé' : `~${days} dias a pé`;

  let comparison;
  if (rounded <= 45) comparison = '≈ São Paulo a Guarulhos / Grande SP';
  else if (rounded <= 85) comparison = '≈ São Paulo a Santos';
  else if (rounded <= 150) comparison = '≈ São Paulo a Campinas';
  else if (rounded <= 260) comparison = '≈ Brasília a Goiânia';
  else if (rounded <= 380) comparison = '≈ Curitiba a Florianópolis';
  else if (rounded <= 520) comparison = '≈ São Paulo ao Rio de Janeiro';
  else if (rounded <= 700) comparison = '≈ São Paulo a Belo Horizonte';
  else if (rounded <= 950) comparison = '≈ Fortaleza a Recife';
  else if (rounded <= 1250) comparison = '≈ São Paulo a Brasília';
  else if (rounded <= 1650) comparison = '≈ Belo Horizonte a Salvador';
  else if (rounded <= 2200) comparison = '≈ São Paulo a Salvador';
  else if (rounded <= 3100) comparison = '≈ São Paulo a Recife';
  else comparison = '≈ quase a distância de Oiapoque ao Chuí';

  return { km: rounded, comparison, walkingLabel, summary: `${comparison} · ${walkingLabel}` };
}
