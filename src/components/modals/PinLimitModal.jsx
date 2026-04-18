import { X } from 'lucide-react';

export default function PinLimitModal({ onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ textAlign: 'center', padding: '36px 28px', maxWidth: '320px' }}>
        <div style={{ fontSize: '2.2rem', marginBottom: '14px', lineHeight: 1 }}>📌</div>
        <h3 style={{ marginBottom: '8px', fontSize: '1rem', fontWeight: 700 }}>
          Limite de fixados atingido
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.6, marginBottom: '24px' }}>
          Você pode fixar no máximo <strong style={{ color: 'var(--text)' }}>3 cards</strong>.
          Desafixe um para poder fixar outro.
        </p>
        <button
          onClick={onClose}
          style={{
            background: 'var(--accent)', color: '#000', border: 'none',
            borderRadius: '12px', padding: '10px 28px',
            fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
            fontFamily: 'Poppins, sans-serif',
          }}
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
