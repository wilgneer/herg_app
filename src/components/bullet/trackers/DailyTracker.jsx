import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTHS_PT_FULL, toDateStr, isDayAvailable } from '../../../lib/habitUtils';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export default function DailyTracker({ habit, color, onToggle }) {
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

  const firstWday = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const cells = [
    ...Array(firstWday).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => {
      const d   = i + 1;
      const key = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const isDone   = done.has(key);
      const isMissed = missed.has(key);
      return {
        d, key, isDone, isMissed,
        isToday:   key === today,
        available: isDayAvailable(key),
        isBefore:  key < createdAt,
      };
    }),
  ];

  const canClick = (cell) =>
    cell.isDone || cell.isMissed || (!cell.isBefore && cell.available);

  return (
    <div>
      <div className="habit-tracker-nav">
        <button className="cal-nav-btn" onClick={() => navigate(-1)}><ChevronLeft size={14} /></button>
        <span>{MONTHS_PT_FULL[month]} {year}</span>
        <button className="cal-nav-btn" onClick={() => navigate(1)}><ChevronRight size={14} /></button>
      </div>

      <div className="habit-weekday-labels">
        {WEEKDAYS.map((w, i) => <span key={i}>{w}</span>)}
      </div>

      <div className="habit-circles-daily" style={{ '--hc': color }}>
        {cells.map((cell, i) => {
          if (!cell) return <div key={`e-${i}`} className="h-circle h-circle-sm h-empty" />;

          const cls = [
            'h-circle h-circle-sm',
            cell.isDone    ? 'h-done'   : '',
            cell.isMissed  ? 'h-missed'  : '',
            cell.isToday && !cell.isDone && !cell.isMissed ? 'h-today' : '',
            cell.isBefore  ? 'h-before'  : '',
            !cell.isBefore && !cell.available && !cell.isDone && !cell.isMissed ? 'h-future' : '',
          ].filter(Boolean).join(' ');

          return (
            <div
              key={cell.key}
              className={cls}
              onClick={() => canClick(cell) && onToggle(cell.key)}
            >
              {cell.d}
            </div>
          );
        })}
      </div>
    </div>
  );
}
