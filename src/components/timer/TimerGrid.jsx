import { useState, useEffect, useRef } from 'react';
import { useTimers } from '../../context/TimersContext';
import { useToast } from '../../context/ToastContext';
import { calc, getRank, rankDaysFor, RANKS } from '../../lib/ranks';
import TimerCard from './TimerCard';

export default function TimerGrid({ onDelete, onRecaida, onCelebrate, onPin }) {
  const { timers } = useTimers();
  const { showToast } = useToast();
  const [tick, setTick] = useState(0);

  // Refs to avoid stale closures inside setInterval
  const timersRef      = useRef(timers);
  const rankCacheRef   = useRef({});
  const celebratedRef  = useRef(
    new Set(JSON.parse(localStorage.getItem('tf_celebrated') || '[]'))
  );
  const onCelebrateRef = useRef(onCelebrate);
  const showToastRef   = useRef(showToast);

  useEffect(() => { timersRef.current = timers; },       [timers]);
  useEffect(() => { onCelebrateRef.current = onCelebrate; }, [onCelebrate]);
  useEffect(() => { showToastRef.current = showToast; },    [showToast]);

  useEffect(() => {
    const id = setInterval(() => {
      const current = timersRef.current;
      current.forEach(t => {
        const time = calc(t.date, t.mode, t.vicio);

        // Rank-up check (forward/progressivo timers only)
        if (t.mode === 'forward') {
          const days = rankDaysFor(t);
          const { idx } = getRank(days);
          if (rankCacheRef.current[t.id] === undefined) {
            rankCacheRef.current[t.id] = idx;
          } else if (idx > rankCacheRef.current[t.id]) {
            rankCacheRef.current[t.id] = idx;
            showToastRef.current(
              `Nova patente: ${RANKS[idx].name}! — ${t.title}`,
              'success'
            );
          }
        }

        // Celebration check (backward/regressivo non-vicio timers)
        if (t.mode === 'backward' && !t.vicio && time.raw <= 0) {
          if (!celebratedRef.current.has(t.id)) {
            celebratedRef.current.add(t.id);
            localStorage.setItem(
              'tf_celebrated',
              JSON.stringify([...celebratedRef.current])
            );
            onCelebrateRef.current(t);
          }
        }
      });

      setTick(n => n + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  if (timers.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '60px 20px',
        color: 'var(--text-muted)', fontSize: '0.85rem',
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '12px', opacity: 0.3 }}>◷</div>
        <p>Nenhum timer ainda.</p>
        <p style={{ marginTop: '6px', fontSize: '0.75rem' }}>
          Toque em <strong style={{ color: 'var(--accent)' }}>Novo Timer</strong> para começar.
        </p>
      </div>
    );
  }

  // Pinned cards float to the top
  const sorted = [...timers].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div className="timer-grid">
      {sorted.map(t => (
        <TimerCard
          key={t.id}
          timer={t}
          tick={tick}
          onDelete={() => onDelete(t)}
          onRecaida={() => onRecaida(t.id)}
          onPin={onPin}
        />
      ))}
    </div>
  );
}
