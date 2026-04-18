import { Sparkles } from 'lucide-react';

export default function CelebrationModal({ timer, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card celebration-card"
        onClick={e => e.stopPropagation()}
      >
        <div className="celebration-glow" />

        <div className="celebration-emoji">🏆</div>

        <p className="celebration-eyebrow">meta concluída</p>
        <h2 className="celebration-title">{timer.title}</h2>

        <p className="celebration-msg">
          Você chegou até o fim. Isso exige <strong>disciplina</strong> e{' '}
          <strong>comprometimento</strong>.<br />
          Seja orgulhoso desta conquista — você merece.
        </p>

        <button
          className="btn-submit celebration-btn"
          onClick={onClose}
        >
          <Sparkles size={16} />
          Continuar
        </button>
      </div>
    </div>
  );
}
