/* The books: Bible, Synaxarium, Euchologion, Agpeya, Library, Holy Week, Occasions, Search, About. */
(function () {
  'use strict';
  const C = window.Cal, { Screen } = RT, { look, look2, into, bare } = App.ui, M = C.M;
  const R = { p: ['الكاهن', '#17406D', '#E1ECF7'], d: ['الشماس', '#7A4F00', '#FBEBCB'], c: ['الشعب', '#A6242B', '#FBE3E4'] };
  const roles = (scr, ks) => [['', 'الكل'], ...ks.map((k) => [k, R[k][0]])].map(([k, t]) => { const on = scr.state.role === k, c = k ? R[k][1] : '#17406D'; return { t, on, bg: on ? c : '#ffffff', fg: on ? '#ffffff' : c, pick: () => scr.setState({ role: k }) }; });
  const sizes = (scr) => ({ size: scr.state.size + 'px', smaller: () => scr.zoom(-3), bigger: () => scr.zoom(3) });
  class Book extends Screen {
    constructor() { super(); this.first = App.small() ? 24 : 27; this.list = (el) => { this.li = el; }; this.text = (el) => { this.tx = el; }; }
    zoom(d) { const size = Math.max(20, Math.min(42, this.state.size + d)); App.save(this.name, { size }); this.setState({ size }); }
  }
  Book.keep = ['size'];

  const PS = 20, NT = 46, TABS = [['today', 'قراءات اليوم'], ['ot', 'العهد القديم'], ['dc', 'القانونية الثانية'], ['nt', 'العهد الجديد']];
  class Bible extends Book {
    constructor() { super(); this.state = { tab: 'today', r: -2, b: 0, c: 1, v: 0, size: this.first, tash: true, nums: true }; this.chl = (el) => { this.cl = el; }; }
    arrive(o) { Object.assign(this.state, { b: o.b, c: o.c, v: o.v || 0, r: -1, tab: o.b >= NT ? 'nt' : App.meta.B[o.b][2] ? 'dc' : 'ot' }); this.last = undefined; }
    drawn() {
      const s = this.state, k = [s.b, s.c, s.r, s.v, !!this.v].join('.'); if (k === this.last) return; this.last = k;
      this.seen();
      if (!this.tx) return; this.tx.scrollTop = 0; const v = this.v, to = s.v || (this.hit && this.hit[0]);
      if (v && to) { const p = this.tx.querySelectorAll('p')[v.findIndex((x) => x[0] === to)]; if (p) this.tx.scrollTop = Math.max(0, p.offsetTop - 14); }
    }
    seen() { into(this.cl, this.cl && this.cl.querySelectorAll('button')[this.state.c - 1], 120); into(this.li, this.li && this.li.querySelector('[aria-pressed="true"]'), 120); }
    go(b, c, r) { this.setState({ b, c, v: 0, r: r === undefined ? -1 : r }); }
    renderVals() {
      const B = App.meta.B, s = this.state, D = App.bundle(this, null); if (!D) return null;
      const L = []; D.groups.forEach((g) => g.it.forEach((x) => { if (x.q) App.chapters(x.q).forEach(([b, c], i) => L.push({ g: g.n, k: x.k, ref: x.ref, b, c, q: x.q, i })); }));
      if (this.day !== D.key) { this.day = D.key; if (s.r !== -1) { const k = Math.max(0, L.findIndex((x) => x.g.endsWith('القداس') && x.k.startsWith('الإنجيل'))); Object.assign(s, { r: k, b: L[k].b, c: L[k].c }); } }
      const full = (b) => (b === PS || b === 50 ? B[b][0] : b < NT ? 'سفر ' + B[b][0] : b < 50 ? 'إنجيل ' + B[b][0] : B[b][1]), book = this.data('bible/' + s.b + '.gz'), v = (this.v = book ? book[s.c - 1] : null), hit = (this.hit = s.r >= 0 && L[s.r] ? App.hits(L[s.r].q, s.b, s.c) : s.v ? [s.v] : []);
      const near = (d) => { let b = s.b, c = s.c + d; if (c < 1) { b = (b + 72) % 73; c = B[b][3]; } else if (c > B[b][3]) { b = (b + 1) % 73; c = 1; } return [b, c]; }, short = ([b, c]) => (b === PS ? 'المزمور' : B[b][0]) + (B[b][3] > 1 ? ' ' + c : ''), pv = near(-1), nx = near(1), a = look2(s.tash), n = look2(s.nums), day = App.j === App.now ? 'قراءات اليوم' : 'قراءات ' + C.ctext(App.j);
      const rows = s.tab === 'today' ? L.map((r, i) => ({ ...look(i === s.r), g: i && L[i - 1].g === r.g ? '' : r.g, t: r.k, s: r.i ? 'تابع، الأصحاح ' + r.c : r.ref, pick: () => { App.index(false); this.go(r.b, r.c, i); } })) : B.map((x, i) => [x, i]).filter(([x, i]) => (s.tab === 'dc' ? x[2] : s.tab === 'nt' ? i >= NT : i < NT)).map(([x, i]) => ({ ...look(i === s.b), g: '', t: x[0], s: s.tab === 'dc' && x[2] === 'additions' ? 'مع تتمته' : '', pick: () => this.go(i, i === s.b ? s.c : 1) }));
      const set = (o) => { App.save('Bible', o); this.setState(o); };
      return { list: this.list, chl: this.chl, text: this.text, rows, listName: s.tab === 'today' ? day : TABS.find((t) => t[0] === s.tab)[1], ...sizes(this), tash: s.tash, nums: s.nums, tashBg: a.bg, tashFg: a.fg, numsBg: n.bg, numsFg: n.fg,
        tabs: TABS.map(([k, t]) => ({ ...look2(k === s.tab), bg: k === s.tab ? '#17406D' : 'transparent', fw: k === s.tab ? 600 : 400, t: k === 'today' ? day : t, pick: () => this.setState({ tab: k }) })), chName: s.b === PS ? 'المزامير' : 'أصحاحات ' + B[s.b][0], chs: Array.from({ length: B[s.b][3] }, (_, i) => ({ ...look(i + 1 === s.c), bg: i + 1 === s.c ? '#17406D' : '#F1F5F9', t: i + 1, pick: () => { App.index(false); this.go(s.b, i + 1); } })),
        title: s.b === PS ? 'المزمور ' + s.c : full(s.b) + (B[s.b][3] > 1 ? '، الأصحاح ' + s.c : ''), mark: s.r >= 0 && L[s.r] ? L[s.r].k + ' في ' + L[s.r].g + '، ' + L[s.r].ref : '', wait: v ? '' : this.failed ? 'تعذر فتح هذا السفر. تأكد من الاتصال بالإنترنت، وستُعاد المحاولة تلقائيًا.' : 'جارٍ فتح السفر…',
        verses: (v || []).map(([k, t]) => ({ n: k && s.nums ? k : '', t: s.tash ? t : bare(t), bg: hit.includes(k) ? '#FBEBCB' : 'transparent', c: k ? 'inherit' : '#A6242B' })), prev: () => this.go(...pv), next: () => this.go(...nx), prevT: short(pv), nextT: short(nx), togTash: () => set({ tash: !s.tash }), togNums: () => set({ nums: !s.nums }) };
    }
  }
  Bible.keep = ['size', 'tash', 'nums'];

  const nz = (s) => s.replace(/[\u064b-\u0652\u0670\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
  // titles of honour are written in different ways, so a search looks for the name itself
  const HON = /^(ال)?(انبا|ابا|قديس|قديسه|قديسين|شهيد|شهيده|بابا|مار|اب|بطريرك|اسقف|قمص|قس)$/, MAR = /^مار(?=جرجس|مرقس|مينا|يوحنا|بطرس|بولس|افرام|اسحق|بقطر|تادرس|يعقوب|توما|متي|لوقا)/;
  const words = (q) => { const w = q.split(' ').filter(Boolean), k = w.filter((x) => !HON.test(x)).map((x) => x.replace(MAR, '')); return k.length ? k : w; };
  // The two books that go by the Coptic days, the Synaxarium and the Difnar: the month with its days, the search by name, the day before and after.
  class Days extends Book {
    constructor() { super(); this.state = { m: 0, d: 0, i: 0, q: '', size: this.first }; }
    arrive(o) { Object.assign(this.state, { m: o.m, d: o.d, i: o.i || 0, q: '' }); this.at = App.j; this.last = undefined; }
    drawn() {
      const s = this.state, k = [s.m, s.d, s.i, this.has].join('.'); if (k === this.last) return; this.last = k;
      const r = this.tx ? this.tx.querySelectorAll('section')[s.i] : null; if (this.tx) this.tx.scrollTop = r && s.i ? r.offsetTop : 0; if (!App.small()) this.seen();
    }
    seen() { into(this.li, this.li && this.li.querySelector('[aria-pressed="true"]'), 60); }
    go(m, d, i) { this.setState({ m, d, i: i || 0 }); }
    pick(m, d, i) { return () => { App.index(false); this.last = undefined; this.go(m, d, i); }; }
    turn() { if (this.at !== App.j) { const c = C.toC(App.j); this.at = App.j; Object.assign(this.state, { m: c[1] - 1, d: c[2] - 1, i: 0 }); } return this.state; }
    frame(T, b, searching) {
      const s = this.state, t = C.toC(App.now), M0 = t[1] - 1, D0 = t[2] - 1; this.has = !!b;
      const near = (k) => { let m = s.m, d = s.d + k; if (d < 0) { m = (m + 12) % 13; d = T[m].length - 1; } else if (d >= T[m].length) { m = (m + 1) % 13; d = 0; } return [m, d]; }, pv = near(-1), nx = near(1), mv = (k) => () => this.go((s.m + k + 13) % 13, 0);
      // the date of this day in the present Coptic year; the sixth day of Nasi comes once in four years
      let y = t[0]; while (s.m === 12 && s.d + 1 > C.len(y, 13)) y++;
      return { list: this.list, text: this.text, q: s.q, type: (e) => this.setState({ q: e.target.value }), browse: !searching, ...sizes(this), away: s.m !== M0 || s.d !== D0, todayT: nm([M0, D0]), goToday: () => this.setState({ m: M0, d: D0, i: 0, q: '' }), month: M[s.m], prevMT: M[(s.m + 12) % 13], nextMT: M[(s.m + 1) % 13], prevM: mv(-1), nextM: mv(1),
        days: T[s.m].map((_, d) => ({ ...look(d === s.d), bg: d === s.d ? '#17406D' : '#F1F5F9', bd: s.m === M0 && d === D0 ? '2px solid #B77900' : '1px solid transparent', t: d + 1, pick: () => this.go(s.m, d) })),
        title: nm([s.m, s.d]), when: C.gtext(C.JD(y, s.m + 1, s.d + 1)), wait: b ? '' : this.failed ? 'تعذر فتح هذا الشهر. تأكد من الاتصال بالإنترنت، وستُعاد المحاولة تلقائيًا.' : 'جارٍ فتح الشهر…', prev: () => this.go(...pv), next: () => this.go(...nx), prevT: nm(pv), nextT: nm(nx) };
    }
  }
  const nm = ([m, d]) => d + 1 + ' ' + M[m], count = (n) => 'نتائج البحث: ' + n + (n > 200 ? '، يظهر أول 200' : '');

  class Synaxar extends Days {
    constructor() { super(); this.heads = {}; }
    head([m, d, i], v) { const k = m + '.' + d + '.' + i; return this.heads[k] || (this.heads[k] = nz((v[m][d][i] || []).join(' ').slice(0, 260))); }
    renderVals() {
      const s = this.turn(), T = Data.peek('syn/titles.gz');
      const mo = this.data('syn/' + s.m + '.gz'), b = mo && mo[s.d], q = nz(s.q), searching = q.length > 1, all = searching ? T.map((_, m) => this.data('syn/' + m + '.gz')) : [], ws = words(q), has = (x) => ws.every((w) => x.includes(w));
      this.all = this.all || [].concat(...T.map((ds, m) => [].concat(...ds.map((es, d) => es.map((x, i) => [m, d, i, x, nz(x)]).filter((x) => x[3]))))); const found = searching ? [...this.all.filter((x) => has(x[4])), ...(all.every(Boolean) ? this.all.filter((x) => !has(x[4]) && has(this.head(x, all))).map((x) => [...x.slice(0, 4), 1]) : [])] : [];
      return { ...this.frame(T, b, searching), listT: searching ? (found.length ? count(found.length) : all.every(Boolean) ? 'لا يوجد هذا الاسم في السنكسار' : 'جارٍ البحث…') : 'تذكارات ' + nm([s.m, s.d]),
        items: searching ? found.slice(0, 200).map(([m, d, i, x, z]) => ({ ...look(m === s.m && d === s.d && i === s.i), t: x, s: nm([m, d]) + (z === 1 ? '، الاسم في أول النص' : ''), pick: this.pick(m, d, i) })) : T[s.m][s.d].map((x, i) => ({ ...look(i === s.i), t: x || 'مقدمة اليوم', s: '', pick: this.pick(s.m, s.d, i) })),
        entries: (b || []).map((p, i) => ({ t: T[s.m][s.d][i], p })) };
    }
  }

  // the turuhat of each day; a name is that of the day, or of another occasion of it written before one of its turuhat
  class Difnar extends Days {
    renderVals() {
      const s = this.turn(), T = Data.peek('dif/titles.gz'), mo = this.data('dif/' + s.m + '.gz'), b = mo && mo[s.d], ws = words(nz(s.q)), searching = nz(s.q).length > 1; this.all = this.all || [].concat(...T.map((ds, m) => [].concat(...ds.map((es, d) => es.map(([x, i]) => [m, d, i, x, nz(x)])))));
      const found = searching ? this.all.filter((x) => ws.every((w) => x[4].includes(w))) : [];
      return { ...this.frame(T, b, searching), listT: searching ? (found.length ? count(found.length) : 'لا يوجد هذا الاسم في عناوين الدفنار') : 'طروحات ' + nm([s.m, s.d]),
        items: searching ? found.slice(0, 200).map(([m, d, i, x]) => ({ ...look(m === s.m && d === s.d && i === s.i), t: x, s: nm([m, d]), pick: this.pick(m, d, i) })) : (b ? b.s : []).map((x, i) => ({ ...look(i === s.i), t: x.n, s: (T[s.m][s.d].find((e) => e[1] === i) || [''])[0], pick: this.pick(s.m, s.d, i) })),
        occ: b ? b.t : [], entries: (b ? b.s : []).map((x) => ({ t: x.n, p: x.p.map(([k, t]) => ({ note: k === '*', text: k !== '*', t })) })), end: !!b };
    }
  }

  class Prayers extends Book {
    constructor() { super(); this.state = { s: 'bas', at: null, role: '', size: this.first, back: null }; }
    // i counts the prayers of a book itself, n the lines of its index
    arrive(o) { this.want = o; }
    seen() { const s = this.state; if (s.at) into(this.li, this.li && this.li.querySelectorAll('button')[s.at[s.s]], 160); }
    drawn() { if (!this.state.at) return; const k = this.state.s + this.state.at[this.state.s]; if (k === this.last) return; this.last = k; if (this.tx) this.tx.scrollTop = 0; this.seen(); }
    go(s, i, back) { this.setState({ s, at: { ...this.state.at, [s]: i }, back: back || null }); }
    renderVals() {
      const D = this.data('kholagy.gz'); if (!D) return null; const { S, K } = D, st = this.state; if (!st.at) st.at = K.reduce((m, k) => ({ ...m, [k]: S[k].o }), {});
      if (this.want) { const { s: r, i, n } = this.want; this.want = null; if (!S[r]) return this.renderVals(); st.s = r; st.back = null; if (n >= 0 && n < S[r].f.length) st.at = { ...st.at, [r]: n }; if (i !== undefined) st.at = { ...st.at, [r]: S[r].f.findIndex((f) => f[0] === r && f[1] === i) }; }
      const s = st.s, F = S[s].f, i = st.at[s], n = F.length, P = (f) => S[f[0]].p[f[1]], cur = P(F[i]), bk = st.back, own = (f) => (f[0] === s ? '' : S[f[0]].n);
      return { list: this.list, text: this.text, name: S[s].n, title: cur.t, from: own(F[i]) ? 'من ' + own(F[i]) : '', ...sizes(this), hasBack: !!bk, backT: bk ? S[bk[0]].n + '، ' + P(S[bk[0]].f[bk[1]]).t : '', goBack: () => bk && this.go(bk[0], bk[1]), prev: () => this.go(s, (i - 1 + n) % n), next: () => this.go(s, (i + 1) % n), nextT: P(F[(i + 1) % n]).t,
        rites: K.map((k) => ({ ...look(k === s), t: S[k].n, fg: k === s ? '#ffffff' : '#17406D', pick: () => this.go(k, st.at[k]) })), idx: F.map((f, j) => ({ ...look(j === i), t: P(f).t, g: f[2], w: j >= S[s].o && own(f) ? 'من الباسيلي' : '', pick: () => { App.index(false); this.go(s, j); } })), roles: roles(this, ['p', 'd', 'c']),
        lines: cur.l.map(([k, x, t, a, b]) => { const r = R[k], hit = r && st.role === k, find = (z) => S[z].f.findIndex((f) => f[0] === a && f[1] === b), here = a ? find(s) : -1, to = here >= 0 ? s : a; return { role: r ? r[0] : '', c: r ? r[1] : '', note: k === 'r' || k === 'a', head: k === 'h', t: (x ? '(' + x + ') ' : '') + t, bg: hit ? r[2] : 'transparent', fw: hit ? 700 : 400, to: a ? S[a].p[b].t : '', go: () => a && this.go(to, find(to), [s, i]) }; }) };
    }
  }

  // the hour of prayer at a given clock hour; the Veil prayer is never opened by the clock
  const hourAt = (h) => (h < 6 ? 7 : h < 9 ? 0 : h < 12 ? 1 : h < 15 ? 2 : h < 17 ? 3 : h < 18 ? 4 : 5), MARK = /^([\s\S]*\S)\s*(\((?:ذوكصابتري|كي نين)…\))$/, RUB = /^(ثم يُقال|البولس من|من إيمان|تحليل أخر)/;
  class Agpeya extends Book {
    constructor() {
      super(); this.state = { h: hourAt(new Date().getHours()), i: 0, bib: {}, size: this.first };
      this.spy = () => { const e = this.tx; if (!e || Date.now() < (this.hold || 0)) return; const r = this.rows(); let i = 0; for (let k = 0; k < r.length; k++) if (r[k].offsetTop <= e.scrollTop + 60) i = k; if (e.scrollTop + e.clientHeight >= e.scrollHeight - 2) i = r.length - 1; if (i !== this.state.i) this.setState({ i }); };
    }
    arrive(o) { Object.assign(this.state, { h: o.h, i: 0 }); this.want = o.i || 0; }
    rows() { return this.tx ? this.tx.querySelectorAll('section') : []; }
    jump(i) { const r = this.rows()[i]; this.hold = Date.now() + 250; if (r) this.tx.scrollTop = r.offsetTop; this.setState({ i }); }
    drawn() {
      if (this.last !== this.state.h) { this.last = this.state.h; if (this.tx) this.tx.scrollTop = 0; if (this.li) this.li.scrollTop = 0; }
      if (this.want) { const i = this.want; this.want = 0; this.jump(i); return; } this.seen();
    }
    seen() { into(this.li, this.li && this.li.querySelectorAll('button')[this.state.i], 160); }
    renderVals() {
      const D = this.data('agpeya.gz'); if (!D) return null; const { P, H, nh } = D; this.flat = this.flat || H.map((h) => [].concat(...h.parts.map((p) => p.it.map((k, j) => ({ k, w: j ? '' : p.n })))));
      if (!H[this.state.h]) this.state.h = 0; const s = this.state, n = H.length, now = hourAt(new Date().getHours()), F = this.flat[s.h], go = (h) => () => { if (this.flat[(h + n) % n].length < 2) App.index(false); this.setState({ h: (h + n) % n, i: 0 }); };
      return { list: this.list, text: this.text, spy: this.spy, ...sizes(this), name: H[s.h].n, hasIdx: F.length > 1, away: s.h !== now, goNow: go(now), nowName: H[now].n, prev: go(s.h - 1), next: go(s.h + 1), prevT: H[(s.h - 1 + n) % n].n, nextT: H[(s.h + 1) % n].n,
        hours: H.slice(0, nh).map((h, i) => ({ ...look(i === s.h), t: h.n, w: h.w + (i === now ? ' · الآن' : ''), pick: go(i) })), priv: H.slice(nh).map((h, i) => ({ ...look(i + nh === s.h), t: h.n, pick: go(i + nh) })), idx: F.map((f, i) => { const x = P[f.k]; return { ...look(i === s.i), w: f.w, t: x.n ? (f.k === 'psalm_118_from_20' ? 'من المزمور ' : 'المزمور ') + x.n : x.t, r: x.n ? '' : x.r, pick: () => { App.index(false); this.jump(i); } }; }),
        secs: F.map((f) => { const x = P[f.k], b = !!(x.n && s.bib[f.k]); return { w: f.w, t: x.t, r: x.n ? 'رقمه في الأجبية ' + x.n + '، وفي الكتاب المقدس ' + x.b : x.r, psalm: !!x.n, bib: b, bt: b ? 'نص الأجبية' : 'نص الكتاب المقدس', bg: b ? '#17406D' : '#ffffff', fg: b ? '#ffffff' : '#17406D', swap: () => this.setState({ bib: { ...s.bib, [f.k]: !b } }), p: b ? x.v.map((v) => ({ n: v[0], t: v[1], m: '', c: 'inherit' })) : x.p.map((t) => { const m = t.match(MARK); return { n: '', t: m ? m[1] : t, m: m ? m[2] : '', c: RUB.test(t) ? '#A6242B' : 'inherit' }; }) }; }) };
    }
  }

  const DESC = { 1: 'قراءات كل يوم من أيام السنة القبطية', 2: 'قراءات آحاد كل شهر', 3: 'صوم يونان والاستعداد والأسابيع السبعة', 4: 'من سبت لعازر إلى نبوات ليلة القيامة', 5: 'عيد القيامة وأسابيعه السبعة', 6: 'الأعياد السيدية وغيرها، واللقان والسجدة', 7: 'سير القديسين لكل يوم', 8: 'العبارات المتكررة مع كل قراءة', 9: 'مردات الأيام والأعياد والقديسين والمناسبات', 10: 'رفع البخور والقداسات والقسمة والبصخة', 11: 'السواعي ونصف الليل والصلوات الخاصة', 12: 'طرحا كل يوم بلحن آدام وبلحن واطس' };
  class Library extends Screen {
    constructor() { super(); this.state = { i: 0, f: '', open: false }; }
    renderVals() {
      const s = this.state, L = App.meta.lib, X = L[s.i], days = (n) => (X.no === 4 || X.no === 6 ? (n === 2 ? 'جزآن' : n + ' أجزاء') : n === 2 ? 'يومان' : n < 11 ? n + ' أيام' : n + ' يومًا'), read = (f, b) => () => { App.file(f, b); App.go('Reader', {}); }, c0 = { bg: '#F1F5F9', fg: '#14202E' };
      const open = ([no, n], k) => {
        if (X.no === 7) return { n, c: 'افتح', pick: () => App.go('Synaxar', { m: k, d: 0 }) };
        if (X.no === 12) return { n, c: 'افتح', pick: () => App.go('Difnar', { m: k, d: 0 }) };
        if (X.no === 11) return { n, c: 'افتح', pick: () => App.go('Agpeya', { h: k }) };
        if (X.no === 10) return { n, c: 'افتح', pick: () => (k < 5 ? App.go('Prayers', { s: ['inc', 'bas', 'gre', 'cyr', 'fra'][k] }) : k === 5 ? App.go('Pascha', { v: 'p' }) : App.go('Occasions', { s: [0, 3, 4][k - 6] })) };
        const f = no ? X.no + '.' + no : String(X.no), m = App.meta.files[f].b.length; return { n, c: m === 1 ? 'افتح' : days(m), pick: m === 1 ? read(f, 0) : () => { this.setState({ f }); if (App.small()) App.top(); } };
      };
      const F = s.f && App.meta.files[s.f];
      return { open: s.open ? '1' : '0', all: () => { this.setState({ open: false, f: '' }); App.top(); }, name: F ? X.n + '، ' + F.n : X.n, inFile: !!F, back: () => this.setState({ f: '' }), backT: 'العودة إلى الملفات', files: (F ? F.b.map((b, k) => ({ n: b[0], c: 'افتح', pick: read(s.f, k) })) : X.f.map(open)).map((x) => ({ ...c0, ...x })),
        secs: L.map((x, k) => { const on = k === s.i; return { no: k + 1, n: x.n, d: DESC[x.no], on, bg: on ? '#17406D' : 'transparent', fg: on ? '#ffffff' : '#14202E', nc: on ? '#E9B44C' : '#A6242B', pick: () => { this.setState({ i: k, f: '', open: true }); if (App.small()) App.top(); } }; }) };
    }
  }

  const HR = ['الأولى', 'الثالثة', 'السادسة', 'التاسعة', 'الحادية عشرة', 'الثانية عشرة'];
  // short name, when it is said, note on the source, link to the Euchologion
  const PX = [['ترتيب الطلبات', '', '', ''], ['طلبة المساء', 'في ساعات الليل', '', ''], ['طلبة الصباح', 'في ساعات النهار بالمطانيات', '', 'طلبة الصوم الكبير في الخولاجي'], ['طلبة أخرى للمساء', '', '', ''], ['ختام الصلوات', '', 'عبارة «اللهم ارحمنا» هنا ترجمة، وهي في المطبوع بالقبطية فقط', 'نصوص الأواشي في الخولاجي'], ['البركة', '', 'خاتمة البركة هنا ترجمة، وهي في المطبوع بالقبطية فقط', '']];
  class Pascha extends Book {
    constructor() { super(); const E = C.easter(C.toC(App.now)[0] + 284), k = App.now - E; this.state = { v: 'h', r: k >= -6 && k <= -2 ? 2 * (k + 7) : k === -1 ? 11 : 2, h: k >= -6 && k <= -1 ? 0 : 1, i: 0, role: '', size: this.first }; this.hbox = (el) => { this.hb = el; }; }
    drawn() { const s = this.state, k = s.v + (s.v === 'h' ? s.r + '.' + s.h : s.i); if (k === this.last) return; this.last = k; if (s.v === 'h' && this.hb) this.hb.scrollTop = 0; if (s.v === 'p' && this.tx) this.tx.scrollTop = 0; }
    renderVals() {
      const D = this.data('pascha.gz'); if (!D) return null; const P = D.P, Q = D.Q.map((x, i) => [x.t, ...PX[i], x.l]), s = (P[this.state.r] && P[this.state.r].h[this.state.h] ? 0 : Object.assign(this.state, { r: 2, h: 1 }), this.state), W = P[s.r], c = W.h[s.h], n = Q.length, cur = Q[s.i], hour = s.h === 0 && !W.night ? 'باكر (الساعة الأولى)' : 'الساعة ' + HR[s.h];
      const open = (i) => { App.index(false); this.setState({ v: 'p', i }); }, palm = s.r === 0 && s.h === 4, day = !W.night && s.r > 0 && s.r < P.length - 1 && s.h < 5, say = W.night ? [1, 3, 5] : palm ? [1, 5] : day ? [2, 5] : [], seg = (on) => ({ ...look(on), fg: on ? '#ffffff' : '#17406D' });
      return { isH: s.v === 'h', isP: s.v === 'p', hbox: this.hbox, text: this.text, head: s.v === 'h' ? 'سواعي البصخة المقدسة' : 'صلوات البصخة', sub: s.v === 'h' ? 'من أحد الشعانين إلى سبت النور. اختر ساعة لعرض قراءاتها بالترتيب.' : 'من «دلال وترتيب جمعة الآلام وعيد الفصح المجيد»، 1920', tabs: [['h', 'السواعي والقراءات'], ['p', 'صلوات البصخة']].map(([k, t]) => ({ ...seg(s.v === k), t, pick: () => this.setState({ v: k }) })),
        hour, dayName: W.n, openHour: () => { App.place(c.at[0], c.at[1], c.at[2], 0); App.go('Reader', {}); }, after: W.night || palm ? 'بعد الطرح: طلبة المساء، ثم البركة.' : day ? 'بعد الطرح: طلبة الصباح بالمطانيات، ثم البركة.' : '', acts: say.map((i) => ({ t: Q[i][1], pick: () => open(i) })), back: () => this.setState({ v: 'h' }), backT: 'العودة إلى ' + hour + '، ' + W.n, det: c.d.map(([k, ref, t]) => ({ k, ref, t, c: k === 'الطرح' ? '#7A4F00' : k.indexOf('الإنجيل') === 0 ? '#A6242B' : '#17406D' })),
        rows: P.map((r, i) => ({ n: r.n, bg: r.night ? '#C9DAEA' : '#ffffff', h: r.h.map((x, j) => { if (!x) return { s: '' }; const on = i === s.r && j === s.h; return { hr: HR[j], s: x.s, s2: x.s2, on, label: r.n + '، الساعة ' + HR[j] + '، ' + x.s + ' ' + x.s2, bg: on ? '#A6242B' : 'transparent', fg: on ? '#ffffff' : '#14202E', fw: on ? 600 : 500, pick: () => { App.index(false); this.setState({ r: i, h: j }); } }; }) })),
        idx: Q.map((x, k) => ({ ...look(k === s.i), t: x[1], r: x[2], pick: () => open(k) })), title: cur[0], src: cur[3], kh: cur[4], ...sizes(this), prev: () => open((s.i - 1 + n) % n), next: () => open((s.i + 1) % n), nextT: Q[(s.i + 1) % n][1], roles: roles(this, ['p', 'c']), lines: cur[5].map(([k, , t]) => { const r = R[k], hit = r && s.role === k; return { role: r ? r[0] : '', c: r ? r[1] : '', note: !r, t, bg: hit ? r[2] : 'transparent', fw: hit ? 700 : 400 }; }) };
    }
  }

  // the next date of an occasion: a fixed Coptic day, or a number of days from the Resurrection
  const nextDate = (w) => { const N = App.now, y = C.toC(N)[0], o = []; for (const Y of [y, y + 1]) { if (w[0] === 'e') o.push(C.easter(Y + 284) + w[1]); else for (let i = 1; i < w.length; i += 2) o.push(C.JD(Y, w[i], w[i + 1])); } return o.filter((j) => j >= N).sort((a, b) => a - b)[0]; };
  class Occasions extends Book {
    constructor() { super(); this.state = { s: -1, at: null, role: '', size: this.first }; }
    arrive(o) { this.want = o; }
    drawn() { const s = this.state, k = s.s + '.' + (s.at && s.at[s.s]); if (k === this.last) return; this.last = k; if (this.tx) this.tx.scrollTop = 0; this.seen(); }
    seen() { const s = this.state; if (s.at) into(this.li, this.li && this.li.querySelectorAll('button')[s.at[s.s]], 160); }
    go(s, i) { this.setState({ s, at: this.state.at.map((x, k) => (k === s ? i : x)) }); }
    renderVals() {
      const S = this.data('occasions.gz'); if (!S) return null; const st = this.state; if (!st.at) { st.at = S.map(() => 0); const d = S.map((o) => nextDate(o.w)); st.s = d.indexOf(Math.min(...d)); }
      if (this.want) { const w = this.want; this.want = null; if (!S[w.s]) w.s = 0; if (!S[w.s].p[w.i]) w.i = undefined; st.s = w.s; if (w.i !== undefined) st.at = st.at.map((x, k) => (k === w.s ? w.i : x)); }
      const s = st.s, o = S[s], n = o.p.length, i = st.at[s], cur = o.p[i], j = nextDate(o.w);
      return { list: this.list, text: this.text, name: o.n, when: (j === App.now ? 'اليوم: ' : 'الموعد القادم: ') + C.gtext(j) + ' · ' + C.cfull(j) + (o.d ? '. ' + o.d : ''), title: cur.t, ref: cur.ref, kh: cur.l.some((l) => (l[0] === 'r' || l[0] === 'a') && l[2].includes('ملف')), ...sizes(this), svcs: S.map((x, k) => ({ ...look(k === s), t: x.n, fg: k === s ? '#ffffff' : '#17406D', pick: () => this.go(k, st.at[k]) })), idx: o.p.map((x, k) => ({ ...look(k === i), g: x.g, t: x.t, r: x.ref, pick: () => { App.index(false); this.go(s, k); } })),
        prev: () => this.go(s, (i - 1 + n) % n), next: () => this.go(s, (i + 1) % n), nextT: o.p[(i + 1) % n].t, roles: roles(this, ['p', 'd', 'c']), lines: cur.l.map(([k, x, t]) => { const r = R[k], hit = r && st.role === k; return { role: r ? r[0] : '', c: r ? r[1] : '', verse: k === 'v' || k === 't', n: k === 'v' ? x : '', note: k === 'r' || k === 'a', head: k === 'h', t: (r && x ? '(' + x + ') ' : '') + t, bg: hit ? r[2] : 'transparent', fw: hit ? 700 : 400 }; }) };
    }
  }

  const one = (c) => (/[\u064b-\u0652\u0670\u0640.،؛:!؟«»()\[\]"]/.test(c) ? '' : 'إأآٱ'.includes(c) ? 'ا' : c === 'ى' || c === 'ئ' ? 'ي' : c === 'ة' ? 'ه' : c === 'ؤ' ? 'و' : c);
  function mark(t, n) { const ch = Array.from(t), ix = []; let z = ''; ch.forEach((c, i) => { const o = one(c); if (o) { z += o; ix.push(i); } }); const p = n ? z.indexOf(n) : -1; if (p < 0) return [t, '', '']; const a = ix[p], b = p + n.length < ix.length ? ix[p + n.length] : ch.length; return [ch.slice(0, a).join(''), ch.slice(a, b).join(''), ch.slice(b).join('')]; }
  const cut = (t, a) => { const w = t.split(' '); if (w.length < 60) return t; const n = t.slice(0, a).split(' ').length, i = Math.max(0, n - 16), e = Math.min(w.length, n + 26); return (i ? '… ' : '') + w.slice(i, e).join(' ') + (e < w.length ? ' …' : ''); };
  const EX = ['نور العالم', 'برنابا', 'ملك السلام', 'والدة الإله'];
  class Search extends Screen {
    constructor() { super(); this.state = { q: 'نور العالم', s: '', r: null, busy: true }; this.no = 0; this.w = new Worker(URL.createObjectURL(new Blob(['const Zip = (' + makeZip + ')();\n(' + findWorker + ')();'], { type: 'text/javascript' }))); this.w.onmessage = (e) => { if (e.data.no === this.no) this.setState({ r: e.data, busy: false, bad: false }); }; this.w.onerror = () => this.setState({ busy: false, bad: true }); this.load(); this.ask(); }
    // the search file goes to the worker as it is, so the page stays quick while it is opened
    load() { Data.packed('search.gz').then((b) => this.w.postMessage({ file: b }, [b.buffer]), () => { this.setState({ bad: true }); setTimeout(() => this.load(), 6000); }); }
    ask(o) { Object.assign(this.state, o || {}); const { q, s } = this.state; this.no++; this.w.postMessage({ no: this.no, q: Array.from(q).map(one).join('').replace(/\s+/g, ' ').trim(), s }); this.setState({ busy: true }); }
    enter() { const q = document.getElementById('q'); if (q && App.desk()) q.focus(); }
    arrive(o) { if (o.q !== undefined) this.ask({ q: o.q, s: '' }); }
    goTo(t) { const [k, a, b, c, d] = t; if (k === 'B') App.go('Bible', { b: a, c: b, v: c }); else if (k === 'S') App.go('Synaxar', { m: a, d: b, i: c }); else if (k === 'D') App.go('Difnar', { m: a, d: b, i: c }); else if (k === 'P') App.go('Prayers', { s: a, i: b }); else if (k === 'H') App.go('Pascha', { v: 'p', i: a }); else if (k === 'O') App.go('Occasions', { s: a, i: b }); else if (k === 'A') App.go('Agpeya', { h: a, i: b }); else { App.place(this.state.r.F[a], b, c, d); App.go('Reader', {}); } }
    renderVals() {
      const s = this.state, r = s.r, more = (x) => (x === 1 ? 'وموضع آخر' : x === 2 ? 'وموضعان آخران' : x < 11 ? 'و' + x + ' مواضع أخرى' : x < 100 ? 'و' + x + ' موضعًا آخر' : 'و' + x + ' موضع آخر'), key = nz(s.q), mk = (k, t, c) => ({ t, c, on: s.s === k, bg: s.s === k ? '#17406D' : 'transparent', fg: s.s === k ? '#ffffff' : '#14202E', pick: () => this.ask({ s: k }) });
      const label = (f, b, i) => { const x = App.meta.files[f].b[b]; return C.clean(x[0]) + (x[1][i] ? ' (' + x[1][i] + ')' : ''); }, ok = r && r.q.length > 1;
      return { q: s.q, type: (e) => { this.state.q = e.target.value; this.state.s = ''; clearTimeout(this.t); this.t = setTimeout(() => this.ask(), 160); }, sum: s.bad ? 'تعذر فتح ملف البحث. تأكد من الاتصال بالإنترنت، وستُعاد المحاولة تلقائيًا.' : !r ? 'جارٍ تجهيز البحث…' : !ok ? 'اكتب حرفين على الأقل' : 'المواضع: ' + (s.s ? r.c[s.s] || 0 : r.total) + (r.any ? '، بها كل الكلمات دون ترتيبها' : '') + (r.n > r.rows.length ? '، يظهر منها هنا ' + r.rows.length + ' نصًا' : ''), msg: ok && !r.rows.length ? 'لا توجد نتائج لهذه الكلمات.' : '',
        ex: EX.map((t) => ({ t, ...look2(nz(t) === key), pick: () => this.ask({ q: t, s: '' }) })), secs: ok ? [mk('', 'الكل', r.total)].concat(Object.keys(r.c).sort((a, b) => r.c[b] - r.c[a]).map((k) => mk(k, k, r.c[k]))) : [],
        res: ok ? r.rows.map((x) => { const w = r.any ? r.q.split(' ')[0] : r.q, m0 = mark(x.t, w), m = mark(cut(x.t, m0[0].length), w); return { loc: x.l, a: m[0], b: m[1], c: m[2], open: () => this.goTo(x.o), openL: 'افتح ' + x.l, days: x.p.length ? 'يُقرأ في:' : '', pl: x.p.map(([f, b, i, k]) => ({ t: label(r.F[f], b, i), go: () => this.goTo(['R', f, b, i, k]) })), rest: x.m ? more(x.m) : '' }; }) : [] };
    }
  }

  const DEV = { ar: 'م. عماد كامل عبده إسكندر', en: 'Eng. Emad Kamel Abdou Iskander', mail: 'eng.emadkamel@gmail.com', tel: '+201551157073' };
  // '2026-12-31T01:04' is the clock of the place where the program was built, and is shown as it is
  const stamp = (s) => { const m = /^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(s || ''); return m ? +m[3] + ' ' + C.GM[m[2] - 1] + ' ' + m[1] + '، الساعة ' + ((m[4] % 12) || 12) + ':' + m[5] + (m[4] < 12 ? ' ص' : ' م') : 'غير مسجل'; };
  const links = (t) => t.split(/(https?:\/\/[^\s،؛)]+)/).filter(Boolean).map((x) => (/^https?:/.test(x) ? { u: x, t: '' } : { u: '', t: x }));
  class About extends Screen {
    constructor() { super(); this.state = { more: false, done: false }; this.text = (el) => { this.tx = el; }; }
    enter() { const b = this.box && this.box.querySelector('[data-first]'); if (b) b.focus({ preventScroll: true }); }
    show(more) { this.setState({ more, done: false }); if (this.tx) this.tx.scrollTop = 0; this.enter(); }
    back() { App.shut(); }
    async copy(rows) {
      const t = ['القطمارس القبطي', ...rows.map((r) => r.k + ': ' + r.v), 'المطور: ' + DEV.ar, DEV.en, 'E-mail: ' + DEV.mail, 'Phone: ' + DEV.tel].join('\r\n'); let ok = true;
      try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; this.box.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); }
      this.setState({ done: ok ? 'تم النسخ' : 'تعذر النسخ' }); clearTimeout(this.t); this.t = setTimeout(() => this.setState({ done: false }), 2500);
    }
    renderVals() {
      const s = this.state, V = App.version, L = s.more ? this.data('about.gz') : [], o = []; if (!L) return null;
      L.slice(2).forEach((l, i, a) => { if (!l.trim()) return; const head = !/^[\s-]/.test(l) && (i === 0 || !a[i - 1].trim()) && l.length < 60; o.push({ head: head ? (l === 'محتويات المجلد' ? 'محتويات المكتبة' : l) : '', p: head ? '' : links(l.trim()) }); });
      const rows = [['رقم الإصدار', V.version], ['تاريخ ووقت إنشاء النسخة', stamp(V.created)], ['رقم البناء عند الإنشاء', V.createdBuild], ['تاريخ ووقت التحديث', stamp(V.updated)], ['رقم البناء بعد التحديث', V.build]].map(([k, v]) => ({ k, v: String(v) }));
      return { main: !s.more, more: s.more, bar: s.more ? 'معلومات إضافية عن البرنامج' : 'عن البرنامج', text: this.text, rows, lines: o, dev: DEV, mailto: 'mailto:' + DEV.mail, copyT: s.done || 'نسخ المعلومات', copy: () => this.copy(rows), open: () => App.layer('more'), back: () => App.shut(), close: () => App.closeOver(), net: App.netText() };
    }
  }
  const STEPS = {
    ios: ['افتح هذا الموقع في Safari.', 'اضغط زر المشاركة (مربع يخرج منه سهم إلى أعلى).', 'اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).', 'اضغط «إضافة»، فتظهر أيقونة القطمارس مع باقي التطبيقات.'],
    android: ['افتح قائمة المتصفح ⋮ في أعلى الشاشة.', 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'اضغط «تثبيت»، فتظهر أيقونة القطمارس مع باقي التطبيقات.'],
    desk: ['افتح هذا الموقع في Edge أو Chrome.', 'اضغط أيقونة التثبيت في آخر شريط العنوان.', 'اضغط «تثبيت»، فيفتح القطمارس في نافذة مستقلة وله أيقونة على الجهاز.']
  };
  class Install extends Screen {
    enter() { const b = this.box && this.box.querySelector('[data-first]'); if (b) b.focus({ preventScroll: true }); }
    back() { App.shut(); }
    renderVals() { const k = App.system(); return { on: k === 'ios' ? 'على iPhone وiPad' : k === 'android' ? 'على هاتف أو تابلت Android' : 'على الكمبيوتر', steps: STEPS[k].map((t, i) => ({ t, n: i + 1 })), net: App.netText(), close: () => App.closeOver() }; }
  }
  Object.assign(App.screens, { Install, Bible, Synaxar, Difnar, Prayers, Agpeya, Library, Pascha, Occasions, Search, About });
})();
