/* Coptic calendar, feasts and fasts, and the readings of any day. Works in julian day numbers (j). */
(function () {
  'use strict';
  const M = ['توت', 'بابه', 'هاتور', 'كيهك', 'طوبه', 'أمشير', 'برمهات', 'برمودة', 'بشنس', 'بؤونة', 'أبيب', 'مسرى', 'النسيء'];
  const GM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const JD = (y, m, d) => 1825030 + 365 * (y - 1) + Math.floor(y / 4) + 30 * (m - 1) + d - 1;
  const greg = (j) => { const t = new Date((j - 2440588) * 864e5); return { w: t.getUTCDay(), d: t.getUTCDate(), m: t.getUTCMonth(), y: t.getUTCFullYear() }; };
  const fromG = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 2440588;
  const toC = (j) => { const y = Math.floor((4 * (j - 1825030) + 1463) / 1461), r = j - JD(y, 1, 1); return [y, Math.floor(r / 30) + 1, (r % 30) + 1]; };
  const wd = (j) => (j + 1) % 7, len = (y, m) => (m === 13 ? (y % 4 === 3 ? 6 : 5) : 30);
  const gdate = (j) => { const g = greg(j); return g.d + ' ' + GM[g.m] + ' ' + g.y; }, gtext = (j) => WD[wd(j)] + ' ' + gdate(j), gshort = (j) => { const g = greg(j); return WD[g.w] + ' ' + g.d + ' ' + GM[g.m]; };
  const ctext = (j) => { const c = toC(j); return c[2] + ' ' + M[c[1] - 1]; }, cfull = (j) => ctext(j) + ' ' + toC(j)[0];
  // the date of the Resurrection by the Alexandrian rule (Julian computus); Y is the Gregorian year
  const easter = (Y) => { const d = (19 * (Y % 19) + 15) % 30, e = (2 * (Y % 4) + 4 * (Y % 7) - d + 34) % 7, k = d + e + 114, m = Math.floor(k / 31), a = m < 3 ? 1 : 0, y = Y + 4800 - a, n = m + 12 * a - 3; return (k % 31) + 1 + Math.floor((153 * n + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083; };
  const nativity = (y) => JD(y, 4, y % 4 ? 29 : 28), eve = (f) => f - ({ 0: 2, 1: 3 }[wd(f)] || 1);
  // all feasts and fasts of one Coptic year. Kinds: G and S feasts of the Lord, O other feasts, F fasts
  const memo = {};
  const year = (y) => {
    if (memo[y]) return memo[y];
    const E = easter(y + 284), at = (m, d) => JD(y, m, d), nat = nativity(y), epi = at(5, 11);
    return (memo[y] = [['عيد النيروز', 'O', at(1, 1)], ['عيد الصليب', 'O', at(1, 17), at(1, 19)], ['صوم الميلاد', 'F', at(3, 16), nat - 1], ['برامون الميلاد', 'F', eve(nat), nat - 1], ['عيد الميلاد المجيد', 'G', nat], ['عيد الختان', 'S', at(5, 6)], ['برامون الغطاس', 'F', eve(epi), epi - 1], ['عيد الغطاس', 'G', epi], ['عرس قانا الجليل', 'S', at(5, 13)], ['دخول المسيح الهيكل', 'S', at(6, 8)],
      ['صوم يونان', 'F', E - 69, E - 67], ['فصح يونان', 'O', E - 66], ['الصوم الكبير', 'F', E - 55, E - 1], ['ظهور الصليب', 'O', at(7, 10)], ['عيد البشارة', 'G', at(7, 29)], ['سبت لعازر', 'O', E - 8], ['أحد الشعانين', 'G', E - 7], ['خميس العهد', 'S', E - 3], ['الجمعة العظيمة', 'O', E - 2], ['عيد القيامة المجيد', 'G', E], ['أحد توما', 'S', E + 7], ['دخول المسيح أرض مصر', 'S', at(9, 24)], ['عيد الصعود', 'G', E + 39], ['عيد العنصرة', 'G', E + 49],
      ['صوم الرسل', 'F', E + 50, at(11, 4)], ['عيد الرسل', 'O', at(11, 5)], ['صوم السيدة العذراء', 'F', at(12, 1), at(12, 15)], ['عيد التجلي', 'S', at(12, 13)], ['صعود جسد السيدة العذراء', 'O', at(12, 16)]].map(([n, k, a, b]) => ({ n, k, a, b: b || a })).sort((p, q) => p.a - q.a || q.b - p.b));
  };
  const on = (j) => year(toC(j)[0]).filter((e) => j >= e.a && j <= e.b);
  // Wednesdays and Fridays are fasts outside the Fifty Days, except the Nativity and the Epiphany
  const weekFast = (j) => { const E = easter(toC(j)[0] + 284); return (wd(j) === 3 || wd(j) === 5) && !(j >= E && j <= E + 49) && !on(j).some((e) => e.n === 'عيد الميلاد المجيد' || e.n === 'عيد الغطاس'); };
  const what = (j) => { const o = on(j), t = o.filter((e) => e.k !== 'F').map((e) => e.n), f = o.filter((e) => e.k === 'F').map((e) => e.n); return [...t, ...(f.length ? f : weekFast(j) ? ['صوم ' + WD[wd(j)]] : [])]; };

  /* The readings of a day: which blocks of which files of the Katameros folder, by the order of the katameros-api project
     (special cases of Kiahk and the Epiphany, then feasts, then the Great Lent, the Fifty Days, the 29th, Sundays, and the days of the year). */
  const AFTER = { 39: ['6.13', 0], 7: ['6.12', 0], '-8': ['4.01', 0] };
  const FIXED = { '6.8': ['6.09'], '9.24': ['6.15'], '7.29': ['6.10'], '7.10': ['6.02', 0], '1.17': ['6.02', 0], '1.18': ['6.02', 1], '1.19': ['6.02', 2] };
  const LATER = { '5.10': ['6.06'], '5.11': ['6.07', 0, 1], '5.13': ['6.08'], '5.6': ['6.05'], '1.1': ['6.01'], '11.5': ['6.16', 0, 1], '12.13': ['6.17'], '12.16': ['6.18'] };
  function readings(j) {
    const [y, m, d] = toC(j), w = wd(j), E = easter(y + 284), k = j - E, nat = nativity(y), epi = JD(y, 5, 11), md = m + '.' + d, two = (n) => (n < 10 ? '0' : '') + n;
    const B = (f, ...b) => (b.length ? b : [0]).map((x) => [f, x]), day = (mm, dd) => B('1.' + two(mm), dd - 1);
    const sun = (mm, n) => [['2.' + two(mm), 'n' + n]], holy = k >= -8 && k <= 0;
    if (m === 4 && d === 30 && w === 0) return day(4, 30);
    if (m === 4 && d === 29 && nat === JD(y, 4, 28)) return day(4, 29);
    if (wd(nat) === 1 && w === 0) { if (m === 3 && d > 23) return sun(4, 1); if (m === 4 && j < nat - 1) return sun(4, Math.ceil(d / 7) + 1); }
    if (j >= eve(epi) && j < epi) return B('6.06');
    if (j === nat) return B('6.04');
    if (j >= eve(nat) && j < nat) return B('6.03');
    if (k === 49) return B('6.14', 0, 1);
    if (AFTER[k]) return B(...AFTER[k]);
    if (FIXED[md] && !holy) return m === 1 && d === 17 || md === '7.10' ? [...B('6.02', 0), ['6.02', 3]] : B(...FIXED[md]);
    if (k >= -69 && k <= -66) return B('3.00', k + 69);
    if (k === -7) return B('4.02', 0, 1, 2, 3);
    if (k === -6 || k === -5) return B('4.0' + (k + 9));
    if (LATER[md] && !holy) return B(...LATER[md]);
    if (k === -57 || k === -56) return B('3.01', k + 57);
    if (k === -4) return B('4.05');
    if (k === -3) return B('4.06', 0, 1);
    if (k === -2) return [...B('4.07'), ...B('4.08', 0, 1)];
    if (k === -1) return [...B('4.09', 0, 1), ...B('4.10')];
    if (k === 0) return B('5.00');
    if (k >= -55 && k < -8) return B('3.0' + (Math.floor((k + 55) / 7) + 2), (k + 55) % 7);
    if (k > 0 && k <= 49) return B('5.0' + (Math.floor((k - 1) / 7) + 1), (k - 1) % 7);
    if (d === 29 && w === 0 && m !== 5 && m !== 6) return B('6.19');
    if (w === 0) return sun(m, Math.ceil(d / 7));
    return day(m, d);
  }
  const ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
  // -> [{f: file, b: block number, t: title}]
  const blocks = (j, meta) => readings(j).map(([f, b]) => {
    const L = meta.files[f].b; if (typeof b === 'string') { const n = +b.slice(1); b = L.length === 1 && f === '2.13' ? 0 : L.findIndex((x) => x[0].startsWith('الأحد ' + ORD[n] + ' ')); }
    if (!L[b]) throw new Error('no readings for ' + gtext(j) + ': ' + f + ' ' + b);
    return { f, b, t: L[b][0] };
  });
  const clean = (t) => t.replace(/ \([^)]*\)$/, '');
  const title = (j, bl) => { const f = bl[0].f[0]; return f === '1' ? '' : clean(bl[0].t); };
  const days = (n) => (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n < 11 ? n + ' أيام' : n + ' يومًا'), after = (n) => (n === 1 ? 'غدًا' : n === 2 ? 'بعد يومين' : n < 11 ? 'بعد ' + n + ' أيام' : 'بعد ' + n + ' يومًا');
  window.Cal = { M, GM, WD, JD, greg, fromG, toC, wd, len, gdate, gtext, gshort, ctext, cfull, easter, year, on, weekFast, what, readings, blocks, title, clean, days, after };
})();
