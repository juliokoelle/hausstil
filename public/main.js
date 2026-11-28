(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The app serves this page at "/" (same origin). In the 8830 preview the data comes from the app on 3010.
  const APP = location.port === '8830' ? 'http://localhost:3010' : '';
  const HOSTS = ['qontext.ai', 'techeurope.io', 'starnotch.app', 'raycast.com'];

  /* ---------- small DOM helper, text only (data never goes through innerHTML) ---------- */
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
    return el;
  };
  const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ---------- Theme: System / Light / Dark, remembered ---------- */
  const themeBtns = $$('.theme button');
  const themeInd = document.querySelector('.theme .ind');
  const setTheme = (t, save) => {
    root.dataset.theme = t;
    themeBtns.forEach((b, i) => {
      const on = b.dataset.t === t;
      b.setAttribute('aria-pressed', on);
      if (on) themeInd.style.setProperty('--i', i);
    });
    if (save) { try { localStorage.setItem('hs-theme', t); } catch (e) {} }
  };
  setTheme(root.dataset.theme || 'system', false);
  themeBtns.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.t, true)));

  /* ---------- Brand data: live from the app, snapshot from 28 Nov as fallback ---------- */
  const BR = {};
  const url = (d, u) => (!u ? '' : /^(data:|https?:)/.test(u) ? u : d._base + u);
  const FORCE_SNAPSHOT = new URLSearchParams(location.search).has("snapshot");   // ?snapshot shows the 28 Nov snapshot, e.g. for a recording
  async function loadBrand(host) {
    try {
      if (FORCE_SNAPSHOT) throw new Error('snapshot');
      const r = await fetch(`${APP}/api/brands/${host}/summary`, { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      return Object.assign(d, { _live: true, _base: APP });
    } catch (e) {
      const r = await fetch(`/assets/snapshot/${host}.json`);
      const d = await r.json();
      return Object.assign(d, { _live: false, _base: '' });
    }
  }
  const logoEl = (d, cls) => (d && d.logo ? h('img', { src: url(d, d.logo), alt: `${d.name} logo`, class: cls, loading: 'lazy' }) : null);
  const bgOf = (d) => { const c = (d && d.colors || []).find((x) => x.role === 'background'); return c ? c.hex : '#ffffff'; };
  const tileFor = (el, d) => { if (!el || !d) return; const bg = bgOf(d); el.style.setProperty('--lbg', bg); el.style.setProperty('--lfg', inkOn(bg)); };
  const accentOf = (d) => {
    const c = (d.colors || []);
    const pick = c.find((x) => x.role === 'accent' && !/^#(f|e)/i.test(x.hex)) || c.find((x) => x.role === 'primary') || c.find((x) => x.role === 'accent') || c[0];
    return pick ? pick.hex : '#3a2bd8';
  };
  const inkOn = (hex) => {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return L > 0.6 ? '#111' : '#fff';
  };
  const chosenOf = (d) => {
    const ch = d.characters || [];
    const m = d.mascot && d.mascot.name;
    const hit = [...ch].reverse().find((c) => c.name === m);
    return hit ? { name: hit.name, image: url(d, hit.image), char: hit } : (d.mascot ? { name: d.mascot.name, image: url(d, d.mascot.image) } : null);
  };

  /* ---------- Hero: typing loop, the aura takes each brand's colors ---------- */
  const PALETTES = {
    inherit: { dots: ['#3a2bd8', '#ff4a2e', '#ffd8c4'] },
    'qontext.ai': { dots: ['#412bcf', '#717680', '#fafafa'] },
    'techeurope.io': { dots: ['#09090b', '#22c55e', '#ffffff'] },
    'starnotch.app': { dots: ['#3050ff', '#aa59ff', '#e246c4'] },
    'raycast.com': { dots: ['#ff6363', '#e6e6e6', '#07080a'] },
  };
  const pals = $$('.hero .pal');
  const legendText = document.querySelector('.legend-text');
  const legendDots = $$('.legend .dots i');
  const legendLogo = document.querySelector('.legend-logo');
  let current = 'inherit';
  const setLegend = (key) => {
    legendText.textContent = '';
    if (key === 'inherit') legendText.append('Colors: ', h('b', {}, 'inherit.'));
    else legendText.append('Colors read from ', h('b', {}, key));
    legendLogo.textContent = '';
    const lg = key !== 'inherit' && BR[key] ? logoEl(BR[key]) : null;
    if (lg) { legendLogo.append(lg); tileFor(legendLogo, BR[key]); }
    legendLogo.classList.toggle('on', !!lg);
  };
  const showPalette = (key) => {
    if (!PALETTES[key] || key === current) return;
    current = key;
    pals.forEach((p) => p.classList.toggle('on', p.dataset.p === key));
    legendText.style.opacity = 0;
    setTimeout(() => { setLegend(key); legendText.style.opacity = 1; }, reduce ? 0 : 220);
    PALETTES[key].dots.forEach((c, i) => { legendDots[i].style.backgroundColor = c; });
  };

  const form = document.querySelector('[data-main]');
  const input = document.getElementById('company-url');
  const field = form.querySelector('.field');
  const typed = form.querySelector('.typed');
  // the last entry invites the visitor and hands the colors back to inherit
  const hosts = [...HOSTS, 'your-company.com'];
  const keyFor = (hh) => (PALETTES[hh] ? hh : 'inherit');
  let hi = 0, pos = 0, phase = 'type', timer = null;

  function step() {
    const hh = hosts[hi];
    if (phase === 'hold') { phase = 'delete'; timer = setTimeout(step, 2600); return; }
    if (phase === 'delete') {
      pos--; typed.textContent = hh.slice(0, pos);
      if (pos === 0) { hi = (hi + 1) % hosts.length; phase = 'type'; timer = setTimeout(step, 380); return; }
      timer = setTimeout(step, 32); return;
    }
    pos++; typed.textContent = hh.slice(0, pos);
    if (pos === hh.length) { phase = 'hold'; showPalette(keyFor(hh)); }
    timer = setTimeout(step, 70 + Math.random() * 60);
  }
  const start = () => { if (!timer && !input.value) timer = setTimeout(step, 1100); };
  const stop = () => { clearTimeout(timer); timer = null; };
  const cleanHost = (v) => v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');

  if (reduce) { typed.textContent = 'qontext.ai'; }
  else { start(); }
  input.addEventListener('focus', stop);
  input.addEventListener('blur', () => { field.classList.toggle('has-value', !!input.value); if (!reduce) start(); });
  input.addEventListener('input', () => {
    field.classList.toggle('has-value', !!input.value);
    const v = cleanHost(input.value);
    if (PALETTES[v]) showPalette(v);
  });
  $$('[data-focus-url]').forEach((a) => a.addEventListener('click', () => setTimeout(() => input.focus({ preventScroll: true }), 350)));

  /* ---------- Build the brand: start a run in the app ---------- */
  $$('form[data-run]').forEach((f) => {
    const note = f.parentElement.querySelector('.run-note');
    const say = (t) => { if (note) note.textContent = t; };
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = f.querySelector('input');
      const value = inp.value.trim();
      if (!value) { inp.focus(); say('Paste a company URL first.'); return; }
      say('Starting the run.');
      let res;
      try {
        res = await fetch(`${APP}/api/runs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: value }) });
      } catch (err) {
        location.href = `${APP}/start`;   // cross-origin preview: open the app's start page instead
        return;
      }
      if (res.status === 202) {
        let id = '';
        try { const j = await res.json(); id = j.id || j.runId || (j.run && j.run.id) || ''; } catch (err) {}
        if (!id) { const loc = res.headers.get('location') || ''; id = loc.split('/').pop(); }
        location.href = id ? `${APP}/run/${encodeURIComponent(id)}` : `${APP}/start`;
      } else if (res.status === 401) {
        location.href = `${APP}/access?next=/`;
      } else if (res.status === 409) {
        say('Another brand is being built right now. Try again in a few minutes.');
      } else {
        say(`The app answered ${res.status}. Try again, or open the app directly.`);
      }
    });
  });

  /* ---------- Enter on scroll, short stagger ---------- */
  const io = !reduce && 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--d', (i * 55) + 'ms');
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  $$('.rv').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  /* ---------- Picture card: F13 -> on brand once in view ---------- */
  const pic = document.getElementById('pic');
  if (pic && !reduce && 'IntersectionObserver' in window) {
    const po = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      po.disconnect();
      setTimeout(() => { pic.classList.add('on'); setTimeout(() => pic.classList.remove('on'), 2600); }, 700);
    }, { threshold: 0.6 });
    po.observe(pic);
  }

  /* ---------- Repository: file tabs, arrow keys ---------- */
  const tabs = $$('.tree [role="tab"]');
  const select = (t, focus) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t, false));
    t.addEventListener('keydown', (e) => {
      const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (n) { e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });

  /* ---------- Corrections: v1.4 / v1.5 ---------- */
  const map = document.getElementById('map');
  const segBtns = $$('.seg button');
  const segInd = document.querySelector('.seg .ind');
  let touched = false;
  const setVer = (v) => {
    map.classList.toggle('on', v === 1);
    segBtns.forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.v) === v));
    segInd.style.setProperty('--i', v);
  };
  segBtns.forEach((b) => b.addEventListener('click', () => { touched = true; setVer(Number(b.dataset.v)); }));
  if (reduce || !('IntersectionObserver' in window)) setVer(1);
  else {
    const mo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      mo.disconnect();
      setTimeout(() => { if (!touched) setVer(1); }, 1200);
    }, { threshold: 0.5 });
    mo.observe(map);
  }

  /* ---------- Company switch (tabs with logos) ---------- */
  function makeSwitch(name, list, initial, onSelect) {
    const box = document.querySelector(`[data-switch="${name}"]`);
    if (!box) return;
    box.textContent = '';
    if (!list.length) { box.hidden = true; return; }
    const btns = list.map((host) => {
      const lm = h('span', { class: 'logo-mini', 'aria-hidden': 'true' }, logoEl(BR[host]));
      tileFor(lm, BR[host]);
      return h('button', { type: 'button', role: 'tab', 'data-host': host }, lm, host);
    });
    const pick = (b, focus) => {
      btns.forEach((x) => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      if (focus) b.focus();
      onSelect(b.dataset.host);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => pick(b, false));
      b.addEventListener('keydown', (e) => {
        const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (n) { e.preventDefault(); pick(btns[(i + n + btns.length) % btns.length], true); }
      });
      box.append(b);
    });
    pick(btns[Math.max(0, list.indexOf(initial))], false);
  }

  /* ---------- Renderers ---------- */
  function renderCards() {
    HOSTS.forEach((host) => {
      const d = BR[host];
      if (!d) return;
      const href = `${APP}${d.url || `/b/${host}`}`;
      $$(`[data-brand-card="${host}"], a[data-brand-link="${host}"]`).forEach((a) => { if (a.matches('[data-brand-card], .linkline')) a.href = href; });
      const card = document.querySelector(`[data-brand-card="${host}"]`);
      if (!card) return;
      const slot = (s) => card.querySelector(`[data-slot="${s}"]`);
      const logo = slot('logo');
      if (logo) { logo.textContent = ''; logo.append(logoEl(d) || h('span', {}, d.name)); tileFor(logo, d); }
      if (slot('version')) slot('version').textContent = `v${d.version}`;
      if (slot('name')) slot('name').textContent = d.name;
      const nFig = (d.characters || []).length;
      if (slot('sub')) slot('sub').textContent = [plural(d.counts.rules, 'rule'), nFig ? plural(nFig, 'figure') : null, plural(d.counts.versions, 'version')].filter(Boolean).join(' · ');
      const ch = chosenOf(d);
      if (slot('figure') && ch) { slot('figure').src = ch.image; slot('figure').alt = `${ch.name}, the figure for ${d.name}`; }
      if (slot('mascot') && d.mascot) { slot('mascot').src = url(d, d.mascot.image); slot('mascot').alt = `${d.mascot.name}, ${d.name}'s mascot`; }
      if (slot('strip')) { slot('strip').textContent = ''; (d.colors || []).forEach((c) => slot('strip').append(h('i', { style: `background:${c.hex}`, title: `${c.name} ${c.hex}` }))); }
      if (slot('tokens')) {
        const t = slot('tokens'); t.textContent = '';
        (d.colors || []).slice(0, 6).forEach((c) => t.append(h('div', { class: 'tok', role: 'listitem' }, h('i', { style: `background:${c.hex}` }), h('b', {}, c.name), h('code', {}, c.hex), h('em', {}, c.origin || ''))));
      }
      if (slot('gradient') && d.gradients && d.gradients[0]) {
        slot('gradient').style.background = d.gradients[0].css;
        slot('gradient-name').textContent = d.gradients[0].name;
      }
    });
    $$('.logo-mini[data-logo]').forEach((el) => { el.textContent = ''; const lg = logoEl(BR[el.dataset.logo]); if (lg) el.append(lg); tileFor(el, BR[el.dataset.logo]); });
  }

  function renderCounts() {
    const f = document.querySelector('[data-facts]');
    const d = f && BR[f.dataset.facts];
    if (d) {
      $$('[data-count]', f).forEach((b) => { const v = d.counts[b.dataset.count]; if (v != null) b.textContent = v; });
      const cap = document.querySelector('[data-facts-cap]');
      if (cap) cap.textContent = `${d.host}, brand v${d.version}${d._live ? ', live from the app.' : ', snapshot from 28 Nov.'}`;
    }
    $$('[data-versions]').forEach((el) => { const d2 = BR[el.dataset.versions]; if (d2) el.textContent = d2.counts.versions; });
    $$('[data-version-of]').forEach((el) => { const d2 = BR[el.dataset.versionOf]; if (d2) el.textContent = `brand v${d2.version}`; });
    $$('[data-count-of]').forEach((el) => { const [hst, k] = el.dataset.countOf.split(':'); const d2 = BR[hst]; if (d2 && d2.counts[k] != null) el.textContent = d2.counts[k]; });
  }

  function renderTokens(host) {
    const d = BR[host];
    const list = document.querySelector('[data-slot="tok-list"]');
    const grads = document.querySelector('[data-slot="grad-list"]');
    const foot = document.querySelector('.tok-foot');
    list.textContent = ''; grads.textContent = ''; foot.textContent = '';
    (d.colors || []).forEach((c) => {
      const corrected = /correction/i.test(c.origin || '');
      list.append(h('div', { class: 'tok-row', role: 'listitem' }, h('i', { style: `background:${c.hex}` }), h('b', {}, c.name), h('code', {}, c.hex), h('span', { class: 'role' }, c.role), h('span', { class: `tag${corrected ? ' ok' : ''}` }, c.origin || 'From the site')));
    });
    (d.gradients || []).slice(0, 2).forEach((g) => grads.append(h('div', { class: 'grad' }, h('i', { style: `background:${g.css}` }), h('span', {}, h('b', {}, g.name), g.usage ? g.usage.split('.')[0] + '.' : ''))));
    (d.fonts || []).forEach((t) => foot.append(h('span', { class: 'tag' }, t)));
    (d.voice || []).forEach((t) => foot.append(h('span', { class: 'tag' }, t)));
  }

  function renderTaste(host) {
    const d = BR[host];
    const panel = document.querySelector('.taste-panel');
    const acc = accentOf(d);
    panel.style.setProperty('--bacc', acc);
    panel.style.setProperty('--bacc-ink', inkOn(acc));
    const picks = Object.fromEntries((d.taste || []).map((t) => [t.axis, t.label]));
    $$('.opt', panel).forEach((o) => o.classList.toggle('on', picks[o.dataset.axis] === o.dataset.v));
  }

  function renderChars(host) {
    const d = BR[host];
    const grid = document.querySelector('[data-slot="chars"]');
    const box = document.querySelector('.chars-main');
    const acc = accentOf(d);
    box.style.setProperty('--bacc', acc);
    box.style.setProperty('--bacc-ink', inkOn(acc));
    grid.textContent = '';
    const chosen = d.mascot && d.mascot.name;
    const chars = d.characters || [];
    const lastIdx = {};
    chars.forEach((c, i) => { lastIdx[c.name] = i; });
    // newest round first, so the figures from the current principles lead
    chars.map((c, i) => [c, i]).reverse().forEach(([c, i]) => {
      const isChosen = c.name === chosen && lastIdx[c.name] === i;
      grid.append(h('figure', { class: `ch${isChosen ? ' chosen' : ''}` },
        h('div', { class: 'ch-stage' }, h('img', { src: url(d, c.image), alt: `${c.name}, a figure for ${d.name}`, loading: 'lazy' })),
        h('figcaption', { class: 'ch-meta' }, c.name, c.note ? h('small', {}, `Refined: ${c.note}`) : null)));
    });
  }

  function renderPics(host) {
    const d = BR[host];
    const rail = document.querySelector('[data-slot="pics"]');
    const bg = (d.colors || []).find((c) => c.role === 'background');
    rail.textContent = '';
    rail.style.setProperty('--pbg', bg ? bg.hex : '#fff');
    (d.pictures || []).forEach((p) => rail.append(h('figure', { class: 'pcard' },
      h('div', { class: 'pimg' }, h('img', { src: url(d, p.image), alt: p.title, loading: 'lazy' })),
      h('figcaption', { class: 'pmeta' }, p.title, h('small', {}, `${p.kind}, drawn by F13`)))));
    const title = document.querySelector('[data-slot="pics-title"]');
    if (title) title.textContent = `${(d.pictures || []).length} pictures for ${d.name}`;
  }

  function renderSlack() {
    const d = BR['qontext.ai'];
    const box = document.querySelector('[data-slot="slack-chars"]');
    if (!d || !box) return;
    box.textContent = '';
    const chosen = d.mascot && d.mascot.name;
    const chars = (d.characters || []).slice(-3);   // the newest round: three options, as Slack shows them
    chars.forEach((c) => {
      const on = c.name === chosen;
      box.append(h('figure', { class: on ? 'picked' : null }, h('img', { src: url(d, c.image), alt: c.name, loading: 'lazy' }), h('span', {}, on ? `${c.name}, chosen` : `Choose ${c.name}`)));
    });
  }

  function renderTara() {
    const d = BR['starnotch.app'];
    const img = document.querySelector('[data-slot="tara"]');
    if (d && img && d.mascot) img.src = url(d, d.mascot.image);
  }


  /* ---------- Guideline and mascot concept ---------- */
  // text from the model may carry `code` in backticks: show it as mono, never as raw backticks
  const rich = (t) => { const f = document.createDocumentFragment(); String(t || '').split('`').forEach((part, i) => { if (part) f.append(i % 2 ? h('code', {}, part) : part); }); return f; };
  const fillIn = (attr) => (key, ...nodes) => { const el = document.querySelector(`[${attr}="${key}"]`); if (!el) return null; el.textContent = ''; nodes.flat().forEach((n) => n != null && el.append(n)); return el; };
  const fillG = fillIn('data-g');
  const fillC = fillIn('data-c');

  function renderGuideline(host) {
    const d = BR[host], g = d.guideline || {};
    const link = document.querySelector('[data-gl-link]');
    if (link) link.href = `${APP}${d.url || `/b/${host}`}`;
    fillG('claimtag', g.claimIsTheirs ? 'Their own line' : 'Written by inherit');
    fillG('claim', rich(g.claim));
    fillG('idea', rich(g.idea));
    const [A, B] = (g.register && g.register.between) || [];
    fillG('register', A ? [h('span', {}, 'Between'), A, h('span', {}, 'and'), B || ''] : []);
    fillG('regtext', rich(g.register && g.register.explanation));
    fillG('values', (g.values || []).slice(0, 4).map((v) => h('div', { class: 'val' }, h('b', {}, v.name), h('p', {}, rich(v.meaning)))));
    fillG('verdict', rich(g.verdict));
    const jobs = g.colorJobs || [];
    const clean = (label) => String(label).split(' (')[0].trim();
    const hexFor = (label) => {
      const first = clean(label).split(' & ')[0].trim().toLowerCase();
      const hit = jobs.find((x) => x.name.toLowerCase() === first);
      if (hit) return hit.hex;
      const m = String(label).match(/#[0-9a-f]{6}/i);
      return m ? m[0] : '#8b8b93';
    };
    const ratio = g.ratio || [];
    const bar = fillG('ratio', ratio.map((r) => h('i', { style: `width:${r.percent}%;background:${hexFor(r.label)}`, title: `${clean(r.label)} ${r.percent}%` })));
    if (bar) bar.setAttribute('aria-label', ratio.map((r) => `${clean(r.label)} ${r.percent}%`).join(', '));
    fillG('ratio-legend', ratio.map((r) => h('span', {}, h('i', { style: `background:${hexFor(r.label)}` }), clean(r.label), ' ', h('b', {}, `${r.percent}%`))));
    fillG('jobs', jobs.slice(0, 8).map((x) => h('div', { class: 'job' },
      h('i', { style: `background:${x.hex}` }),
      h('div', {}, h('div', { class: 'job-head' }, h('b', {}, x.name), h('code', {}, x.hex)),
        h('p', {}, rich(x.job)),
        x.never && x.never[0] ? h('p', { class: 'never' }, h('em', {}, 'Never'), rich(String(x.never[0]).replace(/^never\s+/i, ''))) : null))));
    const font = d.fonts && d.fonts[0] ? `"${d.fonts[0]}", var(--font-sans)` : 'var(--font-sans)';
    const shortUse = (u) => String(u || '').split(/ at -?\d/)[0].replace(/\.$/, '');
    fillG('type', (g.typeLevels || []).map((t) => h('div', { class: 'trow', role: 'row' },
      h('span', { class: 'spec', 'aria-hidden': 'true', style: `font-size:${Math.min(t.sizePx, 40)}px;font-weight:${t.weight};font-family:${font}` }, 'Aa'),
      h('div', { class: 'tmeta', role: 'cell' }, h('b', {}, t.name), h('span', {}, rich(shortUse(t.use)))),
      h('span', { class: 'tnum', role: 'cell' }, `${t.sizePx} px · ${t.lineHeight} · ${t.weight}`))));
    const v = g.voice || {};
    fillG('vchar', rich(v.character));
    fillG('vlines', (v.examples || []).slice(0, 3).map((e) => h('div', { class: 'vline' }, h('small', {}, e.situation), h('p', {}, rich(e.line)))));
    fillG('banned', (v.banned || []).slice(0, 8).map((b) => h('span', { class: 'tag' }, b)));
    fillG('not', (g.not || []).slice(0, 6).map((n) => h('li', {}, rich(n))));
  }

  function renderConcept(host) {
    const d = BR[host], c = d.concept || {};
    const who = (d.mascot && d.mascot.name) || d.name;
    fillC('title', `Where ${who} comes from`);
    fillC('derivation', rich(c.derivation));
    fillC('forms', (c.forms || []).slice(0, 4).map((f) => h('div', { class: 'form' }, h('b', {}, f.name), h('span', { class: 'fsize' }, f.size), h('p', {}, rich(f.job)))));
    const row = fillC('states', (c.states || []).slice(0, 6).map((st) => h('figure', { class: 'state' },
      h('div', { class: 'state-stage' }, h('img', { src: url(d, st.image), alt: `${who}, ${st.name}`, loading: 'lazy' })),
      h('figcaption', { class: 'state-meta' }, h('b', {}, st.name), h('p', {}, rich(st.when))))));
    if (row) row.style.setProperty('--sbg', bgOf(d));
    fillC('rules', (c.rules || []).slice(0, 3).map((r) => h('li', {}, rich(r))));
  }

  /* ---------- Load and render ---------- */
  Promise.all(HOSTS.map((host) => loadBrand(host).then((d) => { BR[host] = d; }).catch(() => {}))).then(() => {
    const got = HOSTS.filter((x) => BR[x]);
    const live = got.filter((x) => BR[x]._live).length;
    const status = document.querySelector('[data-live-status]');
    const dot = document.querySelector('.live-dot');
    if (status) status.textContent = live === got.length && live ? `Live from the app: ${got.length} brands.` : live ? `Live from the app: ${live} of ${got.length} brands, the rest from the snapshot of 28 Nov.` : (FORCE_SNAPSHOT ? 'Snapshot from 28 Nov.' : 'Snapshot from 28 Nov. The app is not reachable right now.');
    if (dot) dot.classList.toggle('on', live > 0);
    if (!got.length) return;
    renderCards();
    renderCounts();
    renderTara();
    renderSlack();
    makeSwitch('tokens', got, 'starnotch.app', renderTokens);
    makeSwitch('taste', got.filter((x) => (BR[x].taste || []).length), 'starnotch.app', renderTaste);
    makeSwitch('chars', got.filter((x) => (BR[x].characters || []).length), 'qontext.ai', renderChars);
    makeSwitch('pics', got.filter((x) => (BR[x].pictures || []).length), 'qontext.ai', renderPics);
    const glHosts = got.filter((x) => BR[x].guideline && BR[x].guideline.claim);
    const ccHosts = got.filter((x) => BR[x].concept && (BR[x].concept.states || []).length);
    document.getElementById('guideline').hidden = !glHosts.length;
    document.getElementById('concept').hidden = !ccHosts.length;
    makeSwitch('gl', glHosts, 'starnotch.app', renderGuideline);
    makeSwitch('concept', ccHosts, 'starnotch.app', renderConcept);
    if (current !== 'inherit') setLegend(current);
  });
})();
