import { useState } from 'react';
import { Eye, EyeOff, Timer, Zap, Target, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail, authErrorMsg } from '../../lib/helpers';
import HergLogo from '../ui/HergLogo';

/* ── Password field with toggle ── */
function PasswordField({ id, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pass-wrapper">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      <button
        type="button"
        className={`btn-eye ${value.length > 0 ? 'show' : ''}`}
        onClick={() => setShow(s => !s)}
        tabIndex={-1}
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}

/* ── Feature pills shown under the brand ── */
const FEATURES = [
  { Icon: Timer,  label: 'Timers & Patentes' },
  { Icon: Target, label: 'Bullet Journal'    },
  { Icon: Trophy, label: 'Comunidade'        },
];

function FeaturePills() {
  return (
    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', margin: '18px 0 0' }}>
      {FEATURES.map(({ Icon, label }) => (
        <span
          key={label}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '5px 12px',
            fontSize: '0.68rem', display: 'flex', alignItems: 'center',
            gap: '5px', color: 'var(--text-muted)',
          }}
        >
          <Icon size={11} style={{ opacity: 0.8 }} />
          {label}
        </span>
      ))}
    </div>
  );
}

/* ── Brand block ── */
function BrandSection() {
  return (
    <div style={{ textAlign: 'center', marginBottom: '28px' }}>
      {/* Logo with glow ring */}
      <div style={{ position: 'relative', display: 'inline-block', marginBottom: '18px' }}>
        <div style={{
          position: 'absolute', inset: '-14px',
          background: 'radial-gradient(circle, #00ff4118 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none',
        }} />
        <HergLogo size={76} withBg />
      </div>

      {/* Name */}
      <h1 style={{
        fontSize: '2.4rem', fontWeight: 900,
        letterSpacing: '0.12em', color: '#fff',
        marginBottom: '6px', fontFamily: 'Poppins, sans-serif',
        lineHeight: 1,
      }}>
        HERG
      </h1>

      {/* Tagline */}
      <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', letterSpacing: '0.02em' }}>
        Gamifique sua evolução
      </p>

      <FeaturePills />

      {/* Divider */}
      <div style={{ height: '1px', background: 'var(--border)', margin: '24px 0 0' }} />
    </div>
  );
}

/* ── Login form ── */
function LoginForm({ onGoRegister }) {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email,   setEmail]   = useState('');
  const [pass,    setPass]    = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) return showToast('Digite um e-mail válido.', 'warning');
    if (!pass) return showToast('Digite sua senha.', 'warning');
    setLoading(true);
    try {
      await login(email.trim(), pass);
    } catch (err) {
      showToast(authErrorMsg(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handle}>
      <h2 className="auth-title">Entrar na conta</h2>

      <div className="field">
        <label>E-mail</label>
        <input
          type="email" value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="seu@email.com"
        />
      </div>

      <div className="field">
        <label>Senha</label>
        <PasswordField
          value={pass}
          onChange={e => setPass(e.target.value)}
          placeholder="••••••••"
        />
      </div>

      <button type="submit" className="btn-submit auth-btn-main" disabled={loading}>
        {loading ? 'Entrando...' : 'Entrar'}
      </button>

      <p className="auth-toggle">
        Não tem conta?{' '}
        <span onClick={onGoRegister}>Criar conta grátis</span>
      </p>
    </form>
  );
}

/* ── Register form ── */
function RegisterForm({ onGoLogin, onGoVerify }) {
  const { register } = useAuth();
  const { showToast } = useToast();
  const [name,    setName]    = useState('');
  const [email,   setEmail]   = useState('');
  const [pass,    setPass]    = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    if (!name.trim()) return showToast('Digite seu nome completo.', 'warning');
    if (!isValidEmail(email)) return showToast('Digite um e-mail válido.', 'warning');
    if (pass.length < 6) return showToast('A senha precisa ter ao menos 6 caracteres.', 'warning');
    if (pass !== confirm) return showToast('As senhas não coincidem.', 'warning');
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), pass);
      onGoVerify();
    } catch (err) {
      showToast(authErrorMsg(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handle}>
      <h2 className="auth-title">Criar conta</h2>

      <div className="field">
        <label>Nome completo</label>
        <input
          type="text" value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Seu nome"
        />
      </div>
      <div className="field">
        <label>E-mail</label>
        <input
          type="email" value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="seu@email.com"
        />
      </div>
      <div className="field">
        <label>Senha</label>
        <PasswordField
          value={pass}
          onChange={e => setPass(e.target.value)}
          placeholder="Mín. 6 caracteres"
        />
      </div>
      <div className="field">
        <label>Confirmar senha</label>
        <PasswordField
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Repita a senha"
        />
      </div>

      <button type="submit" className="btn-submit auth-btn-main" disabled={loading}>
        {loading ? 'Criando conta...' : 'Criar conta'}
      </button>

      <p className="auth-toggle">
        Já tem conta?{' '}
        <span onClick={onGoLogin}>Entrar</span>
      </p>
    </form>
  );
}

/* ── Verify email screen ── */
function VerifyForm({ onGoLogin }) {
  return (
    <div style={{ textAlign: 'center', padding: '8px 0' }}>
      <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✉️</div>
      <h2 style={{ marginBottom: '10px', fontSize: '1.05rem', fontWeight: 700 }}>
        Verifique seu e-mail
      </h2>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '24px' }}>
        Enviamos um link de confirmação.<br />
        Após confirmar, volte e faça login.
      </p>
      <button className="btn-submit auth-btn-main" onClick={onGoLogin}>
        Ir para Login
      </button>
    </div>
  );
}

/* ── Main auth screen ── */
export default function AuthScreen() {
  const [view, setView] = useState('login'); // 'login' | 'register' | 'verify'

  return (
    <div className="auth-screen">
      {/* Background glow */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 60% 40% at 50% 30%, #00ff4108 0%, transparent 70%)',
      }} />

      <div className="auth-card" style={{ position: 'relative', zIndex: 1 }}>
        <BrandSection />

        {view === 'login'    && <LoginForm    onGoRegister={() => setView('register')} />}
        {view === 'register' && <RegisterForm onGoLogin={() => setView('login')} onGoVerify={() => setView('verify')} />}
        {view === 'verify'   && <VerifyForm   onGoLogin={() => setView('login')} />}

        {/* Footer */}
        <p style={{
          textAlign: 'center', marginTop: '28px',
          fontSize: '0.62rem', color: 'var(--text-muted)', opacity: 0.5,
        }}>
          HERG © {new Date().getFullYear()} · Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
