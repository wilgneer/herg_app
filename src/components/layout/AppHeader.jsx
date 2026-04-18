import { Settings, Plus } from 'lucide-react';
import HergLogo from '../ui/HergLogo';

export default function AppHeader({ tab, count, onNewTimer, onNewHabit, onOpenSettings }) {
  const isBullet = tab === 'bullet';

  return (
    <div className="app-header">
      <div className="brand">
        <HergLogo size={30} withBg />
        <span style={{ fontFamily: 'Poppins, sans-serif', letterSpacing: '0.08em' }}>HERG</span>
        {isBullet && (
          <span style={{
            fontSize: '0.65rem', fontWeight: 700, color: '#a855f7',
            background: '#a855f71A', border: '1px solid #a855f744',
            padding: '2px 8px', borderRadius: '20px', marginLeft: '4px',
          }}>
            Bullet
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          className="btn-new-timer"
          onClick={isBullet ? onNewHabit : onNewTimer}
          style={isBullet ? {
            background: '#a855f7',
            boxShadow: '0 0 18px #a855f755, 0 4px 12px rgba(0,0,0,0.3)',
          } : {}}
        >
          <Plus size={15} />
          {isBullet ? 'Novo Hábito' : 'Novo Timer'}
        </button>

        <button
          onClick={onOpenSettings}
          style={{
            background: 'var(--btn-ghost)', border: 'none',
            color: 'var(--text-sub)', width: '38px', height: '38px',
            borderRadius: '12px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer',
          }}
          aria-label="Ajustes"
        >
          <Settings size={18} />
        </button>
      </div>
    </div>
  );
}
