import { useState } from 'react';
import { Trash2, CalendarDays, RefreshCw, Calendar, Share2, MoreVertical, Pin, PinOff } from 'lucide-react';
import { useHabits }    from '../../context/HabitsContext';
import { useCommunity } from '../../context/CommunityContext';
import { useAuth }      from '../../context/AuthContext';
import { getBulletLevel } from '../../lib/bulletLevels';
import DailyTracker   from './trackers/DailyTracker';
import WeeklyTracker  from './trackers/WeeklyTracker';
import MonthlyTracker from './trackers/MonthlyTracker';

const TYPE_CONFIG = {
  daily:   { label: 'Diário',  Icon: Calendar,     color: '#00ff41' },
  weekly:  { label: 'Semanal', Icon: RefreshCw,    color: '#0a84ff' },
  monthly: { label: 'Mensal',  Icon: CalendarDays, color: '#a855f7' },
};

export default function HabitCard({ habit, onPin }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { toggleHabit, deleteHabit } = useHabits();
  const { isShared, getMyCard, shareCard, unshareCard } = useCommunity();
  const { user } = useAuth();
  const cfg = TYPE_CONFIG[habit.type] || TYPE_CONFIG.daily;

  // Bullet level — share eligible at level 3+
  const lvlInfo  = getBulletLevel(habit);
  const canShare = lvlInfo.level >= 3;
  const shared   = canShare && isShared('bullet', habit.name);

  const handleToggle = (key) => toggleHabit(habit.id, key);

  const handleShare = () => {
    if (shared) {
      const card = getMyCard('bullet', habit.name);
      if (card) unshareCard(card.id);
    } else {
      shareCard({
        type:        'bullet',
        title:       habit.name,
        habitType:   habit.type,
        level:       lvlInfo.level,
        levelName:   lvlInfo.current.name,
        levelColor:  lvlInfo.current.color,
        streak:      lvlInfo.streak,
        displayName: user?.displayName || 'Anônimo',
      });
    }
  };

  return (
    <div
      className="habit-card"
      style={{
        '--habit-accent': cfg.color,
        borderColor: habit.pinned ? '#FFD70055' : cfg.color + '22',
        boxShadow: habit.pinned ? '0 0 0 1px #FFD70033' : undefined,
      }}
    >
      {/* Card header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          {habit.pinned && <Pin size={12} color="#FFD700" style={{ marginTop: '2px', flexShrink: 0 }} />}
          <div>
            <div
              className="card-type-badge"
              style={{
                background:   cfg.color + '18',
                color:        cfg.color,
                borderColor:  cfg.color + '44',
                marginBottom: '8px',
              }}
            >
              <cfg.Icon size={12} />
              <span>{cfg.label}</span>
            </div>
            <h3 className="habit-name">{habit.name}</h3>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 }}>
          {canShare && (
            <button
              className="btn-share"
              onClick={handleShare}
              aria-label={shared ? 'Remover da comunidade' : 'Compartilhar na comunidade'}
              title={shared ? 'Compartilhado — clique para remover' : `Nível ${lvlInfo.level} — compartilhável`}
              style={{ color: shared ? lvlInfo.current.color : undefined }}
            >
              <Share2 size={14} />
            </button>
          )}

          {/* Kebab menu */}
          <div style={{ position: 'relative' }}>
            <button
              className="btn-kebab"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Mais opções"
            >
              <MoreVertical size={15} />
            </button>

            {menuOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 99 }}
                  onClick={() => setMenuOpen(false)}
                />
                <div className="kebab-dropdown">
                  <button
                    className="kebab-item"
                    onClick={() => { onPin(habit.id, !!habit.pinned); setMenuOpen(false); }}
                  >
                    {habit.pinned
                      ? <><PinOff size={14} /><span>Desafixar</span></>
                      : <><Pin size={14} /><span>Fixar card</span></>
                    }
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            onClick={() => deleteHabit(habit.id)}
            style={{
              background: 'var(--btn-ghost)', border: 'none',
              color: 'var(--danger)', width: '32px', height: '32px',
              borderRadius: '10px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer',
            }}
            aria-label="Excluir hábito"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Tracker */}
      {habit.type === 'daily'   && <DailyTracker   habit={habit} color={cfg.color} onToggle={handleToggle} />}
      {habit.type === 'weekly'  && <WeeklyTracker  habit={habit} color={cfg.color} onToggle={handleToggle} />}
      {habit.type === 'monthly' && <MonthlyTracker habit={habit} color={cfg.color} onToggle={handleToggle} />}

      {/* Legend */}
      <div style={{ display: 'flex', gap: '14px', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: cfg.color, display: 'inline-block' }} />
          Feito
        </span>
        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger)', display: 'inline-block' }} />
          Não feito
        </span>
        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
          Clique para marcar • clique novamente para alternar
        </span>
      </div>
    </div>
  );
}
