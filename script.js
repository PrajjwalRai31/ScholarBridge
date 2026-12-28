const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
function esc(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function lsGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function lsSet(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage blocked */ }
}

/* =========================================================
   AUTH  (Firebase Authentication + Firestore)
   Passwords are handled by Firebase. Each user's name, profile,
   tracker and document checklist live in Firestore: users/{uid}.
   The signed-in user is cached in memory so the rest of the app
   can keep reading it synchronously.
   ========================================================= */
const Auth = {
  _user: null,
  async ready() {
    await FB.auth.authStateReady();
    if (FB.auth.currentUser) await this._load(FB.auth.currentUser);
  },
  async _load(fu) {
    const snap = await FB.getDoc(FB.doc(FB.db, 'users', fu.uid));
    const d = snap.exists() ? snap.data() : {};
    this._user = { uid: fu.uid, email: fu.email, name: d.name || 'Student',
      profile: d.profile || null, track: d.track || {}, docs: d.docs || {} };
  },
  _save(patch) {
    if (!this._user) return Promise.resolve();
    Object.assign(this._user, patch);
    return FB.updateDoc(FB.doc(FB.db, 'users', this._user.uid), patch)
      .catch((e) => console.error('Could not save to Firestore:', e));
  },
  _err(e) {
    return ({
      'auth/email-already-in-use': 'An account with this email already exists. Please log in.',
      'auth/invalid-credential': 'Incorrect email or password.',
      'auth/user-not-found': 'No account found for this email. Please register first.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/too-many-requests': 'Too many attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Check your connection.'
    })[e.code] || 'Something went wrong. Please try again.';
  },
  user() { return this._user; },
  email() { return this._user ? this._user.email : null; },
  isLoggedIn() { return !!this._user; },
  saveProfile(profile) { return this._save({ profile }); },
  async register(name, email, password) {
    try {
      const c = await FB.createUserWithEmailAndPassword(FB.auth, email, password);
      this._user = { uid: c.user.uid, email: c.user.email, name, profile: null, track: {}, docs: {} };
      await FB.setDoc(FB.doc(FB.db, 'users', c.user.uid),
        { name, email: c.user.email, profile: null, track: {}, docs: {}, created: Date.now() });
      return { ok: true };
    } catch (e) { console.error(e); return { ok: false, error: this._err(e) }; }
  },
  async verify(email, password) {
    try {
      const c = await FB.signInWithEmailAndPassword(FB.auth, email, password);
      await this._load(c.user);
      return { ok: true, user: this._user };
    } catch (e) { console.error(e); return { ok: false, error: this._err(e) }; }
  },
  async logout() { await FB.signOut(FB.auth); this._user = null; },
  /* Send visitors without a session to the login page */
  require() {
    if (!this.isLoggedIn()) {
      const next = location.pathname.split('/').pop() + location.search;
      location.replace('register.html?next=' + encodeURIComponent(next));
      return false;
    }
    return true;
  },
  /* Logged in but onboarding not finished */
  requireProfile() {
    const u = this.user();
    if (u && !(u.profile && u.profile.done)) { location.replace('onboarding.html'); return false; }
    return true;
  }
};

/* Tracker (saved / applied scholarships) and document checklist — per user, stored in Firestore */
const Tracker = {
  all() { return (Auth.user() || {}).track || {}; },
  set(id, status) { const t = { ...this.all() }; if (status) t[id] = status; else delete t[id]; Auth._save({ track: t }); },
  get(id) { return this.all()[id] || null; }
};
const Docs = {
  all() { return (Auth.user() || {}).docs || {}; },
  toggle(id) { const d = { ...this.all() }; d[id] = !d[id]; Auth._save({ docs: d }); }
};

