import { useHabits } from '../../context/HabitsContext';
import HabitCard from './HabitCard';

export default function BulletModule({ onPin }) {
  const { habits } = useHabits();

  if (habits.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '60px 20px',
        color: 'var(--text-muted)', fontSize: '0.85rem',
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '12px', opacity: 0.3 }}>◎</div>
        <p>Nenhum hábito criado ainda.</p>
        <p style={{ marginTop: '6px', fontSize: '0.75rem' }}>
          Toque em{' '}
          <strong style={{ color: 'var(--accent)' }}>Novo Hábito</strong>{' '}
          para começar.
        </p>
      </div>
    );
  }

  // Pinned cards float to the top
  const sorted = [...habits].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div className="bullet-module">
      {sorted.map(h => <HabitCard key={h.id} habit={h} onPin={onPin} />)}
    </div>
  );
}
