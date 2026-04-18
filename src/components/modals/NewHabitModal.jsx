import { useState } from 'react';
import { X, Calendar, RefreshCw, CalendarDays } from 'lucide-react';
import { useHabits } from '../../context/HabitsContext';
import { useToast } from '../../context/ToastContext';

const TYPES = [
  {
    id:    'daily',
    label: 'Diário',
    Icon:  Calendar,
    desc:  'Marcar todos os dias do mês',
    color: '#00ff41',
  },
  {
    id:    'weekly',
    label: 'Semanal',
    Icon:  RefreshCw,
    desc:  'Uma vez por semana',
    color: '#0a84ff',
  },
  {
    id:    'monthly',
    label: 'Mensal',
    Icon:  CalendarDays,
    desc:  'Uma vez por mês',
    color: '#a855f7',
  },
];

export default function NewHabitModal({ onClose }) {
  const { addHabit }  = useHabits();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [type, setType] = useState('daily');
  const [loading, setLoading] = useState(false);

  const activeType = TYPES.find(t => t.id === type);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return showToast('Digite um nome para o hábito.', 'warning');
    setLoading(true);
    try {
      await addHabit({ name: name.trim(), type });
      onClose();
    } catch {
      showToast('Erro ao criar hábito. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <button className="btn-close-top" onClick={onClose}>
          <X size={16} />
        </button>

        <p
          className="modal-eyebrow"
          style={{ color: activeType.color }}
        >
          Bullet Journal
        </p>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px' }}>
          Novo Hábito
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Nome do hábito</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ex: Beber 2L de água"
              autoFocus
            />
          </div>

          <div className="field">
            <label>Frequência</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {TYPES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  className={`habit-type-option ${type === t.id ? 'active' : ''}`}
                  style={type === t.id ? {
                    borderColor: t.color,
                    background:  t.color + '0F',
                    color:       t.color,
                  } : {}}
                  onClick={() => setType(t.id)}
                >
                  <t.Icon size={18} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t.label}</div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: '2px' }}>
                      {t.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn-submit"
            disabled={loading}
            style={{ background: activeType.color, color: '#000', marginTop: '8px' }}
          >
            {loading ? 'Criando...' : 'Criar Hábito'}
          </button>
        </form>
      </div>
    </div>
  );
}
