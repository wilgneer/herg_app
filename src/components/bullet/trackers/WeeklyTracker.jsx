import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTHS_PT_FULL, getMonthWeeks, isWeekAvailable, toDateStr } from '../../../lib/habitUtils';

export default function WeeklyTracker({ habit, color, onToggle }) {
  const now = new Date();
  const [year,  setYear]  = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const navigate = (dir) => {
    let m = month + dir, y = year;
    if (m > 11) { m = 0;  y++; }
    if (m < 0)  { m = 11; y--; }
    setMonth(m); setYear(y);
  };

  const today     = toDateStr(now);
  const done      = new Set([...(habit.done || []), ...(habit.completed || [])]);
  const missed    = new Set(habit.missed || []);
  const createdAt = toDateStr(new Date(habit.createdAt));
  const weeks     = getMonthWeeks(year, month);

  return (
    <div>
      <div className="habit-tracker-nav">
        <button className="cal-nav-btn" onClick={() => navigate(-1)}><ChevronLeft size={14} /></button>
        <span>{MONTHS_PT_FULL[month]} {year}</span>
        <button className="cal-nav-btn" onClick={() => navigate(1)}><ChevronRight size={14} /></button>
      </div>

      <div className="habit-circles-weekly" style={{ '--hc': color }}>
        {weeks.map(w => {
          const isDone    = done.has(w.key);
          const isMissed  = missed.has(w.key);
          const available = isWeekAvailable(w.key);
          const isBefore  = toDateStr(w.sunday) < createdAt;
          const isCurrent = w.key <= today && today <= toDateStr(w.sunday);

          // A circle is clickable if it's marked (toggle) OR available (first mark)
          const clickable = isDone || isMissed || (!isBefore && available);

          const cls = [
            'h-circle h-circle-md',
            isDone    ? 'h-done'   : '',
            isMissed  ? 'h-missed'  : '',
            isCurrent && !isDone && !isMissed ? 'h-today' : '',
            isBefore  ? 'h-before'  : '',
            !isBefore && !available && !isDone && !isMissed ? 'h-future' : '',
          ].filter(Boolean).join(' ');

          return (
            <div key={w.key} className="habit-week-item">
              <span className="habit-week-toplabel">
                Sem. {w.num} de {MONTHS_PT_FULL[month]} de {year}
              </span>
              <div
                className={cls}
                style={{ cursor: clickable ? 'pointer' : 'default' }}
                onClick={() => clickable && onToggle(w.key)}
              >
                S{w.num}
              </div>
              <span className="habit-week-sublabel">{w.rangeLabel}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
