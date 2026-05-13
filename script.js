/* ═══════════════════════════════════════════
   VEIGA TASKS — JAVASCRIPT
   Organizado, comentado, funcional
═══════════════════════════════════════════ */

'use strict';

// ── ESTADO GLOBAL ──────────────────────────
let state = {
  user: null,          // { name, age, goal }
  tasks: [],           // array de tasks
  notes: [],           // array de notes
  quickNote: '',
  currentFilter: 'all',
  currentView: 'dashboard',
  searchQuery: ''
};

let selectedGoal = '';
let recommendationTimer = null;
let clockInterval = null;

// ── DADOS DE MOTIVAÇÃO ─────────────────────
const quotes = [
  'O sucesso é a soma de pequenos esforços repetidos dia após dia.',
  'Disciplina é fazer o que você precisa, mesmo sem vontade.',
  'Um passo de cada vez leva longe.',
  'Foque no processo, não no resultado.',
  'Cada tarefa concluída é uma vitória.',
  'O segredo da produtividade é começar.',
  'Feito é melhor do que perfeito.',
  'Prioridades claras geram resultados claros.',
  'Consistência supera intensidade.',
  'Você é capaz de mais do que imagina.'
];

const recommendations = [
  { icon: '💧', text: 'Beber água também é produtividade!' },
  { icon: '🚶', text: 'Que tal uma pausa rápida e se levantar por 2 minutos?' },
  { icon: '🐕', text: 'Que tal levar o cachorro para passear?' },
  { icon: '🛏️', text: 'Talvez seja um bom momento para arrumar o quarto.' },
  { icon: '🧠', text: 'Organizar sua mesa pode ajudar no foco.' },
  { icon: '👁️', text: 'Descanse os olhos: olhe ao longe por 20 segundos.' },
  { icon: '🍎', text: 'Que tal comer algo saudável agora?' },
  { icon: '🧘', text: 'Respire fundo 3 vezes. Sério, faz diferença.' },
  { icon: '📱', text: 'Modo foco: que tal silenciar o celular por 25 min?' },
  { icon: '🌿', text: 'Regar uma planta pode trazer frescor ao ambiente.' }
];

// ══════════════════════════════════════════════
// INICIALIZAÇÃO
// ══════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  initParticles();

  // Usuário já existe? Pular login
  if (state.user) {
    showDashboard();
  }

  // Tecla Enter nos inputs de login
  document.getElementById('input-name').addEventListener('keydown', e => {
    if (e.key === 'Enter') nextStep(1);
  });
  document.getElementById('input-age').addEventListener('keydown', e => {
    if (e.key === 'Enter') nextStep(2);
  });

  // Fechar modal ao clicar fora
  document.getElementById('edit-modal').addEventListener('click', function(e) {
    if (e.target === this) closeEditModal();
  });
});

