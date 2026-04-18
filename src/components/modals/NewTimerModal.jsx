import { useState } from 'react';
import { X, CalendarClock } from 'lucide-react';
import { useTimers } from '../../context/TimersContext';
import { useToast } from '../../context/ToastContext';

export default function NewTimerModal({ onClose }) {
  const { addTimer } = useTimers();
  const { showToast } = useToast();

  const [title,     setTitle]     = useState('');
  const [date,      setDate]      = useState('');
  const [isForward, setIsForward] = useState(false);
  const [isVicio,   setIsVicio]   = useState(false);

  // Dynamic mode for CSS theming
  const mode = isVicio ? 'vicio' : isForward ? 'forward' : 'backward';

  const eyebrowText = isVicio
    ? 'Vício'
    : isForward ? 'Progressivo' : 'Regressivo';

  const labelText = isVicio
    ? (isForward ? 'progressivo' : 'regressivo')
    : (isForward ? 'progressivo' : 'regressivo');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return showToast('Digite um título para o timer.', 'warning');
    if (!date)         return showToast('Selecione uma data e hora.', 'warning');

    try {
      await addTimer({
        title:     title.trim(),
        date,
        mode:      isForward ? 'forward' : 'backward',
        vicio:     isVicio,
        createdAt: new Date().toISOString(),
      });
      onClose();
    } catch {
      showToast('Erro ao criar timer. Tente novamente.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        id="timerModalCard"
        data-mode={mode}
        onClick={e => e.stopPropagation()}
      >
        <button className="btn-close-top" onClick={onClose}>
          <X size={16} />
        </button>

        <p className="modal-eyebrow">{eyebrowText}</p>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px' }}>
          Novo Timer
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Título</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ex: Parar de fumar"
              autoFocus
            />
          </div>

          <div className="field">
            <label>Data e hora</label>
            <div className="datetime-wrapper">
              <CalendarClock size={16} className="datetime-icon" />
              <input
                type="datetime-local"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="switches-group" id="switchesGroup">
            <div className="switch-field">
              <div className="switch-label-group">
                <span>Modo:</span>
                <span className="mode-label">{labelText}</span>
              </div>
              <label className="ios-switch">
                <input
                  type="checkbox"
                  checked={isForward}
                  onChange={e => setIsForward(e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>
            <div className="switch-field" style={{ marginBottom: 0 }}>
              <div className="switch-label-group">
                <span>Vício</span>
              </div>
              <label className="ios-switch">
                <input
                  type="checkbox"
                  checked={isVicio}
                  onChange={e => setIsVicio(e.target.checked)}
                />
                <span className="slider" />
              </label>
            </div>
          </div>

          <button type="submit" className="btn-submit" id="timerSubmitBtn">
            Criar Timer
          </button>
        </form>
      </div>
    </div>
  );
}
