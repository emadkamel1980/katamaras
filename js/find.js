/* Search over every text of the program, in its own thread. Each different text is kept once with all the places where it is read.
   The page starts this function as a worker and sends it the file of the texts (see Search in books.js). */
function findWorker() {
  'use strict';
  const SEC = { 1: 'السنوي', 2: 'السنوي', 3: 'الصوم الكبير', 4: 'أسبوع الآلام', 5: 'الخماسين', 6: 'الأعياد', 8: 'المقدمات', 9: 'المردات' }, KIND = { B: 'الكتاب المقدس', S: 'السنكسار', D: 'الدفنار', P: 'الصلوات', H: 'الصلوات', O: 'الصلوات', A: 'الأجبية' };
  const nz = (s) => s.replace(/[\u064b-\u0652\u0670\u0640.،؛:!؟«»()\[\]"]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/[ىئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و');
  let got; const file = new Promise((r) => { got = r; }), open = file.then(Zip.text).then((t) => { const D = JSON.parse(t); D.Z = D.E.map((e) => nz(e[1])); return D; });
  onmessage = async (e) => {
    if (e.data.file) { got(e.data.file); return; }
    const { no, q, s } = e.data, D = await open, out = { no, q, c: {}, total: 0, n: 0, rows: [], F: D.F, any: false }; if (q.length < 2) { postMessage(out); return; }
    let hit = []; for (let i = 0; i < D.Z.length; i++) if (D.Z[i].includes(q)) hit.push(i);
    const w = q.split(' '); if (!hit.length && w.length > 1) { out.any = true; for (let i = 0; i < D.Z.length; i++) if (w.every((x) => D.Z[i].includes(x))) hit.push(i); }
    const rows = [];
    for (const i of hit) {
      const [, , o, p] = D.E[i], c = {}; if (o[0] !== 'R') c[KIND[o[0]]] = 1; else if (!p.length) c[SEC[D.S[o[1]]]] = 1;
      for (let k = 0; k < p.length; k += 4) { const n = SEC[D.S[p[k]]]; c[n] = (c[n] || 0) + 1; }
      let t = 0; for (const k in c) { out.c[k] = (out.c[k] || 0) + c[k]; t += c[k]; } out.total += t; if (!s || c[s]) rows.push([i, t]);
    }
    rows.sort((a, b) => b[1] - a[1] || a[0] - b[0]); out.n = rows.length;
    out.rows = rows.slice(0, 150).map(([i]) => { const [l, t, o, p] = D.E[i], pl = []; for (let k = 0; k < p.length && pl.length < 4; k += 4) if (!s || o[0] === 'R' || SEC[D.S[p[k]]] === s || s === KIND[o[0]]) pl.push([p[k], p[k + 1], p[k + 2], p[k + 3]]); return { l, t, o, p: pl, m: p.length / 4 > pl.length ? p.length / 4 - pl.length : 0 }; });
    postMessage(out);
  };
}