// ══════════════════════════════════════════════
// CANVAS DE PARTÍCULAS
// ══════════════════════════════════════════════
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  const particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.5 + 0.3,
    dx: (Math.random() - 0.5) * 0.3,
    dy: (Math.random() - 0.5) * 0.3,
    alpha: Math.random() * 0.4 + 0.05
  }));

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139,92,246,${p.alpha})`;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0 || p.x > W) p.dx *= -1;
      if (p.y < 0 || p.y > H) p.dy *= -1;
    });
    requestAnimationFrame(draw);
  }

  draw();
  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });
}

// ══════════════════════════════════════════════
// FLUXO DE LOGIN
// ══════════════════════════════════════════════
function nextStep(step) {
  if (step === 1) {
    const name = document.getElementById('input-name').value.trim();
    if (!name) { shakeInput('input-name'); return; }
    goToStep(2);
  } else if (step === 2) {
    const age = document.getElementById('input-age').value.trim();
    if (!age || age < 1 || age > 120) { shakeInput('input-age'); return; }
    goToStep(3);
  }
}

function prevStep(step) {
  goToStep(step - 1);
}

function goToStep(n) {
  document.querySelectorAll('.login-step').forEach(s => s.classList.remove('active'));
  document.getElementById(`step-${n}`).classList.add('active');

  // Atualizar dots
  document.querySelectorAll('.step-dot').forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i + 1 < n) dot.classList.add('done');
    else if (i + 1 === n) dot.classList.add('active');
  });

  // Atualizar linhas
  document.querySelectorAll('.step-line').forEach((line, i) => {
    line.classList.toggle('done', i < n - 1);
  });
}

function selectGoal(el) {
  document.querySelectorAll('.goal-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  selectedGoal = el.dataset.goal;
}

function shakeInput(id) {
  const el = document.getElementById(id);
  el.style.animation = 'shake 0.4s ease';
  el.addEventListener('animationend', () => el.style.animation = '', { once: true });
  // Inline keyframes para shake
  if (!document.getElementById('shake-style')) {
    const s = document.createElement('style');
    s.id = 'shake-style';
    s.textContent = '@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}';
    document.head.appendChild(s);
  }
}

function enterDashboard() {
  const name = document.getElementById('input-name').value.trim();
  const age  = document.getElementById('input-age').value.trim();
  const goal = selectedGoal || 'Produtividade';

  if (!name || !age) { showToast('Preencha todos os campos!', 'error'); return; }
  if (!selectedGoal) { showToast('Selecione um objetivo!', 'error'); return; }

  state.user = { name, age: parseInt(age), goal };
  saveToStorage();
  showDashboard();
}

function showDashboard() {
  // Fade out login
  const login = document.getElementById('login-screen');
  login.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  login.style.opacity = '0';
  login.style.transform = 'scale(0.97)';

  setTimeout(() => {
    login.classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    initDashboard();
  }, 500);
}

// ══════════════════════════════════════════════
// INICIALIZAR DASHBOARD
// ══════════════════════════════════════════════
function initDashboard() {
  updateUserUI();
  startClock();
  renderTasks();
  renderAllViews();
  updateStats();
  buildWeekCalendar();
  loadQuickNote();
  loadSettings();
  setMotivationalQuote();
  scheduleRecommendation();

  // Preencher count badge
  updateTasksBadge();
}

function updateUserUI() {
  const { name, goal } = state.user;
  const initial = name.charAt(0).toUpperCase();
  const hour = new Date().getHours();
  let greeting = 'Olá';
  if (hour < 12) greeting = 'Bom dia';
  else if (hour < 18) greeting = 'Boa tarde';
  else greeting = 'Boa noite';

  document.getElementById('greeting').textContent = `${greeting}, ${name} ✦`;
  document.getElementById('greeting-sub').textContent = getSubtitle();
  document.getElementById('sidebar-avatar').textContent = initial;
  document.getElementById('sidebar-user-name').textContent = name;
  document.getElementById('sidebar-user-goal').textContent = goal;
}

function getSubtitle() {
  const completed = state.tasks.filter(t => t.completed).length;
  if (completed === 0) return 'Vamos ter um dia produtivo ✦';
  if (completed === 1) return 'Você já concluiu 1 tarefa hoje. Continue assim!';
  return `Você já concluiu ${completed} tarefas. Excelente ritmo!`;
}

// ── RELÓGIO ────────────────────────────────────
function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  const tick = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('clock-time').textContent = `${hh}:${mm}:${ss}`;

    const days = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    const months = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    document.getElementById('clock-date').textContent =
      `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]}`;
  };
  tick();
  clockInterval = setInterval(tick, 1000);
}

// ── CALENDÁRIO SEMANAL ─────────────────────────
function buildWeekCalendar() {
  const cal = document.getElementById('week-calendar');
  if (!cal) return;
  cal.innerHTML = '';

  const days = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const now = new Date();
  const todayIdx = now.getDay();

  // Segunda como início da semana
  const mon = new Date(now);
  mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));

  for (let i = 0; i < 7; i++) {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const isToday = d.toDateString() === now.toDateString();

    const el = document.createElement('div');
    el.className = 'week-day' + (isToday ? ' today' : '');
    el.innerHTML = `
      <span class="week-day-name">${days[d.getDay()]}</span>
      <span class="week-day-num">${d.getDate()}</span>
    `;
    cal.appendChild(el);
  }
}

// ══════════════════════════════════════════════
// GERENCIAMENTO DE TAREFAS
// ══════════════════════════════════════════════
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function addTask() {
  const title    = document.getElementById('task-title').value.trim();
  const desc     = document.getElementById('task-desc').value.trim();
  const priority = document.getElementById('task-priority').value;
  const category = document.getElementById('task-category').value;
  const important = document.getElementById('task-important').checked;

  if (!title) {
    document.getElementById('task-title').focus();
    shakeInput('task-title');
    return;
  }

  const task = {
    id: generateId(),
    title,
    desc,
    priority,
    category,
    important,
    completed: false,
    createdAt: new Date().toISOString()
  };

  state.tasks.unshift(task);
  saveToStorage();
  renderTasks();
  renderAllViews();
  updateStats();
  updateTasksBadge();
  updateGreetingSub();

  // Limpar form
  document.getElementById('task-title').value = '';
  document.getElementById('task-desc').value = '';
  document.getElementById('task-important').checked = false;
  document.getElementById('task-priority').value = 'media';

  showToast('Tarefa adicionada! ✓', 'success');

  // Chance de exibir recomendação ao adicionar tarefa
  if (Math.random() < 0.25) {
    setTimeout(() => showRecommendation(), 2500);
  }
}

function completeTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveToStorage();
  renderTasks();
  renderAllViews();
  updateStats();
  updateTasksBadge();
  updateGreetingSub();

  if (task.completed) showToast('Tarefa concluída! 🎉', 'success');
}

function deleteTask(id) {
  const card = document.querySelector(`[data-id="${id}"]`);
  if (card) {
    card.classList.add('removing');
    setTimeout(() => {
      state.tasks = state.tasks.filter(t => t.id !== id);
      saveToStorage();
      renderTasks();
      renderAllViews();
      updateStats();
      updateTasksBadge();
    }, 300);
  } else {
    state.tasks = state.tasks.filter(t => t.id !== id);
    saveToStorage();
    renderTasks();
    renderAllViews();
    updateStats();
    updateTasksBadge();
  }
  showToast('Tarefa removida.', '');
}

function openEditModal(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  document.getElementById('edit-task-id').value  = task.id;
  document.getElementById('edit-title').value    = task.title;
  document.getElementById('edit-desc').value     = task.desc;
  document.getElementById('edit-priority').value = task.priority;
  document.getElementById('edit-category').value = task.category;
  document.getElementById('edit-important').checked = task.important;
  document.getElementById('edit-modal').classList.remove('hidden');
}

function closeEditModal() {
  document.getElementById('edit-modal').classList.add('hidden');
}

function saveEditTask() {
  const id       = document.getElementById('edit-task-id').value;
  const task     = state.tasks.find(t => t.id === id);
  if (!task) return;

  task.title     = document.getElementById('edit-title').value.trim() || task.title;
  task.desc      = document.getElementById('edit-desc').value.trim();
  task.priority  = document.getElementById('edit-priority').value;
  task.category  = document.getElementById('edit-category').value;
  task.important = document.getElementById('edit-important').checked;

  saveToStorage();
  renderTasks();
  renderAllViews();
  updateStats();
  closeEditModal();
  showToast('Tarefa atualizada!', 'success');
}

// ── RENDERIZAR TAREFAS ─────────────────────────
function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-card priority-${task.priority}${task.completed ? ' completed' : ''}`;
  card.dataset.id = task.id;

  const date = new Date(task.createdAt);
  const dateStr = `${String(date.getDate()).padStart(2,'0')}/${String(date.getMonth()+1).padStart(2,'0')}`;

  const categoryLabels = {
    geral:'Geral', trabalho:'Trabalho', estudos:'Estudos',
    saude:'Saúde', pessoal:'Pessoal', outros:'Outros'
  };
  const categoryEmojis = {
    geral:'📁', trabalho:'💼', estudos:'📚',
    saude:'❤️', pessoal:'👤', outros:'✦'
  };

  card.innerHTML = `
    <div class="task-check ${task.completed ? 'checked' : ''}" onclick="completeTask('${task.id}')"></div>
    <div class="task-body">
      <div class="task-title">${escHtml(task.title)}</div>
      ${task.desc ? `<div class="task-desc">${escHtml(task.desc)}</div>` : ''}
      <div class="task-meta">
        <span class="task-tag tag-${task.priority}">${task.priority.charAt(0).toUpperCase()+task.priority.slice(1)}</span>
        <span class="task-category-tag">${categoryEmojis[task.category] || '📁'} ${categoryLabels[task.category] || task.category}</span>
        ${task.important ? '<span class="task-important-star" title="Importante">★</span>' : ''}
        <span class="task-date">${dateStr}</span>
      </div>
    </div>
    <div class="task-actions">
      <button class="task-btn edit" onclick="openEditModal('${task.id}')" title="Editar">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      <button class="task-btn delete" onclick="deleteTask('${task.id}')" title="Excluir">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>
    </div>
  `;
  return card;
}

