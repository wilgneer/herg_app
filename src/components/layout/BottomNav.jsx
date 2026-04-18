import { Timer, Target, Plus, Settings } from 'lucide-react';

export default function BottomNav({ tab, onChangeTab, onNew, onOpenSettings }) {
  return (
    <nav className="bottom-nav">
      {/* Timers */}
      <button
        className={`nav-btn ${tab === 'timers' ? 'active' : ''}`}
        onClick={() => onChangeTab('timers')}
      >
        <Timer size={20} />
        <span>Timers</span>
      </button>

      {/* + New (center) */}
      <button
        onClick={onNew}
        style={{
          background:   'var(--accent)', color: '#000',
          width: '52px', height: '52px', borderRadius: '16px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: 'none', cursor: 'pointer',
          boxShadow: '0 0 20px rgba(0,255,65,0.4)',
        }}
        aria-label="Novo item"
      >
        <Plus size={22} />
      </button>

      {/* Bullet */}
      <button
        className={`nav-btn ${tab === 'bullet' ? 'active' : ''}`}
        onClick={() => onChangeTab('bullet')}
      >
        <Target size={20} />
        <span>Bullet</span>
      </button>

      {/* Settings */}
      <button className="nav-btn" onClick={onOpenSettings}>
        <Settings size={20} />
        <span>Ajustes</span>
      </button>
    </nav>
  );
}
