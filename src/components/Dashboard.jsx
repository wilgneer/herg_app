import { useState } from 'react';
import { useTimers } from '../context/TimersContext';
import { useHabits } from '../context/HabitsContext';
import AppHeader          from './layout/AppHeader';
import BottomNav          from './layout/BottomNav';
import TimerGrid          from './timer/TimerGrid';
import BulletModule       from './bullet/BulletModule';
import NewTimerModal      from './modals/NewTimerModal';
import NewHabitModal      from './modals/NewHabitModal';
import DeleteConfirmModal    from './modals/DeleteConfirmModal';
import RecaidaConfirmModal   from './modals/RecaidaConfirmModal';
import CelebrationModal   from './modals/CelebrationModal';
import CalendarModal      from './modals/CalendarModal';
import BulletMapModal     from './modals/BulletMapModal';
import RankingModal       from './modals/RankingModal';
import PinLimitModal      from './modals/PinLimitModal';
import SettingsPanel      from './settings/SettingsPanel';

export default function Dashboard({ user }) {
  const { timers, pinTimer } = useTimers();
  const { habits, pinHabit } = useHabits();

  // Active tab: 'timers' | 'bullet'
  const [tab, setTab] = useState('timers');

  // Modal state
  const [showNewTimer,     setShowNewTimer]     = useState(false);
  const [showNewHabit,     setShowNewHabit]     = useState(false);
  const [deleteTarget,     setDeleteTarget]     = useState(null);
  const [recaidaTarget,    setRecaidaTarget]    = useState(null);
  const [celebrationTimer, setCelebrationTimer] = useState(null);
  const [showCalendar,     setShowCalendar]     = useState(false);
  const [showBulletMap,    setShowBulletMap]    = useState(false);
  const [showRanking,      setShowRanking]      = useState(false);
  const [showPinLimit,     setShowPinLimit]     = useState(false);
  const [showSettings,     setShowSettings]     = useState(false);

  const handleNewItem = () =>
    tab === 'bullet' ? setShowNewHabit(true) : setShowNewTimer(true);

  const openSettings  = () => setShowSettings(true);
  const closeSettings = () => setShowSettings(false);

  const openCalendar = () => {
    closeSettings();
    setShowCalendar(true);
  };

  const openBulletMap = () => {
    closeSettings();
    setShowBulletMap(true);
  };

  const openRanking = () => {
    closeSettings();
    setShowRanking(true);
  };

  // Pin helpers — max 3 pinned across timers + habits combined
  const totalPinned = timers.filter(t => t.pinned).length + habits.filter(h => h.pinned).length;

  const handlePinTimer = (id, currentlyPinned) => {
    if (!currentlyPinned && totalPinned >= 3) { setShowPinLimit(true); return; }
    pinTimer(id, !currentlyPinned);
  };

  const handlePinHabit = (id, currentlyPinned) => {
    if (!currentlyPinned && totalPinned >= 3) { setShowPinLimit(true); return; }
    pinHabit(id, !currentlyPinned);
  };

  return (
    <>
      <AppHeader
        tab={tab}
        count={timers.length}
        onNewTimer={() => setShowNewTimer(true)}
        onNewHabit={() => setShowNewHabit(true)}
        onOpenSettings={openSettings}
      />

      {/* Tabs */}
      <div style={{ padding: '0 20px 20px' }}>
        <div style={{
          display: 'inline-flex', background: 'var(--bg-input)',
          borderRadius: '16px', padding: '4px', gap: '4px',
        }}>
          {[
            { id: 'timers', label: 'Timers' },
            { id: 'bullet', label: 'Bullet' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                background:  tab === t.id ? 'var(--bg-card)' : 'transparent',
                border:      tab === t.id ? '1px solid var(--border)' : '1px solid transparent',
                color:       tab === t.id ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight:  tab === t.id ? 700 : 400,
                padding:     '7px 18px', borderRadius: '12px',
                fontSize:    '0.82rem', cursor: 'pointer',
                fontFamily:  'Poppins, sans-serif',
                transition:  'all 0.2s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {tab === 'timers' && (
        <>
          <div className="stats-overview" style={{ paddingTop: 0 }}>
            <p>timers ativos</p>
            <h2>{timers.length}</h2>
          </div>
          <TimerGrid
            onDelete={(t)  => setDeleteTarget(t)}
            onRecaida={(id) => setRecaidaTarget(id)}
            onCelebrate={(t) => setCelebrationTimer(t)}
            onPin={handlePinTimer}
          />
        </>
      )}
      {tab === 'bullet' && <BulletModule onPin={handlePinHabit} />}

      <BottomNav
        tab={tab}
        onChangeTab={setTab}
        onNew={handleNewItem}
        onOpenSettings={openSettings}
      />

      {/* Modals */}
      {showNewTimer && (
        <NewTimerModal onClose={() => setShowNewTimer(false)} />
      )}
      {showNewHabit && (
        <NewHabitModal onClose={() => setShowNewHabit(false)} />
      )}
      {deleteTarget && (
        <DeleteConfirmModal
          timer={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
      {recaidaTarget && (
        <RecaidaConfirmModal
          timerId={recaidaTarget}
          onClose={() => setRecaidaTarget(null)}
        />
      )}
      {celebrationTimer && (
        <CelebrationModal
          timer={celebrationTimer}
          onClose={() => setCelebrationTimer(null)}
        />
      )}
      {showCalendar && (
        <CalendarModal onClose={() => setShowCalendar(false)} />
      )}
      {showBulletMap && (
        <BulletMapModal onClose={() => setShowBulletMap(false)} />
      )}
      {showRanking && (
        <RankingModal onClose={() => setShowRanking(false)} />
      )}
      {showPinLimit && (
        <PinLimitModal onClose={() => setShowPinLimit(false)} />
      )}

      <SettingsPanel
        open={showSettings}
        onClose={closeSettings}
        user={user}
        onOpenCalendar={openCalendar}
        onOpenBulletMap={openBulletMap}
        onOpenRanking={openRanking}
      />
    </>
  );
}
