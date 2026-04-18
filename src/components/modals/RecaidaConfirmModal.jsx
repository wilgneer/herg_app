import { useTimers } from '../../context/TimersContext';
import { useToast } from '../../context/ToastContext';

export default function RecaidaConfirmModal({ timerId, onClose }) {
  const { registerRelapse } = useTimers();
  const { showToast } = useToast();

  const handleConfirm = async () => {
    try {
      await registerRelapse(timerId);
      onClose();
    } catch {
      showToast('Erro ao registrar recaída. Tente novamente.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card recaida-dialog"
        onClick={e => e.stopPropagation()}
      >
        <div className="recaida-dialog-emoji">⚠️</div>
        <h3 style={{ marginBottom: '10px', fontSize: '1.1rem' }}>Registrar recaída?</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', lineHeight: 1.7, marginBottom: '24px' }}>
          O timer será reiniciado a partir de agora.<br />
          A data anterior ficará salva no histórico.
        </p>

        <button
          className="btn-submit btn-danger-solid"
          onClick={handleConfirm}
          style={{ background: 'var(--danger)', color: '#fff' }}
        >
          Confirmar recaída
        </button>
        <button className="btn-cancel" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
