export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function authErrorMsg(code) {
  const map = {
    'auth/wrong-password':         'Senha incorreta. Tente novamente.',
    'auth/invalid-credential':     'E-mail ou senha incorretos.',
    'auth/user-not-found':         'Nenhuma conta encontrada com este e-mail.',
    'auth/email-already-in-use':   'Este e-mail já está cadastrado.',
    'auth/weak-password':          'Senha muito fraca. Use ao menos 6 caracteres.',
    'auth/invalid-email':          'Endereço de e-mail inválido.',
    'auth/too-many-requests':      'Muitas tentativas. Aguarde alguns minutos.',
    'auth/network-request-failed': 'Sem conexão. Verifique sua internet.',
    'auth/user-disabled':          'Esta conta foi desativada.',
    'auth/email-not-verified':     'Confirme seu e-mail antes de entrar.',
  };
  return map[code] || 'Algo deu errado. Tente novamente.';
}

export function initTheme() {
  if (localStorage.getItem('tf_theme') === 'light') {
    document.body.classList.add('light-theme');
  }
}

export function applyTheme(isLight) {
  document.body.classList.toggle('light-theme', isLight);
  localStorage.setItem('tf_theme', isLight ? 'light' : 'dark');
}

export function isLightTheme() {
  return localStorage.getItem('tf_theme') === 'light';
}

export const MONTHS_PT = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
];
