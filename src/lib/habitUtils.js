export const MONTHS_PT_FULL = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
];
export const MONTHS_SHORT = [
  'Jan','Fev','Mar','Abr','Mai','Jun',
  'Jul','Ago','Set','Out','Nov','Dez',
];

/** Returns 'YYYY-MM-DD' from a Date */
export function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Returns 'YYYY-MM' */
export function toMonthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

/** Today as 'YYYY-MM-DD' */
export function todayStr() {
  return toDateStr(new Date());
}

/** Can the user mark this day? (today or past, not future) */
export function isDayAvailable(dateStr) {
  return dateStr <= todayStr();
}

/** Can the user mark this week? (week Monday <= today, meaning week has started) */
export function isWeekAvailable(mondayStr) {
  return mondayStr <= todayStr();
}

/** Can the user mark this month? */
export function isMonthAvailable(year, monthIndex) {
  const t = new Date();
  if (year < t.getFullYear()) return true;
  if (year > t.getFullYear()) return false;
  return monthIndex <= t.getMonth();
}

/**
 * Returns all weeks that overlap with the given month.
 * Each entry: { key (monday YYYY-MM-DD), num (1-based week of month), rangeLabel }
 */
export function getMonthWeeks(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);

  // Rewind to Monday of the week containing the 1st
  const start = new Date(firstDay);
  const dow = start.getDay(); // 0=Sun
  start.setDate(start.getDate() - (dow === 0 ? 6 : dow - 1));

  const weeks = [];
  let weekNum = 1;
  let cur = new Date(start);

  while (cur <= lastDay) {
    const monday = new Date(cur);
    const sunday = new Date(cur);
    sunday.setDate(sunday.getDate() + 6);

    // Only add if the week overlaps with this month
    if (sunday >= firstDay) {
      // Build range label, e.g. "07-13/Abr"
      const startD = monday < firstDay ? firstDay : monday;
      const endD   = sunday > lastDay  ? lastDay  : sunday;
      const rangeLabel = `${startD.getDate()}-${endD.getDate()}/${MONTHS_SHORT[month]}`;

      weeks.push({
        key:        toDateStr(monday),
        num:        weekNum,
        rangeLabel,
        monday:     new Date(monday),
        sunday:     new Date(sunday),
      });
      weekNum++;
    }
    cur.setDate(cur.getDate() + 7);
  }

  return weeks;
}
