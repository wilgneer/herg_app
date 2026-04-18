import { Trash2 } from 'lucide-react';
import { useTimers } from '../../context/TimersContext';
import { useToast } from '../../context/ToastContext';

export default function DeleteConfirmModal({ timer, onClose }) {
  const { deleteTimer } = useTimers();
  const { showToast } = useToast();

  const handleConfirm = async () => {
    try {
      await deleteTimer(timer.id);
      onClose();
    } catch {
      showToast('Erro ao excluir. Tente novamente.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card delete-dialog"
        onClick={e => e.stopPropagation()}
      >
        <div className="delete-dialog-icon">
          <Trash2 size={28} />
        </div>

        <h3>Excluir timer</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', marginTop: '8px' }}>
          Tem certeza? Esta ação não pode ser desfeita.
        </p>
        <span className="delete-timer-name">{timer.title}</span>

        <div className="delete-dialog-actions" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className="btn-submit btn-danger-solid"
            onClick={handleConfirm}
            style={{ background: 'var(--danger)', marginTop: 0 }}
          >
            Sim, excluir
          </button>
          <button className="btn-cancel" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
