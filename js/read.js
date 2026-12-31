/* The readings of a day or of a library file, put together for the screens: Today, Readings, Presentation, Print, Calendar. */
(function () {
  'use strict';
  const C = window.Cal, { Screen } = RT, bare = (s) => s.replace(/[\u064b-\u0652\u0670]/g, '').replace(/\u0671/g, '\u0627');
  const look = (on) => ({ on, bg: on ? '#17406D' : 'transparent', fg: on ? '#ffffff' : '#14202E', fw: on ? 600 : 400 }), look2 = (on) => ({ on, bg: on ? '#17406D' : '#ffffff', fg: on ? '#ffffff' : '#17406D' });
  const into = (e, b, gap) => { if (!e || !b) return; const y = b.getBoundingClientRect().top - e.getBoundingClientRect().top + e.scrollTop; if (y < e.scrollTop + 4 || y > e.scrollTop + e.clientHeight - 60) e.scrollTop = y - gap; };
  const WX = /^(نوة|باقى نوة|يشتد البرد|يبدأ البرد|تهب|غدا أول فصل|اول فصل|أطول ليله)/;
  const HOUR = /^(الساعة|باكر سبت النور)/, dot = (s) => (/[.!؟]$/.test(s) ? s : s + '.');
  const ROLE = { p: ['الكاهن', '#17406D'], d: ['الشماس', '#7A4F00'], c: ['الشعب', '#A6242B'] };

  // what is said before and after a reading (file 8 of the folder), with the names put in their places
  function phrases(it, i, f, sec) {
    const P = App.meta.ph, x = it[i], k = x.k.split(' ')[0], next = it[i + 1], prev = it[i - 1], hour = f[0] === '4' && HOUR.test(sec), who = (y) => (y.q ? App.meta.B[y.q[0][0]][0] : ''), g = (y) => y && y.k.startsWith('الإنجيل');
    if (!x.r || !P[k]) return [[], []];
    const ph = P[k], call = (y) => P['قبل المزمور والإنجيل'].a.replace('(…)', who(y));
    if (k === 'المزمور') return [[...(!hour && g(next) ? [call(next)] : []), dot(ph.a)], [ph.b]];
    if (k === 'الإنجيل') { if (hour) { const h = P['الإنجيل في البصخة']; return [[h.a.replace('(…)', who(x))], [dot(h.b)]]; } return [[...(prev && prev.k.startsWith('المزمور') ? [] : [call(x)]), ph.a], [ph.b]]; }
    if (k === 'البولس') { const m = x.r.match(/^الرسالة (?:(\S+) )?إلى (\S+)/); return [[ph.a.replace(/(\[[^\]]+\])+ إلى \[ \]\[ \] \(…\)/, (m[1] ? m[1] + ' ' : '') + 'إلى ' + m[2] + '،')], [ph.b]]; }
    if (k === 'الكاثوليكون') { const m = x.r.match(/^رسالة (\S+)(?: (الأولى|الثانية|الثالثة))?/); return [[dot(ph.a.replace('(…)', m[1]).replace(/ (\[[^\]]+\])+/, m[2] ? ' ' + m[2] : ''))], [ph.b]]; }
    return [ph.a ? [ph.a.replace('من اعمال', 'من أعمال')] : [], ph.b ? [ph.b] : []];
  }
  const memo = {};
  // -> { key, head, sub, ctitle, tag, groups: [{ n, it: [{ k, ref, q, v, pre, post, syn }] }], flat }, or undefined while the files open
  App.bundle = (scr, src) => {
    src = src === undefined ? App.src : src; const j = App.j, key = src ? src.f + '/' + src.b : 'j' + j; if (memo[key]) return memo[key];
    const bl = src ? [{ f: src.f, b: src.b, t: App.meta.files[src.f].b[src.b][0] }] : C.blocks(j, App.meta), F = bl.map((b) => scr.data('r/' + b.f + '.gz')), [, m, d] = C.toC(j), T = Data.peek('syn/titles.gz'), S = src ? 1 : scr.data('syn/' + (m - 1) + '.gz');
    if (F.some((x) => !x) || !S) return undefined;
    const groups = [], main = C.clean(bl[0].t);
    bl.forEach((b, bi) => {
      const D = F[bi].b[b.b], own = C.clean(b.t), part = own.startsWith(main + ' - ') ? own.slice(main.length + 3) : own === main && !bi ? '' : own.replace(/^.* - /, '');
      D.s.forEach((s, si) => {
        const it = s.i.map((x, i) => { const [pre, post] = phrases(s.i, i, b.f, s.n); return { k: x.k || s.n || own, ref: x.r, q: x.q, v: x.v, pre, post, at: [b.f, b.b, si, i] }; });
        const notes = [...(si ? [] : D.n.filter((n) => !/^يوافق/.test(n))), ...(s.n2 || [])]; if (notes.length && it.length) it[0] = Object.assign({}, it[0], { v: [...notes.map((n) => ['*', n]), ...it[0].v] });
        if (it.length) groups.push({ n: [bl.length > 1 && part !== s.n ? part : '', s.n].filter(Boolean).join(' · ') || own, it });
      });
    });
    if (!src) groups.push({ n: 'السنكسار', it: S[d - 1].map((v, i) => ({ k: T[m - 1][d - 1][i] || 'مقدمة اليوم', ref: 'سنكسار ' + C.ctext(j), v: v.map((t) => ['', t]), pre: [], post: [], syn: 1 })) });
    const tag = src ? '' : C.title(j, bl), o = { key, tag, groups, flat: [].concat(...groups.map((g) => g.it)) };
    if (src) { const f = App.meta.files[src.f]; Object.assign(o, { head: C.clean(bl[0].t).replace(/^(?=\d)/, 'قراءات '), sub: src.f.includes('.') ? 'من ملف «' + f.n + '» في المكتبة' : 'من المكتبة', ctitle: bl[0].t }); } else Object.assign(o, { head: 'قراءات ' + C.cfull(j), sub: [C.gtext(j), tag].filter(Boolean).join(' · '), ctitle: C.cfull(j) });
    const ks = Object.keys(memo); if (ks.length > 12) delete memo[ks[0]];
    return (memo[key] = o);
  };
  // the first reading that holds a given place of a file
  App.place = (f, b, s, i) => { App.file(f, b, 0); App.want = [f, b, s, i]; };
  App.settle = (B) => { if (App.want) { const w = App.want.join(), k = B.flat.findIndex((x) => x.at && x.at.join() === w); App.want = null; if (k >= 0) App.at = k; } if (App.at >= B.flat.length) App.at = 0; };
  const chapters = (q) => { const o = []; (q || []).forEach((z) => { if (!o.some((x) => x[0] === z[0] && x[1] === z[1])) o.push([z[0], z[1]]); }); return o; };
  App.hits = (q, b, c) => { const o = []; (q || []).forEach((z) => { if (z[0] === b && z[1] === c) for (let v = z[2]; v <= z[3]; v++) o.push(v); }); return o; };
  App.chapters = chapters;

  class Main extends Screen {
    constructor() { super(); this.state = { m: null }; }
    arrive() { this.state.m = null; }
    renderVals() {
      const j = App.j, NOW = App.now, c = C.toC(j), [y, m] = this.state.m || [c[0], c[1]], first = C.JD(y, m, 1), len = C.len(y, m), T = Data.peek('syn/titles.gz'), bl = C.blocks(j, App.meta), F = bl.map((b) => this.data('r/' + b.f + '.gz')), ti = T[c[1] - 1][c[2] - 1].filter(Boolean);
      if (F.some((x) => !x)) return this.old || null;
      const pick = (x) => () => { App.day(x); this.setState({ m: null }); }, tag = C.title(j, bl), fast = C.on(j).filter((e) => e.k === 'F' && e.n !== tag).map((e) => e.n), wk = !fast.length && C.weekFast(j) ? ['صوم ' + C.WD[C.wd(j)]] : [];
      let n = 0; const svc = []; let rest = 0;
      bl.forEach((b, bi) => F[bi].b[b.b].s.forEach((s) => { const r = s.i.filter((x) => x.r).map((x) => [x.k, x.r]); if (!r.length) return; if (n > 11) { rest++; return; } n += r.length; svc.push({ n: s.n || C.clean(b.t), r }); }));
      const step = (k) => { const q = (y - 1) * 13 + m - 1 + k; return q < 0 ? [y, m] : [Math.floor(q / 13) + 1, (q % 13) + 1]; }, a = step(-1), b = step(1), g1 = C.greg(first), g2 = C.greg(first + len - 1);
      const cells = Array.from({ length: len }, (_, i) => { const x = first + i, on = x === j, ev = C.on(x), fe = ev.some((e) => e.k !== 'F' || e.n.startsWith('برامون')), sun = C.wd(x) === 0, w = C.what(x); return { d: i + 1, gd: C.greg(x).d, on, col: i ? 'auto' : C.wd(x) + 1, label: C.gtext(x) + '، ' + C.ctext(x) + (w.length ? '، ' + w.join('، ') : ''), bg: on ? '#17406D' : fe ? '#F7DFAE' : sun ? '#D6E4F2' : '#F6F8FA', fg: on ? '#ffffff' : '#14202E', bd: x === NOW ? '2px solid #B77900' : '1px solid transparent', pick: pick(x) }; });
      const ny = C.toC(NOW)[0], up = [...C.year(ny), ...C.year(ny + 1)].filter((e) => e.a > NOW).slice(0, 6).map((e) => { const g = C.greg(e.a); return { n: e.n, d: C.ctext(e.a) + ' · ' + g.d + ' ' + C.GM[g.m], a: C.after(e.a - NOW) }; });
      return (this.old = { gtitle: C.gtext(j), ctitle: C.cfull(j), season: [tag, ...fast, ...wk].filter(Boolean).join(' · ') || 'شهر ' + C.M[c[1] - 1], notToday: j !== NOW, goToday: pick(NOW), listT: j === NOW ? 'قراءات اليوم' : 'قراءات ' + C.ctext(j),
        day: { svc, more: rest ? 'باقي قراءات اليوم' : '', syn: ti.filter((t) => !WX.test(t) && !/^(عن )?شهر /.test(t)), wx: ti.filter((t) => WX.test(t)).map((t) => t.replace(':', ': ').replace(/ {2,}/g, ' ')) },
        cells, month: C.M[m - 1] + ' ' + y, mspan: g1.d + ' ' + C.GM[g1.m] + ' – ' + g2.d + ' ' + C.GM[g2.m], prevMT: C.M[a[1] - 1], nextMT: C.M[b[1] - 1], prevM: () => this.setState({ m: a }), nextM: () => this.setState({ m: b }), up });
    }
  }

  class Reader extends Screen {
    constructor() { super(); this.state = { size: App.small() ? 25 : 29, tash: true, nums: true, full: false }; this.text = (el) => { this.tx = el; }; this.list = (el) => { this.li = el; }; }
    arrive() { this.state.full = false; }
    drawn() {
      const B = this.B; if (!B || !this.tx) return; const s = this.state, x = B.flat[App.at], full = s.full && this.fullReady, k = B.key + '.' + App.at + '.' + full; if (k === this.last) return; this.last = k; this.tx.scrollTop = 0;
      if (full) { const p = this.tx.querySelector('[data-hit]'), h = [...this.tx.querySelectorAll('p')].find((e) => e.style.background.includes('251, 235, 203')); if (p || h) this.tx.scrollTop = Math.max(0, (p || h).offsetTop - 14); }
      if (x) this.seen();
    }
    seen() { into(this.li, this.li && this.li.querySelector('[aria-pressed="true"]'), 120); }
    renderVals() {
      const B = (this.B = App.bundle(this)), s = this.state; if (!B) return null; App.settle(B);
      const n = B.flat.length, i = App.at, cur = B.flat[i], set = (o) => { App.save('Reader', o); this.setState(o); }, go = (k) => () => { App.index(false); App.at = (k + n) % n; this.setState({ full: false }); }, ch = chapters(cur.q), R = s.full && ch.length ? ch.map(([b]) => this.data('bible/' + b + '.gz')) : [], full = s.full && ch.length > 0 && R.every(Boolean); this.fullReady = full;
      const nm = (k) => { const x = B.flat[(k + n) % n]; return x.syn ? 'السنكسار' : x.k; }, tx = (t) => (s.tash ? t : bare(t)); let k = -1;
      const groups = B.groups.map((g) => ({ n: g.n, it: g.it.map((x) => { k++; const on = k === i; return { k: x.k, ref: x.syn ? '' : x.ref, on, bg: on ? '#17406D' : 'transparent', fg: on ? '#ffffff' : '#14202E', pick: go(k) }; }) }));
      const NOTE = 'font-family: var(--ui); font-size: 16px; line-height: 1.7', line = ([a, t]) => { const r = a && ROLE[a[0]]; return a === '*' ? { n: '', t, bg: 'transparent', c: '#4C5C70', st: NOTE } : { n: r ? r[0] + a.slice(1) : s.nums ? a : '', t: tx(t), bg: 'transparent', c: 'inherit', st: '' }; };
      const lines = !full ? cur.v.map(line) : [].concat(...ch.map(([b, c], z) => { const hit = App.hits(cur.q, b, c); return [...(ch.length > 1 ? [{ n: '', t: 'الأصحاح ' + c, bg: 'transparent', c: '#17406D', st: 'font-family: var(--ui); font-size: 18px; font-weight: 700; margin-top: 12px' }] : []), ...R[z][c - 1].map(([v, t]) => ({ n: s.nums && v ? v : '', t: tx(t), bg: hit.includes(v) ? '#FBEBCB' : 'transparent', c: v ? 'inherit' : '#A6242B', st: '' }))]; }));
      const move = (d) => () => { if (App.src) { const L = App.meta.files[App.src.f].b.length; App.file(App.src.f, (App.src.b + d + L) % L); } else App.day(App.j + d); this.setState({ full: false }); }, one = App.src && App.meta.files[App.src.f].b.length === 1;
      const [tb, tf] = s.tash ? ['#17406D', '#ffffff'] : ['#ffffff', '#17406D'], [nb, nf] = s.nums ? ['#17406D', '#ffffff'] : ['#ffffff', '#17406D'];
      return { head: B.head, sub: B.sub, away: !!App.src || App.j !== App.now, goToday: () => { App.day(App.now); this.setState({ full: false }); }, groups, cur, text: this.text, list: this.list, prevD: one ? () => App.go('Library') : move(-1), nextD: one ? () => App.go('Library') : move(1), prevDT: one ? 'المكتبة' : App.src ? 'السابق في الملف' : 'اليوم السابق', nextDT: one ? 'كل الملفات' : App.src ? 'التالي في الملف' : 'اليوم التالي',
        hasCh: ch.length > 0, full: s.full, fullBg: s.full ? '#17406D' : '#ffffff', fullFg: s.full ? '#ffffff' : '#17406D', togFull: () => this.setState({ full: !s.full }), pre: full ? [] : cur.pre, post: full ? [] : cur.post, size: s.size + 'px', tash: s.tash, nums: s.nums, lines,
        tashBg: tb, tashFg: tf, numsBg: nb, numsFg: nf, smaller: () => set({ size: Math.max(20, s.size - 3) }), bigger: () => set({ size: Math.min(47, s.size + 3) }), togTash: () => set({ tash: !s.tash }), togNums: () => set({ nums: !s.nums }), prev: go(i - 1), next: go(i + 1), prevT: nm(i - 1), nextT: nm(i + 1) };
    }
  }
  Reader.keep = ['size', 'tash', 'nums'];

  class Print extends Screen {
    constructor() { super(); this.state = { c: 2, f: 20, t: true }; this.off = {}; this.sheet = (el) => { this.sh = el; }; window.addEventListener('resize', () => this.box && this.scale()); }
    // on a narrow screen the page is shown smaller, as it will be on the paper
    scale() { const b = this.sh, s = b && b.firstElementChild; if (!s) return; const w = b.clientWidth - 24; s.style.zoom = App.small() && w < 720 ? w / 720 : ''; }
    drawn() { this.scale(); }
    renderVals() {
      const B = App.bundle(this), s = this.state; if (!B) return null; const off = this.off[B.key] || (this.off[B.key] = B.groups.map((g) => g.n === 'السنكسار')), tx = (x) => (s.t ? x : bare(x)), set = (o) => { App.save('Print', o); this.setState(o); };
      return { sheet: this.sheet, head: B.head, ctitle: B.ctitle, sub: B.sub, cc: s.c, fs: s.f + 'px', tash: s.t, flipT: () => set({ t: !s.t }), go: () => window.print(),
        parts: B.groups.map((g, i) => ({ n: g.n, on: !off[i], flip: () => { off[i] = !off[i]; this.draw(); } })),
        cols: [[1, 'عمود واحد'], [2, 'عمودان']].map(([k, t]) => ({ ...look2(s.c === k), t, pick: () => set({ c: k }) })), sizes: [[17, 'صغير'], [20, 'وسط'], [25, 'كبير']].map(([k, t]) => ({ ...look2(s.f === k), t, pick: () => set({ f: k }) })),
        out: B.groups.filter((g, i) => !off[i]).map((g) => ({ n: g.n, it: g.it.map((x) => ({ h: x.ref && !x.syn ? x.k + ' (' + x.ref + ')' : x.k, v: x.v.map(([a, z]) => (a === '*' ? ['', z, 'display: block; font-family: var(--ui); font-size: 0.65em; color: #4C5C70; text-align: start'] : a && ROLE[a[0]] ? [ROLE[a[0]][0] + ':', tx(z), 'display: block'] : [a, tx(z), a ? '' : 'display: block'])) })) })) };
    }
  }
  Print.keep = ['c', 'f', 't'];

  // one reading cut into slides short enough to be read from far away
  const L = (t) => bare(t).length;
  function split(t, max) {
    if (L(t) <= max) return [t]; const o = []; let c = '';
    for (const p of t.match(/[^.،؛:!؟]+[.،؛:!؟]*\s*/g) || [t]) { if (c && L(c) + L(p) > max) { o.push(c.trim()); c = ''; } if (L(p) > max) for (const w of p.split(' ')) { if (c && L(c) + L(w) > max) { o.push(c.trim()); c = ''; } c += w + ' '; } else c += p; }
    if (c.trim()) o.push(c.trim()); return o;
  }
  App.slides = (x) => {
    const o = x.pre.map((t) => ({ t, n: '', r: 1 })); let p = null;
    x.v.forEach(([a, t]) => {
      if (a === '*') return; const say = a && ROLE[a[0]], n = say ? say[0] : a;
      if (p && n && !say && p.n && !p.s && L(p.t) + L(t) < 150) { p.n = p.n.split('-')[0] + '-' + n; p.t += ' ' + t; return; }
      split(t, 210).forEach((u, i, all) => { p = { t: u, n, s: say || all.length > 1 }; o.push(p); });
    });
    x.post.forEach((t) => o.push({ t, n: '', r: 1 })); return o.length ? o : [{ t: x.k, n: '' }];
  };
  // The second screen is another window of the browser; the two windows send each other messages.
  const wire = { win: null, post(m) { const w = App.isExt ? window.opener : this.win; if (w && !w.closed) w.postMessage({ show: m }, '*'); } };
  const awake = { on: false, lock: null, async set(on) { this.on = on; try { if (on && navigator.wakeLock && !document.hidden) this.lock = await navigator.wakeLock.request('screen'); else if (!on && this.lock) { await this.lock.release(); this.lock = null; } } catch (e) { /* the screen may go dark; nothing else changes */ } } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && awake.on) awake.set(true); });
  class Present extends Screen {
    constructor() {
      super(); this.state = { i: 0, size: 66, dark: true }; this.stage = (el) => { this.st = el; }; this.words = (el) => { this.wo = el; };
      window.addEventListener('message', (e) => { const m = e.data && e.data.show; if (!m) return; if (App.isExt) { if (e.source === window.opener && m.cur) { this.seen = m; this.draw(); } } else if (e.source === wire.win) { if (m === 'hello') this.send(); if (m === 'bye') { App.host.ext = false; if (this.box) this.draw(); } } });
      if (App.isExt) { this.seen = null; wire.post('hello'); window.addEventListener('pagehide', () => wire.post('bye')); }
      window.addEventListener('resize', () => this.box && this.fit()); document.addEventListener('fullscreenchange', () => this.box && this.draw()); document.addEventListener('webkitfullscreenchange', () => this.box && this.draw());
    }
    enter() { this.state.i = 0; App.toggleFull(true); awake.set(true); this.touch(); }
    leave() { App.toggleFull(false); awake.set(false); if (App.host.ext) this.second(); }
    second() { if (App.host.ext) { if (wire.win) wire.win.close(); wire.win = null; App.host.ext = false; this.draw(); return; } wire.win = window.open(location.href.replace(/[?#].*/, '') + '?ext', 'katameros-show', 'popup,width=1000,height=640'); App.host.ext = !!wire.win; this.draw(); }
    // a finger moves the slides: a touch on the left side is the next one, on the right side the one before, and a slide of the finger does the same
    touch() {
      const e = this.box; if (!e || this.touched === e) return; this.touched = e; let x = 0, y = 0, t = 0;
      e.addEventListener('touchstart', (v) => { x = v.touches[0].clientX; y = v.touches[0].clientY; t = v.target.closest('button, select, a') || v.touches.length > 1 ? 0 : Date.now(); }, { passive: true });
      e.addEventListener('touchend', (v) => { if (!t || App.name !== 'Present') return; const c = v.changedTouches[0], dx = c.clientX - x, dy = c.clientY - y; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { v.preventDefault(); this.move(dx > 0 ? 1 : -1); } else if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && Date.now() - t < 500) { v.preventDefault(); this.move(c.clientX < innerWidth / 2 ? 1 : -1); } });
    }
    send() { if (this.v) wire.post({ cur: this.v.cur, size: this.state.size, dark: this.state.dark }); }
    fit() { const p = this.wo, e = this.st; if (!p || !e) return; const h = window.innerHeight, base = (App.isExt && this.seen ? this.seen.size : this.state.size) * Math.max(0.5, Math.min(2.2, h / 810, window.innerWidth / 700)); let z = base; p.style.fontSize = z + 'px'; while (z > 24 && (e.scrollHeight > e.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)) { z -= 2; p.style.fontSize = z + 'px'; } }
    drawn() { this.fit(); if (!App.isExt) this.send(); }
    move(d) { const n = this.S.length, i = this.state.i + d, N = this.B.flat.length; if (i >= 0 && i < n) this.setState({ i }); else if (d > 0 && App.at < N - 1) { App.at++; this.setState({ i: 0 }); } else if (d < 0 && App.at > 0) { App.at--; this.setState({ i: App.slides(this.B.flat[App.at]).length - 1 }); } }
    end() { App.go('Reader'); }
    key(e) { if (App.isExt || e.target.tagName === 'SELECT') return false; const k = e.key; if (k === 'Escape') this.end(); else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && e.target.tagName !== 'BUTTON')) this.move(1); else if (k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp') this.move(-1); else if (k === '+' || k === '=') this.zoom(6); else if (k === '-') this.zoom(-6); else return false; return true; }
    zoom(d) { const size = Math.max(42, Math.min(108, this.state.size + d)); App.save('Present', { size }); this.setState({ size }); }
    renderVals() {
      const s = this.state, d = App.isExt ? !this.seen || this.seen.dark : s.dark, look = (cur) => ({ bg: d ? '#08131F' : '#ffffff', fg: d ? '#D5E3F1' : '#33445A', ac: d ? '#E9B44C' : '#A6242B', tc: cur.r ? (d ? '#F3C1C3' : '#A6242B') : (d ? '#ffffff' : '#0C1826'), stage: this.stage, words: this.words, size: s.size + 'px' });
      if (App.isExt) { const cur = this.seen ? this.seen.cur : { k: '', ref: '', t: '', n: '' }; return { cur, ctl: false, tip: this.seen && App.isFull() ? '' : !window.opener ? 'افتح هذه الشاشة من زر «الشاشة الثانية» في صفحة العرض' : App.isFull() ? '' : 'اسحب هذه النافذة إلى الشاشة الثانية، ثم انقر فوقها مرتين لملء الشاشة', ...look(cur) }; }
      const B = (this.B = App.bundle(this)); if (!B) return null; App.settle(B); const x = B.flat[App.at], S = (this.S = App.slides(x)); if (s.i >= S.length) s.i = 0; const cur = { k: x.syn ? 'السنكسار' : x.k, ref: x.syn ? x.k : x.ref, ...S[s.i] }; let k = -1;
      return (this.v = { cur, ctl: true, ...look(cur), pos: s.i + 1, count: S.length, at: App.at, opts: [].concat(...B.groups.map((g) => g.it.map((y) => ({ i: ++k, t: (y.syn ? 'السنكسار' : g.n) + '، ' + y.k })))), jump: (e) => { App.at = +e.target.value; this.setState({ i: 0 }); e.target.blur(); },
        prev: () => this.move(-1), next: () => this.move(1), smaller: () => this.zoom(-6), bigger: () => this.zoom(6), flip: () => { App.save('Present', { dark: !d }); this.setState({ dark: !d }); }, flipT: d ? 'خلفية فاتحة' : 'خلفية داكنة',
        tip: '', can: App.canFull(), fs: () => App.toggleFull(), fsT: App.isFull() ? 'خروج من ملء الشاشة' : 'ملء الشاشة', two: App.desk(), ext: !!App.host.ext, extT: App.host.ext ? 'إغلاق الشاشة الثانية' : 'الشاشة الثانية', second: () => this.second(), end: () => this.end() });
    }
  }
  Present.keep = ['size', 'dark'];

  class Calendar extends Screen {
    constructor() { super(); const n = App.now, g = C.greg(n); this.state = { j: n, k: '', dir: 'g', c: C.toC(n), g: [g.y, g.m + 1, g.d] }; this.list = (el) => { this.li = el; }; }
    drawn() { const b = this.li && this.li.querySelector('[aria-pressed="true"]'), e = this.li; if (!b || this.last === this.state.j) return; this.last = this.state.j; const y = b.getBoundingClientRect().top - e.getBoundingClientRect().top; if (y < 44 || y > e.clientHeight - 60) e.scrollTop += y - 160; }
    renderVals() {
      const { JD, toC, wd, greg, gtext, ctext, gshort, GM, M, on, what, weekFast, days, year } = C, NOW = App.now, KIND = { G: 'عيد سيدي كبير', S: 'عيد سيدي صغير', F: 'صوم', O: 'عيد أو تذكار' }, num = (s) => { const n = parseInt(String(s).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632), 10); return n > 0 && n < 5000 ? n : 0; };
      const s = this.state, [y, m, d] = toC(s.j), Y = year(y), first = JD(y, m, 1), len = C.len(y, m), go = (j) => () => this.setState({ j }), step = (k) => { const n = (y - 1) * 13 + m - 1 + k; return n < 0 ? [y, m] : [Math.floor(n / 13) + 1, (n % 13) + 1]; }, pm = step(-1), nm = step(1), pick = Y.find((e) => e.a === s.j);
      const cells = Array.from({ length: len }, (_, i) => { const j = first + i, o = on(j), sel = j === s.j, feast = o.some((e) => e.k !== 'F'), fast = o.some((e) => e.k === 'F') || weekFast(j), w = what(j); return { d: i + 1, gd: greg(j).d, on: sel, col: i ? 'auto' : wd(j) + 1, label: gtext(j) + '، ' + (i + 1) + ' ' + M[m - 1] + (w.length ? '، ' + w.join('، ') : ''), bg: sel ? '#17406D' : feast ? '#F7DFAE' : fast ? '#D6E4F2' : '#F6F8FA', fg: sel ? '#ffffff' : '#14202E', bd: j === NOW ? '2px solid #B77900' : '1px solid transparent', pick: go(j) }; });
      const set = (key, i) => (e) => this.setState({ [key]: s[key].map((v, n) => (n === i ? e.target.value : v)) }), cy = num(s.c[0]), cm = num(s.c[1]), cd = num(s.c[2]), nas = cy % 4 === 3 ? 6 : 5, cOk = cy && cd <= (cm === 13 ? nas : 30), cj = JD(cy, cm, cd), gy = num(s.g[0]), gt = new Date(Date.UTC(gy, num(s.g[1]) - 1, num(s.g[2]))), gOk = gy > 1582 && gt.getUTCDate() === num(s.g[2]), gj = Math.round(gt.getTime() / 864e5) + 2440588;
      const end = JD(y + 1, 1, 1) - 1, K = [['', 'الكل'], ['GS', 'الأعياد السيدية'], ['F', 'الأصوام'], ['O', 'أعياد أخرى']], g1 = greg(first), g2 = greg(first + len - 1);
      return { list: this.list, y, span: gtext(JD(y, 1, 1)) + ' إلى ' + gtext(end), away: s.j !== NOW, goToday: go(NOW), prevY: go(Math.min(JD(y - 1, m, d), JD(y, 1, 1) - 1)), nextY: go(Math.min(JD(y + 1, m, d), JD(y + 2, 1, 1) - 1)), prevYT: y - 1, nextYT: y + 1, openDay: () => { App.day(s.j); App.go('Reader', {}); },
        isC: s.dir === 'c', isG: s.dir === 'g', dirs: [['g', 'من الميلادي'], ['c', 'من القبطي']].map(([k, t]) => ({ t, ...look2(s.dir === k), pick: () => this.setState({ dir: k }) })), kinds: K.map(([k, t]) => ({ t, ...look2(s.k === k), pick: () => this.setState({ k }) })),
        rows: Y.filter((e) => !s.k || s.k.includes(e.k)).map((e) => { const sel = e === pick; return { n: e.n, k: e.k === 'F' ? 'صوم، ' + days(e.b - e.a + 1) : e.b > e.a ? KIND[e.k] + '، ' + days(e.b - e.a + 1) : KIND[e.k], g: gtext(e.a), to: e.b > e.a ? 'حتى ' + gshort(e.b) : '', c: ctext(e.a), on: sel, bg: sel ? '#17406D' : e.k === 'F' ? '#E8F0F8' : e.k === 'O' ? '#F1F5F9' : '#FBEBCB', fg: sel ? '#ffffff' : '#14202E', pick: () => { this.setState({ j: e.a }); if (App.small()) App.top(); } }; }),
        month: M[m - 1] + ' ' + y, mspan: g1.d + ' ' + GM[g1.m] + ' إلى ' + g2.d + ' ' + GM[g2.m], prevMT: M[pm[1] - 1], nextMT: M[nm[1] - 1], prevM: go(JD(pm[0], pm[1], 1)), nextM: go(JD(nm[0], nm[1], 1)), cells, dayT: gtext(s.j) + ' · ' + ctext(s.j), dayS: what(s.j).join(' · ') || 'لا صوم ولا عيد في هذا اليوم',
        cc: { y: s.c[0], m: String(s.c[1]), d: String(s.c[2]), sy: set('c', 0), sm: set('c', 1), sd: set('c', 2), ok: !!cOk, r: !cy ? 'اكتب السنة بالأرقام' : cOk ? gtext(cj) : 'النسيء ' + nas + ' أيام في هذه السنة', open: () => cOk && this.setState({ j: cj }) },
        gc: { y: s.g[0], m: String(s.g[1]), d: String(s.g[2]), sy: set('g', 0), sm: set('g', 1), sd: set('g', 2), ok: gOk, r: !gy || gy < 1583 ? 'اكتب السنة بالأرقام' : gOk ? ctext(gj) + ' ' + toC(gj)[0] : 'لا يوجد هذا اليوم في الشهر', open: () => gOk && this.setState({ j: gj }) } };
    }
  }
  Object.assign(App.screens, { Main, Reader, Print, Present, Calendar }); App.ui = { look, look2, into, bare };
})();
