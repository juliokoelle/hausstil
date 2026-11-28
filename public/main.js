(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme: System / Light / Dark, remembered ---------- */
  const themeBtns = [...document.querySelectorAll('.theme button')];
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

  /* ---------- Hero: typing loop, the aura takes each brand's colors ---------- */
  const PALETTES = {
    inherit: { label: 'Colors: <b>inherit.</b>', dots: ['#3a2bd8', '#ff4a2e', '#ffd8c4'] },
    'qontext.ai': { label: 'Colors read from <b>qontext.ai</b>', dots: ['#412bcf', '#717680', '#fafafa'] },
    'techeurope.io': { label: 'Colors read from <b>techeurope.io</b>', dots: ['#09090b', '#22c55e', '#ffffff'] },
    'starnotch.app': { label: 'Colors read from <b>starnotch.app</b>', dots: ['#07080c', '#4c8dff', '#86b2ff'] },
  };
  const pals = [...document.querySelectorAll('.hero .pal')];
  const legendText = document.querySelector('.legend-text');
  const legendDots = [...document.querySelectorAll('.legend .dots i')];
  let current = 'inherit';
  const showPalette = (key) => {
    if (!PALETTES[key] || key === current) return;
    current = key;
    pals.forEach((p) => p.classList.toggle('on', p.dataset.p === key));
    legendText.style.opacity = 0;
    setTimeout(() => { legendText.innerHTML = PALETTES[key].label; legendText.style.opacity = 1; }, reduce ? 0 : 220);
    PALETTES[key].dots.forEach((c, i) => { legendDots[i].style.backgroundColor = c; });
  };

  const form = document.querySelector('[data-main]');
  const input = document.getElementById('company-url');
  const field = form.querySelector('.field');
  const typed = form.querySelector('.typed');
  // the last entry invites the visitor and hands the colors back to inherit
  const hosts = ['qontext.ai', 'techeurope.io', 'starnotch.app', 'your-company.com'];
  const keyFor = (h) => (PALETTES[h] ? h : 'inherit');
  let hi = 0, pos = 0, phase = 'type', timer = null;

  function step() {
    const h = hosts[hi];
    if (phase === 'hold') { phase = 'delete'; timer = setTimeout(step, 2600); return; }
    if (phase === 'delete') {
      pos--; typed.textContent = h.slice(0, pos);
      if (pos === 0) { hi = (hi + 1) % hosts.length; phase = 'type'; timer = setTimeout(step, 380); return; }
      timer = setTimeout(step, 32); return;
    }
    pos++; typed.textContent = h.slice(0, pos);
    if (pos === h.length) { phase = 'hold'; showPalette(keyFor(h)); }
    timer = setTimeout(step, 70 + Math.random() * 60);
  }
  const start = () => { if (!timer && !input.value) timer = setTimeout(step, 1100); };
  const stop = () => { clearTimeout(timer); timer = null; };

  if (reduce) { typed.textContent = 'qontext.ai'; }
  else { start(); }
  input.addEventListener('focus', stop);
  input.addEventListener('blur', () => { field.classList.toggle('has-value', !!input.value); if (!reduce) start(); });
  input.addEventListener('input', () => {
    field.classList.toggle('has-value', !!input.value);
    const v = input.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
    if (PALETTES[v]) showPalette(v);
  });

  document.querySelectorAll('form.build').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
  document.querySelectorAll('[data-focus-url]').forEach((a) => a.addEventListener('click', () => setTimeout(() => input.focus({ preventScroll: true }), 350)));

  /* ---------- Enter on scroll, short stagger ---------- */
  const rv = [...document.querySelectorAll('.rv')];
  if (reduce || !('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        e.target.style.setProperty('--d', (i * 55) + 'ms');
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach((el) => io.observe(el));
  }

  /* ---------- Picture card: F13 -> on brand once in view ---------- */
  const pic = document.getElementById('pic');
  if (!reduce && 'IntersectionObserver' in window) {
    const po = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      po.disconnect();
      setTimeout(() => { pic.classList.add('on'); setTimeout(() => pic.classList.remove('on'), 2600); }, 700);
    }, { threshold: 0.6 });
    po.observe(pic);
  }

  /* ---------- Repository: file tabs, arrow keys ---------- */
  const tabs = [...document.querySelectorAll('.tree [role="tab"]')];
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

  /* ---------- Living vectors: v1.4 / v1.5 ---------- */
  const map = document.getElementById('map');
  const segBtns = [...document.querySelectorAll('.seg button')];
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
})();