/* ---------- Navbar (changes with login state) ---------- */
function renderNav() {
  const links = $('.nav-links'); const actions = $('.nav-actions');
  if (!links || !actions) return;
  const page = document.body.dataset.page || '';
  const loggedIn = Auth.isLoggedIn();
  const items = loggedIn
    ? [['index.html', 'Home', 'home'], ['dashboard.html', 'Dashboard', 'dashboard'], ['scholarships.html', 'Scholarships', 'scholarships']]
    : [['index.html', 'Home', 'home'], ['index.html#how-it-works', 'How it works', 'how']];
  links.innerHTML = items.map(([href, label, key]) =>
    `<li><a href="${href}"${page === key ? ' class="active"' : ''}>${label}</a></li>`).join('');
  if (loggedIn) {
    actions.innerHTML = `<a href="dashboard.html" class="btn btn-outline btn-small">${esc(Auth.user().name.split(' ')[0])}</a>
      <button type="button" class="btn btn-primary btn-small" id="logout-btn">Log out</button>`;
    $('#logout-btn').addEventListener('click', () => { Auth.logout().then(() => { location.href = 'index.html'; }); });
  } else {
    actions.innerHTML = `<a href="register.html" class="btn btn-outline btn-small">Log in</a>
      <a href="register.html?tab=register" class="btn btn-primary btn-small">Get started</a>`;
  }
  const toggle = $('.nav-toggle');
  if (toggle) toggle.addEventListener('click', () => links.classList.toggle('nav-open'));
}

/* ---------- Form helpers ---------- */
function setFieldError(inputId, message) {
  const g = document.getElementById(inputId).closest('.form-group');
  g.classList.add('has-error'); g.querySelector('.field-error').textContent = message;
}
function clearFieldError(inputId) { document.getElementById(inputId).closest('.form-group').classList.remove('has-error'); }
function isValidEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
function showFormMessage(id, msg, kind) {
  const el = document.getElementById(id); if (!el) return;
  el.textContent = msg; el.style.display = msg ? 'block' : 'none';
  el.className = kind === 'error' ? 'form-error' : 'form-success';
}
function nextTarget() {
  const n = new URLSearchParams(location.search).get('next');
  return n && /^[a-z]+\.html(\?.*)?$/i.test(n) && !n.startsWith('register') ? n : null;
}

/* =========================================================
   REGISTER / LOGIN PAGE
   ========================================================= */
function showAuthTab(tab) {
  const lf = $('#login-form'), rf = $('#register-form');
  if (!lf || !rf) return;
  const isLogin = tab === 'login';
  lf.style.display = isLogin ? 'block' : 'none';
  rf.style.display = isLogin ? 'none' : 'block';
  $('#tab-login').classList.toggle('active', isLogin);
  $('#tab-register').classList.toggle('active', !isLogin);
}

function afterAuthRedirect(user) {
  const u = Auth.user();
  if (!(u.profile && u.profile.done)) { location.href = 'onboarding.html'; return; }
  location.href = nextTarget() || 'dashboard.html';
}

async function handleRegisterSubmit(event) {
  event.preventDefault();
  const name = $('#reg-name'), email = $('#reg-email'), pw = $('#reg-password'), pw2 = $('#reg-password2');
  [name, email, pw, pw2].forEach((i) => clearFieldError(i.id));
  let ok = true;
  if (name.value.trim().length < 2) { setFieldError(name.id, 'Please enter your full name.'); ok = false; }
  if (!isValidEmail(email.value.trim())) { setFieldError(email.id, 'Please enter a valid email address.'); ok = false; }
  if (pw.value.length < 6) { setFieldError(pw.id, 'Password must be at least 6 characters.'); ok = false; }
  if (pw2.value !== pw.value) { setFieldError(pw2.id, 'Passwords do not match.'); ok = false; }
  if (!ok) return;
  const res = await Auth.register(name.value.trim(), email.value.trim(), pw.value);
  if (!res.ok) { showFormMessage('auth-message', res.error, 'error'); return; }
  showFormMessage('auth-message', 'Account created — welcome! Let’s set up your scholarship profile…', 'success');
  setTimeout(() => { location.href = 'onboarding.html'; }, 700);
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  const email = $('#login-email'), pw = $('#login-password');
  [email, pw].forEach((i) => clearFieldError(i.id));
  let ok = true;
  if (!isValidEmail(email.value.trim())) { setFieldError(email.id, 'Please enter a valid email address.'); ok = false; }
  if (!pw.value) { setFieldError(pw.id, 'Please enter your password.'); ok = false; }
  if (!ok) return;
  const res = await Auth.verify(email.value.trim(), pw.value);
  if (!res.ok) { showFormMessage('auth-message', res.error, 'error'); return; }
  afterAuthRedirect(res.user);
}

