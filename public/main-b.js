(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The app serves this page at "/" (same origin). In the 8830 preview the data comes from the app on 3010; the 8831 review copy reads it through its own server.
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

  /* ---------- Theme: one sun/moon switch, light or dark, remembered ---------- */
  const themeBtn = document.querySelector('.themebtn');
  const applyTheme = (t, save) => {
    root.dataset.theme = t;
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    if (save) { try { localStorage.setItem('hs-theme', t); } catch (e) {} }
  };
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  themeBtn.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

  /* ---------- Where am I: the top row marks the group in view, the rail on the right marks every section (Julio 29 Nov) ---------- */
  const navLinks = $$('.nav-links a[href^="#"]');
  const navIds = new Set(navLinks.map((a) => a.getAttribute('href').slice(1)));
  const secs = $$('section.sec[id]');
  // every section belongs to the last top-row item above it, so the row never goes blank between items
  const groupOf = {};
  { let g = null; secs.forEach((sec) => { if (navIds.has(sec.id)) g = sec.id; groupOf[sec.id] = g; }); }
  const secName = (sec) => { const k = sec.querySelector('.kicker'); return (k ? k.textContent : sec.id).trim(); };

  const rail = h('nav', { class: 'rail', 'aria-label': 'On this page' });
  const railCount = h('span', { class: 'rail-count' });
  rail.append(h('div', { class: 'rail-panel', 'aria-hidden': 'true' }), h('div', { class: 'rail-head', 'aria-hidden': 'true' }, h('span', {}, 'On this page'), railCount));
  const railList = h('ol', {});
  const railItems = secs.map((sec) => {
    const a = h('a', { href: `#${sec.id}` }, h('span', { class: 'rl' }, secName(sec)), h('i', { 'aria-hidden': 'true' }));
    a.addEventListener('click', (e) => { e.preventDefault(); sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    const li = h('li', { class: navIds.has(sec.id) ? 'grp' : null }, a);
    railList.append(li);
    return { sec, li, a };
  });
  rail.append(railList);
  document.body.append(rail);

  let cur, peekT = 0;
  function track() {
    const shown = railItems.filter((r) => !r.sec.hidden);
    const line = innerHeight * 0.35;
    let now = null;
    for (const r of shown) if (r.sec.getBoundingClientRect().top <= line) now = r;
    if (shown.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = shown[shown.length - 1];
    rail.classList.toggle('shown', !!now);
    if (now === cur) return;
    cur = now;
    const idx = now ? shown.indexOf(now) : -1;
    shown.forEach((r, i) => {
      r.li.classList.toggle('read', i < idx);
      r.li.classList.toggle('on', i === idx);
      if (i === idx) r.a.setAttribute('aria-current', 'location'); else r.a.removeAttribute('aria-current');
    });
    railCount.textContent = now ? `${String(idx + 1).padStart(2, '0')} / ${String(shown.length).padStart(2, '0')}` : '';
    const g = now ? groupOf[now.sec.id] : null;
    navLinks.forEach((a) => a.classList.toggle('on', !!g && a.getAttribute('href') === `#${g}`));
    document.dispatchEvent(new CustomEvent('section', { detail: g }));
    // a new section names itself for a moment next to the rail
    clearTimeout(peekT);
    if (now) { rail.classList.add('peek'); peekT = setTimeout(() => rail.classList.remove('peek'), 1600); } else rail.classList.remove('peek');
  }
  let trackRaf = 0;
  const onScrollTrack = () => { if (!trackRaf) trackRaf = requestAnimationFrame(() => { trackRaf = 0; track(); }); };
  addEventListener('scroll', onScrollTrack, { passive: true });
  addEventListener('resize', onScrollTrack);
  addEventListener('load', onScrollTrack);
  // guideline and mascot concept appear once a brand has them
  const hidMo = new MutationObserver(() => { railItems.forEach((r) => { r.li.hidden = r.sec.hidden; }); cur = undefined; onScrollTrack(); });
  railItems.forEach((r) => { r.li.hidden = r.sec.hidden; hidMo.observe(r.sec, { attributes: true, attributeFilter: ['hidden'] }); });
  track();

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
  // Our own copies where the app's logo is wrong or lives on another server (sources in assets/logos/SOURCES.md, 29 Nov).
  // word: the mark is only an icon, the name is set next to it. dark: a white logo made for a dark header, shown dark on the brand's light ground.
  const LOGOS = {
    'starnotch.app': { src: '/assets/logos/starnotch.app.webp', word: true },
    'gradium.ai': { src: '/assets/logos/gradium.ai.svg' },
    'vonage.com': { src: '/assets/logos/vonage.com.svg', dark: true },
    'trinksate.de': { src: '/assets/logos/trinksate.de.svg', word: true },
    'thedelta.io': { src: '/assets/logos/thedelta.io.png', dark: true },
    'tavily.com': { src: '/assets/logos/tavily.com.svg' },
    'deepmind.google': { src: '/assets/logos/deepmind.google.svg' },
    'qlykr.com': { src: '/assets/logos/qlykr.com.png', word: true },
  };
  const bgOf = (d) => { const c = (d && d.colors || []).find((x) => x.role === 'background'); return c ? c.hex : '#ffffff'; };
  // WCAG contrast between two #rrggbb colors
  const lumOf = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
  const contrast = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const isHex = (c) => /^#[0-9a-f]{6}$/i.test(String(c || ''));
  // the brand's own text color where it reads on the brand's background, else black or white
  const inkFor = (d) => {
    const bg = bgOf(d), t = ((d.colors || []).find((x) => x.role === 'text') || {}).hex;
    if (isHex(t) && contrast(t, bg) >= 3) return t;
    return contrast('#111111', bg) >= contrast('#ffffff', bg) ? '#111111' : '#ffffff';
  };
  const logoOf = (d) => {
    if (!d) return null;
    if (LOGOS[d.host]) return LOGOS[d.host];
    if (!d.logo) return null;
    let src = url(d, d.logo);
    // an inline SVG drawn in currentColor turns black in an <img>; on the company's site it takes the text color
    if (/^data:image\/svg/i.test(src) && /currentColor/.test(src)) src = src.replace(/currentColor/g, encodeURIComponent(inkFor(d)));
    return { src };
  };
  const logoEl = (d, cls) => { const lg = logoOf(d); return lg ? h('img', { src: lg.src, alt: `${d.name} logo`, class: cls, loading: 'lazy' }) : null; };
  const toneCache = new Map();
  function logoTone(img) {
    // average brightness of the logo's visible pixels; null when the image cannot be read
    try {
      const c = document.createElement('canvas'); c.width = 32; c.height = 32;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, 32, 32);
      const px = x.getImageData(0, 0, 32, 32).data;
      let sum = 0, n = 0, opaque = 0;
      for (let i = 0; i < px.length; i += 4) {
        const a = px[i + 3] / 255;
        if (a > 0.5) { opaque++; sum += (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255; n++; }
      }
      if (!n) return 'empty';
      if (opaque / 1024 > 0.92) return 'own';   // the logo brings its own background
      return sum / n > 0.62 ? 'light' : 'dark';
    } catch (e) { return 'unreadable'; }   // a logo from another domain
  }
  const tileFor = (el, d) => {
    if (!el || !d) return;
    const setBg = (bg) => { el.style.setProperty('--lbg', bg); el.style.setProperty('--lfg', inkOn(bg)); };
    const img = el.querySelector('img');
    if (!img) { setBg('#ffffff'); return; }
    const apply = (tries = 0) => {
      const key = img.currentSrc || img.src;
      let tone = toneCache.get(key);
      if (tone === undefined) {
        tone = logoTone(img);
        // an SVG can come back empty on its first draw: try again shortly
        if (tone === 'empty' && tries < 4) { setTimeout(() => apply(tries + 1), 80 * (tries + 1)); return; }
        toneCache.set(key, tone);
      }
      setBg(tone === 'light' ? '#16161a' : tone === 'dark' || tone === 'own' ? '#ffffff' : bgOf(d));
    };
    setBg('#ffffff');
    if (img.complete && img.naturalWidth) apply(); else img.addEventListener('load', () => apply(), { once: true });
  };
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

  /* ---------- Build a brand: a dialog with name and email, then the run ---------- */
  const dlg = document.querySelector('[data-slot="build-dlg"]');
  const bdForm = document.querySelector('[data-slot="bd-form"]');
  const bdMsg = document.querySelector('[data-slot="bd-msg"]');
  const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : `${APP}${u.startsWith('/') ? '' : '/'}${u}`);
  const bdSay = (parts, err) => {
    bdMsg.textContent = '';
    bdMsg.classList.toggle('err', !!err);
    [].concat(parts).forEach((p) => bdMsg.append(p));
  };
  const openBuild = (value) => {
    bdSay('');
    bdForm.url.value = value || bdForm.url.value || '';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => (bdForm.url.value ? bdForm.firstName : bdForm.url).focus(), 30);
  };
  $$('[data-close]', dlg).forEach((x) => x.addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $$('form[data-run]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); openBuild(f.querySelector('input').value.trim()); }));
  $$('[data-focus-url]').forEach((x) => x.addEventListener('click', (e) => { e.preventDefault(); openBuild(input.value.trim()); }));
  bdForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!bdForm.checkValidity()) { bdForm.reportValidity(); return; }
    const body = { url: bdForm.url.value.trim(), firstName: bdForm.firstName.value.trim(), lastName: bdForm.lastName.value.trim(), email: bdForm.email.value.trim() };
    const go = bdForm.querySelector('.bd-go');
    go.disabled = true;
    bdSay('Starting the build.');
    let res, j = {};
    try {
      res = await fetch(`${APP}/api/runs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      try { j = await res.json(); } catch (err) { j = {}; }
    } catch (err) {
      go.disabled = false;
      bdSay(['This preview cannot reach the app directly. ', h('a', { href: `${APP}/start` }, 'Open the app to build'), '.'], true);
      return;
    }
    go.disabled = false;
    if (res.status === 202) {
      try {
        if (j.host && j.showroom) localStorage.setItem(`inherit_link_${j.host}`, j.showroom);
        if (j.id && j.showroom) localStorage.setItem(`inherit_link_run_${j.id}`, j.showroom);
      } catch (err) {}
      location.href = abs(j.run || (j.id ? `/run/${encodeURIComponent(j.id)}` : '/start'));
    } else if (res.status === 409 && j.exists) {
      bdSay(['This company already has a showroom.', j.showroom ? [' ', h('a', { href: abs(j.showroom) }, 'Open it')] : ''].flat());
    } else if (res.status === 409) {
      bdSay('Another brand is being built right now. Try again in a few minutes.', true);
    } else if (res.status === 429) {
      bdSay('The daily limit is reached, or this email is already building a brand.', true);
    } else if (res.status === 400) {
      bdSay(j.error || 'Check the fields and try again.', true);
    } else if (res.status === 401) {
      bdSay(['Building needs an access code right now. ', h('a', { href: `${APP}/access?next=/` }, 'Enter the code'), '.'], true);
    } else {
      bdSay(`The app answered ${res.status}. Try again in a moment.`, true);
    }
  });


  /* ---------- Phone: one row of sections under the bar, like ibip; the current one is underlined and kept in view ---------- */
  const rowBox = document.querySelector('[data-slot="mrow"]');
  const rowLinks = navLinks.map((a2) => {
    const id = a2.getAttribute('href').slice(1);
    const l = h('a', { href: `#${id}`, 'data-sec': id }, a2.textContent);
    l.addEventListener('click', (e) => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    rowBox.append(l);
    return l;
  });
  document.addEventListener('section', (e) => {
    const id = e.detail;
    rowLinks.forEach((l) => { const on = l.dataset.sec === id; l.classList.toggle('on', on); if (on) l.setAttribute('aria-current', 'location'); else l.removeAttribute('aria-current'); });
    const cur = rowLinks.find((l) => l.dataset.sec === id);
    if (cur && rowBox.scrollWidth > rowBox.clientWidth) rowBox.scrollTo({ left: Math.max(0, cur.offsetLeft - 16), behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- Figures stay visible: measure each figure, give dark ones a light halo in dark mode and light ones a deeper halo in light mode ---------- */
  const FIG_SEL = '.big-stage img, .ch-stage img, .state-stage img, .tb-figs img, .sl-figs img, .big-states img';
  function figTone(img) {
    // brightness and see-through share of the figure; null when it cannot be measured (another origin)
    try {
      const c = document.createElement('canvas'); c.width = 48; c.height = 48;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, 48, 48);
      const px = x.getImageData(0, 0, 48, 48).data;
      let sum = 0, n = 0, vis = 0, semi = 0;
      for (let i = 0; i < px.length; i += 4) {
        const a = px[i + 3];
        if (a > 40) { vis++; if (a < 230) semi++; }
        if (a > 140) { sum += (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255; n++; }
      }
      if (!n) return null;
      const L = sum / n, glass = semi / vis;
      return {
        // calibrated on the 17 chosen figures of 29 Nov: dark bodies and light glass vanish on dark, light bodies and dark glass on light
        dark: L < 0.32 || (glass >= 0.3 && L >= 0.45) ? 'lift' : '',
        light: L > 0.68 || (glass >= 0.3 && L < 0.5) ? 'deepen' : '',
      };
    } catch (e) { return null; }
  }
  const markFig = (img) => {
    if (!img.matches || !img.matches(FIG_SEL) || !img.naturalWidth) return;
    const t = figTone(img);
    if (t && t.dark) img.dataset.figDark = t.dark; else delete img.dataset.figDark;
    if (t && t.light) img.dataset.figLight = t.light; else delete img.dataset.figLight;
  };
  document.addEventListener('load', (e) => { if (e.target && e.target.tagName === 'IMG') markFig(e.target); }, true);
  // a state whose picture does not load is left out, never shown broken (Tove's "Idle", 29 Nov)
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    const tile = img.closest('.state, .big-states button');
    if (tile) tile.remove();
    else if (img.matches('.tb-figs img, .sl-figs img')) (img.closest('figure') || img).remove();
  }, true);

  /* ---------- Enter on scroll, short stagger ---------- */
  // Julien 29 Nov, after wisprflow.ai: where the browser has scroll-driven animations, the reveals follow the scroll itself (next.css);
  // neighbours start a little later than each other. Elsewhere the timed reveal below stays.
  const scrollDriven = !reduce && window.CSS && CSS.supports('animation-timeline: view()');
  $$('.rv').forEach((el) => { const sib = [...el.parentElement.children].filter((x) => x.classList.contains('rv')); el.style.setProperty('--k', sib.indexOf(el) % 3); });
  if (scrollDriven) root.classList.add('sd');
  const io = !reduce && !scrollDriven && 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--d', (i * 55) + 'ms');
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  $$('.rv').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  /* ---------- How it works: the input changes, the brand system stays (Julien, Figma 29 Nov): URL, image, Notion page, URL ---------- */
  const swap = document.querySelector('#how-title .swap');
  if (swap && !reduce) {
    const words = [...swap.children];
    let wi = 0, swapT = 0;
    const turn = () => {
      const was = words[wi];
      wi = (wi + 1) % words.length;
      was.classList.remove('on'); was.classList.add('out');
      words[wi].classList.remove('out'); words[wi].classList.add('on');
    };
    const run = (on) => { clearInterval(swapT); swapT = on ? setInterval(turn, 2600) : 0; };
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => run(e.isIntersecting), { threshold: 0.6 }).observe(swap);
    else run(true);
  }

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

  /* ---------- Lightbox: pictures large ---------- */
  const lbox = document.querySelector('[data-slot="lightbox"]');
  const lbImg = document.querySelector('[data-slot="lb-img"]');
  const lbTitle = document.querySelector('[data-slot="lb-title"]');
  const lbStage = document.querySelector('[data-slot="lb-stage"]');
  let lbList = [], lbAt = 0;
  const lbShow = (k) => {
    lbAt = (k + lbList.length) % lbList.length;
    const it = lbList[lbAt];
    lbImg.src = it.src; lbImg.alt = it.title; lbTitle.textContent = it.title;
    lbStage.style.setProperty('--lbbg', it.bg || '#fff');
    $$('[data-lb]', lbox).forEach((x) => { x.hidden = lbList.length < 2; });
  };
  const openLightbox = (list, k) => { lbList = list; lbShow(k); if (typeof lbox.showModal === 'function') lbox.showModal(); else lbox.setAttribute('open', ''); };
  $$('[data-lb]', lbox).forEach((x) => x.addEventListener('click', () => lbShow(lbAt + Number(x.dataset.lb))));
  lbox.querySelector('[data-lb-close]').addEventListener('click', () => lbox.close());
  lbox.addEventListener('click', (e) => { if (e.target === lbox) lbox.close(); });
  lbox.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') lbShow(lbAt + 1); if (e.key === 'ArrowLeft') lbShow(lbAt - 1); });
  const f13z = $$('.f13-compare .zoom');
  f13z.forEach((z, k) => z.addEventListener('click', () => openLightbox(f13z.map((x) => ({ src: x.dataset.zoom, title: x.dataset.zoomTitle, bg: x.dataset.zoomBg })), k)));

  /* ---------- One company for the whole page (Julio 29 Nov): pick it in the showroom or in any company row, every row and section follows ---------- */
  let pageHost = null;
  const setCompany = (host, anchor) => {
    if (!BR[host] || host === pageHost) return;
    pageHost = host;
    // sections above the row that was used change height with the company (Taste empty or full): keep that row where it was
    const before = anchor ? anchor.getBoundingClientRect().top : 0;
    document.dispatchEvent(new CustomEvent('company', { detail: host }));
    if (anchor) { const moved = anchor.getBoundingClientRect().top - before; if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' }); }
  };

  // A company's tile, one component for the showroom row and the company rows (Julio 29 Nov): the logo in its own colors
  // on the brand's own background; without a logo, the name set as its wordmark in the brand's text color and first font
  function cmark(d, tag, attrs) {
    const lg = logoOf(d);
    const font = d.fonts && d.fonts[0] ? `"${d.fonts[0]}", var(--font-sans)` : 'var(--font-sans)';
    const word = h('span', { class: `cm-word${d.name.length > 14 ? ' cm-word--long' : ''}`, style: `color:${inkFor(d)};font-family:${font}` }, d.name);
    const img = lg ? h('img', { src: lg.src, alt: '', draggable: 'false', class: lg.dark ? 'cm-dark' : null }) : null;
    const el = h(tag, Object.assign({ class: `cm${lg && lg.word ? ' cm--word' : ''}`, 'data-host': d.host, title: d.name, 'aria-label': d.name, style: `--tbg:${bgOf(d)}` }, attrs), img, !img || lg.word ? word : null);
    if (img) img.addEventListener('error', () => { if (lg.word) img.remove(); else img.replaceWith(word); }, { once: true });
    return el;
  }

  /* ---------- Company rows in the sections: the same marks, bigger than the old chips, linked to the one selection ---------- */
  function makeSwitch(name, list, onSelect) {
    const box = document.querySelector(`[data-switch="${name}"]`);
    if (!box) return;
    box.textContent = '';
    if (!list.length) { box.hidden = true; return; }
    const btns = list.map((host) => cmark(BR[host], 'button', { type: 'button', role: 'tab', 'aria-selected': 'false', tabindex: '-1' }));
    btns.forEach((b, i) => {
      b.addEventListener('click', () => setCompany(b.dataset.host, box));
      b.addEventListener('keydown', (e) => {
        const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (n) { e.preventDefault(); const t = btns[(i + n + btns.length) % btns.length]; t.focus(); setCompany(t.dataset.host, box); }
      });
      box.append(b);
    });
    // The row stays put; arrows at both ends and dragging with the mouse move it (Julio, 29 Nov). Touch scrolls natively.
    const wrap = h('div', { class: 'crow-wrap' });
    box.replaceWith(wrap);
    const arrow = (dir) => {
      const a = h('button', { type: 'button', class: `crow-arrow crow-arrow--${dir}`, 'aria-label': dir === 'prev' ? 'Earlier companies' : 'More companies', tabindex: '-1' });
      a.innerHTML = dir === 'prev' ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
      return a;
    };
    const prev = arrow('prev'), next = arrow('next');
    wrap.append(prev, box, next);
    const edges = () => {
      const max = box.scrollWidth - box.clientWidth;
      const atStart = box.scrollLeft <= 2, atEnd = box.scrollLeft >= max - 2;
      prev.hidden = max <= 2 || atStart;
      next.hidden = max <= 2 || atEnd;
      box.dataset.edge = max <= 2 ? 'none' : atStart ? 'start' : atEnd ? 'end' : 'middle';
    };
    const page = (dir) => box.scrollBy({ left: dir * Math.max(160, box.clientWidth * 0.8), behavior: reduce ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => page(-1));
    next.addEventListener('click', () => page(1));
    box.addEventListener('scroll', edges, { passive: true });
    addEventListener('resize', edges);
    requestAnimationFrame(edges);
    let drag = null, moved = false;
    box.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = { x: e.clientX, left: box.scrollLeft }; moved = false; });
    addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) > 5) { moved = true; box.classList.add('is-drag'); }
      if (moved) box.scrollLeft = drag.left - dx;
    });
    addEventListener('pointerup', () => { if (!drag) return; drag = null; box.classList.remove('is-drag'); });
    // a drag is not a pick
    box.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    document.addEventListener('company', (e) => {
      const host = e.detail;
      btns.forEach((x) => { const on = x.dataset.host === host; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      // keep the picked company visible inside its row, without moving the page
      const b = btns.find((x) => x.dataset.host === host);
      if (b) {
        const br = box.getBoundingClientRect(), r = b.getBoundingClientRect();
        if (r.left < br.left || r.right > br.right) box.scrollTo({ left: box.scrollLeft + r.left - br.left - 24, behavior: reduce ? 'auto' : 'smooth' });
      }
      onSelect(host);
    });
  }
  // one honest line where a section has nothing for the picked company
  const emptyLine = (text) => h('p', { class: 'empty-line' }, text);
  const sayEmpty = (key, text) => { const el = document.querySelector(`[data-empty="${key}"]`); if (el) { el.textContent = text; el.hidden = !text; } };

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
    if (!(d.colors || []).length) { list.append(emptyLine(`No colors measured for ${d.name} yet.`)); return; }
    (d.colors || []).forEach((c) => {
      const corrected = /correction/i.test(c.origin || '');
      list.append(h('div', { class: 'tok-row', role: 'listitem' }, h('i', { style: `background:${c.hex}` }), h('b', {}, c.name), h('code', {}, c.hex), h('span', { class: 'role' }, c.role), h('span', { class: `tag${corrected ? ' ok' : ''}` }, c.origin || 'From the site')));
    });
    (d.gradients || []).slice(0, 2).forEach((g) => grads.append(h('div', { class: 'grad' }, h('i', { style: `background:${g.css}` }), h('span', {}, h('b', {}, g.name), g.usage ? g.usage.split('.')[0] + '.' : ''))));
    (d.fonts || []).forEach((t) => foot.append(h('span', { class: 'tag' }, t)));
    (d.voice || []).forEach((t) => foot.append(h('span', { class: 'tag' }, t)));
  }

  // The audit of the picked company: intentional first, then drift, then conflicts, at most five
  const KINDS = { intentional: ['ok', 'Intentional'], drift: ['warn', 'Drift'], conflict: ['crit', 'Conflict'] };
  function renderAudit(host) {
    const d = BR[host];
    const box = document.querySelector('[data-slot="audit"]');
    const label = document.querySelector('[data-slot="audit-host"]');
    if (!box) return;
    box.textContent = '';
    if (label) label.textContent = `${d.host}, v${d.version}`;
    const order = Object.keys(KINDS);
    const list = (d.audit || []).slice().sort((x, y) => order.indexOf(x.kind) - order.indexOf(y.kind)).slice(0, 5);
    if (!list.length) { box.append(emptyLine(`No audit for ${d.name} yet.`)); return; }
    list.forEach((a) => {
      const [cls, word] = KINDS[a.kind] || ['warn', a.kind];
      const text = h('span', {});
      String(a.finding).split(/(`[^`]+`)/).forEach((part) => { if (part) text.append(/^`[^`]+`$/.test(part) ? h('span', { class: 'hex' }, part.slice(1, -1)) : part); });
      box.append(h('div', { class: 'finding' }, h('span', { class: `status ${cls}` }, word), text));
    });
  }

  const AXES = [
    { axis: 'tone', a: 'Calm', b: 'Bold' },
    { axis: 'density', a: 'Airy', b: 'Dense' },
    { axis: 'shape', a: 'Soft', b: 'Crisp' },
    { axis: 'color', a: 'Restrained', b: 'Vivid' },
  ];
  // A call to action has to read as a button (Julio 29 Nov): the button stands at least 3:1 off its card, its label at least 4.5:1 on the button.
  // Both come from the brand's own colors (the one the example wants first, then accent, text, background); black or white only as the last resort.
  const ctaPick = (cards, prefer, brand) => {
    const ks = [].concat(cards).filter(isHex);
    const off = (c) => (ks.length ? Math.min(...ks.map((k) => contrast(c, k))) : 21);
    const bw = (on) => (contrast('#111111', on) >= contrast('#ffffff', on) ? '#111111' : '#ffffff');
    const fill = [prefer, brand.accent, brand.text, brand.bg].filter(isHex).find((c) => off(c) >= 3) || (ks.length ? bw(ks[0]) : '#111111');
    const ink = [brand.bg, brand.text, brand.accent, '#ffffff', '#111111'].filter((c) => isHex(c) && c !== fill).find((c) => contrast(c, fill) >= 4.5) || bw(fill);
    return { fill, ink };
  };
  function tasteArt(d, axis, word) {
    const cs = d.colors || [];
    const role = (r) => (cs.find((c) => c.role === r) || {}).hex;
    const bg = role('background') || '#ffffff';
    const ink = inkFor(d);
    const acc = accentOf(d);
    const muted = role('muted') || role('secondary') || '#8b8b93';
    const brand = { accent: acc, text: ink, bg };
    const g = d.guideline || {};
    const words = String(g.claim || d.oneLine || d.name).replace(/[.]$/, '').split(' ');
    const line = words.slice(0, 6).join(' ') + (words.length > 6 ? ' …' : '');
    const font = d.fonts && d.fonts[0] ? `"${d.fonts[0]}", var(--font-sans)` : 'var(--font-sans)';
    const pill = (c) => `display:inline-flex;align-self:flex-start;height:24px;padding:0 10px;align-items:center;font-size:11px;font-weight:600;border-radius:999px;background:${c.fill};color:${c.ink};`;
    let st = `background:${bg};color:${ink};font-family:${font};padding:16px;gap:8px;`;
    let head = 'font-size:15px;font-weight:500;line-height:1.2;';
    let btn = pill(ctaPick(bg, acc, brand));
    const kids = [];
    if (axis === 'tone' && word === 'Bold') {
      // the card is the accent; its text and its button in the brand's ink or background, whichever reads on it
      const txt = [ink, bg].filter(isHex).find((c) => contrast(c, acc) >= 4.5) || (contrast('#111111', acc) >= contrast('#ffffff', acc) ? '#111111' : '#ffffff');
      st = `background:${acc};color:${txt};font-family:${font};padding:14px;gap:8px;`;
      head = 'font-size:19px;font-weight:700;line-height:1.1;letter-spacing:-0.02em;';
      btn = pill(ctaPick(acc, txt, brand)).replace('height:24px;padding:0 10px', 'height:26px;padding:0 12px').replace('font-size:11px', 'font-size:12px');
    }
    if (axis === 'tone' && word === 'Calm') {
      // an outlined button: its line and label in a brand color that reads on the card
      const line2 = [ink, acc, role('primary')].filter(isHex).find((c) => contrast(c, bg) >= 4.5) || inkOn(bg);
      head = 'font-size:14px;font-weight:400;line-height:1.35;';
      btn = `display:inline-flex;align-self:flex-start;height:24px;padding:0 10px;align-items:center;font-size:11px;font-weight:600;border-radius:999px;background:transparent;color:${line2};box-shadow:inset 0 0 0 1.5px ${line2};`;
    }
    if (axis === 'density' && word === 'Airy') { st += 'padding:22px;'; }
    if (axis === 'density' && word === 'Dense') { st += 'padding:9px;gap:4px;'; head = 'font-size:13px;font-weight:600;line-height:1.2;'; }
    if (axis === 'shape' && word === 'Crisp') { btn = btn.replace('border-radius:999px', 'border-radius:2px'); }
    if (axis === 'shape' && word === 'Soft') { btn = btn.replace('border-radius:999px', 'border-radius:999px;height:26px'); }
    if (axis === 'color' && word === 'Vivid') {
      const gr = d.gradients && d.gradients[0] ? d.gradients[0].css : `linear-gradient(135deg, ${acc}, ${role('secondary') || role('primary') || acc})`;
      const stops = (gr.match(/#[0-9a-f]{6}/gi) || [acc]);
      const txt = ['#ffffff', '#111111'].sort((a, b) => Math.min(...stops.map((s) => contrast(b, s))) - Math.min(...stops.map((s) => contrast(a, s))))[0];
      st = `background:${gr};color:${txt};font-family:${font};padding:16px;gap:8px;`;
      btn = pill(ctaPick(stops, bg, brand));
    }
    if (axis === 'color' && word === 'Restrained') { btn = pill(ctaPick(bg, ink, brand)); }
    kids.push(h('div', { style: head }, line));
    if (axis === 'density' && word === 'Dense') {
      const v = (d.voice || []).slice(0, 4);
      kids.push(h('div', { style: `display:flex;flex-wrap:wrap;gap:3px;` }, v.map((t) => h('span', { style: `font-size:10px;padding:1px 5px;border-radius:4px;box-shadow:inset 0 0 0 1px ${muted};` }, t))));
    }
    if (!(axis === 'density' && word === 'Airy')) kids.push(h('span', { style: btn }, 'Learn more'));
    const box = h('div', { class: 'tp-art', style: st }, kids);
    if (axis === 'shape') box.style.borderRadius = word === 'Soft' ? '14px' : '0';
    return box;
  }
  function tasteCard(p, label) {
    const vivid = p.fill === 'vivid';
    const dense = p.density === 'dense';
    const bg = vivid ? p.accent : p.bg;
    // The text has to read on its card (Arbio, Aikido: the brand's text color vanished on its own dark ground): the color the
    // example wants, else one of the brand's colors, else black or white. Pure black only where #111 is still too light (Skylrk).
    const bw = (on) => (contrast('#111111', on) >= contrast('#ffffff', on) ? '#111111' : '#ffffff');
    const fg0 = vivid ? (isHex(p.accent) ? bw(p.accent) : inkOn(p.accent)) : p.text;
    const fg = !isHex(bg) ? fg0 : [fg0, p.text, p.accent, p.bg, '#111111', '#ffffff', '#000000'].find((c) => isHex(c) && contrast(c, bg) >= 4.5);
    // label, sub and list are dimmed in next.css (.7, .8, .85); where the dimmed text would fall under 4.5:1 it keeps full strength
    const dim = (a) => (isHex(bg) && isHex(fg) && contrast('#' + [1, 3, 5].map((i) => Math.round(parseInt(fg.slice(i, i + 2), 16) * a + parseInt(bg.slice(i, i + 2), 16) * (1 - a)).toString(16).padStart(2, '0')).join(''), bg) < 4.5 ? 'opacity:1' : null);
    const size = Math.round((p.size || 28) * 0.62);
    const cta = isHex(bg) ? ctaPick(bg, vivid ? p.text : p.accent, { accent: p.accent, text: p.text, bg: p.bg }) : { fill: vivid ? fg : p.accent, ink: vivid ? p.accent : inkOn(p.accent) };
    const card = h('div', { class: 'tc', style: `background:${bg};color:${fg};font-family:${p.font || 'var(--font-sans)'};border-radius:${p.radius}px;border:1px solid color-mix(in srgb, ${fg} 14%, transparent);padding:${dense ? 14 : 18}px;gap:${dense ? 6 : 9}px` },
      h('span', { class: 'tc-label', style: dim(0.7) }, label),
      h('span', { class: 'tc-head', style: `font-size:${size}px;font-weight:${p.weight};margin-top:${dense ? 0 : 'auto'}` }, p.headline || ''),
      h('span', { class: 'tc-sub', style: dim(0.8) }, p.sub || ''),
      dense && (p.bullets || []).length ? h('ul', { class: 'tc-list', style: dim(0.85) }, p.bullets.slice(0, 3).map((b) => h('li', {}, b))) : null,
      h('span', { class: 'tc-cta', style: `margin-top:${dense ? 2 : 4}px;border-radius:${Math.max((p.radius || 0) - 4, 2)}px;background:${cta.fill};color:${cta.ink}` }, p.cta || ''));
    return card;
  }
  // Taste as a deck (Julien and Julio, Figma 29 Nov): one card per pair with its two examples and almost no text.
  // Wide screens stack the cards while you scroll (position: sticky, native scroll); the list on the left follows the card on top.
  const tkDeck = document.querySelector('[data-slot="taste-pairs"]');
  const tkList = document.querySelector('[data-slot="taste-list"]');
  const tkStacked = matchMedia('(min-width: 1081px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
  let tkOn = -1, tkRaf = 0;
  function tkSync() {
    tkRaf = 0;
    const cards = $$('.tk-card', tkDeck);
    if (!cards.length) return;
    let k = 0;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      // stacked: a card is on top once it has covered half of the one before; in the flow: once it passes the middle of the window
      const line = tkStacked.matches ? (parseFloat(getComputedStyle(c).top) || 0) + r.height * 0.5 : innerHeight * 0.5;
      if (r.top <= line) k = i;
    });
    if (k === tkOn) return;
    tkOn = k;
    $$('button', tkList).forEach((b, i) => { b.classList.toggle('on', i === k); if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }
  const tkSoon = () => { if (!tkRaf) tkRaf = requestAnimationFrame(tkSync); };
  addEventListener('scroll', tkSoon, { passive: true });
  addEventListener('resize', tkSoon);
  // stacked, every card is as tall as the tallest one: a card on top covers the one below exactly down to its strip
  function tkFit() {
    tkDeck.style.removeProperty('--tk-h');
    if (!tkStacked.matches) return;
    const hs = $$('.tk-card', tkDeck).map((c) => c.offsetHeight);
    if (hs.length) tkDeck.style.setProperty('--tk-h', `${Math.max(...hs)}px`);
  }
  let tkFitT = 0;
  addEventListener('resize', () => { clearTimeout(tkFitT); tkFitT = setTimeout(tkFit, 150); });
  if (tkStacked.addEventListener) tkStacked.addEventListener('change', tkFit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tkFit);
  function tkGo(i) {
    const cards = $$('.tk-card', tkDeck);
    const c = cards[i];
    if (!c) return;
    if (!tkStacked.matches) { c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; }
    // stacked cards: scroll to where card i reaches its place in the stack (its place in the flow, minus its sticky top)
    let off = 0;
    for (let j = 0; j < i; j++) off += cards[j].offsetHeight + (cards[j].nextElementSibling && cards[j].nextElementSibling.classList.contains('tk-gap') ? cards[j].nextElementSibling.offsetHeight : 0);
    const y = tkDeck.getBoundingClientRect().top + scrollY + off - (parseFloat(getComputedStyle(c).top) || 0) + 1;
    scrollTo({ top: y, behavior: 'smooth' });
  }
  function renderTaste(host) {
    const d = BR[host];
    const pairs = d.tastePairs || null;
    const picks = Object.fromEntries((d.taste || []).map((t) => [t.axis, t.label]));
    // the app's rendered pairs when the summary has them, else pairs drawn from the brand's claim and colors
    const items = pairs && pairs.length
      ? pairs.slice(0, 4).map((pr) => ({ axis: pr.axis, line: pr.ask, chosen: pr.chosen, label: (k) => (pr[k] || {}).label || '', art: (k) => { const o = pr[k] || {}; return o.preview ? tasteCard(o.preview, o.label || '') : null; } }))
      : AXES.map((ax) => ({ axis: ax.axis, line: null, chosen: picks[ax.axis] === ax.a ? 'a' : picks[ax.axis] === ax.b ? 'b' : null, label: (k) => (k === 'a' ? ax.a : ax.b), art: (k) => tasteArt(d, ax.axis, k === 'a' ? ax.a : ax.b) }));
    const n = items.length;
    const two = (x) => String(x).padStart(2, '0');
    tkDeck.textContent = '';
    tkList.textContent = '';
    const t = document.querySelector('[data-slot="taste-title"]');
    const note = document.querySelector('[data-slot="taste-note"]');
    if (!(pairs && pairs.length) && !Object.keys(picks).length) {
      tkDeck.append(emptyLine(`${d.name} has not made the four choices yet.`));
      if (t) t.textContent = `The four pairs for ${d.name}`;
      if (note) note.hidden = true;
      tkFit();
      tkOn = -1;
      return;
    }
    items.forEach((it, i) => {
      const b = it.label('b');
      const name = `${it.label('a')} or ${b.charAt(0).toLowerCase()}${b.slice(1)}`;
      const side = (k) => {
        const on = it.chosen === k;
        return h('div', { class: `tp-side${on ? ' on' : it.chosen ? ' dim' : ''}` },
          h('div', { class: 'tp-ex' }, it.art(k)),
          h('div', { class: 'tp-cap' }, h('b', {}, it.label(k)), on ? h('span', { class: 'tp-chosen' }, 'chosen') : null));
      };
      tkDeck.append(h('article', { class: 'tk-card', id: `tk-${i}`, style: `--i:${i}`, 'aria-labelledby': `tk-${i}-t` },
        h('div', { class: 'tk-top' }, h('code', { class: 'tk-tag' }, it.axis), h('span', { class: 'tk-count' }, `${two(i + 1)} / ${two(n)}`)),
        h('div', { class: 'tk-head' }, h('h4', { id: `tk-${i}-t` }, name), it.line ? h('p', {}, it.line) : null),
        h('div', { class: 'tk-two' }, side('a'), side('b'))));
      // the scroll room between two cards is its own element: a margin would make the earlier cards let go before the last one
      if (i < n - 1) tkDeck.append(h('div', { class: 'tk-gap', 'aria-hidden': 'true' }));
      const go = h('button', { type: 'button' }, h('span', { class: 'tk-n' }, two(i + 1)), name);
      go.addEventListener('click', () => tkGo(i));
      tkList.append(h('li', {}, go));
    });
    tkFit();
    tkOn = -1;
    tkSync();
    const anyChosen = pairs && pairs.length ? pairs.some((p) => p.chosen) : Object.keys(picks).length > 0;
    if (t) t.textContent = anyChosen ? `What ${d.name} chose` : `The four pairs for ${d.name}`;
    if (note) note.hidden = !!(pairs && pairs.length);
  }

  function renderChars(host) {
    const d = BR[host];
    const grid = document.querySelector('[data-slot="chars"]');
    const box = document.querySelector('.chars');
    const acc = accentOf(d);
    box.style.setProperty('--bacc', acc);
    box.style.setProperty('--bacc-ink', inkOn(acc));
    box.style.setProperty('--sbg', bgOf(d));
    const mascotName = d.mascot && d.mascot.name;
    const states = (d.concept && d.concept.states) || [];
    let items = (d.characters || []).map((c, i) => ({ name: c.name, image: url(d, c.image), note: c.note, i }));
    const lastIdx = {};
    items.forEach((c) => { lastIdx[c.name] = c.i; });
    items.forEach((c) => { c.chosen = c.name === mascotName && lastIdx[c.name] === c.i; });
    items = items.reverse();   // newest round first
    if (!items.length && d.mascot) items = [{ name: mascotName, image: url(d, d.mascot.image), note: null, chosen: true }];
    const bigImg = document.querySelector('[data-slot="big"]');
    const bigName = document.querySelector('[data-slot="big-name"]');
    const bigNote = document.querySelector('[data-slot="big-note"]');
    const bigStates = document.querySelector('[data-slot="big-states"]');
    const swapTo = (src, alt) => {
      if (bigImg.getAttribute('src') === src) return;
      if (reduce) { bigImg.src = src; bigImg.alt = alt; return; }
      bigImg.classList.add('swap');
      setTimeout(() => { bigImg.src = src; bigImg.alt = alt; bigImg.onload = () => bigImg.classList.remove('swap'); setTimeout(() => bigImg.classList.remove('swap'), 260); }, 150);
    };
    const showBig = (it) => {
      swapTo(it.image, `${it.name}, a figure for ${d.name}`);
      bigName.textContent = '';
      bigName.append(it.name, it.chosen ? h('span', { class: 'chosen-tag' }, 'chosen') : null);
      bigNote.textContent = it.note ? `Refined: ${it.note}` : (it.chosen ? `${d.name}'s mascot` : `A figure for ${d.name}`);
      bigStates.textContent = '';
      if (it.chosen && states.length) {
        const btns = states.slice(0, 6).map((st) => h('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': `${it.name}, ${st.name}`, title: `${st.name}: ${st.when || ''}` }, h('img', { src: url(d, st.image), alt: '', loading: 'lazy' })));
        btns.forEach((b, k) => b.addEventListener('click', () => {
          btns.forEach((x) => x.setAttribute('aria-pressed', x === b));
          swapTo(url(d, states[k].image), `${it.name}, ${states[k].name}`);
          bigNote.textContent = `${states[k].name}: ${states[k].when || ''}`;
        }));
        bigStates.append(...btns);
      } else {
        bigStates.append(h('p', { class: 'none' }, it.chosen ? 'No states drawn yet.' : 'States are drawn for the chosen figure.'));
      }
    };
    grid.textContent = '';
    document.querySelector('.chars-big').hidden = !items.length;
    if (!items.length) { grid.append(emptyLine(`No figures drawn for ${d.name} yet.`)); return; }
    const tiles = items.map((it) => {
      const t = h('button', { type: 'button', class: `ch${it.chosen ? ' chosen' : ''}`, role: 'option', 'aria-selected': 'false' },
        h('div', { class: 'ch-stage' }, h('img', { src: it.image, alt: '', loading: 'lazy' })),
        h('span', { class: 'ch-meta' }, it.name, it.note ? h('small', {}, `Refined: ${it.note}`) : (it.chosen ? h('small', {}, 'chosen') : null)));
      t.addEventListener('click', () => { tiles.forEach((x) => x.setAttribute('aria-selected', x === t)); showBig(it); });
      return t;
    });
    grid.append(...tiles);
    const first = Math.max(0, items.findIndex((x) => x.chosen));
    if (tiles[first]) { tiles[first].setAttribute('aria-selected', 'true'); showBig(items[first]); }
    grid.scrollTop = 0;
  }

  function renderPics(host) {
    const d = BR[host];
    const rail = document.querySelector('[data-slot="pics"]');
    const bg = (d.colors || []).find((c) => c.role === 'background');
    const bgHex = bg ? bg.hex : '#fff';
    rail.textContent = '';
    rail.style.setProperty('--pbg', bgHex);
    const list = (d.pictures || []).map((p) => ({ src: url(d, p.image), title: `${p.title} (${p.kind}, drawn by F13, painted in the ${d.name} brand)`, bg: bgHex }));
    (d.pictures || []).forEach((p, k) => {
      const z = h('button', { type: 'button', class: 'zoom pimg', 'aria-label': `Enlarge: ${p.title}` }, h('img', { src: url(d, p.image), alt: p.title, loading: 'lazy' }));
      z.addEventListener('click', () => openLightbox(list, k));
      rail.append(h('figure', { class: 'pcard' }, z, h('figcaption', { class: 'pmeta' }, p.title, h('small', {}, `${p.kind}, drawn by F13`))));
    });
    if (!(d.pictures || []).length) rail.append(emptyLine(`No pictures drawn for ${d.name} yet.`));
    const title = document.querySelector('[data-slot="pics-title"]');
    if (title) title.textContent = `${(d.pictures || []).length} pictures for ${d.name}`;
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
    const has = !!g.claim;
    document.querySelector('#guideline .gl-grid').hidden = !has;
    if (link) link.hidden = !has;
    sayEmpty('gl', has ? '' : `No brand guideline written for ${d.name} yet.`);
    if (!has) return;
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
    const has = !!(c.derivation || (c.states || []).length);
    document.querySelector('#concept .cc').hidden = !has;
    sayEmpty('concept', has ? '' : `No mascot concept written for ${d.name} yet.`);
    if (!has) return;
    fillC('title', `Where ${who} comes from`);
    fillC('derivation', rich(c.derivation));
    fillC('forms', (c.forms || []).slice(0, 4).map((f) => h('div', { class: 'form' }, h('b', {}, f.name), h('span', { class: 'fsize' }, f.size), h('p', {}, rich(f.job)))));
    const row = fillC('states', (c.states || []).slice(0, 6).map((st) => h('figure', { class: 'state' },
      h('div', { class: 'state-stage' }, h('img', { src: url(d, st.image), alt: `${who}, ${st.name}`, loading: 'lazy' })),
      h('figcaption', { class: 'state-meta' }, h('b', {}, st.name), h('p', {}, rich(st.when))))));
    if (row) { row.style.setProperty('--sbg', bgOf(d)); row.style.setProperty('--bacc', accentOf(d)); }
    fillC('rules', (c.rules || []).slice(0, 3).map((r) => h('li', {}, rich(r))));
  }

  /* ---------- 3. Showroom: a row of brands, then a walk through what inherit does ---------- */
  const STEP_NAMES = ['Look', 'Read', 'Understand', 'Taste', 'Build', 'Use'];
  let tourHost = null, tourStep = 0, tourTimer = null, tourTouched = false, tourVisible = false;
  const tourBody = document.querySelector('[data-slot="tour-body"]');
  const tourBar = document.querySelector('[data-slot="tour-bar"]');
  const stepBtns = $$('.tour-steps button');
  const by = (logo, text) => h('p', { class: 'by' }, logo ? h('img', { class: 'plg', src: logo, alt: '' }) : null, text);
  function tourContent(d, i) {
    const g = d.guideline || {};
    const cs = d.colors || [];
    const sw = h('div', { class: 'tb-sw' }, cs.slice(0, 8).map((c) => h('div', {}, h('i', { style: `background:${c.hex}` }), h('b', {}, c.name), h('code', {}, c.hex))));
    const files = cs.some((c) => /files/i.test(c.origin || ''));
    if (i === 0) return [
      h('div', { class: 'tb-text' }, h('h3', {}, `Look at ${d.host}`), h('p', {}, `Headless Chrome opened the site and measured what it really renders: colors by the area they cover, fonts by the length of text they set, radii, shadows and the logo.`), files ? h('p', {}, `${d.name}'s own files won over the live site, so these colors come from them.`) : null, by('/assets/partners/chrome.png', 'Headless Chrome')),
      h('div', { class: 'tb-vis' }, sw, h('div', { class: 'tb-tags' }, (d.fonts || []).map((f) => h('span', { class: 'tag' }, f)))),
    ];
    if (i === 1) return [
      h('div', { class: 'tb-text' }, h('h3', {}, 'Read the company'), h('p', {}, `Tavily crawled ${d.name}'s own pages and searched the outside view: press, reviews, competitors. The company context keeps every fact with its source and lists what is still open.`), by('/assets/partners/tavily.svg', 'Tavily')),
      h('div', { class: 'tb-vis' }, h('p', { class: 'tb-quote', style: 'font-size:19px' }, d.oneLine || ''), h('div', { class: 'tb-stats', style: 'margin-top:18px' },
        h('div', {}, h('b', {}, d.counts.products), h('span', {}, 'products')), h('div', {}, h('b', {}, d.counts.competitors), h('span', {}, 'competitors')), h('div', {}, h('b', {}, d.counts.openQuestions), h('span', {}, 'open questions')))),
    ];
    if (i === 2) return [
      h('div', { class: 'tb-text' }, h('h3', {}, 'Understand the brand'), h('p', {}, 'Gemini 4 Neon turned measurements, screenshots and texts into the brand: every color with one job, the voice, rules an agent can check, and an audit of intentional vs drift.'), by('/assets/partners/gemini.png', 'Gemini 4 Neon')),
      h('div', { class: 'tb-vis' }, g.claim ? h('p', { class: 'tb-quote' }, `“${g.claim}”`) : null, h('div', { class: 'tb-tags' }, (d.voice || []).map((v) => h('span', { class: 'tag' }, v))),
        h('div', { class: 'tb-stats', style: 'margin-top:16px' }, h('div', {}, h('b', {}, d.counts.rules), h('span', {}, 'rules')), h('div', {}, h('b', {}, d.counts.audit), h('span', {}, 'audit findings')), h('div', {}, h('b', {}, cs.length), h('span', {}, 'colors with a job')))),
    ];
    if (i === 3) {
      const picks = d.taste || [];
      return [
        h('div', { class: 'tb-text' }, h('h3', {}, 'Four choices'), h('p', {}, 'A person sees four pairs in the brand and points: calm or bold, airy or dense, soft or crisp, restrained or vivid. Each choice becomes a rule.'), by(null, 'A person, four taps')),
        h('div', { class: 'tb-vis' }, picks.length ? h('div', { class: 'tb-stats', style: 'grid-template-columns:repeat(2,minmax(0,1fr))' }, picks.map((p) => h('div', {}, h('b', {}, p.label), h('span', {}, p.axis)))) : h('p', { class: 'ins-note' }, `No choices made yet for ${d.name}. The pairs wait in the showroom.`)),
      ];
    }
    if (i === 4) {
      const ch = (d.characters || []).slice(-4).map((c) => url(d, c.image));
      const figs = ch.length ? ch : (d.concept && d.concept.states ? d.concept.states.slice(0, 4).map((s) => url(d, s.image)) : (d.mascot ? [url(d, d.mascot.image)] : []));
      return [
        h('div', { class: 'tb-text' }, h('h3', {}, 'Figures and pictures'), h('p', {}, 'Figures that start from an idea of the brand, drawn by Gemini 3 Pro Image. Pictures of the company drawn by F13 and painted in the brand.'), by('/assets/partners/gemini.png', 'Gemini 3 Pro Image · F13')),
        h('div', { class: 'tb-vis' }, h('div', { class: 'tb-figs' }, figs.map((s) => h('img', { src: s, alt: '', loading: 'lazy' }))), h('div', { class: 'tb-pics' }, (d.pictures || []).slice(0, 3).map((p) => h('img', { src: url(d, p.image), alt: p.title, loading: 'lazy' })))),
      ];
    }
    return [
      h('div', { class: 'tb-text' }, h('h3', {}, 'Ready for every agent'), h('p', {}, `Everything lands in ${d.name}'s context repository. Agents load it through MCP or the skill file, the team opens the showroom, and every correction becomes a new version.`), by(null, `Brand v${d.version}, ${plural(d.counts.versions, 'version')} kept`)),
      h('div', { class: 'tb-vis' }, h('div', { class: 'tb-files' }, [`${d.host}/README.md`, 'brand/guideline.md', 'brand/rules.md', 'brand/voice.md', 'skills/on-brand/SKILL.md', 'open-questions.md'].map((f) => h('div', {}, h('span', {}, '— '), f))),
        h('div', { class: 'tb-actions' }, h('a', { class: 'go', href: `${APP}${d.url || `/b/${d.host}`}` }, `Open ${d.name}'s showroom →`))),
    ];
  }
  function setStep(i) {
    tourStep = (i + STEP_NAMES.length) % STEP_NAMES.length;
    const d = BR[tourHost];
    stepBtns.forEach((b2, k) => { b2.setAttribute('aria-selected', k === tourStep); b2.tabIndex = k === tourStep ? 0 : -1; });
    tourBar.style.width = `${((tourStep + 1) / STEP_NAMES.length) * 100}%`;
    tourBody.textContent = '';
    tourBody.style.setProperty('--sbg', bgOf(d));
    tourBody.style.setProperty('--bacc', accentOf(d));
    tourBody.append(h('div', { class: 'tb' }, tourContent(d, tourStep)));
  }
  const stopTour = () => { clearInterval(tourTimer); tourTimer = null; };
  const startTour = () => { if (reduce || tourTouched || tourTimer || !tourVisible) return; tourTimer = setInterval(() => setStep(tourStep + 1), 5200); };
  const touch = () => { tourTouched = true; stopTour(); };
  stepBtns.forEach((b2, k) => b2.addEventListener('click', () => { touch(); setStep(k); }));
  $$('[data-tour]').forEach((b2) => b2.addEventListener('click', () => { touch(); setStep(tourStep + Number(b2.dataset.tour)); }));
  function selectBrand(host, cards) {
    tourHost = host;
    const d = BR[host];
    cards.forEach((c) => { const on = c.dataset.host === host; c.setAttribute('aria-selected', on); c.tabIndex = on ? 0 : -1; });
    $$('.lm .cm').forEach((t) => t.classList.toggle('on', t.dataset.host === host));   // the copies in the moving row too
    const th = document.querySelector('[data-slot="tour-host"]');
    th.textContent = '';
    const lm = h('span', { class: 'logo-mini', 'aria-hidden': 'true' }, logoEl(d));
    tileFor(lm, d);
    th.append(lm, `${d.name}, brand v${d.version}`);
    setStep(0);
  }
  function renderRail(list) {
    // The companies' own logo tiles in one row that drifts by itself and can be dragged both ways (Julio and Julien, 29 Nov).
    // The row is the selector: a click picks the company for the steps below and for the whole page.
    const rail = document.querySelector('[data-slot="rail"]');
    const track = document.querySelector('[data-slot="lm-track"]');
    const box = document.querySelector('[data-slot="marquee"]');
    rail.textContent = '';
    const cards = list.map((host) => cmark(BR[host], 'button', { type: 'button', role: 'tab', 'aria-selected': 'false', tabindex: '-1' }));
    cards.forEach((c, k) => {
      c.addEventListener('keydown', (e) => {
        const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (n) { e.preventDefault(); const t = cards[(k + n + cards.length) % cards.length]; t.focus(); t.click(); }
      });
      rail.append(c);
    });
    // the copies only close the loop: hidden from screen readers and the keyboard, a click on one still picks the company
    let fromRow = false;
    track.addEventListener('click', (e) => { const t = e.target.closest('.cm'); if (t) { touch(); fromRow = true; setCompany(t.dataset.host, box); fromRow = false; } });
    let shift = 0;
    const fill = () => {
      $$('.lm-set[aria-hidden]', track).forEach((x) => x.remove());
      shift = rail.getBoundingClientRect().width;
      if (shift < 2) return;
      const copies = Math.max(1, Math.ceil(box.clientWidth / shift));
      for (let i = 0; i < copies; i++) track.append(h('div', { class: 'lm-set', 'aria-hidden': 'true' }, list.map((host) => cmark(BR[host], 'span', {}))));
      $$('.cm', track).forEach((t) => t.classList.toggle('on', t.dataset.host === pageHost));
    };
    fill();
    let fillT = 0, lastW = innerWidth;
    addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(fillT); fillT = setTimeout(fill, 200); });

    // motion in JS so a drag can take over: drift to the left, drag with mouse or finger, a little momentum on release
    const SPEED = reduce ? 0 : 56;   // px a second, about 1.75 times the first round; no drift with reduced motion, dragging still works
    let x = 0, last = 0, vel = 0, raf = 0, holdUntil = 0, hovering = false;
    let drag = null;   // { id, x0, pos0, moved, lx, lt, captured }
    const wrap = () => { if (shift > 1) x = ((x % shift) - shift) % shift; };   // always in (-shift, 0]: the copies close the loop
    const paint = () => { track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; };
    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      if (drag || box.classList.contains('lm--keys')) return;
      if (Math.abs(vel) > 0.02) { x += vel * dt; vel *= Math.pow(0.9, dt / 16); wrap(); paint(); return; }   // momentum, px per ms
      vel = 0;
      if (hovering || performance.now() < holdUntil || !SPEED) return;
      x -= (SPEED * dt) / 1000; wrap(); paint();
    };
    const run = (on) => { if (on && !raf) { last = 0; raf = requestAnimationFrame(tick); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => run(e.isIntersecting)).observe(box); else run(true);
    box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; });
    box.addEventListener('pointerleave', () => { hovering = false; });
    box.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || box.classList.contains('lm--keys')) return;
      drag = { id: e.pointerId, x0: e.clientX, pos0: x, moved: 0, lx: e.clientX, lt: e.timeStamp, captured: false };
      vel = 0;
      dragged = false;
    });
    box.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      if (drag.moved < 5) return;   // below that it is still a click
      if (!drag.captured) { drag.captured = true; box.setPointerCapture(e.pointerId); box.classList.add('lm--drag'); }
      x = drag.pos0 + dx; wrap(); paint();
      const dtm = e.timeStamp - drag.lt;
      if (dtm > 0) vel = vel * 0.25 + ((e.clientX - drag.lx) / dtm) * 0.75;
      drag.lx = e.clientX; drag.lt = e.timeStamp;
    });
    let dragged = false;
    const release = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      dragged = drag.moved >= 5;
      if (!dragged || reduce || e.timeStamp - drag.lt > 90) vel = 0;   // a still pointer at release throws nothing
      vel = Math.max(-2, Math.min(2, vel));
      drag = null;
      box.classList.remove('lm--drag');
      if (dragged) { hovering = false; holdUntil = performance.now() + 2000; }   // the drift picks up about 2 s after a drag
    };
    box.addEventListener('pointerup', release);
    box.addEventListener('pointercancel', release);
    box.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);   // a drag is not a pick
    box.addEventListener('wheel', (e) => {   // a sideways swipe on a trackpad moves the row too
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || box.classList.contains('lm--keys')) return;
      e.preventDefault(); x -= e.deltaX; wrap(); paint(); holdUntil = performance.now() + 2000;
    }, { passive: false });
    // the keyboard gets a plain row that scrolls, so the focused logo is always in view
    box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) box.classList.add('lm--keys'); });
    box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) { box.classList.remove('lm--keys'); box.scrollLeft = 0; paint(); } });
    // after a pick the row holds for a moment, so the picked tile stays in view
    // a pick made elsewhere (or the first one) brings its tile into view first; the row stays where it is when the pick was made in it
    document.addEventListener('company', (e) => {
      selectBrand(e.detail, cards);
      holdUntil = Math.max(holdUntil, performance.now() + 4000);
      const t = cards.find((c) => c.dataset.host === e.detail);
      if (!fromRow && t && shift) { x = -t.offsetLeft + box.clientWidth * 0.3; wrap(); paint(); }
    });
    const tour = document.querySelector('[data-slot="tour"]');
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { tourVisible = e.isIntersecting; if (tourVisible) startTour(); else stopTour(); }, { threshold: 0.4 }).observe(tour);
  }

  /* ---------- 10. A team channel: type, the app thinks, answers step by step ---------- */
  const slLog = document.querySelector('[data-slot="sl-log"]');
  const slForm = document.querySelector('[data-slot="sl-form"]');
  const slInput = document.getElementById('sl-input');
  const slSend = slForm.querySelector('.sl-send');
  let slBusy = false, slPlayed = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const slScroll = () => { slLog.scrollTop = slLog.scrollHeight; };
  const slMsg = (who, isApp, ...body) => {
    const av = isApp ? h('span', { class: 'sl-av' }, h('img', { src: '/brand/inherit-slack-icon-star.png', alt: '' })) : h('span', { class: 'sl-av' }, 'JK');
    const m = h('div', { class: 'sl-msg' }, av, h('div', {}, h('div', { class: 'sl-who' }, who, isApp ? h('span', { class: 'app' }, 'app') : null, h('time', {}, now())), ...body));
    slLog.append(m); slScroll(); return m;
  };
  async function slPlay(text) {
    if (slBusy) return;
    slBusy = true; slSend.disabled = true;
    const host = cleanHost(String(text).replace(/@inherit/i, ''));
    const parts = String(text).split(/(@inherit)/i).map((p) => (/^@inherit$/i.test(p) ? h('span', { class: 'mention' }, '@inherit') : p));
    slMsg('Julio Koelle', false, h('div', { class: 'sl-text' }, parts));
    await wait(500);
    const think = slMsg('inherit.', true, h('div', { class: 'sl-think', 'aria-label': 'thinking' }, h('i'), h('i'), h('i')));
    await wait(1300);
    think.remove();
    const d = BR[host];
    if (!d) {
      slMsg('inherit.', true, h('div', { class: 'sl-text' }, `In this example I can show the brands already built: ${Object.keys(BR).join(', ')}. In your workspace, mention me with any domain.`));
      slBusy = false; slSend.disabled = false; return;
    }
    const steps = h('div', { class: 'sl-steps' });
    const msg = slMsg('inherit.', true, h('div', { class: 'sl-text' }, `Building ${d.name}. I'll post the steps here.`), steps);
    const lines = [`Looked at ${d.host} and measured what it renders`, 'Read the site and the outside view', `Wrote the brand: ${plural(d.counts.rules, 'rule')}, voice and the audit`, `F13 drew ${plural((d.pictures || []).length, 'picture')} in the brand`];
    for (const l of lines) { await wait(700); steps.append(h('div', {}, l)); slScroll(); }
    await wait(700);
    const picks = Object.fromEntries((d.taste || []).map((t) => [t.axis, t.label]));
    const pairBtns = AXES.flatMap((ax) => [ax.a, ax.b].map((w) => h('span', { class: picks[ax.axis] === w ? 'on' : null }, w)));
    msg.lastChild.append(h('div', { class: 'sl-text', style: 'margin-top:10px' }, 'Pick the taste, one tap each:'), h('div', { class: 'sl-btns' }, pairBtns));
    slScroll();
    await wait(900);
    const figs = (d.characters || []).slice(-3);
    const list = figs.length ? figs.map((c) => ({ n: c.name, s: url(d, c.image) })) : (d.mascot ? [{ n: d.mascot.name, s: url(d, d.mascot.image) }] : []);
    if (list.length) {
      msg.lastChild.append(h('div', { class: 'sl-text', style: 'margin-top:10px' }, 'Pick a mascot:'), h('div', { class: 'sl-figs', style: `--sbg:${bgOf(d)};--bacc:${accentOf(d)}` }, list.map((f) => h('figure', {}, h('img', { src: f.s, alt: f.n }), h('span', {}, f.n)))));
      slScroll();
      await wait(800);
    }
    msg.lastChild.append(h('a', { class: 'sl-link', href: `${APP}${d.url || `/b/${d.host}`}` }, `Open the ${d.name} showroom →`));
    slScroll();
    slBusy = false; slSend.disabled = false;
  }
  slForm.addEventListener('submit', (e) => { e.preventDefault(); const t = slInput.value.trim(); if (!t) return; slPlayed = true; slPlay(t); });
  function armSlack() {
    if (!('IntersectionObserver' in window)) return;
    const so = new IntersectionObserver(([e]) => { if (e.isIntersecting && !slPlayed) { slPlayed = true; so.disconnect(); slPlay(slInput.value.trim()); } }, { threshold: 0.5 });
    so.observe(document.querySelector('.slackish'));
  }

  /* ---------- Load and render ---------- */
  // every public brand from the app, in the order Julio set for the hackathon partners
  const ORDER = ['qontext.ai', 'techeurope.io', 'deepmind.google', 'tavily.com', 'f13.com', 'aikido.dev', 'gradium.ai', 'clickhouse.com', 'vonage.com', 'distillabs.ai', 'cortea.ai', 'arbio.com', 'almedia.co', 'reonic.com', 'code.berlin', 'thedelta.io', 'starnotch.app', 'raycast.com'];
  const HIDE = new Set();   // every brand built so far is shown (Julio, 28.11.)
  async function hostList() {
    if (FORCE_SNAPSHOT) return HOSTS;
    try {
      const r = await fetch(`${APP}/api/brands`, { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const j2 = await r.json();
      const arr = Array.isArray(j2) ? j2 : (j2.brands || []);
      const hs = [...new Set(arr.map((x) => (typeof x === 'string' ? x : x && x.host)).filter((x) => x && !HIDE.has(x)))];
      const rank = (x) => { const k = ORDER.indexOf(x); return k < 0 ? ORDER.length + hs.indexOf(x) : k; };
      return hs.length ? hs.sort((a2, b2) => rank(a2) - rank(b2)) : HOSTS;
    } catch (e) { return HOSTS; }
  }
  hostList().then((LIST) => Promise.all(LIST.map((host) => loadBrand(host).then((d) => { BR[host] = d; }).catch(() => {}))).then(() => {
    const got = LIST.filter((x) => BR[x]);
    const live = got.filter((x) => BR[x]._live).length;
    const status = document.querySelector('[data-live-status]');
    const dot = document.querySelector('.live-dot');
    if (status) status.textContent = live === got.length && live ? `Live from the app: ${got.length} brands. Pick one.` : live ? `Live from the app: ${live} of ${got.length} brands, the rest from the snapshot of 28 Nov.` : (FORCE_SNAPSHOT ? 'Snapshot from 28 Nov.' : 'Snapshot from 28 Nov. The app is not reachable right now.');
    if (dot) dot.classList.toggle('on', live > 0);
    if (!got.length) return;
    renderCards();
    renderCounts();
    renderRail(got);
    armSlack();
    // every row offers the same companies and follows the one selection; a section without data for it says so in one line
    makeSwitch('tokens', got, (host) => { renderTokens(host); renderAudit(host); });
    makeSwitch('taste', got, renderTaste);
    makeSwitch('chars', got, renderChars);
    makeSwitch('pics', got, renderPics);
    document.getElementById('guideline').hidden = !got.some((x) => BR[x].guideline && BR[x].guideline.claim);
    document.getElementById('concept').hidden = !got.some((x) => BR[x].concept && (BR[x].concept.states || []).length);
    makeSwitch('gl', got, renderGuideline);
    makeSwitch('concept', got, renderConcept);
    // the numbers under How it works follow the company too
    document.addEventListener('company', (e) => {
      const f = document.querySelector('[data-facts]');
      if (f) { f.dataset.facts = e.detail; f.setAttribute('aria-label', `What inherit built for ${e.detail}`); }
      renderCounts();
    });
    setCompany(got.includes('starnotch.app') ? 'starnotch.app' : got[0]);   // Julio's pick: Starnotch has all four taste choices
    if (current !== 'inherit') setLegend(current);
  }));
})();
