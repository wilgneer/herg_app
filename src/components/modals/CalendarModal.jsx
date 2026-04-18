import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTimers } from '../../context/TimersContext';
import { MONTHS_PT } from '../../lib/helpers';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export default function CalendarModal({ onClose }) {
  const { timers } = useTimers();
  const now = new Date();
  const [calYear,  setCalYear]  = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());

  const navigate = (dir) => {
    let m = calMonth + dir;
    let y = calYear;
    if (m > 11) { m = 0;  y++; }
    if (m < 0)  { m = 11; y--; }
    setCalMonth(m);
    setCalYear(y);
  };

  // Build relapse map: day → count
  const map = {};
  timers.forEach(t => {
    (t.recaidas || []).forEach(iso => {
      const d = new Date(iso);
      if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
        const day = d.getDate();
        map[day] = (map[day] || 0) + 1;
      }
    });
  });

  const today       = new Date();
  const isThisMonth = today.getFullYear() === calYear && today.getMonth() === calMonth;
  const todayDate   = today.getDate();
  const firstWeekday = new Date(calYear, calMonth, 1).getDay();
  const totalDays    = new Date(calYear, calMonth + 1, 0).getDate();

  // Build grid cells
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  // Stats
  const totalRelapses   = Object.values(map).reduce((a, b) => a + b, 0);
  const daysWithRelapse = Object.keys(map).length;
  const daysInMonth     = isThisMonth ? todayDate : totalDays;
  const cleanDays       = Math.max(0, daysInMonth - daysWithRelapse);

  const subtitle = totalRelapses > 0
    ? `${daysWithRelapse} dia${daysWithRelapse > 1 ? 's' : ''} com recaída`
    : 'Mês limpo';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card calendar-card"
        onClick={e => e.stopPropagation()}
      >
        <button className="btn-close-top" onClick={onClose}>
          <X size={16} />
        </button>

        <div className="calendar-header">
          <button className="cal-nav-btn" onClick={() => navigate(-1)}>
            <ChevronLeft size={16} />
          </button>
          <div className="cal-header-center">
            <h3>{MONTHS_PT[calMonth]} {calYear}</h3>
            <p className="cal-subtitle">{subtitle}</p>
          </div>
          <button className="cal-nav-btn" onClick={() => navigate(1)}>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="calendar-weekdays">
          {WEEKDAYS.map((w, i) => <span key={i}>{w}</span>)}
        </div>

        <div className="calendar-grid">
          {cells.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} />;
            const count    = map[day] || 0;
            const isToday  = isThisMonth && day === todayDate;
            const classes  = [
              'cal-day',
              isToday   ? 'today'       : '',
              count > 0 ? 'has-relapse' : '',
            ].filter(Boolean).join(' ');
            return (
              <div key={day} className={classes}>
                <span>{day}</span>
                {count > 1 && <span className="cal-count-badge">{count}</span>}
              </div>
            );
          })}
        </div>

        <div className="calendar-stats">
          <div className="cal-stat">
            <div className="cal-stat-value danger">{totalRelapses}</div>
            <div className="cal-stat-label">recaídas</div>
          </div>
          <div className="cal-stat">
            <div className="cal-stat-value success">{cleanDays}</div>
            <div className="cal-stat-label">dias limpos</div>
          </div>
          <div className="cal-stat">
            <div className="cal-stat-value neutral">{daysInMonth}</div>
            <div className="cal-stat-label">dias contados</div>
          </div>
        </div>
      </div>
    </div>
  );
}
