import { toDateStr } from './habitUtils';

export const BULLET_LEVELS = [
  { level: 1, name: 'Semente',  color: '#6b7280' },
  { level: 2, name: 'Broto',    color: '#00ff41' },
  { level: 3, name: 'Planta',   color: '#0a84ff' },
  { level: 4, name: 'Árvore',   color: '#a855f7' },
  { level: 5, name: 'Floresta', color: '#FFD700' },
  { level: 6, name: 'Pico',     color: '#ff9500' },
  { level: 7, name: 'Cosmos',   color: '#E0115F' },
  { level: 8, name: 'Lendário', color: '#00e5ff' },
];

// Períodos perfeitos consecutivos necessários por nível
const THRESHOLD = { daily: 3, weekly: 12, monthly: 12 };

/**
 * Calcula o streak: número de períodos consecutivos SEM nenhum "missed",
 * contando de hoje para trás até a data de criação do hábito.
 */
export function calcStreak(habit) {
  const missed  = new Set(habit.missed || []);
  const created = new Date(habit.createdAt);

  if (habit.type === 'daily') {
    // Conta meses consecutivos sem nenhum dia marcado como missed
    const now = new Date();
    let y = now.getFullYear(), m = now.getMonth(), streak = 0;
    while (true) {
      if (y < created.getFullYear() ||
          (y === created.getFullYear() && m < created.getMonth())) break;
      const hasMissed = [...missed].some(k => {
        const parts = k.split('-');
        return parseInt(parts[0]) === y && parseInt(parts[1]) - 1 === m;
      });
      if (hasMissed) break;
      streak++;
      m--; if (m < 0) { m = 11; y--; }
      if (streak > 120) break;
    }
    return streak;
  }

  if (habit.type === 'weekly') {
    // Conta semanas consecutivas sem o key da semana em missed
    const createdStr = toDateStr(created);
    const now = new Date();
    const dow = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dow === 0 ? 6 : dow - 1));
    monday.setHours(0, 0, 0, 0);
    let streak = 0, cur = new Date(monday);
    while (true) {
      const key = toDateStr(cur);
      if (key < createdStr) break;
      if (missed.has(key)) break;
      streak++;
      cur.setDate(cur.getDate() - 7);
      if (streak > 500) break;
    }
    return streak;
  }

  if (habit.type === 'monthly') {
    // Conta meses consecutivos sem o key do mês em missed
    const now = new Date();
    let y = now.getFullYear(), m = now.getMonth(), streak = 0;
    while (true) {
      if (y < created.getFullYear() ||
          (y === created.getFullYear() && m < created.getMonth())) break;
      const key = `${y}-${String(m + 1).padStart(2, '0')}`;
      if (missed.has(key)) break;
      streak++;
      m--; if (m < 0) { m = 11; y--; }
      if (streak > 120) break;
    }
    return streak;
  }

  return 0;
}

/**
 * Retorna o nível atual do hábito com informações de progresso.
 */
export function getBulletLevel(habit) {
  const streak    = calcStreak(habit);
  const threshold = THRESHOLD[habit.type] || 3;
  const lvlNum    = Math.min(Math.floor(streak / threshold) + 1, BULLET_LEVELS.length);
  const current   = BULLET_LEVELS[lvlNum - 1];
  const next      = lvlNum < BULLET_LEVELS.length ? BULLET_LEVELS[lvlNum] : null;
  const progress  = streak % threshold;
  const pct       = next ? Math.round((progress / threshold) * 100) : 100;
  const toNext    = next ? threshold - progress : 0;

  return { streak, level: lvlNum, current, next, threshold, pct, streakToNext: toNext };
}
