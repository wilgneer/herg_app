import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, sendEmailVerification, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, query, where, doc, deleteDoc, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDjLdu3v7RbCutBh66GIicTZv-7DhUtDCg",
    authDomain: "saascontador.firebaseapp.com",
    projectId: "saascontador",
    storageBucket: "saascontador.firebasestorage.app",
    messagingSenderId: "118710482245",
    appId: "1:118710482245:web:3a88dd82049ae2167afa2c"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- ESTADO DE AUTENTICAÇÃO E CONEXÃO ---

onAuthStateChanged(auth, (user) => {
    if (user && user.emailVerified) {
        document.getElementById('authScreen').style.display = 'none';
        document.getElementById('appContainer').style.display = 'block';
        document.getElementById('userNameDisplay').innerText = `Oi, ${user.displayName || 'Usuário'}`;
        startApp(user.uid);
    } else {
        document.getElementById('authScreen').style.display = 'flex';
        document.getElementById('appContainer').style.display = 'none';
    }
});

window.addEventListener('offline', () => {
    showToast('Sem conexão. Sessão encerrada por segurança.', 'offline');
    setTimeout(() => logout(), 1800);
});

// --- TOAST ---
function showToast(msg, type = 'error') {
    document.querySelector('.toast')?.remove();
    const icons = { error: 'x-circle', success: 'check-circle-2', offline: 'wifi-off', warning: 'alert-triangle' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i data-lucide="${icons[type] || 'x-circle'}" size="17"></i><span>${msg}</span>`;
    document.body.appendChild(toast);
    lucide.createIcons();
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 4000);
}

// --- HELPERS ---
window.togglePass = (inputId, btn) => {
    const input = document.getElementById(inputId);
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.innerHTML = `<i data-lucide="${isHidden ? 'eye-off' : 'eye'}" size="17"></i>`;
    lucide.createIcons();
};

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function authErrorMsg(code) {
    const map = {
        'auth/wrong-password':        'Senha incorreta. Tente novamente.',
        'auth/invalid-credential':    'E-mail ou senha incorretos.',
        'auth/user-not-found':        'Nenhuma conta encontrada com este e-mail.',
        'auth/email-already-in-use':  'Este e-mail já está cadastrado.',
        'auth/weak-password':         'Senha muito fraca. Use ao menos 6 caracteres.',
        'auth/invalid-email':         'Endereço de e-mail inválido.',
        'auth/too-many-requests':     'Muitas tentativas. Aguarde alguns minutos.',
        'auth/network-request-failed':'Sem conexão. Verifique sua internet.',
        'auth/user-disabled':         'Esta conta foi desativada.',
    };
    return map[code] || 'Algo deu errado. Tente novamente.';
}

// --- FUNÇÕES DE AUTH ---

window.toggleAuth = (reg) => {
    document.getElementById('loginForm').style.display = reg ? 'none' : 'block';
    document.getElementById('registerForm').style.display = reg ? 'block' : 'none';
};

window.handleRegister = async () => {
    const name    = document.getElementById('regName').value.trim();
    const email   = document.getElementById('regEmail').value.trim();
    const pass    = document.getElementById('regPass').value;
    const confirm = document.getElementById('regPassConfirm').value;

    if (!name)                   return showToast('Digite seu nome completo.', 'warning');
    if (!isValidEmail(email))    return showToast('Digite um e-mail válido.', 'warning');
    if (pass.length < 6)         return showToast('A senha precisa ter ao menos 6 caracteres.', 'warning');
    if (pass !== confirm)        return showToast('As senhas não coincidem.', 'warning');

    try {
        const res = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(res.user, { displayName: name });
        await sendEmailVerification(res.user);
        document.getElementById('registerForm').style.display = 'none';
        document.getElementById('verifyForm').style.display = 'block';
    } catch (e) { showToast(authErrorMsg(e.code)); }
};

window.handleLogin = async () => {
    const email = document.getElementById('loginEmail').value.trim();
    const pass  = document.getElementById('loginPass').value;

    if (!isValidEmail(email)) return showToast('Digite um e-mail válido.', 'warning');
    if (!pass)                return showToast('Digite sua senha.', 'warning');

    try {
        const res = await signInWithEmailAndPassword(auth, email, pass);
        if (!res.user.emailVerified) {
            showToast('Confirme seu e-mail antes de entrar.', 'warning');
            await signOut(auth);
        }
    } catch (e) { showToast(authErrorMsg(e.code)); }
};

window.logout = () => signOut(auth).then(() => location.reload());

// --- LÓGICA DO DASHBOARD ---

let timers = [];
function startApp(uid) {
    const q = query(collection(db, "timers"), where("userId", "==", uid));
    onSnapshot(q, (snap) => {
        timers = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        render();
    });
}

// --- SISTEMA DE PATENTES ---
const RANKS = [
    { days: 0,    name: 'Iniciante', color: '#555'    },
    { days: 7,    name: 'Madeira',   color: '#8B5E3C' },
    { days: 15,   name: 'Bronze',    color: '#CD7F32' },
    { days: 25,   name: 'Prata',     color: '#A8A9AD' },
    { days: 30,   name: 'Ouro',      color: '#FFD700' },
    { days: 90,   name: 'Ouro II',   color: '#FFD700' },
    { days: 180,  name: 'Ouro III',  color: '#FFA500' },
    { days: 365,  name: 'Rubi',      color: '#E0115F' },
    { days: 1825, name: 'Esmeralda', color: '#50C878' },
    { days: 3650, name: 'Diamante',  color: '#89CFF0' },
    { days: 9125, name: 'Grafeno',   color: '#9E9E9E' },
];

function getRank(days) {
    let idx = 0;
    for (let i = RANKS.length - 1; i >= 0; i--) {
        if (days >= RANKS[i].days) { idx = i; break; }
    }
    return { current: RANKS[idx], next: RANKS[idx + 1] || null, idx };
}

function rankHTML(days) {
    const { current, next } = getRank(days);
    const pct = next ? Math.min(100, ((days - current.days) / (next.days - current.days)) * 100) : 100;
    const daysToNext = next ? next.days - days : 0;

    return `<div class="rank-section" style="--rank-color:${current.color}">
        <p class="rank-label-top">patente atual</p>
        <div class="rank-current-row">
            <span class="rank-dot" style="background:${current.color};box-shadow:0 0 8px ${current.color}88"></span>
            <span class="rank-name-text">${current.name}</span>
        </div>
        <div class="rank-progress-bar"><div class="rank-progress-fill" style="width:${pct}%"></div></div>
        <p class="rank-next-text">${next ? `${daysToNext}d para ${next.name}` : 'Nivel máximo atingido'}</p>
    </div>`;
}

const rankCache = {};

function checkRankUp(t, days) {
    const { current, idx } = getRank(days);
    if (rankCache[t.id] === undefined) { rankCache[t.id] = idx; return; }
    if (idx > rankCache[t.id]) {
        rankCache[t.id] = idx;
        showToast(`Nova patente: ${current.name}! — ${t.title}`, 'success');
    }
}

function getHighestRank() {
    return getHighestRankData()?.current ?? null;
}

function rankDaysFor(t) {
    // Usa createdAt (tempo no app) se disponível; fallback para date em timers antigos
    const base = t.createdAt || t.date;
    return Math.floor(Math.max(0, (Date.now() - new Date(base).getTime()) / 86400000));
}

function getHighestRankData() {
    let maxIdx = 0; let maxDays = 0;
    timers.filter(t => t.mode === 'forward').forEach(t => {
        const days = rankDaysFor(t);
        const { idx } = getRank(days);
        if (idx > maxIdx || (idx === maxIdx && days > maxDays)) {
            maxIdx = idx; maxDays = days;
        }
    });
    if (maxIdx < 1) return null;
    return { current: RANKS[maxIdx], next: RANKS[maxIdx + 1] || null, idx: maxIdx, days: maxDays };
}

function badgeHTML(t) {
    const modeIcon  = t.mode === 'forward' ? 'trending-up' : 'hourglass';
    const modeLabel = t.mode === 'forward' ? 'Progressivo' : 'Regressivo';
    const modeBadge = `<div class="card-type-badge ${t.mode === 'forward' ? 'badge-forward' : 'badge-backward'}"><i data-lucide="${modeIcon}" size="12"></i><span>${modeLabel}</span></div>`;
    if (t.vicio) {
        return `<div class="card-badges">
            <div class="card-type-badge badge-vicio"><i data-lucide="zap" size="12"></i><span>Vício</span></div>
            ${modeBadge}
        </div>`;
    }
    return modeBadge;
}

function historyHTML(recaidas) {
    if (!recaidas || recaidas.length === 0) return '';
    const chips = recaidas.slice().reverse().slice(0, 8)
        .map(d => `<span class="recaida-chip">${new Date(d).toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'2-digit' })}</span>`)
        .join('');
    return `<div class="recaida-history">
        <p class="recaida-history-title">histórico de recaídas (${recaidas.length})</p>
        <div class="recaida-chips">${chips}</div>
    </div>`;
}

function render() {
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    document.getElementById('activeCount').innerText = timers.length;

    timers.forEach(t => {
        const time = calc(t.date, t.mode, t.vicio);
        const isDone = t.mode === 'backward' && !t.vicio && time.raw <= 0;

        grid.innerHTML += `
            <div class="timer-card">
                <button onclick="deleteT('${t.id}')" class="btn-close-top"><i data-lucide="trash-2" size="16"></i></button>
                ${badgeHTML(t)}
                <h3 class="card-title">${t.title}</h3>

                ${isDone ? `
                    <div class="msg-box msg-sucesso">😊 Parabéns, tempo concluído.</div>
                ` : `
                    <div class="display-realtime" id="timer-${t.id}">
                        <div class="time-box"><span>${time.d}</span><label>dias</label></div>
                        <div class="time-box"><span>${time.h}</span><label>hrs</label></div>
                        <div class="time-box"><span>${time.m}</span><label>min</label></div>
                        <div class="time-box"><span>${time.s}</span><label>seg</label></div>
                    </div>
                `}

                ${(t.mode === 'forward') ? rankHTML(rankDaysFor(t)) : ''}

                ${t.vicio ? `
                    <button class="btn-recaida" onclick="abrirConfirmRecaida('${t.id}')">
                        <i data-lucide="alert-triangle" size="15"></i> Recaída
                    </button>
                    ${historyHTML(t.recaidas)}
                ` : ''}
            </div>`;
    });
    lucide.createIcons();
}

function calc(target, mode, vicio) {
    const now = new Date().getTime();
    const tgt = new Date(target).getTime();
    const diff = (vicio || mode === 'forward') ? now - tgt : tgt - now;
    const s = Math.max(0, diff / 1000);
    return {
        raw: diff,
        d: Math.floor(s / 86400), h: Math.floor((s / 3600) % 24),
        m: Math.floor((s / 60) % 60), s: Math.floor(s % 60)
    };
}

let _deleteTargetId = null;

window.deleteT = (id) => {
    _deleteTargetId = id;
    const timer = timers.find(t => t.id === id);
    document.getElementById('deleteDialogName').innerText = timer?.title || 'este timer';
    lucide.createIcons();
    document.getElementById('deleteConfirm').style.display = 'flex';
};

window.confirmDelete = async () => {
    if (!_deleteTargetId) return;
    await deleteDoc(doc(db, 'timers', _deleteTargetId));
    cancelDelete();
};

window.cancelDelete = () => {
    _deleteTargetId = null;
    document.getElementById('deleteConfirm').style.display = 'none';
};

// --- RECAÍDA ---
let _recaidaTargetId = null;

window.abrirConfirmRecaida = (id) => {
    _recaidaTargetId = id;
    document.getElementById('recaidaConfirm').style.display = 'flex';
};

window.cancelRecaida = () => {
    _recaidaTargetId = null;
    document.getElementById('recaidaConfirm').style.display = 'none';
};

window.confirmRecaida = async () => {
    if (!_recaidaTargetId) return;
    const agora = new Date().toISOString();
    await updateDoc(doc(db, "timers", _recaidaTargetId), {
        date: agora,
        recaidas: arrayUnion(agora)
    });
    cancelRecaida();
};

document.getElementById('timerForm').onsubmit = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, "timers"), {
        userId: auth.currentUser.uid,
        title: document.getElementById('title').value,
        date: document.getElementById('date').value,
        mode: document.getElementById('modeToggle').checked ? 'forward' : 'backward',
        vicio: document.getElementById('vicioToggle').checked,
        createdAt: new Date().toISOString()
    });
    closeModal();
};

const celebratedSet = new Set(JSON.parse(localStorage.getItem('tf_celebrated') || '[]'));

function saveCelebrated() {
    localStorage.setItem('tf_celebrated', JSON.stringify([...celebratedSet]));
}

window.closeCelebration = () => {
    document.getElementById('celebrationModal').style.display = 'none';
};

function openCelebration(title) {
    document.getElementById('celebrationTitle').innerText = title;
    lucide.createIcons();
    document.getElementById('celebrationModal').style.display = 'flex';
}

setInterval(() => {
    timers.forEach(t => {
        const time = calc(t.date, t.mode, t.vicio);
        const el = document.getElementById(`timer-${t.id}`);

        if (el && time.raw > 0) {
            const spans = el.querySelectorAll('span');
            spans[0].innerText = time.d; spans[1].innerText = time.h;
            spans[2].innerText = time.m; spans[3].innerText = time.s;
            if (t.mode === 'forward') checkRankUp(t, rankDaysFor(t));
        } else if (time.raw <= 0 && t.mode === 'backward' && !t.vicio) {
            if (!celebratedSet.has(t.id)) {
                celebratedSet.add(t.id);
                saveCelebrated();
                openCelebration(t.title);
            }
            render();
        }
    });
}, 1000);

// UI
window.openModal = () => {
    document.getElementById('timerForm').reset();
    updateModalTheme();
    lucide.createIcons();
    document.getElementById('modal').style.display = 'flex';
};
window.closeModal = () => document.getElementById('modal').style.display = 'none';

function updateModalTheme() {
    const isVicio   = document.getElementById('vicioToggle').checked;
    const isForward = document.getElementById('modeToggle').checked;
    const card  = document.getElementById('timerModalCard');
    const eyebrow = document.getElementById('modalEyebrow');
    const label = document.getElementById('modeLabel');

    let mode, eyebrowText, labelText;
    if (isVicio) {
        mode = 'vicio'; eyebrowText = 'Vício'; labelText = isForward ? 'progressivo' : 'regressivo';
    } else if (isForward) {
        mode = 'forward'; eyebrowText = 'Progressivo'; labelText = 'progressivo';
    } else {
        mode = 'backward'; eyebrowText = 'Regressivo'; labelText = 'regressivo';
    }

    card.dataset.mode   = mode;
    eyebrow.innerText   = eyebrowText;
    label.innerText     = labelText;
}
window.closeAllModals = () => { closeModal(); closeSettings(); };

// --- CALENDÁRIO DE RECAÍDAS ---
const MONTHS_PT = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
let calYear  = new Date().getFullYear();
let calMonth = new Date().getMonth();

window.openCalendar = () => {
    calYear  = new Date().getFullYear();
    calMonth = new Date().getMonth();
    renderCalendar();
    lucide.createIcons();
    document.getElementById('calendarModal').style.display = 'flex';
};

window.closeCalendar = () => {
    document.getElementById('calendarModal').style.display = 'none';
};

window.navCalendar = (dir) => {
    calMonth += dir;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    if (calMonth < 0)  { calMonth = 11; calYear--; }
    renderCalendar();
};

function renderCalendar() {
    document.getElementById('calendarTitle').innerText = `${MONTHS_PT[calMonth]} ${calYear}`;

    // Mapeia dia → contagem de recaídas
    const map = {};
    timers.forEach(t => {
        (t.recaidas || []).forEach(iso => {
            const d = new Date(iso);
            if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
                const day = d.getDate();
                map[day] = (map[day] || 0) + 1;
            }
        });
    });

    const firstWeekday = new Date(calYear, calMonth, 1).getDay();
    const totalDays    = new Date(calYear, calMonth + 1, 0).getDate();
    const today        = new Date();
    const isThisMonth  = today.getFullYear() === calYear && today.getMonth() === calMonth;
    const todayDate    = today.getDate();

    let html = '';
    for (let i = 0; i < firstWeekday; i++) html += `<div class="cal-day"></div>`;

    for (let d = 1; d <= totalDays; d++) {
        const isToday = isThisMonth && d === todayDate;
        const count   = map[d] || 0;
        html += `<div class="cal-day ${isToday ? 'today' : ''} ${count ? 'has-relapse' : ''}">
            <span>${d}</span>
            ${count > 1 ? `<span class="cal-count-badge">${count}</span>` : ''}
        </div>`;
    }
    document.getElementById('calendarGrid').innerHTML = html;

    // Stats
    const totalRelapses   = Object.values(map).reduce((a, b) => a + b, 0);
    const daysWithRelapse = Object.keys(map).length;
    const daysInMonth     = isThisMonth ? todayDate : totalDays;
    const cleanDays       = daysInMonth - daysWithRelapse;

    document.getElementById('calendarSubtitle').innerText =
        totalRelapses > 0 ? `${daysWithRelapse} dia${daysWithRelapse > 1 ? 's' : ''} com recaída` : 'Mês limpo';

    document.getElementById('calendarStats').innerHTML = `
        <div class="cal-stat">
            <div class="cal-stat-value danger">${totalRelapses}</div>
            <div class="cal-stat-label">recaídas</div>
        </div>
        <div class="cal-stat">
            <div class="cal-stat-value success">${cleanDays}</div>
            <div class="cal-stat-label">dias limpos</div>
        </div>
        <div class="cal-stat">
            <div class="cal-stat-value neutral">${daysInMonth}</div>
            <div class="cal-stat-label">dias contados</div>
        </div>`;
}

window.toggleSettings = () => {
    const panel = document.getElementById('settingsPanel');
    const backdrop = document.getElementById('settingsBackdrop');
    const isOpen = panel.classList.contains('open');

    if (!isOpen) {
        const user = auth.currentUser;
        document.getElementById('settingsName').innerText = user?.displayName || 'Usuário';
        document.getElementById('settingsEmail').innerText = user?.email || '';
        document.getElementById('themeToggle').checked = document.body.classList.contains('light-theme');

        // Patente mais alta do usuário
        const badge = document.getElementById('settingsRankBadge');
        const topRank = getHighestRank();

        // Card de patente
        const topRankData = getHighestRankData();
        if (topRankData) {
            const { current, next, days } = topRankData;
            const pct = next
                ? Math.min(100, ((days - current.days) / (next.days - current.days)) * 100)
                : 100;

            document.getElementById('srcDot').style.cssText =
                `background:${current.color}; box-shadow:0 0 8px ${current.color}99`;
            document.getElementById('srcName').innerText = current.name;
            document.getElementById('srcName').style.color = current.color;
            document.getElementById('srcNext').innerText = next
                ? `Próxima: ${next.name} em ${next.days - days}d`
                : 'Nível máximo atingido';
            document.getElementById('srcDays').innerText = `${days}d`;
            document.getElementById('srcBarFill').style.cssText =
                `width:${pct}%; background:linear-gradient(90deg,${current.color},${current.color}99)`;
            document.getElementById('settingsRankCard').style.borderColor = current.color + '44';
        }
        if (topRank) {
            badge.textContent   = topRank.name;
            badge.style.color        = topRank.color;
            badge.style.borderColor  = topRank.color + '55';
            badge.style.background   = topRank.color + '1A';
            badge.style.display      = 'inline-block';
        } else {
            badge.style.display = 'none';
        }

        lucide.createIcons();
    }

    panel.classList.toggle('open', !isOpen);
    backdrop.classList.toggle('open', !isOpen);
};

function closeSettings() {
    document.getElementById('settingsPanel').classList.remove('open');
    document.getElementById('settingsBackdrop').classList.remove('open');
}

window.toggleTheme = (isLight) => {
    document.body.classList.toggle('light-theme', isLight);
    localStorage.setItem('tf_theme', isLight ? 'light' : 'dark');
};

window.handleLogout = () => {
    closeSettings();
    logout();
};

// Carrega tema salvo
const savedTheme = localStorage.getItem('tf_theme');
if (savedTheme === 'light') document.body.classList.add('light-theme');

document.getElementById('modeToggle').onchange  = () => updateModalTheme();
document.getElementById('vicioToggle').onchange = () => updateModalTheme();

document.getElementById('loginPass').addEventListener('input', function () {
    const btn = this.nextElementSibling;
    btn.classList.toggle('show', this.value.length > 0);
});