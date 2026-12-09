(() => {
  'use strict';

  const STORE_KEY = 'workout-log-v1';
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const ICON = {
    check: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>',
    tabWorkout: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/></svg>',
    tabHistory: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    tabExercises: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor"/></svg>',
    tabSettings: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  };

  // ---------------------------------------------------------------- storage

  let storageWarned = false;

  function freshDb() {
    return {
      version: 1,
      exercises: BUILTIN_EXERCISES.map((e) => ({ id: e.id, name: e.name, group: e.group })),
      templates: clone(DEFAULT_TEMPLATES),
      workouts: buildSeedWorkouts(),
      active: null,
      settings: { rest: 60, sound: true, wake: true, hideInstall: false },
    };
  }

  function normalize(d) {
    const f = freshDb();
    d.version = 1;
    d.settings = Object.assign(f.settings, d.settings || {});
    d.exercises = Array.isArray(d.exercises) ? d.exercises : f.exercises;
    for (const b of f.exercises) if (!d.exercises.some((e) => e.id === b.id)) d.exercises.push(b);
    d.templates = Array.isArray(d.templates) ? d.templates : f.templates;
    d.workouts = Array.isArray(d.workouts) ? d.workouts : [];
    d.active = d.active || null;
    return d;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.workouts)) return normalize(d);
      }
    } catch (e) { /* fall through to a fresh start */ }
    return freshDb();
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(db));
    } catch (e) {
      if (!storageWarned) {
        storageWarned = true;
        toast('Could not save. Your phone storage may be full.');
      }
    }
  }

  let db = load();
  save();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // ---------------------------------------------------------------- helpers

  const exById = (id) => db.exercises.find((e) => e.id === id) || { id, name: 'Unknown exercise', group: 'legs' };
  const exInfo = (id) => BUILTIN_EXERCISES.find((e) => e.id === id);
  const groupName = (g) => (GROUPS.find((x) => x.id === g) || { name: 'Other' }).name;
  const toNum = (v) => {
    const n = parseFloat(String(v).replace(',', '.'));
    return isFinite(n) ? n : 0;
  };
  const fmtW = (w) => {
    const n = Number(w);
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
  };
  const fmtSet = (s) => `${fmtW(s.w)} lb × ${s.r}`;
  const fmtDate = (ms, opts) =>
    new Date(ms).toLocaleDateString(undefined, opts || { weekday: 'short', month: 'short', day: 'numeric' });
  const fmtTime = (ms) => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const fmtDur = (ms) => {
    const m = Math.max(1, Math.round(ms / 60000));
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
  };
  const fmtClock = (sec) => {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  };
  function relDay(ms) {
    const a = new Date(); a.setHours(0, 0, 0, 0);
    const b = new Date(ms); b.setHours(0, 0, 0, 0);
    const n = Math.round((a - b) / 86400000);
    if (n <= 0) return 'Today';
    if (n === 1) return 'Yesterday';
    if (n < 7) return `${n} days ago`;
    return fmtDate(ms, { month: 'short', day: 'numeric' });
  }
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  const sortedWorkouts = () => db.workouts.slice().sort((a, b) => b.start - a.start);

  function sessionsFor(exId) {
    const out = [];
    for (const w of sortedWorkouts()) {
      const sets = w.exercises.filter((e) => e.exId === exId).flatMap((e) => e.sets);
      if (sets.length) out.push({ w, sets });
    }
    return out;
  }

  function prevSets(exId, beforeMs, excludeId) {
    for (const w of sortedWorkouts()) {
      if (w.id === excludeId) continue;
      if (beforeMs && w.start >= beforeMs) continue;
      const e = w.exercises.find((x) => x.exId === exId);
      if (e && e.sets.length) return e.sets;
    }
    return [];
  }

  const better = (a, b) => !b || a.w > b.w || (a.w === b.w && a.r > b.r);
  const bestSet = (sets) => sets.reduce((b, s) => (better(s, b) ? s : b), null);

  // ---------------------------------------------------------------- UI state

  const ui = { tab: 'workout', stack: [], editorOpen: false, tabScroll: {} };
  let ed = null; // { mode: 'live' | 'edit', w, origId }

  function render() {
    const page = ui.stack[ui.stack.length - 1];
    $('#view').innerHTML = page ? renderPage(page) : renderTab(ui.tab);
    renderTabbar();
    renderMini();
  }

  function go(page) {
    ui.stack.push(Object.assign({ scroll: window.scrollY }, page));
    render();
    window.scrollTo(0, 0);
  }

  function back() {
    const p = ui.stack.pop();
    render();
    window.scrollTo(0, p ? p.scroll : 0);
  }

  function header(title, opts = {}) {
    return `<header class="top">
      ${opts.back ? `<button class="back" data-act="back" aria-label="Back">${ICON.back}<span>Back</span></button>` : ''}
      <h1>${esc(title)}</h1>
      ${opts.right || ''}
    </header>`;
  }

  // ---------------------------------------------------------------- tabs

  function renderTabbar() {
    const tabs = [
      ['workout', 'Workout', ICON.tabWorkout],
      ['history', 'History', ICON.tabHistory],
      ['exercises', 'Exercises', ICON.tabExercises],
      ['settings', 'Settings', ICON.tabSettings],
    ];
    const cur = ui.stack.length ? null : ui.tab;
    $('#tabbar').innerHTML = tabs
      .map(([id, label, icon]) =>
        `<button class="tab ${ui.tab === id ? 'on' : ''}" data-act="tab" data-tab="${id}" ${cur === id ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></button>`)
      .join('');
  }

  function renderMini() {
    const el = $('#mini');
    if (!db.active || ui.editorOpen) {
      el.hidden = true;
      document.body.classList.remove('has-mini');
      return;
    }
    el.hidden = false;
    document.body.classList.add('has-mini');
    el.innerHTML = `<button class="mini-bar" data-act="open-editor">
      <span class="mini-dot"></span>
      <span class="mini-text"><strong>${esc(db.active.name)}</strong> · <span id="mini-time">${fmtClock((Date.now() - db.active.start) / 1000)}</span></span>
      <span class="mini-rest" id="mini-rest"></span>
      <span class="mini-open">Open</span>
    </button>`;
    tick();
  }

  function renderTab(tab) {
    if (tab === 'history') return renderHistoryTab();
    if (tab === 'exercises') return renderExercisesTab();
    if (tab === 'settings') return renderSettingsTab();
    return renderWorkoutTab();
  }

  function isStandalone() {
    return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  }

  function renderWorkoutTab() {
    const lastFor = (tpl) => {
      const w = sortedWorkouts().find((x) => x.templateId === tpl.id);
      return w ? `Last done: ${relDay(w.start)}` : 'Not done yet';
    };
    const install = !isStandalone() && !db.settings.hideInstall
      ? `<div class="card install">
          <h3>Put this app on your Home Screen</h3>
          <p>In Safari, tap the <strong>Share</strong> button <span class="share-ic" aria-hidden="true">⬆</span>, then <strong>Add to Home Screen</strong>. It will open like a normal app and work without internet.</p>
          <button class="link" data-act="hide-install">Hide this</button>
        </div>`
      : '';
    const active = db.active
      ? `<button class="card resume" data-act="open-editor">
          <span class="label">Workout in progress</span>
          <strong>${esc(db.active.name)}</strong>
          <span class="btn primary">Continue workout</span>
        </button>`
      : '';
    return `${header('Workout')}
      <main class="pad">
        ${install}
        ${active}
        <h2 class="section">My routines</h2>
        ${db.templates.map((t) => `
          <button class="card tpl" data-act="tpl-preview" data-id="${t.id}">
            <div class="tpl-head"><h3>${esc(t.name)}</h3><span class="muted small">${lastFor(t)}</span></div>
            <p class="muted">${t.exIds.map((id) => esc(exById(id).name)).join(', ')}</p>
          </button>`).join('')}
        <button class="btn block soft" data-act="start-empty">Start an empty workout</button>
      </main>`;
  }

  function renderHistoryTab() {
    const ws = sortedWorkouts();
    if (!ws.length) {
      return `${header('History')}<main class="pad"><p class="empty">No workouts yet. Finished workouts will show up here.</p></main>`;
    }
    let html = '', month = '';
    for (const w of ws) {
      const m = fmtDate(w.start, { month: 'long', year: 'numeric' });
      if (m !== month) { month = m; html += `<h2 class="section">${esc(m)}</h2>`; }
      html += workoutCard(w);
    }
    return `${header('History')}<main class="pad">${html}</main>`;
  }

  function workoutCard(w) {
    return `<button class="card wcard" data-act="open-workout" data-id="${w.id}">
      <div class="tpl-head"><h3>${esc(w.name)}</h3>${ICON.chev}</div>
      <p class="muted small">${fmtDate(w.start, { weekday: 'long', month: 'long', day: 'numeric' })} · ${fmtDur(w.end - w.start)}</p>
      <div class="wlines">
        <div class="wline head"><span>Exercise</span><span>Best set</span></div>
        ${w.exercises.map((e) => `<div class="wline"><span>${e.sets.length} × ${esc(exById(e.exId).name)}</span><span>${fmtSet(bestSet(e.sets))}</span></div>`).join('')}
      </div>
    </button>`;
  }

  function renderExercisesTab() {
    const groups = GROUPS.map((g) => {
      const list = db.exercises.filter((e) => e.group === g.id);
      if (!list.length) return '';
      return `<h2 class="section">${esc(g.name)}</h2>
        <div class="list">${list.map((e) => {
          const s = sessionsFor(e.id)[0];
          const sub = s ? `Last: ${relDay(s.w.start)} · ${fmtSet(bestSet(s.sets))}` : 'Not done yet';
          return `<button class="row" data-act="open-exercise" data-id="${e.id}">
            <span class="thumb">${Figures.render(e.id, { noArrows: true })}</span>
            <span class="row-text"><strong>${esc(e.name)}</strong><span class="muted small">${sub}</span></span>
            ${ICON.chev}
          </button>`;
        }).join('')}</div>`;
    }).join('');
    return `${header('Exercises', { right: '<button class="hdr-btn" data-act="new-exercise">+ New</button>' })}
      <main class="pad">${groups}</main>`;
  }

  function renderSettingsTab() {
    const s = db.settings;
    const restLabel = s.rest ? fmtClock(s.rest) : 'Off';
    return `${header('Settings')}
      <main class="pad">
        <h2 class="section">Rest timer</h2>
        <div class="card">
          <p class="muted">Starts when you tick off a set.</p>
          <div class="stepper">
            <button class="round" data-act="rest-set" data-d="-15" aria-label="15 seconds less">−</button>
            <div class="stepper-val">${restLabel}</div>
            <button class="round" data-act="rest-set" data-d="15" aria-label="15 seconds more">+</button>
          </div>
          <label class="toggle"><span>Play a sound when rest is over</span>
            <input type="checkbox" data-setting="sound" ${s.sound ? 'checked' : ''}></label>
          <label class="toggle"><span>Keep screen on during a workout</span>
            <input type="checkbox" data-setting="wake" ${s.wake ? 'checked' : ''}></label>
          <button class="btn block soft" data-act="test-sound">Test the sound</button>
          <p class="muted small">If you can't hear it, check that the ring/silent switch on the side of the phone isn't set to silent, and turn the volume up.</p>
        </div>

        <h2 class="section">Backup</h2>
        <div class="card">
          <p class="muted">Your workouts are stored only on this phone. Save a backup now and then, for example to iCloud Drive or by emailing it to yourself.</p>
          <button class="btn block primary" data-act="export">Save a backup</button>
          <button class="btn block soft" data-act="import">Restore from a backup</button>
          <input type="file" id="import-file" accept=".json,application/json" hidden>
        </div>

        <h2 class="section">About</h2>
        <div class="card">
          <p class="muted">${plural(db.workouts.length, 'workout')} saved.</p>
          ${!isStandalone() ? '<p class="muted">To install: open this page in Safari, tap Share, then Add to Home Screen.</p>' : ''}
        </div>
      </main>`;
  }

  // ---------------------------------------------------------------- pages

  function renderPage(p) {
    if (p.type === 'exercise') return renderExercisePage(p);
    if (p.type === 'workout') return renderWorkoutPage(p);
    return '';
  }

  function renderExercisePage(p) {
    const ex = exById(p.id);
    const sub = p.sub || 'about';
    const tabs = [['about', 'About'], ['history', 'History'], ['progress', 'Progress']]
      .map(([id, label]) => `<button class="seg-btn ${sub === id ? 'on' : ''}" data-act="ex-sub" data-sub="${id}">${label}</button>`)
      .join('');
    let body = '';
    if (sub === 'about') body = exAbout(ex);
    else if (sub === 'history') body = exHistory(ex);
    else body = exProgress(ex);
    return `${header(ex.name, { back: true })}
      <div class="seg-wrap"><div class="seg">${tabs}</div></div>
      <main class="pad">${body}</main>`;
  }

  function exAbout(ex) {
    const info = exInfo(ex.id);
    const pic = `<div class="card fig-card">${Figures.render(ex.id)}</div>`;
    if (!info) {
      const used = sessionsFor(ex.id).length > 0;
      return `${pic}<p class="muted center">There's no picture for this exercise.</p>
        <div class="card"><p class="muted">Group: ${esc(groupName(ex.group))}</p>
        ${used ? '' : `<button class="btn block danger-soft" data-act="delete-exercise" data-id="${ex.id}">Delete this exercise</button>`}</div>`;
    }
    return `${pic}
      <p class="muted center small">Faded figure = start position · Solid figure = end position</p>
      <div class="card">
        <h3>How to do it</h3>
        <ol class="tips">${info.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
        <p class="muted"><strong>Works:</strong> ${esc(info.muscles)}</p>
        <p class="muted small">Move slowly and breathe steadily. Stop if anything hurts sharply.</p>
      </div>`;
  }

  function exHistory(ex) {
    const ss = sessionsFor(ex.id);
    if (!ss.length) return '<p class="empty">No history yet. It will show up here after you finish a workout with this exercise.</p>';
    return ss.map(({ w, sets }) => {
      const best = bestSet(sets);
      return `<div class="card">
        <div class="tpl-head"><h3>${fmtDate(w.start, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</h3><span class="muted small">${esc(w.name)}</span></div>
        <div class="sets">${sets.map((s, i) => `<div class="setline ${s === best ? 'best' : ''}"><span class="setno">${i + 1}</span><span>${fmtSet(s)}</span></div>`).join('')}</div>
      </div>`;
    }).join('');
  }

  function exProgress(ex) {
    const ss = sessionsFor(ex.id).reverse();
    if (!ss.length) return '<p class="empty">No history yet.</p>';
    const all = ss.flatMap((x) => x.sets);
    const best = bestSet(all);
    const maxW = Math.max(...all.map((s) => s.w));
    const maxR = Math.max(...all.map((s) => s.r));
    const useReps = maxW === 0;
    const points = ss.map(({ w, sets }) => ({
      t: w.start,
      v: useReps ? Math.max(...sets.map((s) => s.r)) : Math.max(...sets.map((s) => s.w)),
    }));
    return `<div class="stats">
        <div class="stat"><span class="muted small">Heaviest weight</span><strong>${fmtW(maxW)} lb</strong></div>
        <div class="stat"><span class="muted small">Best set</span><strong>${fmtSet(best)}</strong></div>
        <div class="stat"><span class="muted small">Most reps</span><strong>${maxR}</strong></div>
        <div class="stat"><span class="muted small">Times done</span><strong>${ss.length}</strong></div>
      </div>
      <div class="card">
        <h3>${useReps ? 'Most reps each time' : 'Heaviest weight each time'}</h3>
        ${points.length < 2 ? '<p class="muted">Do this exercise one more time to see a chart.</p>' : chart(points, useReps ? '' : ' lb')}
      </div>`;
  }

  function chart(points, unit) {
    const W = 340, H = 200, L = 40, R = 16, T = 26, B = 34;
    const vals = points.map((p) => p.v);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (lo === hi) { lo = Math.max(0, lo - 5); hi = hi + 5; }
    const pad = (hi - lo) * 0.15;
    lo = Math.max(0, lo - pad); hi = hi + pad;
    const x = (i) => L + (points.length === 1 ? 0 : (i * (W - L - R)) / (points.length - 1));
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const grid = [lo, (lo + hi) / 2, hi].map((v) =>
      `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="axis">${Math.round(v)}</text>`).join('');
    const line = points.map((p, i) => `${x(i)},${y(p.v)}`).join(' ');
    const showLabels = points.length <= 12;
    const dots = points.map((p, i) =>
      `<circle cx="${x(i)}" cy="${y(p.v)}" r="5" class="dot"/>` +
      (showLabels ? `<text x="${x(i)}" y="${y(p.v) - 10}" text-anchor="middle" class="val">${fmtW(p.v)}</text>` : '')).join('');
    const d0 = fmtDate(points[0].t, { month: 'short', day: 'numeric' });
    const d1 = fmtDate(points[points.length - 1].t, { month: 'short', day: 'numeric' });
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Progress chart">
      ${grid}
      <polyline points="${line}" class="line"/>
      ${dots}
      <text x="${L}" y="${H - 8}" class="axis">${d0}</text>
      <text x="${W - R}" y="${H - 8}" text-anchor="end" class="axis">${d1}</text>
    </svg><p class="muted small center">${unit ? 'Pounds' : 'Reps'} per workout, oldest to newest</p>`;
  }

  function renderWorkoutPage(p) {
    const w = db.workouts.find((x) => x.id === p.id);
    if (!w) return `${header('Workout', { back: true })}<main class="pad"><p class="empty">This workout was deleted.</p></main>`;
    const total = w.exercises.reduce((n, e) => n + e.sets.reduce((m, s) => m + s.w * s.r, 0), 0);
    const sets = w.exercises.reduce((n, e) => n + e.sets.length, 0);
    return `${header(w.name, { back: true })}
      <main class="pad">
        <p class="muted">${fmtDate(w.start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} at ${fmtTime(w.start)}</p>
        <div class="stats">
          <div class="stat"><span class="muted small">Time</span><strong>${fmtDur(w.end - w.start)}</strong></div>
          <div class="stat"><span class="muted small">Sets</span><strong>${sets}</strong></div>
          <div class="stat wide"><span class="muted small">Total lifted</span><strong>${Math.round(total).toLocaleString()} lb</strong></div>
        </div>
        ${w.exercises.map((e) => `<div class="card">
          <button class="ex-link" data-act="open-exercise" data-id="${e.exId}"><h3>${esc(exById(e.exId).name)}</h3>${ICON.chev}</button>
          <div class="sets">${e.sets.map((s, i) => `<div class="setline"><span class="setno">${i + 1}</span><span>${fmtSet(s)}</span></div>`).join('')}</div>
        </div>`).join('')}
        <button class="btn block primary" data-act="repeat-workout" data-id="${w.id}">Do this workout again</button>
        <button class="btn block soft" data-act="edit-workout" data-id="${w.id}">Edit workout</button>
        <button class="btn block danger-soft" data-act="delete-workout" data-id="${w.id}">Delete workout</button>
      </main>`;
  }

  // ---------------------------------------------------------------- sheets

  let sheetActions = [];
  let sheetGen = 0;

  function openSheet({ title, body = '', actions = [] }) {
    sheetGen++;
    sheetActions = actions;
    $('#sheet-root').innerHTML = `<div class="sheet-bg" data-act="sheet-close"></div>
      <div class="sheet" role="dialog" aria-modal="true">
        <div class="grab"></div>
        ${title ? `<h2>${esc(title)}</h2>` : ''}
        <div class="sheet-body">${body}</div>
        <div class="sheet-actions">
          ${actions.map((a, i) => `<button class="btn block ${a.cls || 'soft'}" data-act="sheet-btn" data-idx="${i}">${esc(a.label)}</button>`).join('')}
        </div>
      </div>`;
    document.body.classList.add('sheet-open');
  }

  function closeSheet() {
    $('#sheet-root').innerHTML = '';
    sheetActions = [];
    document.body.classList.remove('sheet-open');
  }

  function confirmSheet(title, msg, okLabel, okCls, fn) {
    openSheet({
      title,
      body: msg ? `<p>${esc(msg)}</p>` : '',
      actions: [{ label: okLabel, cls: okCls, fn }, { label: 'Cancel', cls: 'soft' }],
    });
  }

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ---------------------------------------------------------------- starting workouts

  function newEntry(exId) {
    const n = prevSets(exId).length || 2;
    return { exId, sets: Array.from({ length: n }, () => ({ w: '', r: '', done: false })) };
  }

  function startWorkout(name, exIds, templateId) {
    const go = () => {
      db.active = {
        id: uid(),
        name,
        templateId: templateId || null,
        start: Date.now(),
        end: null,
        rest: null,
        exercises: exIds.map(newEntry),
      };
      save();
      closeSheet();
      openLive();
    };
    if (db.active) {
      openSheet({
        title: 'A workout is already going',
        body: `<p>You already started "${esc(db.active.name)}". Do you want to continue it, or throw it away and start "${esc(name)}"?</p>`,
        actions: [
          { label: 'Continue current workout', cls: 'primary', fn: openLive },
          { label: 'Discard it and start new', cls: 'danger-soft', fn: () => { db.active = null; go(); return false; } },
          { label: 'Cancel', cls: 'soft' },
        ],
      });
      return;
    }
    go();
  }

  function templatePreview(id) {
    const t = db.templates.find((x) => x.id === id);
    if (!t) return;
    const lines = t.exIds.map((exId) => {
      const prev = prevSets(exId);
      const best = prev.length ? fmtSet(bestSet(prev)) : '—';
      return `<div class="wline"><span>${esc(exById(exId).name)}</span><span class="muted">${best}</span></div>`;
    }).join('');
    openSheet({
      title: t.name,
      body: `<div class="wlines"><div class="wline head"><span>Exercise</span><span>Last time best</span></div>${lines}</div>`,
      actions: [
        { label: 'Start workout', cls: 'primary', fn: () => { startWorkout(t.name, t.exIds, t.id); return false; } },
        { label: 'Cancel', cls: 'soft' },
      ],
    });
  }

  // ---------------------------------------------------------------- workout editor

  function openLive() {
    if (!db.active) return;
    ed = { mode: 'live', w: db.active, origId: null };
    ui.editorOpen = true;
    closeSheet();
    renderEditor();
    renderMini();
    updateWake();
  }

  function openEdit(id) {
    const orig = db.workouts.find((x) => x.id === id);
    if (!orig) return;
    const w = clone(orig);
    w.exercises.forEach((e) => e.sets.forEach((s) => { s.w = fmtW(s.w); s.r = String(s.r); s.done = true; }));
    ed = { mode: 'edit', w, origId: id };
    ui.editorOpen = true;
    renderEditor();
    renderMini();
  }

  function closeEditor() {
    ui.editorOpen = false;
    ed = null;
    renderEditor();
    render();
    updateWake();
  }

  function renderEditor() {
    const el = $('#editor');
    if (!ui.editorOpen || !ed) {
      el.hidden = true;
      el.innerHTML = '';
      document.body.classList.remove('editor-open');
      return;
    }
    const live = ed.mode === 'live';
    const w = ed.w;
    el.hidden = false;
    document.body.classList.add('editor-open');
    el.innerHTML = `
      <header class="ed-top">
        ${live
          ? `<button class="icon-btn" data-act="minimize" aria-label="Minimize">${ICON.down}</button>`
          : '<button class="hdr-btn" data-act="edit-cancel">Cancel</button>'}
        <div class="ed-title">
          <strong>${esc(live ? w.name : 'Edit workout')}</strong>
          ${live ? `<span id="elapsed" class="muted">${fmtClock((Date.now() - w.start) / 1000)}</span>` : `<span class="muted">${esc(w.name)}</span>`}
        </div>
        <button class="btn primary small" data-act="${live ? 'finish' : 'edit-save'}">${live ? 'Finish' : 'Save'}</button>
      </header>
      <div class="ed-body" id="ed-body">
        ${live ? '' : `<label class="date-row"><span>Date</span><input type="date" id="ed-date" value="${dateInputValue(w.start)}"></label>`}
        <div id="ed-list"></div>
        <button class="btn block soft" data-act="ed-add-ex">+ Add exercise</button>
        ${live ? '<button class="btn block danger-soft" data-act="cancel-workout">Cancel workout</button>' : ''}
        <div class="ed-spacer"></div>
      </div>
      ${live ? `<div class="restbar" id="restbar" hidden>
        <div class="rest-fill" id="rest-fill"></div>
        <button class="rest-btn" data-act="rest-adj" data-d="-15">−15</button>
        <div class="rest-mid"><span class="small">Rest</span><strong id="rest-time">0:00</strong></div>
        <button class="rest-btn" data-act="rest-adj" data-d="15">+15</button>
        <button class="rest-btn skip" data-act="rest-skip">Skip</button>
      </div>` : ''}`;
    renderEditorList();
    updateRest();
  }

  function dateInputValue(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function edPrev(exId) {
    return ed.mode === 'live' ? prevSets(exId, null, ed.w.id) : prevSets(exId, ed.w.start, ed.origId);
  }

  // The grey hint shown in an empty box: last time's numbers, or the set above.
  function placeholder(ei, si) {
    const e = ed.w.exercises[ei];
    const prev = edPrev(e.exId);
    if (prev[si]) return { w: fmtW(prev[si].w), r: String(prev[si].r) };
    if (si > 0) {
      const above = e.sets[si - 1];
      const ph = placeholder(ei, si - 1);
      return { w: above.w !== '' ? above.w : ph.w, r: above.r !== '' ? above.r : ph.r };
    }
    return { w: '', r: '' };
  }

  function renderEditorList() {
    const list = $('#ed-list');
    if (!list) return;
    const w = ed.w;
    if (!w.exercises.length) {
      list.innerHTML = '<p class="empty">Add an exercise to get started.</p>';
      return;
    }
    list.innerHTML = w.exercises.map((e, ei) => {
      const prev = edPrev(e.exId);
      const rows = e.sets.map((s, si) => {
        const ph = placeholder(ei, si);
        const p = prev[si];
        return `<div class="set-row ${s.done ? 'done' : ''}" data-ei="${ei}" data-si="${si}">
          <button class="set-num" data-act="ed-set-menu" aria-label="Set ${si + 1} options">${si + 1}</button>
          ${p ? `<button class="prev" data-act="ed-use-prev">${fmtW(p.w)} × ${p.r}</button>` : '<span class="prev none">—</span>'}
          <input class="num" data-field="w" inputmode="decimal" enterkeyhint="next" autocomplete="off" aria-label="Weight in pounds" placeholder="${esc(ph.w)}" value="${esc(s.w)}">
          <input class="num" data-field="r" inputmode="numeric" enterkeyhint="done" autocomplete="off" aria-label="Reps" placeholder="${esc(ph.r)}" value="${esc(s.r)}">
          <button class="check" data-act="ed-check" aria-label="${s.done ? 'Mark set not done' : 'Mark set done'}">${ICON.check}</button>
        </div>`;
      }).join('');
      return `<section class="ex-card">
        <div class="ex-head">
          <button class="ex-name" data-act="ed-ex-info" data-ei="${ei}">${esc(exById(e.exId).name)}</button>
          <button class="icon-btn" data-act="ed-ex-menu" data-ei="${ei}" aria-label="Exercise options">${ICON.more}</button>
        </div>
        <div class="set-row head"><span>Set</span><span>Previous</span><span>lbs</span><span>Reps</span><span class="ck">${ICON.check}</span></div>
        ${rows}
        <button class="add-set" data-act="ed-add-set" data-ei="${ei}">+ Add set</button>
      </section>`;
    }).join('');
  }

  function rowOf(el) {
    const row = el.closest('.set-row');
    return { ei: +row.dataset.ei, si: +row.dataset.si, row };
  }

  function persistEd() {
    if (ed && ed.mode === 'live') save();
  }

  function toggleSet(el) {
    const { ei, si, row } = rowOf(el);
    const s = ed.w.exercises[ei].sets[si];
    if (s.done) {
      s.done = false;
      persistEd();
      renderEditorList();
      return;
    }
    const ph = placeholder(ei, si);
    if (s.w === '') s.w = ph.w;
    if (s.r === '') s.r = ph.r;
    if (s.r === '' || toNum(s.r) <= 0) {
      row.classList.remove('shake');
      void row.offsetWidth;
      row.classList.add('shake');
      toast('Type in how many reps you did');
      return;
    }
    if (s.w === '') s.w = '0';
    s.done = true;
    persistEd();
    renderEditorList();
    if (ed.mode === 'live') {
      unlockAudio();
      startRest();
    }
  }

  function exerciseMenu(ei) {
    const e = ed.w.exercises[ei];
    const n = ed.w.exercises.length;
    const actions = [
      { label: 'Pictures & history', cls: 'soft', fn: () => showExerciseFromEditor(e.exId) },
    ];
    if (ei > 0) actions.push({ label: 'Move up', cls: 'soft', fn: () => moveEx(ei, -1) });
    if (ei < n - 1) actions.push({ label: 'Move down', cls: 'soft', fn: () => moveEx(ei, 1) });
    actions.push({ label: 'Remove exercise', cls: 'danger-soft', fn: () => { ed.w.exercises.splice(ei, 1); persistEd(); renderEditorList(); } });
    actions.push({ label: 'Cancel', cls: 'soft' });
    openSheet({ title: exById(e.exId).name, actions });
  }

  function moveEx(ei, d) {
    const arr = ed.w.exercises;
    [arr[ei], arr[ei + d]] = [arr[ei + d], arr[ei]];
    persistEd();
    renderEditorList();
  }

  function showExerciseFromEditor(exId) {
    if (ed.mode === 'live') {
      ui.editorOpen = false;
      renderEditor();
      updateWake();
    } else {
      // Editing a past workout: keep it open, show info in a sheet instead.
      const info = exInfo(exId);
      openSheet({
        title: exById(exId).name,
        body: `<div class="fig-card">${Figures.render(exId)}</div>${info ? `<ol class="tips">${info.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}`,
        actions: [{ label: 'Close', cls: 'soft' }],
      });
      return false;
    }
    ui.stack = [];
    go({ type: 'exercise', id: exId, sub: 'about' });
  }

  function exercisePicker(onPick) {
    const body = GROUPS.map((g) => {
      const list = db.exercises.filter((e) => e.group === g.id);
      if (!list.length) return '';
      return `<h3 class="pick-group">${esc(g.name)}</h3>${list.map((e) =>
        `<button class="row" data-act="pick-ex" data-id="${e.id}"><span class="thumb">${Figures.render(e.id, { noArrows: true })}</span><span class="row-text"><strong>${esc(e.name)}</strong></span></button>`).join('')}`;
    }).join('');
    pickHandler = onPick;
    openSheet({ title: 'Add exercise', body: `<div class="list picker">${body}</div>`, actions: [{ label: 'Cancel', cls: 'soft' }] });
  }
  let pickHandler = null;

  function finishLive() {
    const w = ed.w;
    let done = 0, unchecked = 0;
    for (const e of w.exercises) for (const s of e.sets) {
      if (s.done) done++;
      else if (s.w !== '' || s.r !== '') unchecked++;
    }
    if (!done) {
      confirmSheet('Nothing ticked off yet', 'No sets have been ticked off, so there is nothing to save. Throw this workout away?', 'Discard workout', 'danger', discardLive);
      return;
    }
    const msg = unchecked
      ? `${plural(unchecked, 'set')} with numbers ${unchecked === 1 ? "isn't" : "aren't"} ticked off and won't be saved.`
      : 'Save this workout to your history?';
    confirmSheet('Finish workout?', msg, 'Finish and save', 'primary', doFinish);
  }

  function cleanWorkout(w) {
    return {
      id: w.id,
      name: w.name,
      templateId: w.templateId || null,
      start: w.start,
      end: w.end,
      exercises: w.exercises
        .map((e) => ({ exId: e.exId, sets: e.sets.filter((s) => s.done).map((s) => ({ w: toNum(s.w), r: Math.round(toNum(s.r)) })) }))
        .filter((e) => e.sets.length),
    };
  }

  function doFinish() {
    const w = ed.w;
    w.end = Date.now();
    const clean = cleanWorkout(w);
    const records = [];
    for (const e of clean.exercises) {
      const before = sessionsFor(e.exId).flatMap((x) => x.sets);
      if (!before.length) continue;
      const oldBest = bestSet(before), newBest = bestSet(e.sets);
      if (better(newBest, oldBest)) records.push(`${exById(e.exId).name}: ${fmtSet(newBest)}`);
    }
    db.workouts.push(clean);
    db.active = null;
    save();
    ui.tab = 'history';
    ui.stack = [];
    closeEditor();
    const sets = clean.exercises.reduce((n, e) => n + e.sets.length, 0);
    const total = clean.exercises.reduce((n, e) => n + e.sets.reduce((m, s) => m + s.w * s.r, 0), 0);
    openSheet({
      title: 'Well done!',
      body: `<div class="done-hero">${ICON.trophy}<p><strong>${esc(clean.name)}</strong> saved.</p></div>
        <div class="stats">
          <div class="stat"><span class="muted small">Time</span><strong>${fmtDur(clean.end - clean.start)}</strong></div>
          <div class="stat"><span class="muted small">Sets</span><strong>${sets}</strong></div>
          <div class="stat wide"><span class="muted small">Total lifted</span><strong>${Math.round(total).toLocaleString()} lb</strong></div>
        </div>
        ${records.length ? `<h3>New personal bests</h3><ul class="records">${records.map((r) => `<li>${ICON.trophy}<span>${esc(r)}</span></li>`).join('')}</ul>` : ''}`,
      actions: [{ label: 'Close', cls: 'primary' }],
    });
  }

  function discardLive() {
    db.active = null;
    save();
    closeEditor();
  }

  function saveEdit() {
    const w = ed.w;
    const dateEl = $('#ed-date');
    if (dateEl && dateEl.value) {
      const [y, m, d] = dateEl.value.split('-').map(Number);
      const s = new Date(w.start);
      const ns = new Date(y, m - 1, d, s.getHours(), s.getMinutes()).getTime();
      w.end = ns + (w.end - w.start);
      w.start = ns;
    }
    const clean = cleanWorkout(w);
    if (!clean.exercises.length) {
      confirmSheet('No sets left', 'This workout has no ticked-off sets. Delete it from your history?', 'Delete workout', 'danger', () => {
        db.workouts = db.workouts.filter((x) => x.id !== ed.origId);
        save();
        ui.stack = [];
        closeEditor();
      });
      return;
    }
    const i = db.workouts.findIndex((x) => x.id === ed.origId);
    if (i >= 0) db.workouts[i] = clean;
    save();
    closeEditor();
    toast('Workout saved');
  }

  // ---------------------------------------------------------------- rest timer

  function startRest() {
    const sec = db.settings.rest;
    if (!sec || !db.active) return;
    db.active.rest = { end: Date.now() + sec * 1000, total: sec };
    save();
    updateRest();
  }

  function adjustRest(d) {
    const r = db.active && db.active.rest;
    if (!r) return;
    r.end += d * 1000;
    r.total = Math.max(1, r.total + d);
    if (r.end <= Date.now()) db.active.rest = null;
    save();
    updateRest();
  }

  function stopRest() {
    if (db.active) db.active.rest = null;
    save();
    updateRest();
  }

  function updateRest() {
    const r = db.active && db.active.rest;
    const left = r ? (r.end - Date.now()) / 1000 : 0;
    const bar = $('#restbar');
    if (bar) {
      if (!r) bar.hidden = true;
      else {
        bar.hidden = false;
        $('#rest-time').textContent = fmtClock(Math.ceil(left));
        $('#rest-fill').style.width = Math.max(0, Math.min(100, (left / r.total) * 100)) + '%';
      }
    }
    const mr = $('#mini-rest');
    if (mr) mr.textContent = r ? 'Rest ' + fmtClock(Math.ceil(left)) : '';
    $('#editor').classList.toggle('resting', !!r);
  }

  function restDone(late) {
    if (!late) {
      beep();
      if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    }
    const f = $('#flash');
    f.hidden = false;
    f.innerHTML = '<div><strong>Rest is over</strong><span>Time for your next set</span><em>Tap to close</em></div>';
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { f.hidden = true; }, 5000);
  }
  let flashTimer;

  function tick() {
    const a = db.active;
    if (!a) return;
    const el = $('#elapsed');
    if (el) el.textContent = fmtClock((Date.now() - a.start) / 1000);
    const mt = $('#mini-time');
    if (mt) mt.textContent = fmtClock((Date.now() - a.start) / 1000);
    if (a.rest) {
      const over = Date.now() - a.rest.end;
      if (over >= 0) {
        a.rest = null;
        save();
        updateRest();
        restDone(over > 30000);
      } else updateRest();
    }
  }
  setInterval(tick, 250);

  // ---------------------------------------------------------------- sound & screen

  let actx = null;
  function unlockAudio() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state !== 'running') actx.resume();
    } catch (e) { actx = null; }
  }

  function beep() {
    if (!db.settings.sound) return;
    unlockAudio();
    if (!actx) return;
    const t0 = actx.currentTime + 0.05;
    [0, 0.4, 0.8].forEach((d, i) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = 'sine';
      o.frequency.value = i === 2 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.7, t0 + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.32);
      o.connect(g).connect(actx.destination);
      o.start(t0 + d);
      o.stop(t0 + d + 0.35);
    });
  }

  let wakeLock = null;
  async function updateWake() {
    const want = !!db.active && db.settings.wake && document.visibilityState === 'visible';
    if (want && !wakeLock && 'wakeLock' in navigator) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } catch (e) { wakeLock = null; }
    } else if (!want && wakeLock) {
      try { await wakeLock.release(); } catch (e) { /* ignore */ }
      wakeLock = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    updateWake();
    if (document.visibilityState === 'visible') tick();
  });

  // ---------------------------------------------------------------- backup

  async function exportData() {
    const data = Object.assign({}, db, { active: null });
    const json = JSON.stringify({ app: 'workout-log', exported: Date.now(), data });
    const name = `workout-backup-${dateInputValue(Date.now())}.json`;
    const file = new File([json], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Workout backup' });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  function importFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let d;
      try {
        const obj = JSON.parse(reader.result);
        d = obj && obj.data ? obj.data : obj;
        if (!d || !Array.isArray(d.workouts) || !Array.isArray(d.exercises)) throw new Error('bad');
      } catch (e) {
        toast("That file isn't a workout backup");
        return;
      }
      confirmSheet(
        'Restore backup?',
        `This replaces everything on this phone with the backup (${plural(d.workouts.length, 'workout')}).`,
        'Restore',
        'primary',
        () => {
          const keepActive = db.active;
          db = normalize(d);
          if (!db.active) db.active = keepActive;
          save();
          render();
          toast('Backup restored');
        }
      );
    };
    reader.readAsText(file);
  }

  // ---------------------------------------------------------------- new exercise

  function newExerciseSheet() {
    openSheet({
      title: 'New exercise',
      body: `<label class="field"><span>Name</span><input type="text" id="nx-name" autocomplete="off" placeholder="e.g. Wall push ups"></label>
        <label class="field"><span>Body part</span><select id="nx-group">${GROUPS.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></label>`,
      actions: [
        {
          label: 'Add exercise',
          cls: 'primary',
          fn: () => {
            const name = $('#nx-name').value.trim();
            if (!name) { toast('Type a name first'); return false; }
            db.exercises.push({ id: 'c-' + uid(), name, group: $('#nx-group').value, custom: true });
            save();
            render();
            toast('Exercise added');
          },
        },
        { label: 'Cancel', cls: 'soft' },
      ],
    });
    setTimeout(() => { const i = $('#nx-name'); if (i) i.focus(); }, 50);
  }

  // ---------------------------------------------------------------- events

  const ACTIONS = {
    tab: (t) => {
      ui.tab = t.dataset.tab;
      ui.stack = [];
      render();
      window.scrollTo(0, 0);
    },
    back: () => back(),
    'hide-install': () => { db.settings.hideInstall = true; save(); render(); },
    'tpl-preview': (t) => templatePreview(t.dataset.id),
    'start-empty': () => startWorkout('Workout', [], null),
    'open-editor': () => openLive(),
    'open-workout': (t) => go({ type: 'workout', id: t.dataset.id }),
    'open-exercise': (t) => go({ type: 'exercise', id: t.dataset.id, sub: 'about' }),
    'ex-sub': (t) => {
      ui.stack[ui.stack.length - 1].sub = t.dataset.sub;
      render();
    },
    'new-exercise': () => newExerciseSheet(),
    'delete-exercise': (t) => confirmSheet('Delete exercise?', 'It will be removed from your list.', 'Delete', 'danger', () => {
      const id = t.dataset.id;
      db.exercises = db.exercises.filter((e) => e.id !== id);
      db.templates.forEach((tp) => { tp.exIds = tp.exIds.filter((x) => x !== id); });
      save();
      back();
    }),
    'repeat-workout': (t) => {
      const w = db.workouts.find((x) => x.id === t.dataset.id);
      if (w) startWorkout(w.name, w.exercises.map((e) => e.exId), w.templateId);
    },
    'edit-workout': (t) => openEdit(t.dataset.id),
    'delete-workout': (t) => confirmSheet('Delete this workout?', 'It will be removed from your history. This cannot be undone.', 'Delete workout', 'danger', () => {
      db.workouts = db.workouts.filter((x) => x.id !== t.dataset.id);
      save();
      back();
      toast('Workout deleted');
    }),
    'rest-set': (t) => {
      db.settings.rest = Math.max(0, Math.min(600, db.settings.rest + Number(t.dataset.d)));
      save();
      render();
    },
    'test-sound': () => { unlockAudio(); beep(); },
    export: () => exportData(),
    import: () => $('#import-file').click(),

    // sheets
    'sheet-close': () => closeSheet(),
    'sheet-btn': (t) => {
      const gen = sheetGen;
      const a = sheetActions[+t.dataset.idx];
      const result = a && a.fn ? a.fn() : undefined;
      // Close unless the action asked to stay open or opened a different sheet.
      if (result !== false && gen === sheetGen) closeSheet();
    },
    'pick-ex': (t) => {
      const fn = pickHandler;
      closeSheet();
      if (fn) fn(t.dataset.id);
    },

    // editor
    minimize: () => {
      ui.editorOpen = false;
      renderEditor();
      render();
    },
    finish: () => finishLive(),
    'cancel-workout': () => confirmSheet('Cancel workout?', 'Everything in this workout will be thrown away.', 'Cancel workout', 'danger', discardLive),
    'edit-cancel': () => closeEditor(),
    'edit-save': () => saveEdit(),
    'ed-check': (t) => toggleSet(t),
    'ed-use-prev': (t) => {
      const { ei, si } = rowOf(t);
      const p = edPrev(ed.w.exercises[ei].exId)[si];
      if (!p) return;
      const s = ed.w.exercises[ei].sets[si];
      s.w = fmtW(p.w);
      s.r = String(p.r);
      persistEd();
      renderEditorList();
    },
    'ed-add-set': (t) => {
      const e = ed.w.exercises[+t.dataset.ei];
      e.sets.push({ w: '', r: '', done: false });
      persistEd();
      renderEditorList();
    },
    'ed-set-menu': (t) => {
      const { ei, si } = rowOf(t);
      openSheet({
        title: `Set ${si + 1}`,
        actions: [
          { label: 'Delete this set', cls: 'danger-soft', fn: () => { ed.w.exercises[ei].sets.splice(si, 1); persistEd(); renderEditorList(); } },
          { label: 'Cancel', cls: 'soft' },
        ],
      });
    },
    'ed-ex-menu': (t) => exerciseMenu(+t.dataset.ei),
    'ed-ex-info': (t) => showExerciseFromEditor(ed.w.exercises[+t.dataset.ei].exId),
    'ed-add-ex': () => exercisePicker((id) => {
      ed.w.exercises.push(newEntry(id));
      if (ed.mode === 'edit') ed.w.exercises[ed.w.exercises.length - 1].sets.forEach((s) => (s.done = false));
      persistEd();
      renderEditorList();
      const body = $('#ed-body');
      if (body) setTimeout(() => body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }), 30);
    }),
    'rest-adj': (t) => adjustRest(Number(t.dataset.d)),
    'rest-skip': () => stopRest(),
  };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const fn = ACTIONS[t.dataset.act];
    if (fn) {
      e.preventDefault();
      fn(t, e);
    }
  });

  $('#flash').addEventListener('click', () => { $('#flash').hidden = true; });

  // Typing weight / reps.
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.field && ed) {
      const { ei, si } = rowOf(t);
      let v = t.value;
      v = t.dataset.field === 'w' ? v.replace(',', '.').replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1') : v.replace(/\D/g, '');
      if (v !== t.value) t.value = v;
      ed.w.exercises[ei].sets[si][t.dataset.field] = v;
      persistEd();
      // Refresh grey hints in the rows below without redrawing the box being typed in.
      const e2 = ed.w.exercises[ei];
      for (let j = si + 1; j < e2.sets.length; j++) {
        const row = document.querySelector(`.set-row[data-ei="${ei}"][data-si="${j}"]`);
        if (!row) continue;
        const ph = placeholder(ei, j);
        row.querySelector('[data-field="w"]').placeholder = ph.w;
        row.querySelector('[data-field="r"]').placeholder = ph.r;
      }
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.setting) {
      db.settings[t.dataset.setting] = t.checked;
      save();
      updateWake();
    } else if (t.id === 'import-file' && t.files && t.files[0]) {
      importFile(t.files[0]);
      t.value = '';
    }
  });

  // Make sure sound can play later: iPhones only allow audio after a tap.
  document.addEventListener('pointerdown', () => { if (db.active) unlockAudio(); }, { passive: true });

  // ---------------------------------------------------------------- start

  render();
  if (db.active) updateRest();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
