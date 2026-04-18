import { useState } from 'react';
import { X, User, Sun, Moon, CalendarDays, LogOut, ChevronRight, MapPin, Trophy } from 'lucide-react';
import { useTimers } from '../../context/TimersContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getRank, rankDaysFor, RANKS } from '../../lib/ranks';
import { applyTheme, isLightTheme } from '../../lib/helpers';

function RankCard({ title, days, current, next }) {
  const pct = next
    ? Math.min(100, ((days - current.days) / (next.days - current.days)) * 100)
    : 100;

  return (
    <div
      className="settings-rank-card"
      style={{ borderColor: current.color + '44', marginBottom: '6px' }}
    >
      {title && (
        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
          {title}
        </p>
      )}
      <div className="src-top">
        <div className="src-dot-wrap">
          <span
            className="src-dot"
            style={{ background: current.color, boxShadow: `0 0 8px ${current.color}99` }}
          />
        </div>
        <div>
          <div className="src-name" style={{ color: current.color }}>{current.name}</div>
          <div className="src-next">
            {next
              ? `Próxima: ${next.name} em ${next.days - days}d`
              : 'Nível máximo atingido'}
          </div>
        </div>
        <div className="src-days-badge">{days}d</div>
      </div>
      <div className="src-bar-track">
        <div
          className="src-bar-fill"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${current.color}, ${current.color}99)`,
          }}
        />
      </div>
    </div>
  );
}

export default function SettingsPanel({ open, onClose, user, onOpenCalendar, onOpenBulletMap, onOpenRanking }) {
  const { timers } = useTimers();
  const { logout } = useAuth();
  const { showToast } = useToast();
  const [light, setLight] = useState(isLightTheme());

  // All forward (progressivo) timers with their computed ranks
  const forwardTimers = timers.filter(t => t.mode === 'forward');

  const rankItems = forwardTimers.length > 0
    ? forwardTimers.map(t => {
        const days = rankDaysFor(t);
        const { current, next } = getRank(days);
        return { title: t.vicio ? t.title : null, days, current, next };
      })
    : [{ title: null, days: 0, current: RANKS[0], next: RANKS[1] }];

  // Highest rank for the badge next to name
  const topRank = forwardTimers.length > 0
    ? rankItems.reduce((best, r) =>
        r.current.days > best.current.days ? r : best
      , rankItems[0])
    : null;

  const handleTheme = (e) => {
    const val = e.target.checked;
    setLight(val);
    applyTheme(val);
  };

  const handleLogout = async () => {
    onClose();
    try { await logout(); }
    catch { showToast('Erro ao sair. Tente novamente.'); }
  };

  return (
    <>
      <div className={`settings-backdrop ${open ? 'open' : ''}`} onClick={onClose} />

      <div className={`settings-panel ${open ? 'open' : ''}`}>
        {/* Header */}
        <div className="settings-panel-header">
          <span className="settings-panel-title">Ajustes</span>
          <button className="settings-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* User profile */}
        <div className="settings-avatar">
          <div className="avatar-circle">
            <User size={22} />
          </div>
          <div className="settings-avatar-info">
            <div className="settings-name-row">
              <span className="settings-name">{user?.displayName || 'Usuário'}</span>
              {topRank && (
                <span
                  className="settings-rank-badge"
                  style={{
                    color:       topRank.current.color,
                    borderColor: topRank.current.color + '55',
                    background:  topRank.current.color + '1A',
                  }}
                >
                  {topRank.current.name}
                </span>
              )}
            </div>
            <span className="settings-email">{user?.email || ''}</span>
          </div>
        </div>

        {/* Rank cards — always shown, one per forward timer (or Iniciante if none) */}
        <div className="settings-section">
          <p className="settings-label">
            {rankItems.length > 1 ? 'Patentes por vício' : 'Patente'}
          </p>
          {rankItems.map((r, i) => (
            <RankCard key={i} title={r.title} days={r.days} current={r.current} next={r.next} />
          ))}
        </div>

        {/* Theme */}
        <div className="settings-section">
          <p className="settings-label">Aparência</p>
          <div className="settings-row static">
            <div className="settings-row-icon yellow">
              {light ? <Sun size={15} /> : <Moon size={15} />}
            </div>
            <span>Tema claro</span>
            <label className="ios-switch" style={{ marginLeft: 'auto' }}>
              <input type="checkbox" checked={light} onChange={handleTheme} />
              <span className="slider" />
            </label>
          </div>
        </div>

        {/* Calendar + Bullet Map */}
        <div className="settings-section">
          <p className="settings-label">Histórico</p>
          <button className="settings-row" onClick={onOpenCalendar}>
            <div className="settings-row-icon blue">
              <CalendarDays size={15} />
            </div>
            <span>Calendário de recaídas</span>
            <ChevronRight size={15} className="settings-chevron" />
          </button>
          <button className="settings-row" onClick={onOpenBulletMap} style={{ marginTop: '4px' }}>
            <div className="settings-row-icon" style={{ background: '#a855f722', color: '#a855f7' }}>
              <MapPin size={15} />
            </div>
            <span>Mapeamento Bullet</span>
            <ChevronRight size={15} className="settings-chevron" />
          </button>
        </div>

        {/* Ranking */}
        <div className="settings-section">
          <p className="settings-label">Gamificação</p>
          <button className="settings-row" onClick={onOpenRanking}>
            <div className="settings-row-icon" style={{ background: '#FFD70022', color: '#FFD700' }}>
              <Trophy size={15} />
            </div>
            <span>Ranking & Níveis</span>
            <ChevronRight size={15} className="settings-chevron" />
          </button>
        </div>

        {/* Logout */}
        <div className="settings-section">
          <p className="settings-label">Conta</p>
          <button className="settings-row" onClick={handleLogout}>
            <div className="settings-row-icon danger">
              <LogOut size={15} />
            </div>
            <span>Sair</span>
          </button>
        </div>
      </div>
    </>
  );
}