function initAuthPage() {
  if (Auth.isLoggedIn()) { afterAuthRedirect(Auth.user()); return; }
  const params = new URLSearchParams(location.search);
  showAuthTab(params.get('tab') === 'register' ? 'register' : 'login');
  if (params.get('next')) showFormMessage('auth-message', 'Please log in to continue — scholarships and your dashboard are for registered students.', 'info');
}

/* =========================================================
   ONBOARDING WIZARD
   Step 1: where are you from (state)
   Step 2: which type of scholarship (central / state / private)
   Step 3: which field
   Step 4: details that decide eligibility
   ========================================================= */
function initOnboarding() {
  if (!Auth.require()) return;
  const user = Auth.user();
  const isEdit = new URLSearchParams(location.search).has('edit');
  const p = Object.assign({ state: '', types: [], field: '', level: '', category: '', income: '', gender: '', flags: [] }, user.profile || {});
  let step = 0;

  $('#ob-name').textContent = user.name.split(' ')[0];
  const root = $('#ob-body'), bar = $('#ob-progress'), stepLabel = $('#ob-step-label');
  const back = $('#ob-back'), next = $('#ob-next');
  const TOTAL = 4;

  const choice = (name, value, title, sub, checked, type = 'radio') =>
    `<label class="choice"><input type="${type}" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}>
       <span class="choice-box"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span></label>`;

  const steps = [
    {
      title: 'Which state / UT are you from?', sub: 'State schemes are only for students of that state — so we will show only the scholarships for your state.',
      render: () => `<div class="form-group"><label for="ob-state">State / UT</label>
        <select id="ob-state"><option value="">Select your state</option>${STATES.map((s) => `<option${p.state === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
        <div class="field-error"></div></div>`,
      read: () => { p.state = $('#ob-state').value; },
      validate: () => p.state ? '' : 'Please select your state or UT.'
    },
    {
      title: 'Which type of scholarship do you want?', sub: 'You can choose one or more. Your dashboard will show only this type of scholarship — you can change it anytime later.',
      render: () => `<div class="choice-grid">
        ${choice('type', 'central', 'Central Government', 'NSP, UGC, AICTE, ministries — for students across India', p.types.includes('central'), 'checkbox')}
        ${choice('type', 'state', 'State Government', 'Your own state’s schemes', p.types.includes('state'), 'checkbox')}
        ${choice('type', 'private', 'Private / Foundations', 'Trusts & CSR programmes such as Reliance, HDFC, SBI and Kotak', p.types.includes('private'), 'checkbox')}
        </div><div class="field-error" id="ob-type-error"></div>`,
      read: () => { p.types = $$('input[name="type"]:checked').map((i) => i.value); },
      validate: () => p.types.length ? '' : 'Please pick at least one type.'
    },
    {
      title: 'What is your field / stream?', sub: 'This brings field-specific scholarships to the top. Scholarships open to any field will also be shown.',
      render: () => `<div class="choice-grid">
        ${Object.entries(FIELDS).map(([k, v]) => choice('field', k, v, '', p.field === k)).join('')}
        ${choice('field', 'all', 'Not sure / Other', 'Show scholarships for all fields', p.field === 'all')}
        </div><div class="field-error" id="ob-field-error"></div>`,
      read: () => { const c = $('input[name="field"]:checked'); p.field = c ? c.value : ''; },
      validate: () => p.field ? '' : 'Please choose your field.'
    },
    {
      title: 'Just a few more details', sub: 'We use these to remove scholarships you are not eligible for — so you don’t waste your time.',
      render: () => `
        <div class="form-row">
          <div class="form-group"><label for="ob-level">Current education level</label>
            <select id="ob-level"><option value="">Select level</option>${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}"${p.level === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
            <div class="field-error"></div></div>
          <div class="form-group"><label for="ob-category">Category</label>
            <select id="ob-category"><option value="">Select category</option>${Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}"${p.category === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
            <div class="field-error"></div></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label for="ob-income">Annual family income</label>
            <select id="ob-income"><option value="">Select range</option>${Object.entries(INCOME).map(([k, v]) => `<option value="${k}"${p.income === k ? ' selected' : ''}>${v.label}</option>`).join('')}</select>
            <div class="field-error"></div></div>
          <div class="form-group"><label for="ob-gender">Gender</label>
            <select id="ob-gender"><option value="">Select</option><option value="female"${p.gender === 'female' ? ' selected' : ''}>Female</option><option value="male"${p.gender === 'male' ? ' selected' : ''}>Male</option><option value="other"${p.gender === 'other' ? ' selected' : ''}>Other</option><option value="na"${p.gender === 'na' ? ' selected' : ''}>Prefer not to say</option></select>
            <div class="field-error"></div></div>
        </div>
        <div class="form-group"><label>Does any of these apply? <span class="optional">(optional — unlocks special schemes)</span></label>
          <label class="filter-option"><input type="checkbox" name="flag" value="minority"${p.flags.includes('minority') ? ' checked' : ''}> Belongs to a notified minority community</label>
          <label class="filter-option"><input type="checkbox" name="flag" value="pwd"${p.flags.includes('pwd') ? ' checked' : ''}> Person with disability (40% or more)</label>
          <label class="filter-option"><input type="checkbox" name="flag" value="singlegirl"${p.flags.includes('singlegirl') ? ' checked' : ''}> Only girl child of my parents</label>
        </div>`,
      read: () => {
        p.level = $('#ob-level').value; p.category = $('#ob-category').value;
        p.income = $('#ob-income').value; p.gender = $('#ob-gender').value;
        p.flags = $$('input[name="flag"]:checked').map((i) => i.value);
      },
      validate: () => {
        const missing = [['ob-level', p.level], ['ob-category', p.category], ['ob-income', p.income], ['ob-gender', p.gender]].filter(([, v]) => !v);
        $$('#ob-body .form-group').forEach((g) => g.classList.remove('has-error'));
        missing.forEach(([id]) => { const g = document.getElementById(id).closest('.form-group'); g.classList.add('has-error'); g.querySelector('.field-error').textContent = 'Required'; });
        return missing.length ? 'Please fill in the highlighted fields.' : '';
      }
    }
  ];

  function show() {
    const s = steps[step];
    $('#ob-title').textContent = s.title; $('#ob-sub').textContent = s.sub;
    root.innerHTML = s.render();
    bar.style.width = ((step + 1) / TOTAL * 100) + '%';
    stepLabel.textContent = 'Step ' + (step + 1) + ' of ' + TOTAL;
    back.style.visibility = step === 0 ? 'hidden' : 'visible';
    next.textContent = step === TOTAL - 1 ? (isEdit ? 'Save changes' : 'Show my scholarships →') : 'Next →';
    showFormMessage('ob-error', '', 'error');
  }

  next.addEventListener('click', async () => {
    const s = steps[step]; s.read();
    const err = s.validate();
    if (err) {
      showFormMessage('ob-error', err, 'error');
      if (step === 0) root.querySelector('.form-group').classList.add('has-error');
      return;
    }
    if (step < TOTAL - 1) { step++; show(); return; }
    p.done = true; next.disabled = true; await Auth.saveProfile(p);
    location.href = 'dashboard.html';
  });
  back.addEventListener('click', () => { steps[step].read(); if (step > 0) { step--; show(); } });
  show();
}

/* =========================================================
   Shared card + details modal
   ========================================================= */
function fieldLabel(s) {
  return s.fields === 'any' ? 'Any field' : s.fields.map((f) => FIELDS[f].split(',')[0].split(' &')[0]).join(' · ');
}
function levelLabel(s) {
  return s.levels.length === ALL_LEVELS.length ? 'All levels' : s.levels.map((l) => LEVELS[l]).join(', ');
}
function trackBadge(status) {
  return status ? `<span class="track-badge st-${status}">${TRACK_STATUS[status]}</span>` : '';
}
const TRACK_STATUS = { saved: 'Saved', progress: 'In progress', submitted: 'Submitted', approved: 'Approved', rejected: 'Not selected' };

function cardHTML(s, m) {
  const st = Tracker.get(s.id);
  return `<article class="schol-card" data-id="${s.id}">
    <div class="card-top"><span class="tag tag-${s.type}">${TYPES[s.type]}</span>${m ? `<span class="match-pill">${m.score}% match</span>` : ''}</div>
    <h3>${esc(s.name)}</h3>
    <div class="schol-org">${esc(s.org)}${s.states && s.type === 'state' ? ' · ' + esc(s.states[0]) : ''}</div>
    <p class="card-meta">${esc(fieldLabel(s))} · ${esc(levelLabel(s))}</p>
    ${m && m.notes.length ? `<p class="card-note">⚠ ${esc(m.notes[0])}</p>` : ''}
    <div class="schol-foot"><span class="amount">${esc(s.amount)}</span><span class="deadline">${esc(s.window)}</span></div>
    <div class="card-actions">
      <button type="button" class="btn btn-outline btn-small" data-act="details">Details</button>
      <button type="button" class="btn ${st ? 'btn-gold' : 'btn-primary'} btn-small" data-act="save">${st ? '✓ ' + TRACK_STATUS[st] : '+ Save'}</button>
    </div>
  </article>`;
}

function ensureModal() {
  let d = $('#sb-modal');
  if (d) return d;
  d = document.createElement('div'); d.id = 'sb-modal'; d.className = 'modal-wrap'; d.hidden = true;
  d.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><button type="button" class="modal-close" aria-label="Close">×</button><div id="sb-modal-body"></div></div>';
  document.body.appendChild(d);
  d.addEventListener('click', (e) => { if (e.target === d || e.target.classList.contains('modal-close')) d.hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') d.hidden = true; });
  return d;
}

function openDetails(id, onChange) {
  const s = SCHOLARSHIPS.find((x) => x.id === id); if (!s) return;
  const p = Auth.user().profile; const m = p ? evaluate(s, p) : null;
  const st = Tracker.get(id);
  const rows = [
    ['Provider', s.org], ['Type', TYPES[s.type]], ['Amount', s.amount], ['Usual application window', s.window],
    ['Education level', levelLabel(s)], ['Field', fieldLabel(s)],
    ['Who can apply', s.cats ? s.cats.map((c) => CATEGORIES[c]).join(' / ') + ' category' : 'All categories'],
    ['Family income limit', s.inc != null ? 'Up to ₹' + s.inc + ' lakh per year' : 'No fixed limit'],
    ['Open to', s.gender === 'female' ? 'Girl students only' : s.gender === 'male' ? 'Boys only' : 'All genders'],
    ['State', s.states ? s.states.join(', ') : 'All India']
  ];
  const d = ensureModal(); const body = $('#sb-modal-body', d);
  body.innerHTML = `<span class="tag tag-${s.type}">${TYPES[s.type]}</span>
    <h2>${esc(s.name)}</h2><p>${esc(s.note)}</p>
    ${m ? `<p class="modal-fit">✓ Based on your profile, you look eligible${m.notes.length ? ' — ' + esc(m.notes[0].toLowerCase()) : ''}.</p>` : ''}
    <dl class="detail-list">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <p class="verify-note">Amounts, limits and dates change every year. Always confirm on the official portal before applying.</p>
    <div class="modal-actions">
      <a class="btn btn-gold" href="${esc(applyUrl(s))}" target="_blank" rel="noopener">${s.url ? 'Open official portal ↗' : 'Find official portal ↗'}</a>
      <select id="modal-status" class="status-select" aria-label="Application status">
        <option value="">Not tracking</option>
        ${Object.entries(TRACK_STATUS).map(([k, v]) => `<option value="${k}"${st === k ? ' selected' : ''}>${v}</option>`).join('')}
      </select>
    </div>`;
  $('#modal-status', body).addEventListener('change', (e) => { Tracker.set(id, e.target.value || null); if (onChange) onChange(); });
  d.hidden = false;
}

/* Delegated click handling for cards inside a container */
function wireCards(container, rerender) {
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]'); if (!btn) return;
    const id = btn.closest('.schol-card').dataset.id;
    if (btn.dataset.act === 'details') openDetails(id, rerender);
    if (btn.dataset.act === 'save') { Tracker.set(id, Tracker.get(id) ? null : 'saved'); rerender(); }
  });
}

/* =========================================================
   DASHBOARD
   ========================================================= */
function initDashboard() {
  if (!Auth.require() || !Auth.requireProfile()) return;
  const user = Auth.user(); const p = user.profile;
  const matches = matchAll(p);
  const preferred = matches.filter((x) => p.types.includes(x.s.type));
  const others = matches.filter((x) => !p.types.includes(x.s.type));
  let tab = 'all'; let shown = 6;

  $('#dash-name').textContent = user.name.split(' ')[0];
  $('#side-name').textContent = user.name;
  $('#side-role').textContent = LEVELS[p.level] + ' · ' + p.state;
  $('#side-avatar').textContent = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  $('#dash-chips').innerHTML = [
    '📍 ' + p.state, p.types.map((t) => TYPES[t]).join(' + '), p.field === 'all' ? 'All fields' : FIELDS[p.field], LEVELS[p.level]
  ].map((c) => `<span class="chip">${esc(c)}</span>`).join('');

  function stats() {
    const t = Tracker.all(); const vals = Object.values(t);
    $('#stat-matches').textContent = preferred.length;
    $('#stat-saved').textContent = vals.filter((v) => v === 'saved').length;
    $('#stat-progress').textContent = vals.filter((v) => v === 'progress').length;
    $('#stat-submitted').textContent = vals.filter((v) => v === 'submitted' || v === 'approved').length;
  }

  function renderRecs() {
    const tabs = $('#rec-tabs');
    const tabList = [['all', 'All', preferred.length]].concat(p.types.length > 1 ? p.types.map((t) => [t, TYPES[t], preferred.filter((x) => x.s.type === t).length]) : []);
    tabs.innerHTML = tabList.map(([k, label, n]) => `<button type="button" class="tab${tab === k ? ' active' : ''}" data-tab="${k}">${label} <span>${n}</span></button>`).join('');
    tabs.style.display = tabList.length > 1 ? 'flex' : 'none';
    const list = preferred.filter((x) => tab === 'all' || x.s.type === tab);
    const grid = $('#rec-grid');
    grid.innerHTML = list.slice(0, shown).map((x) => cardHTML(x.s, x.m)).join('') ||
      `<div class="empty-state"><h4>No ${tab === 'all' ? '' : TYPES[tab] + ' '}scholarships matched yet</h4><p>${tab === 'state' || p.types.includes('state') ? 'We are still adding schemes for ' + esc(p.state) + ' — use your state portal below. ' : ''}Try adding another type from <a href="onboarding.html?edit=1">Edit preferences</a>.</p></div>`;
    const more = $('#rec-more');
    more.style.display = list.length > shown ? 'inline-flex' : 'none';
    more.textContent = 'Show ' + Math.min(6, list.length - shown) + ' more';
  }

  function renderTracker() {
    const t = Tracker.all(); const ids = Object.keys(t);
    const ul = $('#track-list');
    ul.innerHTML = ids.length ? ids.map((id) => {
      const s = SCHOLARSHIPS.find((x) => x.id === id); if (!s) return '';
      return `<li data-id="${id}"><div><div class="app-name">${esc(s.name)}</div><div class="app-sub">${esc(s.org)} · ${esc(s.window)}</div></div>
        <select class="status-select" data-track="${id}">${Object.entries(TRACK_STATUS).map(([k, v]) => `<option value="${k}"${t[id] === k ? ' selected' : ''}>${v}</option>`).join('')}<option value="">Remove</option></select></li>`;
    }).join('') : '<li class="empty-li">Save a scholarship to start tracking it here.</li>';
  }

  function docList() {
    const d = [['aadhaar', 'Aadhaar card'], ['marksheet', 'Latest marksheet'], ['bank', 'Bank passbook (Aadhaar-seeded)'], ['photo', 'Passport-size photo']];
    if (p.income !== 'gt8') d.push(['income', 'Income certificate']);
    if (['sc', 'st', 'obc'].includes(p.category)) d.push(['caste', 'Caste certificate']);
    if (p.types.includes('state')) d.push(['domicile', 'Domicile / residence certificate']);
    if (p.flags.includes('pwd')) d.push(['disability', 'Disability certificate']);
    if (p.flags.includes('minority')) d.push(['minority', 'Minority community declaration']);
    return d;
  }
  function renderDocs() {
    const have = Docs.all(); const list = docList();
    const done = list.filter(([id]) => have[id]).length;
    $('#docs-list').innerHTML = list.map(([id, label]) =>
      `<li><label class="filter-option"><input type="checkbox" data-doc="${id}"${have[id] ? ' checked' : ''}> ${esc(label)}</label></li>`).join('');
    $('#docs-count').textContent = done + ' of ' + list.length + ' ready';
    $('#docs-bar').style.width = Math.round(done / list.length * 100) + '%';
  }

  function renderPortal() {
    $('#portal-card').innerHTML = `<h3>${esc(p.state)} scholarship portal</h3>
      <p>Many state schemes (fee reimbursement, local merit awards) are listed only on the state’s own portal.</p>
      <a class="btn btn-outline btn-small btn-block" href="${esc(statePortalUrl(p.state))}" target="_blank" rel="noopener">Open ${esc(p.state)} portal ↗</a>
      <a class="btn btn-outline btn-small btn-block" style="margin-top:10px" href="${NSP}" target="_blank" rel="noopener">National Scholarship Portal ↗</a>`;
  }

  function renderOthers() {
    const box = $('#others-note');
    if (!others.length) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    box.innerHTML = `<b>${others.length} more</b> scholarship${others.length > 1 ? 's' : ''} you’re eligible for outside your chosen types. <a href="scholarships.html?all=1">Browse them →</a>`;
  }

  function refresh() { stats(); renderRecs(); renderTracker(); }
  wireCards($('#rec-grid'), refresh);
  $('#rec-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; shown = 6; renderRecs(); } });
  $('#rec-more').addEventListener('click', () => { shown += 6; renderRecs(); });
  $('#track-list').addEventListener('change', (e) => {
    const id = e.target.dataset.track; if (!id) return;
    Tracker.set(id, e.target.value || null); refresh();
  });
  $('#docs-list').addEventListener('change', (e) => { if (e.target.dataset.doc) { Docs.toggle(e.target.dataset.doc); renderDocs(); } });
  $('#side-logout').addEventListener('click', (e) => { e.preventDefault(); Auth.logout().then(() => { location.href = 'index.html'; }); });

  refresh(); renderDocs(); renderPortal(); renderOthers();
}

/* =========================================================
   SCHOLARSHIPS PAGE (search + filters)
   ========================================================= */
function initScholarshipsPage() {
  if (!Auth.require() || !Auth.requireProfile()) return;
  const p = Auth.user().profile;
  const params = new URLSearchParams(location.search);
  const grid = $('#match-grid'), count = $('#results-count-num'), none = $('#no-results');
  const search = $('#search-box'), eligible = $('#only-eligible'), stateSel = $('#filter-state');

  stateSel.innerHTML = '<option value="">All states</option>' + STATES.map((s) => `<option${s === p.state ? ' selected' : ''}>${esc(s)}</option>`).join('');
  // Pre-tick the types the student chose at onboarding (unless coming from "browse others")
  if (!params.has('all')) $$('input[data-group="type"]').forEach((i) => { i.checked = p.types.includes(i.value); });

  function tagsOf(s) {
    const t = [];
    if (s.gender === 'female') t.push('women');
    if (s.cats && s.cats.some((c) => ['sc', 'st', 'obc'].includes(c))) t.push('reserved');
    if (s.req.includes('minority')) t.push('minority');
    if (s.req.includes('pwd')) t.push('pwd');
    if (s.inc != null && s.inc <= 8) t.push('income');
    return t;
  }

  function render() {
    const active = { type: [], field: [], level: [], tag: [] };
    $$('.filter-panel input[type="checkbox"]').forEach((i) => { if (i.checked && active[i.dataset.group]) active[i.dataset.group].push(i.value); });
    const q = search.value.trim().toLowerCase();
    const onlyMe = eligible.checked; const st = stateSel.value;

    const rows = SCHOLARSHIPS.map((s) => ({ s, m: evaluate(s, p) })).filter(({ s, m }) => {
      if (onlyMe && !m) return false;
      if (st && s.states && !s.states.includes(st)) return false;
      if (active.type.length && !active.type.includes(s.type)) return false;
      if (active.field.length && !(s.fields === 'any' || active.field.some((f) => s.fields.includes(f)))) return false;
      if (active.level.length && !active.level.some((l) => s.levels.includes(l))) return false;
      if (active.tag.length) { const t = tagsOf(s); if (!active.tag.every((x) => t.includes(x))) return false; }
      if (q && !(s.name + ' ' + s.org + ' ' + s.note).toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => ((b.m ? b.m.score : 0) - (a.m ? a.m.score : 0)) || a.s.name.localeCompare(b.s.name));

    grid.innerHTML = rows.map(({ s, m }) => cardHTML(s, m)).join('');
    count.textContent = rows.length;
    none.style.display = rows.length ? 'none' : 'block';
  }

  $$('.filter-panel input, .filter-panel select, #search-box').forEach((el) => el.addEventListener(el.id === 'search-box' ? 'input' : 'change', render));
  $('#clear-filters').addEventListener('click', () => {
    $$('.filter-panel input[type="checkbox"]').forEach((i) => { if (i.id !== 'only-eligible') i.checked = false; });
    stateSel.value = p.state; search.value = ''; render();
  });
  wireCards(grid, render);
  render();
}

/* =========================================================
   HOME PAGE bits
   ========================================================= */
function initHome() {
  const n = $('#stat-count'); if (n) n.textContent = SCHOLARSHIPS.length + '+';
  const cs = $$('.cta-account'); // swap CTAs for logged-in users
  if (Auth.isLoggedIn()) cs.forEach((a) => { a.href = 'dashboard.html'; a.textContent = 'Go to my dashboard'; });
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  try { await Auth.ready(); } catch (e) { console.error('Firebase init failed:', e); }
  renderNav();
  const page = document.body.dataset.page;
  if (page === 'auth') initAuthPage();
  if (page === 'onboarding') initOnboarding();
  if (page === 'dashboard') initDashboard();
  if (page === 'scholarships') initScholarshipsPage();
  if (page === 'home') initHome();
});
