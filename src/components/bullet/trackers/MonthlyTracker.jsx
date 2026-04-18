import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTHS_SHORT, isMonthAvailable, toMonthKey } from '../../../lib/habitUtils';

export default function MonthlyTracker({ habit, color, onToggle }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());

  const done         = new Set([...(habit.done || []), ...(habit.completed || [])]);
  const missed       = new Set(habit.missed || []);
  const createdDate  = new Date(habit.createdAt);
  const createdYear  = createdDate.getFullYear();
  const createdMonth = createdDate.getMonth();

  return (
    <div>
      <div className="habit-tracker-nav">
        <button className="cal-nav-btn" onClick={() => setYear(y => y - 1)}><ChevronLeft size={14} /></button>
        <span>{year}</span>
        <button className="cal-nav-btn" onClick={() => setYear(y => y + 1)}><ChevronRight size={14} /></button>
      </div>

      <div className="habit-circles-monthly" style={{ '--hc': color }}>
        {MONTHS_SHORT.map((name, i) => {
          const key       = toMonthKey(year, i);
          const isDone    = done.has(key);
          const isMissed  = missed.has(key);
          const available = isMonthAvailable(year, i);
          const isCurrent = year === now.getFullYear() && i === now.getMonth();
          const isBefore  = year < createdYear
            || (year === createdYear && i < createdMonth);

          // Clickable if already marked (toggle) OR first-time available
          const clickable = isDone || isMissed || (!isBefore && available);

          const cls = [
            'h-circle h-circle-lg',
            isDone   ? 'h-done'   : '',
            isMissed ? 'h-missed'  : '',
            isCurrent && !isDone && !isMissed ? 'h-today' : '',
            isBefore  ? 'h-before'  : '',
            !isBefore && !available && !isDone && !isMissed ? 'h-future' : '',
          ].filter(Boolean).join(' ');

          return (
            <div
              key={key}
              className={cls}
              style={{ cursor: clickable ? 'pointer' : 'default' }}
              onClick={() => clickable && onToggle(key)}
            >
              {name}
            </div>
          );
        })}
      </div>
    </div>
  );
}