function renderTasks() {
  const container = document.getElementById('tasks-container');
  const empty     = document.getElementById('empty-state');
  if (!container) return;

  // Filtrar
  let tasks = state.tasks.filter(t => !t.completed);
  if (state.currentFilter !== 'all') {
    tasks = tasks.filter(t => t.priority === state.currentFilter);
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    tasks = tasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  }

  // Limpar cards existentes (manter empty-state)
  Array.from(container.children).forEach(c => {
    if (!c.id || c.id !== 'empty-state') c.remove();
  });

  if (tasks.length === 0) {
    if (empty) empty.style.display = 'flex';
  } else {
    if (empty) empty.style.display = 'none';
    tasks.forEach(task => {
      container.appendChild(createTaskCard(task));
    });
  }
}

function renderAllViews() {
  // All tasks
  renderContainer('tasks-container-all', state.tasks);

  // Important
  renderContainer('tasks-container-important', state.tasks.filter(t => t.important));

  // Completed
  renderContainer('tasks-container-completed', state.tasks.filter(t => t.completed));
}

function renderContainer(id, tasks) {
  const container = document.getElementById(id);
  if (!container) return;
  container.innerHTML = '';

  if (tasks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg>
        </div>
        <p>Nenhuma tarefa aqui.</p>
      </div>`;
    return;
  }
  tasks.forEach(t => container.appendChild(createTaskCard(t)));
}

// ── FILTROS & BUSCA ────────────────────────────
function setFilter(filter, btn) {
  state.currentFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

function searchTasks(query) {
  state.searchQuery = query;
  renderTasks();
}

// ── ESTATÍSTICAS ────────────────────────────────
function updateStats() {
  const total     = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const pending   = state.tasks.filter(t => !t.completed).length;
  const important = state.tasks.filter(t => t.important && !t.completed).length;
  const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;

  document.getElementById('stat-completed').textContent  = completed;
  document.getElementById('stat-pending').textContent    = pending;
  document.getElementById('stat-important').textContent  = important;
  document.getElementById('stat-productivity').textContent = `${pct}%`;

  // Progress bar no painel direito
  const bar   = document.getElementById('progress-bar');
  const label = document.getElementById('progress-label');
  const desc  = document.getElementById('progress-desc');
  if (bar) {
    bar.style.width = `${pct}%`;
    label.textContent = `${pct}%`;
    if (pct === 0)        desc.textContent = 'Comece suas tarefas!';
    else if (pct < 30)    desc.textContent = 'Bom começo, continue!';
    else if (pct < 60)    desc.textContent = 'Você está indo bem!';
    else if (pct < 90)    desc.textContent = 'Excelente progresso!';
    else                  desc.textContent = 'Incrível! Quase tudo feito!';
  }
}

function updateTasksBadge() {
  const pending = state.tasks.filter(t => !t.completed).length;
  document.getElementById('tasks-count').textContent = pending;
}

function updateGreetingSub() {
  const el = document.getElementById('greeting-sub');
  if (el) el.textContent = getSubtitle();
}

// ── VIEWS / NAVEGAÇÃO ───────────────────────────
function switchView(view, item) {
  // Nav items
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  if (item) item.classList.add('active');

  // Views
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(`view-${view}`);
  if (target) target.classList.add('active');

  state.currentView = view;

  // Re-render ao trocar de view
  if (view === 'notes') renderNotes();
  if (view === 'settings') loadSettings();

  // Fechar sidebar no mobile
  if (window.innerWidth <= 900) {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('visible');
  }
}

function toggleSidebar() {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebar-overlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('visible');
}

// ══════════════════════════════════════════════
// NOTAS
// ══════════════════════════════════════════════
function addNote() {
  const note = {
    id: generateId(),
    title: '',
    body: '',
    createdAt: new Date().toISOString()
  };
  state.notes.unshift(note);
  saveToStorage();
  renderNotes();
}

function deleteNote(id) {
  state.notes = state.notes.filter(n => n.id !== id);
  saveToStorage();
  renderNotes();
}

function updateNote(id, field, value) {
  const note = state.notes.find(n => n.id === id);
  if (note) {
    note[field] = value;
    saveToStorage();
  }
}

function renderNotes() {
  const grid = document.getElementById('notes-grid');
  if (!grid) return;
  grid.innerHTML = '';

  // Botão de adicionar
  const addCard = document.createElement('div');
  addCard.className = 'note-add-card';
  addCard.innerHTML = `
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
    <span>Nova Nota</span>
  `;
  addCard.onclick = addNote;
  grid.appendChild(addCard);

  // Notas existentes
  state.notes.forEach(note => {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.dataset.id = note.id;

    const date = new Date(note.createdAt);
    const dateStr = `${date.getDate()}/${date.getMonth()+1}/${date.getFullYear()}`;

    card.innerHTML = `
      <input class="note-card-title form-input" placeholder="Título da nota..." value="${escHtml(note.title)}" />
      <textarea class="note-card-body" placeholder="Escreva aqui...">${escHtml(note.body)}</textarea>
      <div class="note-card-footer">
        <span class="note-card-date">${dateStr}</span>
        <button class="note-delete-btn" title="Excluir nota">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>
    `;

    // Eventos
    card.querySelector('.note-card-title').addEventListener('input', e => updateNote(note.id, 'title', e.target.value));
    card.querySelector('.note-card-body').addEventListener('input', e => updateNote(note.id, 'body', e.target.value));
    card.querySelector('.note-delete-btn').addEventListener('click', () => deleteNote(note.id));

    grid.appendChild(card);
  });
}

// Nota rápida no painel
function saveQuickNote() {
  state.quickNote = document.getElementById('quick-note').value;
  saveToStorage();
}

function loadQuickNote() {
  const el = document.getElementById('quick-note');
  if (el) el.value = state.quickNote || '';
}

// ══════════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════════
function loadSettings() {
  if (!state.user) return;
  const nameEl = document.getElementById('settings-name');
  const ageEl  = document.getElementById('settings-age');
  const goalEl = document.getElementById('settings-goal');
  if (nameEl) nameEl.value = state.user.name;
  if (ageEl)  ageEl.value  = state.user.age;
  if (goalEl) goalEl.value = state.user.goal;
}

function saveSettings() {
  const name = document.getElementById('settings-name').value.trim();
  const age  = document.getElementById('settings-age').value.trim();
  const goal = document.getElementById('settings-goal').value;

  if (!name || !age) { showToast('Preencha todos os campos!', 'error'); return; }

  state.user = { name, age: parseInt(age), goal };
  saveToStorage();
  updateUserUI();
  showToast('Configurações salvas!', 'success');
}

function clearAllTasks() {
  if (!confirm('Tem certeza que deseja apagar todas as tarefas?')) return;
  state.tasks = [];
  saveToStorage();
  renderTasks();
  renderAllViews();
  updateStats();
  updateTasksBadge();
  showToast('Tarefas apagadas.', '');
}

function logout() {
  if (!confirm('Isso irá resetar sua conta. Continuar?')) return;
  localStorage.clear();
  location.reload();
}

// ══════════════════════════════════════════════
// FRASES MOTIVACIONAIS
// ══════════════════════════════════════════════
function setMotivationalQuote() {
  const el = document.getElementById('motivational-text');
  if (el) el.textContent = quotes[Math.floor(Math.random() * quotes.length)];
}

function newMotivationalQuote() {
  const el = document.getElementById('motivational-text');
  if (!el) return;
  el.style.transition = 'opacity 0.3s ease';
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    el.style.opacity = '1';
  }, 300);
}

// ══════════════════════════════════════════════
// SISTEMA DE RECOMENDAÇÕES
// ══════════════════════════════════════════════
function scheduleRecommendation() {
  // Aparece aleatoriamente entre 2-8 minutos
  const delay = (Math.random() * 6 + 2) * 60 * 1000;
  recommendationTimer = setTimeout(() => {
    // 30% de chance de mostrar em cada janela
    if (Math.random() < 0.3) {
      showRecommendation();
    }
    scheduleRecommendation(); // re-agendar
  }, delay);
}

function showRecommendation() {
  const rec  = document.getElementById('recommendation');
  const text = document.getElementById('recommendation-text');
  if (!rec || !text) return;

  // Pegar recomendação aleatória
  const r = recommendations[Math.floor(Math.random() * recommendations.length)];
  text.textContent = r.text;
  rec.querySelector('.recommendation-icon').textContent = r.icon;

  rec.classList.remove('hidden', 'hiding');
  rec.style.display = 'block';

  // Auto-fechar após 8 segundos
  setTimeout(() => closeRecommendation(), 8000);
}

function closeRecommendation() {
  const rec = document.getElementById('recommendation');
  if (!rec) return;
  rec.classList.add('hiding');
  setTimeout(() => {
    rec.classList.add('hidden');
    rec.classList.remove('hiding');
  }, 400);
}

// ══════════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════════
let toastTimer = null;
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  if (toastTimer) clearTimeout(toastTimer);

  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');

  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2800);
}

// ══════════════════════════════════════════════
// LOCALSTORAGE
// ══════════════════════════════════════════════
function saveToStorage() {
  try {
    localStorage.setItem('veiga_tasks_state', JSON.stringify({
      user:      state.user,
      tasks:     state.tasks,
      notes:     state.notes,
      quickNote: state.quickNote
    }));
  } catch(e) {
    console.warn('Erro ao salvar:', e);
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('veiga_tasks_state');
    if (!raw) return;
    const data = JSON.parse(raw);
    state.user      = data.user      || null;
    state.tasks     = data.tasks     || [];
    state.notes     = data.notes     || [];
    state.quickNote = data.quickNote || '';
  } catch(e) {
    console.warn('Erro ao carregar:', e);
  }
}

// ══════════════════════════════════════════════
// UTILITÁRIOS
// ══════════════════════════════════════════════
function escHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
