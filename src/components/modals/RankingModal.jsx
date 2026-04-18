import { useState } from 'react';
import { X, Crown, TrendingUp, Target, Trophy, User } from 'lucide-react';
import { useTimers }    from '../../context/TimersContext';
import { useHabits }    from '../../context/HabitsContext';
import { useCommunity } from '../../context/CommunityContext';
import { getRank, rankDaysFor } from '../../lib/ranks';
import { getBulletLevel }       from '../../lib/bulletLevels';

function MiniBar({ pct, color }) {
  return (
    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '2px', transition: 'width 0.4s' }} />
    </div>
  );
}

function TimerRow({ timer }) {
  const days = rankDaysFor(timer);
  const { current, next } = getRank(days);
  const pct = next
    ? Math.min(100, ((days - current.days) / (next.days - current.days)) * 100)
    : 100;
  return (
    <div style={{ padding: '12px', background: 'var(--bg-input)', borderRadius: '14px', marginBottom: '8px', borderLeft: `3px solid ${current.color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {timer.title}
        </span>
        <span style={{ fontSize: '0.65rem', color: current.color, fontWeight: 700, marginLeft: '8px', flexShrink: 0 }}>
          {current.name}
        </span>
      </div>
      <MiniBar pct={pct} color={current.color} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{days}d de streak</span>
        {next
          ? <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Próx: {next.name} em {next.days - days}d</span>
          : <span style={{ fontSize: '0.6rem', color: current.color }}>Nível máximo</span>
        }
      </div>
    </div>
  );
}

function HabitRow({ habit }) {
  const { streak, level, current, next, threshold, pct } = getBulletLevel(habit);
  const typeLabel = { daily: 'Diário', weekly: 'Semanal', monthly: 'Mensal' }[habit.type] || '';
  const toNext = next ? threshold - (streak % threshold) : 0;
  return (
    <div style={{ padding: '12px', background: 'var(--bg-input)', borderRadius: '14px', marginBottom: '8px', borderLeft: `3px solid ${current.color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'baseline', gap: '6px' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {habit.name}
          </span>
          <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)', flexShrink: 0 }}>{typeLabel}</span>
        </div>
        <span style={{ fontSize: '0.65rem', color: current.color, fontWeight: 700, marginLeft: '8px', flexShrink: 0 }}>
          Nv {level} · {current.name}
        </span>
      </div>
      <MiniBar pct={pct} color={current.color} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{streak} períodos</span>
        {next
          ? <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Próx: {next.name} · {toNext} restante{toNext !== 1 ? 's' : ''}</span>
          : <span style={{ fontSize: '0.6rem', color: current.color }}>Nível máximo</span>
        }
      </div>
    </div>
  );
}

function CommunityEntry({ card, rank, isTop }) {
  const color = card.rankColor || card.levelColor || '#6b7280';
  return (
    <div style={{
      padding: '12px', background: 'var(--bg-input)', borderRadius: '14px',
      marginBottom: '8px', borderLeft: `3px solid ${color}`,
      display: 'flex', alignItems: 'center', gap: '10px',
    }}>
      <span style={{ width: '22px', flexShrink: 0, textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
        {isTop
          ? <Crown size={16} color="#FFD700" style={{ display: 'block', margin: '0 auto' }} />
          : `#${rank}`}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
            {card.title}
          </span>
          <span style={{ fontSize: '0.62rem', color, fontWeight: 700, flexShrink: 0, marginLeft: '8px' }}>
            {card.rankName || card.levelName || ''}
          </span>
        </div>
        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
          {card.displayName || 'Anônimo'}
          {card.days !== undefined && ` · ${card.days}d`}
          {card.streak !== undefined && card.days === undefined && ` · ${card.streak} períodos`}
        </span>
      </div>
    </div>
  );
}

const tabStyle = (active) => ({
  flex: 1, padding: '8px', borderRadius: '10px', border: 'none', cursor: 'pointer',
  background: active ? 'var(--bg-card)' : 'transparent',
  color:      active ? 'var(--accent)' : 'var(--text-muted)',
  fontWeight: active ? 700 : 400,
  fontSize:   '0.8rem', fontFamily: 'Poppins, sans-serif',
  transition: 'all 0.2s',
});

export default function RankingModal({ onClose }) {
  const [mainTab, setMainTab] = useState('personal');
  const [commTab, setCommTab] = useState('timers');

  const { timers }    = useTimers();
  const { habits }    = useHabits();
  const { cards }     = useCommunity();

  const forwardTimers    = timers.filter(t => t.mode === 'forward');
  const communityTimers  = [...cards.filter(c => c.type === 'timer')]
    .sort((a, b) => (b.days || 0) - (a.days || 0));
  const communityBullets = [...cards.filter(c => c.type === 'bullet')]
    .sort((a, b) => (b.level || 0) - (a.level || 0) || (b.streak || 0) - (a.streak || 0));

  return (
    <div className="modal-overlay" style={{ alignItems: 'flex-start', paddingTop: '12px' }}>
      <div className="modal-box" style={{ maxHeight: '88vh', overflowY: 'auto', padding: '22px', width: '100%' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Trophy size={17} color="var(--accent)" />
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>Ranking & Níveis</span>
          </div>
          <button className="btn-close-top" onClick={onClose} style={{ position: 'static' }}>
            <X size={16} />
          </button>
        </div>

        {/* Main tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-input)', borderRadius: '14px', padding: '4px', gap: '4px', marginBottom: '20px' }}>
          <button onClick={() => setMainTab('personal')} style={tabStyle(mainTab === 'personal')}>
            <User size={12} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
            Pessoal
          </button>
          <button onClick={() => setMainTab('community')} style={tabStyle(mainTab === 'community')}>
            <Trophy size={12} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
            Comunidade
          </button>
        </div>

        {/* ── PERSONAL ── */}
        {mainTab === 'personal' && (
          <div>
            {forwardTimers.length > 0 && (
              <div style={{ marginBottom: '20px' }}>
                <p style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <TrendingUp size={11} /> Timers
                </p>
                {forwardTimers.map(t => <TimerRow key={t.id} timer={t} />)}
              </div>
            )}

            {habits.length > 0 && (
              <div>
                <p style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Target size={11} /> Bullet
                </p>
                {habits.map(h => <HabitRow key={h.id} habit={h} />)}
              </div>
            )}

            {forwardTimers.length === 0 && habits.length === 0 && (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0', fontSize: '0.85rem' }}>
                Nenhum timer ou hábito ainda.
              </p>
            )}
          </div>
        )}

        {/* ── COMMUNITY ── */}
        {mainTab === 'community' && (
          <div>
            {/* Sub-tabs */}
            <div style={{ display: 'flex', background: 'var(--bg-input)', borderRadius: '12px', padding: '3px', gap: '3px', marginBottom: '16px' }}>
              <button onClick={() => setCommTab('timers')}  style={tabStyle(commTab === 'timers')}>Timers</button>
              <button onClick={() => setCommTab('bullets')} style={tabStyle(commTab === 'bullets')}>Bullet</button>
            </div>

            {commTab === 'timers' && (
              communityTimers.length === 0
                ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '30px 0', fontSize: '0.82rem' }}>
                    Nenhum timer compartilhado ainda.<br />
                    <span style={{ fontSize: '0.72rem', opacity: 0.7 }}>Alcance Madeira (7d) para compartilhar.</span>
                  </p>
                : communityTimers.map((c, i) => (
                    <CommunityEntry key={c.id} card={c} rank={i + 1} isTop={i === 0} />
                  ))
            )}

            {commTab === 'bullets' && (
              communityBullets.length === 0
                ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '30px 0', fontSize: '0.82rem' }}>
                    Nenhum hábito compartilhado ainda.<br />
                    <span style={{ fontSize: '0.72rem', opacity: 0.7 }}>Alcance Nível 3 (Planta) para compartilhar.</span>
                  </p>
                : communityBullets.map((c, i) => (
                    <CommunityEntry key={c.id} card={c} rank={i + 1} isTop={i === 0} />
                  ))
            )}
          </div>
        )}

      </div>
    </div>
  );
}
