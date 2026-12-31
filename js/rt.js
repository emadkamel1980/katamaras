/* A small screen engine: it reads the screen layouts (screens/*.html) and keeps the page in step with each screen's state.
   In a layout:  {{ name }} shows a value,  <sc-for list="{{ rows }}" as="r"> repeats,  <sc-if value="{{ on }}"> shows or hides. */
(function () {
  'use strict';
  const VOID = { input: 1, br: 1, img: 1, hr: 1 }, SVG = 'http://www.w3.org/2000/svg';
  const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&nbsp;': '\u00a0' }, dec = (s) => s.replace(/&(?:amp|lt|gt|quot|nbsp);/g, (m) => ENT[m]);
  function parts(s) {
    const o = [], re = /\{\{\s*([^}]+?)\s*\}\}/g; let m, i = 0;
    while ((m = re.exec(s))) { if (m.index > i) o.push(dec(s.slice(i, m.index))); o.push(m[1].split('.')); i = re.lastIndex; }
    if (i < s.length) o.push(dec(s.slice(i)));
    return o;
  }
  function compile(src) {
    const root = { k: [] }, st = [root], re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g; let m, last = 0;
    while ((m = re.exec(src))) {
      if (m.index !== last) throw new Error('layout: ' + src.slice(last, last + 60)); last = re.lastIndex;
      const top = st[st.length - 1];
      if (m[5] !== undefined) { if (m[5].trim() || (/^[^\S\n]+$/.test(m[5]))) top.k.push({ x: parts(m[5].replace(/\s*\n\s*/g, ' ')) }); continue; }
      if (!m[2]) continue;
      if (m[1]) { const e = st.pop(); if (e.t !== m[2]) throw new Error('layout: </' + m[2] + '> closes <' + e.t + '>'); continue; }
      const n = { t: m[2], a: [], k: [] }, ra = /([\w:-]+)(?:="([^"]*)")?/g; let a;
      while ((a = ra.exec(m[3]))) n.a.push([a[1], parts(a[2] === undefined ? '' : a[2])]);
      top.k.push(n); if (!m[4] && !VOID[m[2]]) st.push(n);
    }
    if (st.length !== 1 || last !== src.length) throw new Error('layout is not closed: ' + st[st.length - 1].t);
    return root.k;
  }
  const look = (p, c) => { let v = c; for (const k of p) { if (v === null || v === undefined) return undefined; v = v[k]; } return v; };
  const val = (ps, c) => (ps.length === 1 ? (typeof ps[0] === 'string' ? ps[0] : look(ps[0], c)) : ps.map((p) => { const v = typeof p === 'string' ? p : look(p, c); return v === undefined || v === null || v === false ? '' : v; }).join(''));
  const EV = { onClick: 'click', onScroll: 'scroll', onInput: 'input', onKeyDown: 'keydown' };
  function make(ns, c, o) {
    for (const n of ns) {
      if (n.x) { const v = val(n.x, c); o.push({ x: v === undefined || v === null || v === false ? '' : String(v) }); continue; }
      if (n.t === 'sc-if') { o.push({ g: val(n.a[0][1], c) ? make(n.k, c, []) : [] }); continue; }
      if (n.t === 'sc-for') {
        const as = n.a.find((a) => a[0] === 'as')[1][0], list = val(n.a.find((a) => a[0] === 'list')[1], c) || [], g = [];
        for (const it of list) { const s = Object.create(c); s[as] = it; g.push({ g: make(n.k, s, []) }); }
        o.push({ g }); continue;
      }
      const v = { t: n.t, a: {}, e: null, r: null, k: make(n.k, c, []) };
      for (const [k, ps] of n.a) {
        const w = val(ps, c);
        if (k === 'ref') v.r = w; else if (k.slice(0, 2) === 'on') { const ev = EV[k] || (n.t === 'select' || (n.a.find((a) => a[0] === 'type') || [0, ['']])[1][0] === 'checkbox' ? 'change' : 'input'); (v.e = v.e || {})[ev] = w; } else v.a[k] = w;
      }
      o.push(v);
    }
    return o;
  }
  const same = (a, b) => ('x' in a ? 'x' in b : 'g' in a ? 'g' in b : a.t === b.t);
  function attr(el, k, v, old) {
    if (k === 'value' && (el.tagName === 'INPUT' || el.tagName === 'SELECT')) { const s = v === undefined || v === null ? '' : String(v); if (el.value !== s) el.value = s; return; }
    if (k === 'checked') { el.checked = !!v; return; }
    if (v === old) return;
    if (v === undefined || v === null || (v === false && k.slice(0, 5) !== 'aria-')) el.removeAttribute(k); else el.setAttribute(k, v === true && k.slice(0, 5) !== 'aria-' ? '' : v);
  }
  function mount(v, box, before, ns) {
    if ('x' in v) { v.d = document.createTextNode(v.x); box.insertBefore(v.d, before); return; }
    if ('g' in v) { v.d = document.createTextNode(''); box.insertBefore(v.d, before); for (const k of v.g) mount(k, box, v.d, ns); return; }
    const s = v.t === 'svg' ? SVG : ns, el = v.d = s ? document.createElementNS(s, v.t) : document.createElement(v.t);
    for (const k of v.k) mount(k, el, null, s);
    for (const k in v.a) attr(el, k, v.a[k]);
    el._e = v.e; if (v.e) for (const e in v.e) listen(el, e);
    box.insertBefore(el, before); if (v.r) v.r(el);
  }
  function listen(el, e) { const h = (el._h = el._h || {}); if (h[e]) return; h[e] = 1; el.addEventListener(e, (x) => { const f = el._e && el._e[e]; if (f) f(x); }); }
  function drop(v, box) { if ('g' in v) for (const k of v.g) drop(k, box); else if (v.k) quiet(v); box.removeChild(v.d); }
  function quiet(v) { if (v.r) v.r(null); for (const k of v.k || v.g || []) if (!('x' in k)) quiet(k); }
  function patch(box, a, b, end, ns) {
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) {
      const p = a[i], q = b[i];
      if (!same(p, q)) { mount(q, box, first(p), ns); drop(p, box); continue; }
      q.d = p.d;
      if ('x' in q) { if (p.x !== q.x) q.d.data = q.x; } else if ('g' in q) patch(box, p.g, q.g, q.d, ns);
      else {
        const s = q.t === 'svg' ? SVG : ns; patch(q.d, p.k, q.k, null, s);
        for (const k in q.a) attr(q.d, k, q.a[k], p.a[k]);
        for (const k in p.a) if (!(k in q.a)) q.d.removeAttribute(k);
        q.d._e = q.e; if (q.e) for (const e in q.e) listen(q.d, e);
      }
    }
    for (let i = n; i < b.length; i++) mount(b[i], box, end, ns);
    for (let i = n; i < a.length; i++) drop(a[i], box);
  }
  const first = (v) => { while ('g' in v && v.g.length) v = v.g[0]; return v.d; };

  class Screen {
    constructor() { this.state = {}; }
    setState(o) { this.state = Object.assign({}, this.state, o); if (this.box) this.draw(); }
    // data(path): the text file if it is already open; otherwise it is opened and the screen is drawn again
    data(p) { const v = Data.peek(p); if (v !== undefined) return v; if (Data.failed(p)) this.failed = true; else { this.failed = false; Data.get(p).then(() => this.box && this.draw(), () => { this.failed = true; if (this.box) this.draw(); }); } return undefined; }
    draw() {
      if (this.busy) { this.again = true; return; }
      this.busy = true;
      try {
        let n = 0;
        do { this.again = false; const v = this.renderVals(), k = v ? make(this.constructor.view, v, []) : make(WAIT, { t: this.failed ? 'تعذر فتح النص. تأكد من الاتصال بالإنترنت، وستُعاد المحاولة تلقائيًا.' : 'جارٍ الفتح…' }, []); patch(this.box, this.kids || [], k, null, null); this.kids = k; this.ready = !!v; if (v && this.drawn) this.drawn(); if (window.App && App.drawn) App.drawn(this); } while (this.again && ++n < 6);
      } finally { this.busy = false; }
    }
    open(box) { this.box = box; box.textContent = ''; this.kids = []; this.last = undefined; this.draw(); }
    close() { if (this.kids) this.kids.forEach((k) => !('x' in k) && quiet(k)); this.box = null; this.kids = null; }
  }
  const WAIT = compile('<p role="status" style="margin: 0; padding: 40px; color: #4C5C70">{{ t }}</p>');

  // The texts: each file is a small script (data/*.js) with the packed text in it. A script opens the same way from a site and from a folder of the computer.
  const store = {}, wait = {}, bad = {}, KD = (window.KD = {});
  const fetchText = (p) => new Promise((ok, no) => {
    const n = p.replace(/\.gz$/, ''), s = document.createElement('script'); s.src = 'data/' + n + '.js'; s.onload = () => { s.remove(); const t = KD[n]; delete KD[n]; if (t === undefined) no(new Error(p)); else ok(t); }; s.onerror = () => { s.remove(); no(new Error(p)); }; document.head.appendChild(s);
  });
  const Data = window.Data = {
    peek: (p) => store[p], failed: (p) => bad[p],
    packed: (p) => fetchText(p).then(Zip.bytes),
    get(p) {
      if (store[p] !== undefined) return Promise.resolve(store[p]);
      return (wait[p] = wait[p] || Data.packed(p).then(Zip.text).then((t) => { delete wait[p]; delete bad[p]; return (store[p] = JSON.parse(t)); }, (e) => { delete wait[p]; bad[p] = 1; throw e; }));
    },
    // after a failure (no internet, and the text is not kept on the device yet) the file is asked for again by itself
    again() { const any = Object.keys(bad).length; for (const k in bad) delete bad[k]; if (any && window.App) App.redraw(); }
  };
  window.addEventListener('online', () => Data.again()); setInterval(() => { if (!document.hidden && navigator.onLine !== false) Data.again(); }, 6000);
  window.RT = { compile, Screen };
})();
