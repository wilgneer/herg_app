export const RANKS = [
  { days: 0,    name: 'Iniciante', color: '#555'    },
  { days: 7,    name: 'Madeira',   color: '#8B5E3C' },
  { days: 15,   name: 'Bronze',    color: '#CD7F32' },
  { days: 25,   name: 'Prata',     color: '#A8A9AD' },
  { days: 30,   name: 'Ouro',      color: '#FFD700' },
  { days: 90,   name: 'Ouro II',   color: '#FFD700' },
  { days: 180,  name: 'Ouro III',  color: '#FFA500' },
  { days: 365,  name: 'Rubi',      color: '#E0115F' },
  { days: 1825, name: 'Esmeralda', color: '#50C878' },
  { days: 3650, name: 'Diamante',  color: '#89CFF0' },
  { days: 9125, name: 'Grafeno',   color: '#9E9E9E' },
];

export function getRank(days) {
  let idx = 0;
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (days >= RANKS[i].days) { idx = i; break; }
  }
  return { current: RANKS[idx], next: RANKS[idx + 1] || null, idx };
}

export function rankDaysFor(timer) {
  const base = timer.createdAt || timer.date;
  return Math.floor(Math.max(0, (Date.now() - new Date(base).getTime()) / 86400000));
}

export function calc(target, mode, vicio) {
  const now = Date.now();
  const tgt = new Date(target).getTime();
  const diff = (vicio || mode === 'forward') ? now - tgt : tgt - now;
  const s = Math.max(0, diff / 1000);
  return {
    raw: diff,
    d: Math.floor(s / 86400),
    h: Math.floor((s / 3600) % 24),
    m: Math.floor((s / 60) % 60),
    s: Math.floor(s % 60),
  };
}

export function getHighestRankData(timers) {
  let maxIdx = 0, maxDays = 0;
  timers.filter(t => t.mode === 'forward').forEach(t => {
    const days = rankDaysFor(t);
    const { idx } = getRank(days);
    if (idx > maxIdx || (idx === maxIdx && days > maxDays)) {
      maxIdx = idx; maxDays = days;
    }
  });
  if (maxIdx < 1) return null;
  return { current: RANKS[maxIdx], next: RANKS[maxIdx + 1] || null, idx: maxIdx, days: maxDays };
}
