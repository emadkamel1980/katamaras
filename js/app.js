/* The frame of the program on the web: navigation for a phone, a tablet and a computer, the chosen day, saved choices,
   the address and the back button, the start-up picture, and the copy kept on the device for work without the internet. */
(function () {
  'use strict';
  const TITLE = document.title, Q = new URLSearchParams(location.search), C = window.Cal, $ = (i) => document.getElementById(i), B = document.body.classList;
  const NAV = [['القراءة', [['Main', 'اليوم', '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M12 12v6M9.5 14.5h5"/>'], ['Reader', 'القراءات', '<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>'], ['Calendar', 'التقويم', '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7.5 13h1M11.5 13h1M15.5 13h1M7.5 17h1M11.5 17h1"/>']]],
    ['الكتب', [['Bible', 'الكتاب المقدس', '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M4 18.5a2 2 0 0 1 2-1.5h13M12 6v7M9.5 8.500h5"/>'], ['Synaxar', 'السنكسار', '<circle cx="12" cy="9" r="3"/><path d="M6.5 21c0-4 2.200-6 5.500-6s5.500 2 5.500 6"/><path d="M6 9a6 6 0 0 1 12 0"/>'], ['Difnar', 'الدفنار', '<path d="M9 17.500V5l10-2v12.500"/><path d="M9 9l10-2"/><circle cx="6.5" cy="17.500" r="2.5"/><circle cx="16.500" cy="15.500" r="2.5"/>'], ['Prayers', 'الخولاجي', '<path d="M12 3v18M7 8h10"/><path d="M12 3l-1.5 1.5M12 3l1.5 1.5M7 8l1.5-1.5M7 8l1.5 1.5M17 8l-1.5-1.5M17 8l-1.5 1.5"/>'], ['Agpeya', 'الأجبية', '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v4M4.6 9.6l2.2 2.2M19.4 9.6l-2.2 2.2"/>'], ['Library', 'المكتبة', '<path d="M5 4h4v16H5zM9 4h4v16H9z"/><path d="M14.5 5.2l3.8-1 3.9 15-3.8 1z"/>']]],
    ['مواسم الكنيسة', [['Pascha', 'أسبوع الآلام', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'], ['Occasions', 'المناسبات', '<path d="M12 3c3.2 4 5.5 6.6 5.5 10a5.5 5.5 0 0 1-11 0C6.5 9.6 8.8 7 12 3z"/><path d="M4 21h16"/>']]],
    ['الأدوات', [['Search', 'البحث', '<circle cx="11" cy="11" r="7"/><path d="M16.2 16.2L21 21"/>'], ['Present', 'شاشة العرض', '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/>'], ['Print', 'الطباعة', '<path d="M7 9V3h10v6M7 17H4V9h16v8h-3"/><path d="M7 14h10v7H7z"/>']]]];
  const NAMES = {}, ICON = {}; NAV.forEach((g) => g[1].forEach((x) => { NAMES[x[0]] = x[1]; ICON[x[0]] = x[2]; }));
  const TABS = ['Main', 'Reader', 'Bible', 'Search'], svg = (d) => `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  // the pages that show one text with an index beside it; on a small screen the index is a page of its own, under this name
  const INDEX = { Reader: 'القراءات', Bible: 'الأسفار', Synaxar: 'الأيام', Difnar: 'الأيام', Prayers: 'الفهرس', Agpeya: 'السواعي', Occasions: 'الخدمات', Pascha: 'السواعي' };
  const small = matchMedia('(max-width: 899px), (max-height: 500px) and (orientation: landscape)'), fine = matchMedia('(hover: hover) and (pointer: fine)'), alone = matchMedia('(display-mode: standalone)');
  let prefs = {}; try { prefs = JSON.parse(localStorage.getItem('katameros') || '{}'); } catch (e) { prefs = {}; }
  const today = () => { const p = (Q.get('now') || '').split('-').map(Number); if (p.length === 3) return C.fromG(p[0], p[1], p[2]); const t = new Date(); return C.fromG(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
  const screens = {}, live = {}; let box, now = null;

  const App = window.App = {
    now: today(), j: today(), src: null, at: 0, host: { ext: false }, screens, isExt: Q.has('ext'),
    small: () => small.matches, desk: () => fine.matches,
    system() { const a = navigator.userAgent; return /iPad|iPhone|iPod/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(a) ? 'android' : 'desk'; },
    pref: (s) => prefs[s] || {}, save(s, o) { prefs[s] = Object.assign({}, prefs[s], o); try { localStorage.setItem('katameros', JSON.stringify(prefs)); } catch (e) { /* the choice lasts until the page closes */ } },
    // the chosen readings: those of a day, or one block of a file of the library
    day(j) { if (App.src || App.j !== j) { App.src = null; App.j = j; App.at = 0; } },
    file(f, b, at) { App.src = { f, b }; App.at = at || 0; },
    screen(name) { if (!live[name]) { const S = screens[name]; live[name] = new S(); live[name].name = name; if (S.keep) { const p = App.pref(name); S.keep.forEach((k) => { if (p[k] !== undefined) live[name].state[k] = p[k]; }); } } return live[name]; },
    top() { $('main').scrollTop = 0; },

    // What lies over the page (the menu, the index of a phone, About, the steps of installing) has its own place in the history, so the back button closes it.
    layer(k) {
      if (layers.includes(k)) return;
      if (layers.length && k !== 'more') { const was = layers.pop(); hide(was); layers.push(k); history.replaceState({ id: cur, layer: k }, ''); } else { layers.push(k); history.pushState({ id: cur, layer: k }, ''); }
      show(k);
    },
    shut() { if (!layers.length) return; hide(layers.pop()); skip++; history.back(); },
    closeOver() { const n = layers.length; if (!n) return; while (layers.length) hide(layers.pop()); skip++; history.go(-n); },
    about() { App.layer('about'); },
    index(on) { if (!on === layers.includes('index')) { if (on) App.layer('index'); else App.shut(); } },
    tools(on) { B.toggle('tools-open', on); $('mtools').setAttribute('aria-expanded', String(on)); },

    go(name, o) {
      if (name === 'About') { App.about(); return; }
      const again = now && App.name === name; if (again && !o && !layers.length) { App.top(); return; }
      keep(); const over = layers.length > 0; while (layers.length) hide(layers.pop());
      if (!(again && !o)) { const id = ++last; history[over || !now ? 'replaceState' : 'pushState']({ id }, ''); cur = id; } else { skip++; history.back(); }
      const s = App.screen(name); if (o) s.arrive ? s.arrive(o) : Object.assign(s.state, o); open(name);
    },
    redraw() { if (now) now.draw(); },
    // after each drawing: the title on the bar of a phone, the kind of page, and the address
    drawn(s) {
      if (s !== now || App.isExt) return; const m = $('main'), n = App.name, t = box === m && m.querySelector('.ttl h1'), p = t && m.querySelector('.ttl p'), ix = INDEX[n];
      m.className = (ix ? 'read' : 'page') + ' s-' + n; $('mtitle').textContent = t ? t.textContent : 'القطمارس القبطي'; $('msub').textContent = p ? p.textContent : t ? '' : 'قراءات الكنيسة القبطية الأرثوذكسية';
      const open = layers.includes('index'), b = $('mindex'); b.hidden = !ix; b.lastElementChild.textContent = open ? 'إغلاق' : n === 'Pascha' && s.state.v === 'p' ? 'الصلوات' : ix || ''; $('mtools').hidden = open || !ix || !m.querySelector('.tools'); address();
    },
    canFull: () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen), isFull: () => !!(document.fullscreenElement || document.webkitFullscreenElement),
    toggleFull(on) {
      const e = document.documentElement, is = App.isFull(); if (on === undefined) on = !is; if (on === is) return;
      try { const r = on ? (e.requestFullscreen || e.webkitRequestFullscreen || (() => 0)).call(e) : (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (r && r.catch) r.catch(() => 0); } catch (x) { /* the page keeps its size */ }
    },
    netText() {
      if (location.protocol === 'file:') return 'يعمل البرنامج من هذا المجلد دون إنترنت.';
      if (!canKeep) return 'يعمل البرنامج هنا ما دام الاتصال بالموقع موجودًا. ولكي يعمل دون إنترنت يُفتح من موقع آمن (https).';
      return kept.done ? 'النصوص كلها محفوظة على هذا الجهاز، ويعمل البرنامج دون إنترنت.' : kept.of ? 'جارٍ حفظ النصوص على الجهاز للعمل دون إنترنت: ' + kept.n + ' من ' + kept.of + ' ملف.' : 'تُحفظ النصوص على الجهاز بعد أول فتح، ثم يعمل البرنامج دون إنترنت.';
    },
    install() { if (offer) { const p = offer; p.prompt(); p.userChoice.then((c) => { if (c.outcome === 'accepted') { offer = null; menuFoot(); } }, () => 0); } else App.layer('install'); }
  };

  /* ---- layers ---- */
  const layers = []; let from = null, held = 0;
  const over = (name) => { const s = (App.over = App.screen(name)); from = document.activeElement; s.state.more = false; s.state.done = false; $('over').hidden = false; $('app').inert = true; s.open($('dialog')); s.enter(); };
  function show(k) {
    if (k === 'about' || k === 'install') over(k === 'about' ? 'About' : 'Install'); else if (k === 'more') App.over.show(true);
    else if (k === 'menu') { B.add('menu-open'); $('main').inert = $('mbar').inert = true; $('tmenu').setAttribute('aria-expanded', 'true'); const a = document.querySelector('nav [aria-current]') || document.querySelector('nav a'); a.focus({ preventScroll: true }); }
    else { const t = $('main').querySelector('.tb'); held = t ? t.scrollTop : 0; App.tools(false); B.add('index-open'); $('mindex').setAttribute('aria-expanded', 'true'); if (now.seen) now.seen(); else { const e = [...document.querySelectorAll('.idx')].find((x) => x.getClientRects().length), b = e && e.querySelector('[aria-pressed="true"]'); if (b) e.scrollTop = Math.max(0, b.getBoundingClientRect().top - e.getBoundingClientRect().top - e.clientHeight / 3); } App.drawn(now); }
  }
  function hide(k) {
    if (k === 'about' || k === 'install') { App.over.close(); App.over = null; $('over').hidden = true; $('app').inert = false; if (from && from !== document.body && from.isConnected) from.focus({ preventScroll: true }); } else if (k === 'more') App.over.show(false);
    else if (k === 'menu') { B.remove('menu-open'); $('main').inert = $('mbar').inert = false; $('tmenu').setAttribute('aria-expanded', 'false'); }
    else { B.remove('index-open'); $('mindex').setAttribute('aria-expanded', 'false'); const t = $('main').querySelector('.tb'); if (t) t.scrollTop = held; App.drawn(now); }
  }

  /* ---- the address and the history: every page can be returned to, and its address can be sent to someone ---- */
  const past = {}; let cur = 0, last = 0, skip = 0;
  const iso = (j) => { const g = C.greg(j), z = (n) => String(n).padStart(2, '0'); return g.y + '-' + z(g.m + 1) + '-' + z(g.d); }, fromIso = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return 0; const j = C.fromG(+m[1], +m[2], +m[3]); return iso(j) === m[0] ? j : 0; };
  const keep = () => { if (now) past[cur] = { name: App.name, j: App.j, src: App.src, at: App.at, st: Object.assign({}, now.state), y: $('main').scrollTop }; };
  function link() {
    const n = App.name, s = now.state, day = App.j === App.now ? '' : iso(App.j);
    if (n === 'Main') return n + (day ? '/' + day : '');
    if (n === 'Reader' || n === 'Print' || n === 'Present') return n + (App.src ? '/f' + App.src.f + '/' + App.src.b : day || App.at ? '/' + (day || iso(App.j)) : '') + (App.at ? '/' + App.at : '');
    if (n === 'Bible') return n + (s.r >= 0 || s.r === -2 ? '' : '/' + (s.b + 1) + '/' + s.c + (s.v ? '/' + s.v : ''));
    if (n === 'Synaxar' || n === 'Difnar') return n + '/' + (s.m + 1) + '/' + (s.d + 1);
    if (n === 'Prayers') return n + (s.at ? '/' + s.s + '/' + s.at[s.s] : ''); if (n === 'Agpeya') return n + '/' + s.h; if (n === 'Occasions') return n + (s.at ? '/' + s.s + '/' + s.at[s.s] : '');
    if (n === 'Pascha') return n + (s.v === 'h' ? '/h/' + s.r + '/' + s.h : '/p/' + s.i); if (n === 'Calendar') return n + (s.j === App.now ? '' : '/' + iso(s.j)); if (n === 'Search') return n + '/' + encodeURIComponent(s.q); return n;
  }
  function address() { try { const h = '#' + link(); if (location.hash !== h) history.replaceState(history.state, '', h); } catch (e) { /* some browsers refuse it for a page of a folder */ } }
  // -> [name, what to open there]
  function read(hash) {
    const p = hash.replace(/^#/, '').split('/'), n = p[0], [a, b, c] = p.slice(1), i = (x, max) => { const v = parseInt(x, 10); return v >= 0 && v <= max ? v : 0; }; if (!Object.prototype.hasOwnProperty.call(NAMES, n)) return ['Main'];
    if (n === 'Main' && fromIso(a)) App.day(fromIso(a));
    if (n === 'Reader' || n === 'Print' || n === 'Present') { const f = /^f(\d+(?:\.\d+)?)$/.exec(a || ''), F = f && App.meta.files[f[1]]; if (F && F.b[i(b, 1e4)]) { App.file(f[1], i(b, 1e4), i(c, 1e4)); } else if (fromIso(a)) { App.day(fromIso(a)); App.at = i(b, 1e4); } return [n]; }
    if (n === 'Bible' && a) { const k = Math.min(73, Math.max(1, i(a, 73))) - 1; return [n, { b: k, c: Math.max(1, i(b, App.meta.B[k][3])), v: i(c, 200) }]; }
    if ((n === 'Synaxar' || n === 'Difnar') && a) { const m = Math.max(1, i(a, 13)); return [n, { m: m - 1, d: Math.max(1, i(b, m === 13 ? 6 : 30)) - 1 }]; }
    if (n === 'Prayers' && a) return [n, { s: a, n: i(b, 1e4) }]; if (n === 'Agpeya' && a) return [n, { h: i(a, 20) }]; if (n === 'Occasions' && a) return [n, { s: i(a, 50), i: i(b, 200) }];
    if (n === 'Pascha' && a) return [n, a === 'p' ? { v: 'p', i: i(b, 5) } : { v: 'h', r: i(b, 20), h: i(c, 5) }]; if (n === 'Calendar' && fromIso(a)) return [n, { j: fromIso(a) }];
    if (n === 'Search' && a) { let q = ''; try { q = decodeURIComponent(p.slice(1).join('/')); } catch (e) { q = ''; } return [n, { q }]; } return [n];
  }
  window.addEventListener('popstate', (e) => {
    if (skip) { skip--; address(); return; }
    if (layers.length) { hide(layers.pop()); address(); return; }
    const s = e.state, id = s ? s.id : -1; if (id === cur) { address(); return; } keep(); const h = past[id];
    if (!h) { cur = s ? id : ++last; if (!s) history.replaceState({ id: cur }, ''); const [n, o] = read(location.hash); if (o) { const S = App.screen(n); S.arrive ? S.arrive(o) : Object.assign(S.state, o); } open(n); return; }
    cur = id; App.j = h.j; App.src = h.src; App.at = h.at; const S = App.screen(h.name); Object.assign(S.state, h.st); if (h.name === 'Synaxar' || h.name === 'Difnar') S.at = App.j; S.last = undefined; open(h.name); $('main').scrollTop = h.y;
  });

  // puts a page in its place
  function open(name) {
    const s = App.screen(name); if (now && now !== s) { now.close(); if (now.leave) now.leave(); } const again = now === s; now = s; App.name = name; App.tools(false);
    const full = name === 'Present'; B.toggle('alone', full); $('where').textContent = NAMES[name]; document.title = name === 'Main' ? TITLE : NAMES[name] + ' - القطمارس القبطي';
    document.querySelectorAll('nav a, #tabs a').forEach((a) => (a.dataset.go === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); $('tmenu').classList.toggle('in', !TABS.includes(name));
    box = $(full ? 'stage' : 'main'); if (again) s.draw(); else { box.scrollTop = 0; s.open(box); if (s.enter) s.enter(); }
  }

  /* ---- the frame ---- */
  let offer = null;
  const can = () => location.protocol !== 'file:' && !alone.matches && !navigator.standalone && (!!offer || (canKeep && App.system() !== 'desk'));
  function menuFoot() { const b = document.querySelector('[data-install]'); if (b) b.hidden = !can(); }
  function frame() {
    const a = (f, n) => `<a href="#${f}" data-go="${f}">${svg(ICON[f])}<span>${n}</span></a>`;
    $('nav').innerHTML = '<div class="nb"><img src="img/icon-32.png" alt="" width="32" height="32"><strong>القطمارس القبطي</strong></div>' + NAV.map(([g, it]) => `<div role="group" aria-label="${g}"><span class="g">${g}</span>${it.map(([f, n]) => a(f, n)).join('')}</div>`).join('')
      + `<div class="nf"><button data-about>${svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.600v.1"/>')}<span>عن البرنامج</span></button><button data-install hidden>${svg('<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>')}<span>تثبيت على الجهاز</span></button></div>`;
    $('tabs').innerHTML = TABS.map((f) => a(f, NAMES[f])).join('') + `<button id="tmenu" aria-expanded="false" aria-controls="nav">${svg('<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>')}<span>الأقسام</span></button>`;
    document.addEventListener('click', (e) => {
      const t = e.target.closest ? e.target : null; if (!t) return;
      if (t.closest('[data-about]')) { App.about(); return; } if (t.closest('[data-install]')) { App.install(); return; }
      const l = t.closest('a[href]'); if (!l || l.target) return; const m = l.getAttribute('href').match(/^(?:#)?(\w+)(?:\.dc\.html)?$/); if (m && NAMES[m[1]]) { e.preventDefault(); App.go(m[1]); }
    });
    $('tmenu').onclick = () => (layers.includes('menu') ? App.shut() : App.layer('menu')); $('mindex').onclick = () => App.index(!layers.includes('index')); $('mtools').onclick = () => App.tools(!B.contains('tools-open'));
    $('over').addEventListener('mousedown', (e) => { if (e.target.id === 'over') App.closeOver(); });
    document.addEventListener('keydown', (e) => {
      if (App.over) { if (e.key === 'Escape') { e.preventDefault(); App.over.back(); } return; } if (layers.length && e.key === 'Escape') { e.preventDefault(); App.shut(); return; }
      if (now && now.key && now.key(e)) { e.preventDefault(); return; }
      if (e.ctrlKey && !e.altKey && !e.shiftKey && (e.code === 'KeyF' || e.code === 'KeyK')) { e.preventDefault(); App.go('Search'); const q = $('q'); if (q) { q.focus(); q.select(); } } else if (e.ctrlKey && !e.shiftKey && e.code === 'KeyP') { e.preventDefault(); if (App.name === 'Print') window.print(); else App.go('Print'); }
    });
    // the menu and the index belong to a small screen; when the window grows they are closed
    const fit = () => { if (!App.small() && (layers.includes('index') || layers.includes('menu'))) App.shut(); if (now && now.box) App.drawn(now); }; if (small.addEventListener) small.addEventListener('change', fit); else small.addListener(fit);
    window.addEventListener('resize', () => { if (layers.includes('menu') && getComputedStyle($('tabs')).display === 'none') App.shut(); });
    // when the date changes while the program is open, the day moves with it
    const tick = () => { const n = today(); if (n === App.now) return; const was = App.now; App.now = n; if (App.j === was && !App.src) { App.j = n; App.at = 0; } App.redraw(); }; setInterval(tick, 60000); window.addEventListener('focus', tick); document.addEventListener('visibilitychange', () => document.hidden || tick());
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; menuFoot(); }); window.addEventListener('appinstalled', () => { offer = null; menuFoot(); }); menuFoot();
  }

  /* ---- the copy on the device (sw.js) ---- */
  const canKeep = 'serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)), kept = App.kept = { n: 0, of: 0, done: false };
  function offline() {
    if (!canKeep || Q.has('nokeep')) return; const tell = () => { if (App.over && App.over.box) App.over.draw(); };
    navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.of) { kept.n = e.data.n; kept.of = e.data.of; tell(); } });
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { kept.done = true; tell(); if ((alone.matches || navigator.standalone) && navigator.storage && navigator.storage.persist) navigator.storage.persist(); }).catch((e) => console.warn('no copy for work without the internet:', e));
  }

  /* ---- the start: the picture stays five seconds, and longer only when the texts need longer to arrive ---- */
  const Splash = {
    part: 0, ready: false,
    run(ms) { const e = $('splash'), b = e.querySelector('i'), t0 = performance.now(); return new Promise((done) => { const step = () => { const t = (performance.now() - t0) / ms, v = Splash.ready ? t : Math.min(t, 0.3 + 0.62 * Splash.part); Splash.at = Math.max(Splash.at || 0, Math.min(1, v)); b.style.width = Splash.at * 100 + '%'; e.setAttribute('aria-valuenow', String(Math.round(Splash.at * 100))); if (Splash.failed) return; if (Splash.at >= 1) { e.classList.add('end'); setTimeout(() => { e.remove(); done(); }, 230); } else requestAnimationFrame(step); }; step(); }); },
    fail() { Splash.failed = true; const e = $('splash'), p = document.createElement('div'); p.className = 'err'; p.setAttribute('role', 'alert'); p.innerHTML = 'تعذر فتح ملفات البرنامج. تأكد من الاتصال بالإنترنت.<button>حاول مرة أخرى</button>'; p.querySelector('button').onclick = () => location.reload(); e.appendChild(p); }
  };
  const font = (f) => (document.fonts && document.fonts.load ? document.fonts.load(f, 'اa1').catch(() => 0) : Promise.resolve());
  App.fonts = () => Promise.all(["600 20px 'IBM Plex Sans Arabic'", "700 20px 'Scheherazade New'"].map(font));
  App.start = async () => {
    const wait = App.isExt || Q.has('fast') ? null : Splash.run(5000); App.version = window.VERSION || { version: '1.0', created: '', createdBuild: '', updated: '', build: '' };
    for (const n of Object.keys(screens)) screens[n].view = RT.compile(window.LAYOUTS[n].trim());
    const need = [Data.get('meta.gz').then((m) => { App.meta = m; }), Data.get('syn/titles.gz'), Data.get('dif/titles.gz'), font("400 20px 'IBM Plex Sans Arabic'"), font("600 20px 'IBM Plex Sans Arabic'"), font("700 20px 'IBM Plex Sans Arabic'"), font("400 20px 'Scheherazade New'"), font("700 20px 'Scheherazade New'")]; let n = 0; need.forEach((p) => p.then(() => { Splash.part = ++n / need.length; }, () => 0));
    // a font that is late does not hold the program
    await Promise.all(need.slice(0, 3)); await Promise.race([Promise.all(need), new Promise((r) => setTimeout(r, 6000))]);
    if (App.isExt) { $('splash').remove(); B.add('alone', 'ext'); App.name = 'Present'; now = App.screen('Present'); now.open($('stage')); document.title = 'الشاشة الثانية - القطمارس القبطي'; $('stage').addEventListener('dblclick', () => App.toggleFull()); return; }
    frame(); const [first, o] = Q.get('go') && Object.prototype.hasOwnProperty.call(NAMES, Q.get('go')) ? [Q.get('go')] : read(location.hash); App.go(first === 'Present' ? 'Reader' : first, o); Splash.ready = true;
    if (wait) await wait; else $('splash').remove(); $('app').inert = false; App.started = true; offline();
  };
  window.addEventListener('DOMContentLoaded', () => App.start().catch((e) => { console.error(e); Splash.fail(); }));
})();
