import { useState } from 'react';
import { TrendingUp, Hourglass, Zap, AlertTriangle, Trash2, Share2, MoreVertical, Pin, PinOff } from 'lucide-react';
import { calc, getRank, rankDaysFor } from '../../lib/ranks';
import { useCommunity } from '../../context/CommunityContext';
import { useAuth }      from '../../context/AuthContext';

export default function TimerCard({ timer: t, tick, onDelete, onRecaida, onPin }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isShared, getMyCard, shareCard, unshareCard } = useCommunity();
  const { user } = useAuth();

  // `tick` triggers re-render every second so calc() returns fresh values
  const time = calc(t.date, t.mode, t.vicio);
  const isDone = t.mode === 'backward' && !t.vicio && time.raw <= 0;

  // Rank (forward timers only)
  const rankDays = rankDaysFor(t);
  const { current: rankCurrent, next: rankNext } = getRank(rankDays);
  const rankPct = rankNext
    ? Math.min(100, ((rankDays - rankCurrent.days) / (rankNext.days - rankCurrent.days)) * 100)
    : 100;

  // Share logic — eligible if forward + Madeira rank (7+ days)
  const canShare = t.mode === 'forward' && rankDays >= 7;
  const shared   = canShare && isShared('timer', t.title);

  const handleShare = () => {
    if (shared) {
      const card = getMyCard('timer', t.title);
      if (card) unshareCard(card.id);
    } else {
      shareCard({
        type: 'timer',
        title: t.title,
        days: rankDays,
        rankName:  rankCurrent.name,
        rankColor: rankCurrent.color,
        displayName: user?.displayName || 'Anônimo',
      });
    }
  };

  return (
    <div
      className="timer-card"
      style={t.pinned ? { borderColor: '#FFD70055', boxShadow: '0 0 0 1px #FFD70033' } : undefined}
    >
      {/* Top-right action row */}
      <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '6px', alignItems: 'center' }}>
        {canShare && (
          <button
            className="btn-share"
            onClick={handleShare}
            aria-label={shared ? 'Remover da comunidade' : 'Compartilhar na comunidade'}
            title={shared ? 'Compartilhado — clique para remover' : 'Compartilhar na comunidade'}
            style={{ color: shared ? '#00ff41' : undefined }}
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
              {/* Click-outside overlay */}
              <div
                style={{ position: 'fixed', inset: 0, zIndex: 99 }}
                onClick={() => setMenuOpen(false)}
              />
              <div className="kebab-dropdown">
                <button
                  className="kebab-item"
                  onClick={() => { onPin(t.id, !!t.pinned); setMenuOpen(false); }}
                >
                  {t.pinned
                    ? <><PinOff size={14} /><span>Desafixar</span></>
                    : <><Pin size={14} /><span>Fixar card</span></>
                  }
                </button>
              </div>
            </>
          )}
        </div>

        <button className="btn-close-top" onClick={onDelete} aria-label="Excluir timer" style={{ position: 'static' }}>
          <Trash2 size={16} />
        </button>
      </div>

      {/* Pin indicator */}
      {t.pinned && (
        <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
          <Pin size={12} color="#FFD700" style={{ opacity: 0.9 }} />
        </div>
      )}

      {/* Type badges */}
      <div className="card-badges" style={t.pinned ? { marginLeft: '20px' } : undefined}>
        {t.vicio && (
          <div className="card-type-badge badge-vicio">
            <Zap size={12} /><span>Vício</span>
          </div>
        )}
        <div className={`card-type-badge ${t.mode === 'forward' ? 'badge-forward' : 'badge-backward'}`}>
          {t.mode === 'forward' ? <TrendingUp size={12} /> : <Hourglass size={12} />}
          <span>{t.mode === 'forward' ? 'Progressivo' : 'Regressivo'}</span>
        </div>
      </div>

      <h3 className="card-title">{t.title}</h3>

      {isDone ? (
        <div className="msg-box msg-sucesso">Parabéns, tempo concluído.</div>
      ) : (
        <div className="display-realtime">
          <div className="time-box"><span>{time.d}</span><label>dias</label></div>
          <div className="time-box"><span>{time.h}</span><label>hrs</label></div>
          <div className="time-box"><span>{time.m}</span><label>min</label></div>
          <div className="time-box"><span>{time.s}</span><label>seg</label></div>
        </div>
      )}

      {/* Rank section — only for forward/progressivo timers */}
      {t.mode === 'forward' && (
        <div
          className="rank-section"
          style={{ '--rank-color': rankCurrent.color, borderColor: rankCurrent.color + '30' }}
        >
          <p className="rank-label-top">patente atual</p>
          <div className="rank-current-row">
            <span
              className="rank-dot"
              style={{ background: rankCurrent.color, boxShadow: `0 0 8px ${rankCurrent.color}88` }}
            />
            <span
              className="rank-name-text"
              style={{ color: rankCurrent.color, textShadow: `0 0 12px ${rankCurrent.color}66` }}
            >
              {rankCurrent.name}
            </span>
          </div>
          <div className="rank-progress-bar">
            <div
              className="rank-progress-fill"
              style={{
                width: `${rankPct}%`,
                background: `linear-gradient(90deg, ${rankCurrent.color}, ${rankCurrent.color}99)`,
              }}
            />
          </div>
          <p className="rank-next-text">
            {rankNext
              ? `${rankNext.days - rankDays}d para ${rankNext.name}`
              : 'Nível máximo atingido'}
          </p>
        </div>
      )}

      {/* Recaída — only for vício timers */}
      {t.vicio && (
        <>
          <button className="btn-recaida" onClick={onRecaida} style={{ position: 'relative' }}>
            <AlertTriangle size={15} /> Recaída
            {t.recaidas && t.recaidas.length > 0 && (
              <span className="recaida-count-badge">{t.recaidas.length}</span>
            )}
          </button>
          {t.recaidas && t.recaidas.length > 0 && (
            <div className="recaida-history">
              <p className="recaida-history-title">
                histórico de recaídas ({t.recaidas.length})
              </p>
              <div className="recaida-chips">
                {[...t.recaidas].reverse().slice(0, 8).map((d, i) => {
                  const dt = new Date(d);
                  const date = dt.toLocaleDateString('pt-BR', {
                    day: '2-digit', month: 'short', year: '2-digit',
                  });
                  const time = dt.toLocaleTimeString('pt-BR', {
                    hour: '2-digit', minute: '2-digit',
                  });
                  return (
                    <span key={i} className="recaida-chip">
                      {date}
                      <span className="recaida-chip-time">{time}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
