import { useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { TimersProvider }    from './context/TimersContext';
import { HabitsProvider }    from './context/HabitsContext';
import { CommunityProvider } from './context/CommunityContext';
import { initTheme } from './lib/helpers';
import AuthScreen from './components/auth/AuthScreen';
import Dashboard from './components/Dashboard';
import Toast from './components/ui/Toast';

export default function App() {
  const { user, loading, logout } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    initTheme();
  }, []);

  useEffect(() => {
    const handleOffline = () => {
      showToast('Sem conexão. Sessão encerrada por segurança.', 'offline');
      setTimeout(() => logout(), 1800);
    };
    window.addEventListener('offline', handleOffline);
    return () => window.removeEventListener('offline', handleOffline);
  }, [logout, showToast]);

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', color: 'var(--accent)',
      }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.9rem', opacity: 0.6 }}>
          carregando...
        </span>
      </div>
    );
  }

  return (
    <>
      <Toast />
      {user ? (
        <CommunityProvider userId={user.uid}>
          <TimersProvider userId={user.uid}>
            <HabitsProvider userId={user.uid}>
              <Dashboard user={user} />
            </HabitsProvider>
          </TimersProvider>
        </CommunityProvider>
      ) : (
        <AuthScreen />
      )}
    </>
  );
}
