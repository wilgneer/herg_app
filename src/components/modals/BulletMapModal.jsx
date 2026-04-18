import { X, MapPin } from 'lucide-react';
import { useHabits } from '../../context/HabitsContext';
import { getBulletLevel } from '../../lib/bulletLevels';
import { toDateStr, MONTHS_SHORT } from '../../lib/habitUtils';

function DailyStrip({ habit }) {
  const done    = new Set([...(habit.done || []), ...(habit.completed || [])]);
  const missed  = new Set(habit.missed || []);
  const created = new Date(habit.createdAt);
  const today   = new Date();
  const days    = [];

  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key    = toDateStr(d);
    const isBefore = d < new Date(toDateStr(created) + 'T00:00:00');
    days.push({ key, isBefore, isDone: done.has(key), isMissed: missed.has(key) });
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
      {days.map(({ key, isBefore, isDone, isMissed }) => (
        <div
          key={key}
          title={key}
          style={{
            width: '9px', height: '9px', borderRadius: '2px', flexShrink: 0,
            background: isBefore
              ? 'transparent'
              : isDone    ? '#00ff41'
              : isMissed  ? '#ff453a'
              : 'var(--border)',
            opacity: isBefore ? 0 : 1,
          }}
        />
      ))}
    </div>
  );
}

function WeeklyStrip({ habit }) {
  const done    = new Set([...(habit.done || []), ...(habit.completed || [])]);
  const missed  = new Set(habit.missed || []);
  const created = new Date(habit.createdAt);
  const today   = new Date();
  const dow     = today.getDay();
  const curMon  = new Date(today);
  curMon.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1));
  curMon.setHours(0, 0, 0, 0);
  const weeks = [];

  for (let i = 23; i >= 0; i--) {
    const mon = new Date(curMon);
    mon.setDate(curMon.getDate() - i * 7);
    const key      = toDateStr(mon);
    const isBefore = mon < new Date(toDateStr(created) + 'T00:00:00');
    weeks.push({ key, isBefore, isDone: done.has(key), isMissed: missed.has(key) });
  }

  return (
    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
      {weeks.map(({ key, isBefore, isDone, isMissed }) => (
        <div
          key={key}
          title={key}
          style={{
            width: '20px', height: '20px', borderRadius: '5px', flexShrink: 0,
            background: isBefore ? 'transparent' : isDone ? '#0a84ff' : isMissed ? '#ff453a' : 'var(--border)',
            opacity: isBefore ? 0 : 1,
          }}
        />
      ))}
    </div>
  );
}

function MonthlyStrip({ habit }) {
  const done    = new Set([...(habit.done || []), ...(habit.completed || [])]);
  const missed  = new Set(habit.missed || []);
  const created = new Date(habit.createdAt);
  const today   = new Date();
  const months  = [];

  for (let i = 11; i >= 0; i--) {
    let y = today.getFullYear();
    let m = today.getMonth() - i;
    if (m < 0) { m += 12; y--; }
    const key      = `${y}-${String(m + 1).padStart(2, '0')}`;
    const isBefore = y < created.getFullYear() ||
                     (y === created.getFullYear() && m < created.getMonth());
    months.push({ key, label: MONTHS_SHORT[m], isBefore, isDone: done.has(key), isMissed: missed.has(key) });
  }

  return (
    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
      {months.map(({ key, label, isBefore, isDone, isMissed }) => (
        <div key={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
          <div style={{
            width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
            background: isBefore ? 'transparent' : isDone ? '#a855f7' : isMissed ? '#ff453a' : 'var(--border)',
            opacity: isBefore ? 0 : 1,
          }} />
          {!isBefore && (
            <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)' }}>{label}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function BulletMapModal({ onClose }) {
  const { habits } = useHabits();
  const daily   = habits.filter(h => h.type === 'daily');
  const weekly  = habits.filter(h => h.type === 'weekly');
  const monthly = habits.filter(h => h.type === 'monthly');

  const renderSection = (title, list, color, StripComp) => {
    if (!list.length) return null;
    return (
      <div style={{ marginBottom: '28px' }}>
        <p style={{ fontSize: '0.62rem', color, marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
          {title}
        </p>
        {list.map(h => {
          const info = getBulletLevel(h);
          return (
            <div key={h.id} style={{ marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{
                  width: '7px', height: '7px', borderRadius: '50%',
                  background: info.current.color, flexShrink: 0,
                  boxShadow: `0 0 5px ${info.current.color}88`,
                }} />
                <span style={{ fontSize: '0.8rem', fontWeight: 600, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {h.name}
                </span>
                <span style={{ fontSize: '0.58rem', color: info.current.color, flexShrink: 0, fontWeight: 600 }}>
                  Nv {info.level} · {info.current.name}
                </span>
              </div>
              <StripComp habit={h} />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="modal-overlay" style={{ alignItems: 'flex-start', paddingTop: '12px' }}>
      <div className="modal-box" style={{ maxHeight: '88vh', overflowY: 'auto', padding: '22px', width: '100%' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MapPin size={17} color="var(--accent)" />
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>Mapeamento Bullet</span>
          </div>
          <button className="btn-close-top" onClick={onClose} style={{ position: 'static' }}>
            <X size={16} />
          </button>
        </div>

        {habits.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0', fontSize: '0.85rem' }}>
            Nenhum hábito criado ainda.
          </p>
        ) : (
          <>
            {renderSection('Diário · últimos 90 dias',       daily,   '#00ff41', DailyStrip)}
            {renderSection('Semanal · últimas 24 semanas',   weekly,  '#0a84ff', WeeklyStrip)}
            {renderSection('Mensal · últimos 12 meses',      monthly, '#a855f7', MonthlyStrip)}
          </>
        )}

        {/* Legend */}
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
          {[
            { color: '#00ff41', label: 'Feito' },
            { color: '#ff453a', label: 'Não feito' },
            { color: 'var(--border)', label: 'Não marcado' },
          ].map(({ color, label }) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: color, display: 'inline-block', flexShrink: 0 }} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
